const express = require('express');
const router = express.Router();
const { getDb } = require('../db');

// GET /api/export/csv
router.get('/csv', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT id, indicator, type, verdict, threat_score, created_at
      FROM enrichments
      ORDER BY created_at DESC
    `).all();

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No history to export.' });
    }

    const header = 'id,indicator,type,verdict,threat_score,created_at\n';
    const csvBody = rows.map(r =>
      [r.id, `"${r.indicator}"`, r.type, r.verdict, r.threat_score, r.created_at].join(',')
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="threat_intel_export.csv"');
    res.send(header + csvBody);
  } catch (err) {
    console.error('CSV export error:', err);
    res.status(500).json({ error: 'Export failed.' });
  }
});

// GET /api/export/json
router.get('/json', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT id, indicator, type, verdict, threat_score, result_json, created_at
      FROM enrichments
      ORDER BY created_at DESC
    `).all();

    if (rows.length === 0) {
      return res.status(404).json({ error: 'No history to export.' });
    }

    const parsed = rows.map(r => ({
      id: r.id,
      indicator: r.indicator,
      type: r.type,
      verdict: r.verdict,
      threatScore: r.threat_score,
      createdAt: r.created_at,
      detail: JSON.parse(r.result_json)
    }));

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="threat_intel_export.json"');
    res.json(parsed);
  } catch (err) {
    console.error('JSON export error:', err);
    res.status(500).json({ error: 'Export failed.' });
  }
});

module.exports = router;
