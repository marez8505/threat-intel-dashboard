const axios = require('axios');

async function enrichWithGeolocation(indicator, type) {
  // ip-api.com supports IPs only (no auth required, 45 req/min free)
  if (type !== 'ip') {
    return { available: false, reason: 'Geolocation only supported for IP addresses' };
  }

  // Skip private/reserved IP ranges
  const privateRanges = [
    /^10\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
    /^192\.168\./,
    /^127\./,
    /^0\./,
    /^169\.254\./
  ];

  if (privateRanges.some(re => re.test(indicator))) {
    return {
      available: true,
      isPrivate: true,
      country: 'Private Network',
      city: 'N/A',
      lat: null,
      lon: null,
      isp: 'Private',
      org: 'Private Network',
      timezone: ''
    };
  }

  try {
    const response = await axios.get(
      `http://ip-api.com/json/${indicator}?fields=status,message,country,countryCode,regionName,city,lat,lon,isp,org,as,timezone`,
      { timeout: 5000 }
    );

    const data = response.data;

    if (data.status === 'fail') {
      return { available: false, reason: data.message || 'Lookup failed' };
    }

    return {
      available: true,
      isPrivate: false,
      country: data.country || '',
      countryCode: data.countryCode || '',
      region: data.regionName || '',
      city: data.city || '',
      lat: data.lat,
      lon: data.lon,
      isp: data.isp || '',
      org: data.org || '',
      asn: data.as || '',
      timezone: data.timezone || ''
    };
  } catch (err) {
    return { available: false, reason: err.message };
  }
}

module.exports = { enrichWithGeolocation };
