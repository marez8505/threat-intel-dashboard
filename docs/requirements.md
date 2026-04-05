# Requirements Document — Threat Intel Dashboard

**Project Name:** Threat Intel Dashboard  
**Date:** April 4, 2026  
**Author:** Edward Marez  
**Version:** 1.0

---

## User Stories & Acceptance Criteria

---

### EPIC 1: IOC Lookup

**US-001: Submit an IOC for enrichment**  
*As a security analyst, I want to paste an IP, domain, or hash into a search box and click "Enrich" so that I can quickly retrieve threat intelligence about that indicator.*

**Acceptance Criteria:**
- [ ] The input field auto-detects whether the value is an IP, domain, or hash
- [ ] A loading spinner appears while the API calls are in flight
- [ ] Results render within 5 seconds under normal network conditions
- [ ] Invalid inputs (e.g., random text that's none of the three types) display a helpful validation error

---

**US-002: View enriched results**  
*As a security analyst, I want to see threat intelligence results grouped by source so that I can quickly assess whether an IOC is malicious.*

**Acceptance Criteria:**
- [ ] Results card shows: indicator type, threat score, verdict (clean/suspicious/malicious)
- [ ] VirusTotal section shows: detection ratio, top engine names that flagged it
- [ ] AbuseIPDB section shows: abuse confidence score, total reports, ISP, country
- [ ] Geolocation section shows: country, city, latitude/longitude on a small map
- [ ] If an API fails or is unavailable, that section shows a graceful error state (not a blank screen)

---

### EPIC 2: History

**US-003: View lookup history**  
*As a security analyst, I want to see my recent lookups in a history panel so that I can quickly re-check or compare IOCs.*

**Acceptance Criteria:**
- [ ] The last 50 lookups are stored in SQLite and displayed in a sidebar or table
- [ ] Each history entry shows: indicator, type, verdict, timestamp
- [ ] Clicking a history entry re-loads its results without a new API call (served from cache)
- [ ] User can clear history with a button

---

### EPIC 3: Export

**US-004: Export results**  
*As a security analyst, I want to export my lookup results as CSV or JSON so that I can include them in incident reports.*

**Acceptance Criteria:**
- [ ] An "Export CSV" button downloads a `.csv` file of all history entries
- [ ] A "Export JSON" button downloads a `.json` file of all history entries
- [ ] Exports include: timestamp, indicator, type, verdict, threat score, top sources

---

### EPIC 4: UI / UX

**US-005: Dark SOC-style interface**  
*As a security analyst, I want the app to use a dark theme so that it's comfortable to use in a low-light SOC environment.*

**Acceptance Criteria:**
- [ ] App uses a dark color palette (dark backgrounds, high-contrast text)
- [ ] The UI is responsive down to 1024px wide
- [ ] No external CSS frameworks with large payloads — Tailwind or hand-crafted CSS only

---

## Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | API enrichment completes within 5s for a single IOC |
| Reliability | App gracefully handles API failures with partial results |
| Portability | Runs on macOS, Linux, and Windows (WSL) with Node 18+ |
| Security | API keys stored in `.env` file, never committed to repo |
| Data Storage | SQLite — no external database dependencies |
