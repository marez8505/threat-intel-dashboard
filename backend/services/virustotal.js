const axios = require('axios');

const VT_BASE = 'https://www.virustotal.com/api/v3';

async function enrichWithVirustotal(indicator, type) {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;

  if (!apiKey || apiKey === 'your_virustotal_api_key_here') {
    return { available: false, reason: 'API key not configured' };
  }

  const headers = { 'x-apikey': apiKey };

  try {
    let url;
    if (type === 'ip') {
      url = `${VT_BASE}/ip_addresses/${indicator}`;
    } else if (type === 'domain') {
      url = `${VT_BASE}/domains/${indicator}`;
    } else if (type === 'hash') {
      url = `${VT_BASE}/files/${indicator}`;
    }

    const response = await axios.get(url, { headers, timeout: 8000 });
    const stats = response.data?.data?.attributes?.last_analysis_stats || {};
    const results = response.data?.data?.attributes?.last_analysis_results || {};

    const malicious = stats.malicious || 0;
    const suspicious = stats.suspicious || 0;
    const total = Object.values(stats).reduce((a, b) => a + b, 0);

    // Get top engine names that flagged it
    const flaggedEngines = Object.entries(results)
      .filter(([, v]) => v.category === 'malicious' || v.category === 'suspicious')
      .map(([engine]) => engine)
      .slice(0, 8);

    return {
      available: true,
      detections: malicious + suspicious,
      malicious,
      suspicious,
      total,
      flaggedEngines,
      permalink: `https://www.virustotal.com/gui/${type === 'ip' ? 'ip-address' : type === 'domain' ? 'domain' : 'file'}/${indicator}`
    };
  } catch (err) {
    if (err.response?.status === 404) {
      return { available: true, detections: 0, malicious: 0, suspicious: 0, total: 0, flaggedEngines: [], notFound: true };
    }
    if (err.response?.status === 429) {
      return { available: false, reason: 'Rate limit exceeded (4 req/min on free tier)' };
    }
    return { available: false, reason: err.message };
  }
}

module.exports = { enrichWithVirustotal };
