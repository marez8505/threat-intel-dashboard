# 🛡️ Threat Intel Dashboard

A dark-themed SOC-style web application for enriching Indicators of Compromise (IOCs) against multiple free threat intelligence sources. Built for the **Devpost Spec-Driven Development Hackathon 2026**.

![Threat Intel Dashboard](https://img.shields.io/badge/built%20with-spec--driven%20development-blue)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20Express%20%2B%20SQLite-informational)
![License](https://img.shields.io/badge/license-MIT-green)

---

## What It Does

Paste any of the following into the search bar and get enriched threat intelligence within seconds:

- **IP Addresses** — geolocation, ISP, abuse reports, AV engine detections
- **Domains** — VirusTotal reputation and detection ratio
- **File Hashes** — MD5, SHA1, SHA256 — 70+ AV engine results from VirusTotal

**Data Sources:**
| Source | What It Provides | Auth Required |
|---|---|---|
| [VirusTotal](https://www.virustotal.com) | AV engine detections (70+ engines) | Free API key |
| [AbuseIPDB](https://www.abuseipdb.com) | Abuse confidence score, report history | Free API key |
| [ip-api.com](https://ip-api.com) | Geolocation, ISP, ASN | None |

---

## Quick Start

### Prerequisites
- Node.js 18+
- Git

### 1. Clone the repo
```bash
git clone https://github.com/marez8505/threat-intel-dashboard.git
cd threat-intel-dashboard
```

### 2. Configure API keys
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and add your free API keys:
- **VirusTotal**: Get a free key at https://www.virustotal.com/gui/my-apikey
- **AbuseIPDB**: Get a free key at https://www.abuseipdb.com/account/api

> The app works without API keys — geolocation via ip-api.com requires no auth. VirusTotal and AbuseIPDB sections will show "API key not configured" until keys are added.

### 3. Start the backend
```bash
cd backend
npm install
npm start
```
Backend runs on **http://localhost:3001**

### 4. Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**

### 5. Open the app
Visit [http://localhost:5173](http://localhost:5173) in your browser.

---

## Features

- **IOC Auto-Detection** — automatically identifies IPv4, domain, MD5, SHA1, SHA256
- **24-Hour Caching** — repeated lookups for the same IOC are served from SQLite, saving API quota
- **Threat Scoring** — 0–100 composite score with clear verdict: Clean / Suspicious / Malicious
- **Lookup History** — last 50 enrichments stored locally, click any to reload full results
- **Export** — download all history as CSV or JSON for incident reports
- **Graceful Degradation** — if one source fails or is unconfigured, others still display
- **Dark SOC Theme** — designed for analysts in low-light environments

---

## Project Structure

```
threat-intel-dashboard/
├── docs/                   # Spec-driven planning artifacts (Devpost requirement)
│   ├── scope.md            # What we're building and what's explicitly out of scope
│   ├── requirements.md     # User stories and acceptance criteria
│   ├── technical-spec.md   # Architecture decisions and API design
│   └── build-checklist.md  # Step-by-step build tracking
├── backend/                # Node.js + Express REST API
│   ├── server.js
│   ├── db.js               # SQLite initialization
│   ├── routes/             # enrich, history, export
│   ├── services/           # VirusTotal, AbuseIPDB, Geolocation wrappers
│   └── utils/              # IOC type detection
├── frontend/               # React + Vite + Tailwind
│   └── src/
│       ├── App.jsx
│       ├── components/     # SearchBar, ResultCard, HistoryPanel, etc.
│       └── api/            # Axios client
└── README.md
```

---

## Security

The API has no built-in authentication and stores enrichment history locally, so it binds to `127.0.0.1` by default. Set `HOST=0.0.0.0` only when a trusted reverse proxy or network is in place; anyone who can reach the API can otherwise read or clear lookup history and trigger enrichment. Do not expose it to untrusted networks. Geolocation uses ip-api.com over plain HTTP on the free tier (HTTPS returns 403 there).

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/enrich` | Submit IOC for enrichment |
| `GET` | `/api/history` | Get last 50 lookups |
| `GET` | `/api/history/:id` | Get full result for a specific lookup |
| `DELETE` | `/api/history` | Clear all history |
| `GET` | `/api/export/csv` | Download history as CSV |
| `GET` | `/api/export/json` | Download history as JSON |
| `GET` | `/api/health` | Check server and API key status |

---

## What I Learned (Devpost Submission Notes)

This project was built following **spec-driven development** — a workflow where you plan with AI before building, producing real artifacts instead of just prompting your way through.

**The process:**
1. **Scope first** — defined what the app does and, critically, what it does _not_ do
2. **Requirements as user stories** — wrote acceptance criteria before touching code
3. **Technical spec upfront** — chose the stack, designed the API contract, defined the DB schema
4. **Build checklist** — treated each file as a checkbox item, not an improvised step

**What changed compared to "just vibing":**
- Zero rewrites. Every component had a clear interface defined before it was coded.
- The graceful degradation behavior (sources failing independently) was designed in the spec, not discovered during debugging.
- The caching strategy came from the spec's rate-limiting section, not an afterthought.

---

## Built For

[Devpost Spec-Driven Development Hackathon 2026](https://devpost.com)

---

## License

MIT — use freely, modify freely, just don't re-sell threat intel services with it.

---

## Author

Edward Marez — Cybersecurity student at Austin Community College, future DFIR analyst.  
GitHub: [@marez8505](https://github.com/marez8505)
