const express = require('express');
const router = express.Router();
const { detectType } = require('../utils/detectType');
const { enrichWithVirustotal } = require('../services/virustotal');
const { enrichWithAbuseIPDB } = require('../services/abuseipdb');
const { enrichWithGeolocation } = require('../services/geolocation');
const { getDb } = require('../db');

// Calculate verdict from enrichment sources
function calculateVerdict(vt, abuse) {
  let score = 0;

  if (vt?.available && !vt?.notFound) {
    if (vt.malicious > 5) score += 70;
    else if (vt.malicious > 0) score += 35;
    if (vt.suspicious > 3) score += 20;
    else if (vt.suspicious > 0) score += 10;
  }

  if (abuse?.available) {
    const aScore = abuse.abuseScore || 0;
    if (aScore > 75) score += 60;
    else if (aScore > 25) score += 30;
    else if (aScore > 0) score += 10;
  }

  // Normalize to 0-100
  score = Math.min(score, 100);

  let verdict;
  if (score >= 60) verdict = 'malicious';
  else if (score >= 20) verdict = 'suspicious';
  else verdict = 'clean';

  return { verdict, threatScore: score };
}

router.post('/', async (req, res) => {
  try {
    const { raw } = req.body;

    if (!raw || typeof raw !== 'string' || raw.trim().length === 0) {
      return res.status(400).json({ error: 'Please provide an indicator to enrich.' });
    }

    const detected = detectType(raw.trim());
    if (!detected) {
      return res.status(400).json({
        error: 'Could not determine IOC type. Please enter a valid IPv4 address, domain name, or MD5/SHA1/SHA256 hash.'
      });
    }

    const { indicator, type } = detected;
    const db = getDb();

    // Check cache (within last 24 hours)
    const cached = db.prepare(`
      SELECT result_json, verdict, threat_score, created_at
      FROM enrichments
      WHERE indicator = ? AND created_at > datetime('now', '-24 hours')
      ORDER BY created_at DESC LIMIT 1
    `).get(indicator);

    if (cached) {
      const result = JSON.parse(cached.result_json);
      return res.json({ ...result, fromCache: true });
    }

    // Run all enrichments in parallel
    const [vtResult, abuseResult, geoResult] = await Promise.all([
      enrichWithVirustotal(indicator, type),
      enrichWithAbuseIPDB(indicator, type),
      enrichWithGeolocation(indicator, type)
    ]);

    const { verdict, threatScore } = calculateVerdict(vtResult, abuseResult);

    const result = {
      indicator,
      type,
      verdict,
      threatScore,
      timestamp: new Date().toISOString(),
      fromCache: false,
      sources: {
        virustotal: vtResult,
        abuseipdb: abuseResult,
        geolocation: geoResult
      }
    };

    // Save to DB
    db.prepare(`
      INSERT INTO enrichments (indicator, type, verdict, threat_score, result_json)
      VALUES (?, ?, ?, ?, ?)
    `).run(indicator, type, verdict, threatScore, JSON.stringify(result));

    res.json(result);
  } catch (err) {
    console.error('Enrich error:', err);
    res.status(500).json({ error: 'Internal server error during enrichment.' });
  }
});

module.exports = router;
