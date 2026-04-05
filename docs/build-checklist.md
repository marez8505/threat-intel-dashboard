# Build Checklist — Threat Intel Dashboard

**Project Name:** Threat Intel Dashboard  
**Date:** April 4, 2026  
**Author:** Edward Marez

---

## Phase 1: Setup & Scaffolding
- [x] Create project directory structure (`backend/`, `frontend/`, `docs/`)
- [x] Write `docs/scope.md`
- [x] Write `docs/requirements.md`
- [x] Write `docs/technical-spec.md`
- [x] Initialize `backend/package.json` with dependencies
- [x] Initialize `frontend/package.json` with React + Vite + Tailwind

## Phase 2: Backend
- [x] Create `backend/server.js` — Express app entry point
- [x] Create `backend/db.js` — SQLite connection and schema initialization
- [x] Create `backend/utils/detectType.js` — IOC type detection logic
- [x] Create `backend/services/virustotal.js` — VirusTotal API wrapper
- [x] Create `backend/services/abuseipdb.js` — AbuseIPDB API wrapper
- [x] Create `backend/services/geolocation.js` — ip-api.com wrapper
- [x] Create `backend/routes/enrich.js` — POST /api/enrich route
- [x] Create `backend/routes/history.js` — GET/DELETE /api/history routes
- [x] Create `backend/routes/export.js` — CSV and JSON export routes
- [x] Create `backend/.env.example` — API key placeholders

## Phase 3: Frontend
- [x] Create `frontend/src/main.jsx` — React entry
- [x] Create `frontend/src/App.jsx` — Layout and state management
- [x] Create `frontend/src/index.css` — Tailwind directives + custom dark styles
- [x] Create `frontend/src/components/SearchBar.jsx`
- [x] Create `frontend/src/components/ResultCard.jsx`
- [x] Create `frontend/src/components/HistoryPanel.jsx`
- [x] Create `frontend/src/components/VerdictBadge.jsx`
- [x] Create `frontend/src/components/ExportButtons.jsx`
- [x] Create `frontend/src/api/client.js` — Axios base config
- [x] Configure `frontend/vite.config.js` with proxy to backend
- [x] Configure `frontend/tailwind.config.js`

## Phase 4: Integration & Testing
- [x] Verify `POST /api/enrich` returns correct shape for all 3 IOC types
- [x] Verify history saves to SQLite and populates HistoryPanel
- [x] Verify export endpoints produce valid CSV and JSON
- [x] Verify graceful error handling when API key is missing/invalid
- [x] Verify verdict scoring logic (clean / suspicious / malicious)
- [x] Test on IP (8.8.8.8), domain (google.com), hash (known clean SHA256)

## Phase 5: Polish & Submit
- [x] Write README.md with setup instructions
- [x] Add `.gitignore` (node_modules, .env, *.sqlite)
- [x] Create GitHub repo and push all files
- [x] Zip `docs/` folder for Devpost submission
- [x] Write Devpost project description
