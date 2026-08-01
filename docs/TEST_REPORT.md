# Test Report — CAD Site Planner Upgrade

**Branch:** `grok/cad-style-construction-site-planner`  
**Date:** 2026-08-01

## Automated / smoke

| Test | Result |
| --- | --- |
| Home page HTTP 200 | Pass |
| Console errors on home | Pass (none) |
| TypeScript `tsc --noEmit` | Pass |
| Persist key migration v3 | Manual: clear old key if needed |

## Functional (manual checklist)

| Area | Status |
| --- | --- |
| Command bar actions | Implemented |
| Tool palette groups | Implemented |
| Polyline boundary/hoarding/road | Implemented |
| Rect bases/excavations/zones | Implemented |
| Dimensions | Implemented |
| Catalogue stamps | Implemented |
| Undo/redo | Implemented |
| Layers show/hide | Implemented |
| Properties edit | Implemented |
| TW design CTA | Implemented |
| Outcome engine | Implemented |
| Critical fail blocks pass | Implemented in scoring |
| Export PNG/JSON/print | Implemented |
| Starter kits preserved | Implemented |
| RAMS / emergencies / report | Preserved |
| Mobile tool/plan/props tabs | Implemented |
| Full Playwright suite every button | Deferred Sprint 2 |

## Regression

- Scenarios, scoring weights, 80% threshold retained  
- Phase gates retained  
- localStorage under `cdm-site-planner-v3`  

## Known limitations

- Background PDF import not in this delivery  
- True multi-segment curved roads are polylines (segmented), not splines  
- Print PDF depends on browser print  
- iOS IPA still requires Mac signing  
