# Technical Specification — Threat Intel Dashboard

**Project Name:** Threat Intel Dashboard  
**Date:** April 4, 2026  
**Author:** Edward Marez  
**Version:** 1.0

---

## Architecture Overview

```
┌─────────────────────────────────┐
│         React Frontend           │
│   (Vite + Tailwind + Axios)     │
│   localhost:5173                 │
└──────────────┬──────────────────┘
               │ HTTP REST
               ▼
┌─────────────────────────────────┐
│        Express Backend           │
│   Node.js 18+ / Express 4       │
│   localhost:3001                 │
└──────────────┬──────────────────┘
               │ Calls
      ┌────────┴────────┐
      ▼                 ▼
 SQLite DB         External APIs
 (better-sqlite3)  ┌─────────────┐
                   │ VirusTotal  │
                   │ AbuseIPDB   │
                   │ ip-api.com  │
                   └─────────────┘
```

---

## Technology Decisions

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React 18 + Vite | Fast dev server, minimal config |
| Styling | Tailwind CSS | Utility-first, dark mode built-in |
| HTTP Client | Axios | Promise-based, clean error handling |
| Backend | Node.js + Express | Lightweight, familiar, fast to scaffold |
| Database | SQLite via better-sqlite3 | Zero-config, file-based, sync API |
| API: IP/Domain | ip-api.com | Free, no auth required, 45 req/min |
| API: Threat Score | AbuseIPDB | Free tier: 1000 req/day, abuse confidence |
| API: AV Engines | VirusTotal | Free tier: 4 req/min, 70+ engines |

---

## Backend API Endpoints

### `POST /api/enrich`
Submit an IOC for enrichment.

**Request Body:**
```json
{
  "indicator": "8.8.8.8",
  "type": "ip"   // "ip" | "domain" | "hash"
}
```

**Response:**
```json
{
  "indicator": "8.8.8.8",
  "type": "ip",
  "verdict": "clean",
  "threatScore": 0,
  "timestamp": "2026-04-04T20:00:00Z",
  "sources": {
    "virustotal": { "detections": 0, "total": 72, "engines": [] },
    "abuseipdb": { "abuseScore": 0, "totalReports": 0, "isp": "Google LLC", "country": "US" },
    "geolocation": { "country": "United States", "city": "Mountain View", "lat": 37.38, "lon": -122.08 }
  }
}
```

### `GET /api/history`
Returns the last 50 enrichments from SQLite.

### `DELETE /api/history`
Clears all history from SQLite.

### `GET /api/export/csv`
Streams a CSV file download of all history.

### `GET /api/export/json`
Returns all history as a JSON array download.

---

## Database Schema

```sql
CREATE TABLE enrichments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  indicator   TEXT NOT NULL,
  type        TEXT NOT NULL,        -- 'ip' | 'domain' | 'hash'
  verdict     TEXT NOT NULL,        -- 'clean' | 'suspicious' | 'malicious'
  threat_score INTEGER DEFAULT 0,
  result_json TEXT NOT NULL,        -- full JSON blob
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## IOC Detection Logic

```
Input Detection Priority:
1. IPv4 regex → type = "ip"
2. MD5 (32 hex) or SHA256 (64 hex) → type = "hash"
3. Domain regex (has dot, no spaces) → type = "domain"
4. Everything else → validation error
```

---

## Verdict Scoring Logic

```
Verdict = "malicious"   if VT detections > 5  OR AbuseIPDB score > 75
Verdict = "suspicious"  if VT detections 1-5  OR AbuseIPDB score 25-75
Verdict = "clean"       otherwise
```

---

## Environment Variables

```
VIRUSTOTAL_API_KEY=your_key_here
ABUSEIPDB_API_KEY=your_key_here
PORT=3001
```

---

## File Structure

```
threat-intel-dashboard/
├── docs/
│   ├── scope.md
│   ├── requirements.md
│   ├── technical-spec.md
│   └── build-checklist.md
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── routes/
│   │   ├── enrich.js
│   │   ├── history.js
│   │   └── export.js
│   ├── services/
│   │   ├── virustotal.js
│   │   ├── abuseipdb.js
│   │   └── geolocation.js
│   ├── utils/
│   │   └── detectType.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── components/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── HistoryPanel.jsx
│   │   │   ├── VerdictBadge.jsx
│   │   │   └── ExportButtons.jsx
│   │   └── api/
│   │       └── client.js
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## Rate Limiting Strategy

- VirusTotal free: 4 requests/min → backend queues concurrent requests with 15s spacing
- AbuseIPDB free: 1000 req/day → acceptable for home lab usage
- ip-api.com: 45 req/min, no auth → no throttling needed
- Results are cached in SQLite — re-querying the same IOC within 24h skips API calls
