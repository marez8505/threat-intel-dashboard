require('dotenv').config();
const express = require('express');
const cors = require('cors');
const enrichRouter = require('./routes/enrich');
const historyRouter = require('./routes/history');
const exportRouter = require('./routes/export');
const { getBindHost } = require('./utils/bindHost');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/enrich', enrichRouter);
app.use('/api/history', historyRouter);
app.use('/api/export', exportRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    apis: {
      virustotal: !!process.env.VIRUSTOTAL_API_KEY && process.env.VIRUSTOTAL_API_KEY !== 'your_virustotal_api_key_here',
      abuseipdb: !!process.env.ABUSEIPDB_API_KEY && process.env.ABUSEIPDB_API_KEY !== 'your_abuseipdb_api_key_here'
    }
  });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Bind to loopback by default: the API has no authentication and stores
// enrichment history. Set HOST explicitly (for example 0.0.0.0) only when a
// trusted proxy or network is in place.
const HOST = getBindHost();

app.listen(PORT, HOST, () => {
  console.log(`\n🛡️  Threat Intel Dashboard — Backend running on http://${HOST}:${PORT}`);
  console.log(`   VirusTotal API: ${process.env.VIRUSTOTAL_API_KEY ? '✅ Configured' : '⚠️  Not configured'}`);
  console.log(`   AbuseIPDB API: ${process.env.ABUSEIPDB_API_KEY ? '✅ Configured' : '⚠️  Not configured'}`);
  console.log(`   Geolocation (ip-api.com): ✅ No key needed\n`);
});
