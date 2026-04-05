# Scope Document — Threat Intel Dashboard

**Project Name:** Threat Intel Dashboard  
**Date:** April 4, 2026  
**Author:** Edward Marez  
**Version:** 1.0

---

## What We're Building

A web-based threat intelligence enrichment dashboard that allows security analysts to submit indicators of compromise (IOCs) — IP addresses, domains, and file hashes — and receive aggregated threat intelligence data in a clean, exportable interface.

The app is designed for SOC analysts, cybersecurity students, and home lab users who need quick IOC triage without paying for enterprise threat intel platforms.

---

## Problem Statement

Security analysts frequently need to check whether an IP, domain, or hash is malicious. Currently this requires navigating multiple browser tabs across VirusTotal, AbuseIPDB, Shodan, and others. This tool centralizes that lookup into a single, fast interface.

---

## In Scope

- IOC submission form (supports IP, domain, and MD5/SHA256 hashes)
- Enrichment via free public APIs: VirusTotal (public), AbuseIPDB, and ip-api.com
- Results display with threat score, geolocation, ISP, abuse reports, and AV engine hits
- Export results to JSON and CSV
- History of recent lookups stored in local SQLite database
- Dark-themed responsive UI appropriate for SOC environments
- Backend REST API (Node.js/Express)
- Frontend React SPA

---

## Out of Scope

- User authentication / multi-user support
- Paid API tiers (Shodan, Recorded Future, etc.)
- SIEM integration or webhook output
- Bulk CSV upload of IOCs (future feature)
- Mobile native app
- Real-time streaming or live feeds
- Automated alerting or notification system

---

## Success Criteria

1. A user can paste any IP, domain, or hash and receive threat intel results within 5 seconds
2. Results from multiple sources are displayed in a unified card view
3. Users can export lookup history as CSV or JSON
4. The app runs locally with a single `npm start` command from each directory

---

## Constraints

- All APIs used must have free public tiers
- App must run fully offline after initial API calls (results cached)
- No external database — SQLite only
- Must complete within a 4–6 hour build window

---

## Stakeholders

- Primary User: Security analyst / cybersecurity student doing IOC triage
- Secondary User: Home lab users building DFIR skills
