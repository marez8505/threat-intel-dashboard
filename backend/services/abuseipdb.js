const axios = require('axios');

const ABUSE_BASE = 'https://api.abuseipdb.com/api/v2';

async function enrichWithAbuseIPDB(indicator, type) {
  const apiKey = process.env.ABUSEIPDB_API_KEY;

  if (!apiKey || apiKey === 'your_abuseipdb_api_key_here') {
    return { available: false, reason: 'API key not configured' };
  }

  // AbuseIPDB only supports IP addresses
  if (type !== 'ip') {
    return { available: false, reason: 'AbuseIPDB only supports IP addresses' };
  }

  try {
    const response = await axios.get(`${ABUSE_BASE}/check`, {
      headers: {
        'Key': apiKey,
        'Accept': 'application/json'
      },
      params: {
        ipAddress: indicator,
        maxAgeInDays: 90,
        verbose: true
      },
      timeout: 8000
    });

    const data = response.data?.data;
    if (!data) return { available: false, reason: 'No data returned' };

    const recentReports = (data.reports || []).slice(0, 5).map(r => ({
      reportedAt: r.reportedAt,
      comment: r.comment?.slice(0, 100) || '',
      categories: r.categories || []
    }));

    return {
      available: true,
      abuseScore: data.abuseConfidenceScore || 0,
      totalReports: data.totalReports || 0,
      isp: data.isp || 'Unknown',
      domain: data.domain || '',
      country: data.countryCode || '',
      countryName: data.countryName || '',
      usageType: data.usageType || '',
      isWhitelisted: data.isWhitelisted || false,
      recentReports
    };
  } catch (err) {
    if (err.response?.status === 429) {
      return { available: false, reason: 'Rate limit exceeded (1000 req/day on free tier)' };
    }
    return { available: false, reason: err.message };
  }
}

module.exports = { enrichWithAbuseIPDB };
