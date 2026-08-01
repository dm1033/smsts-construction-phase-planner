# Test Report — CAD Site Planner Upgrade

**Branch:** `grok/cad-style-construction-site-planner`  
**Date:** 2026-08-01 (Sprint 2 pass)

## Automated / smoke

| Test | Result |
| --- | --- |
| Home page HTTP 200 | Pass |
| Console errors on home | Pass (none) |
| TypeScript `tsc --noEmit` | Pass |
| CAD interactive flow (`scripts/cad-interactive-test.mjs`) | Pass — canvas present, CAD chrome, no console errors |
| Flow regression (`scripts/cdm-flow-test.mjs`) | Pass — briefing → play → kit/palette |
| Mobile viewport 390×844 | Pass — Catalogue / plan / props tabs |

## Functional (manual / automated checklist)

| Area | Status |
| --- | --- |
| Command bar actions | Implemented |
| Expanded tool palette groups | Implemented (welfare + plant groups live) |
| Polyline boundary/hoarding/road | Implemented + one-way arrows |
| Rect bases/excavations/zones | Implemented |
| Dimensions | Implemented (m / mm) |
| Catalogue stamps | Implemented |
| Undo/redo | Implemented |
| Layers show/hide + lock | Implemented |
| Properties edit | Implemented |
| Crane radius overlay | Implemented |
| Background image import | Implemented |
| Help dialog + shortcuts | Implemented |
| TW design CTA | Implemented |
| Outcome engine (immediate + delayed) | Implemented |
| Critical fail blocks pass | Implemented in scoring |
| Export PNG/JSON/print | Implemented |
| Starter kits preserved | Implemented |
| RAMS / emergencies / report | Preserved |
| Mobile tool/plan/props tabs | Implemented |
| Full Playwright suite every button | Deferred Sprint 3 |

## Regression

- Scenarios, scoring weights, 80% threshold retained  
- Phase gates retained  
- localStorage under `cdm-site-planner-v3`  

## Known limitations

- True multi-segment curved roads are polylines (segmented), not splines  
- Print PDF depends on browser print  
- Background scale calibration is 1 cell = 1 m (no custom scale yet)  
- iOS IPA still requires Mac signing  
