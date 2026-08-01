# Current Build Audit — Construction Phase Planning Challenge

**Date:** 2026-08-01  
**Branch baseline:** `grok/cad-style-construction-site-planner` (from `a340084`)  
**App title:** CDM 2015 Construction Phase Planner / SMSTS CPP Educational Game

## 1. Runtime status

| Check | Result |
| --- | --- |
| Dev server | Running; HTTP 200 on preview |
| Home screen | Renders scenario picker (3 scenarios) |
| Console errors | None on home load |
| Mobile APK | Present (`releases/SMSTS-CDM-Planner-debug.apk`) |
| Netlify config | Present |

## 2. Architecture (what exists)

| Layer | Path | Role |
| --- | --- | --- |
| Screens | `src/components/AppScreens.tsx` | home → briefing → play → report |
| Phases | `src/components/PhasePanels.tsx` | Phase 1–4 UI |
| Site plan | `src/components/SiteCanvas.tsx` | Grid canvas, place/drag/rotate tiles |
| Regs UI | `src/components/RegChecklist.tsx` | Live Regs 16–35 checklist + score preview |
| Data | `src/lib/cdm-data.ts` | 3 scenarios, ~33 placeables, emergencies, REGS |
| Scoring | `src/lib/scoring.ts` | Layout 35 / RAMS 25 / Just 20 / Seq 10 / Emerg 10; pass ≥80 |
| State | `src/store/game-store.ts` | Zustand + `persist` (localStorage) |
| Auth/DB | `src/lib/auth/*`, `src/lib/db.ts` | Scaffold only; game is client-side |
| Mobile | Capacitor `android/` `ios/` + `src/mobile-main.tsx` | SPA wrap of same UI |

## 3. Site-planning tools (current)

| Function | Status | Notes |
| --- | --- | --- |
| Place palette items | **Working** | Tap type, click grid |
| Drag move | **Working** | Pointer drag |
| Rotate 0/90 | **Working** | Button |
| Delete selected | **Working** | |
| Zoom in/out | **Working** | Scale 0.7–1.6 |
| Block locked zones | **Working** | Building/road/public/water |
| Category filters | **Working** | |
| Establishment starter kit | **Working** | Auto-places welfare/perimeter |
| Main works starter kit | **Working** | TW / crane / services |
| Draw freehand boundary | **Missing** | Only tile placeables |
| Polyline roads | **Missing** | Single route tiles |
| Dimensions | **Missing** | Scale bar only |
| Fill/hatch zones | **Missing** | |
| Layers | **Missing** | |
| Undo/redo | **Missing** | |
| Properties panel | **Missing** | No editable object props |
| Snap / grid toggle | **Partial** | Implicit grid; no snap toggle |
| Export PDF/PNG | **Missing** | Report screen only |
| CAD tool groups | **Missing** | Flat palette |
| Critical spatial outcomes | **Partial** | Presence scoring, not proximity |

## 4. Scenarios (working)

1. **Urban infill** — occupied neighbours, basements, services  
2. **Highway** — live traffic, excavations, cofferdam option  
3. **Industrial** — plant, formwork, permits  

Each has locked zones, hazards, peak workforce, focus regs.

## 5. Scoring & outcomes (working)

- Presence-based layout scoring (required placeables, welfare, security, access, emergency, TW)  
- RAMS quality + hierarchy + TW register  
- Written justifications (keyword/length heuristics)  
- Sequencing (phase 1 confirm, TW register, H&S file)  
- Two random emergencies + keyword scoring  
- Gaps / strengths arrays + reg status matrix  
- **No** delayed programme/cost outcomes beyond final report  
- **No** critical spatial fail (e.g. welfare under crane radius)

## 6. Autosave & session

| Feature | Status |
| --- | --- |
| Zustand `persist` | **Working** — restores screen/items/rams on reload |
| Explicit save indicator | **Missing** |
| Undo stack | **Missing** |
| Revision history | **Missing** |
| Tutor reopen | **Missing** |

## 7. Database

- `db.ts` + PGlite for auth scaffold — **not used by game state**  
- Game state is localStorage only  
- No multi-user course seats in runtime

## 8. Responsive behaviour

| Viewport | Status |
| --- | --- |
| Desktop | Full two-column phase layout |
| Tablet | Stacks; canvas scrollable |
| Mobile | Usable but palette cramped; no dedicated mobile placement mode |
| APK | Same SPA in WebView |

## 9. Preserve during redesign (non-negotiable)

1. Three scenarios + locked zone maps  
2. Four-phase flow (establishment → RAMS → layout → emergencies)  
3. Scoring weights & 80% pass  
4. RAMS forms, justifications, TW register, emergency responses  
5. Starter kits  
6. Reg checklist  
7. Report screen structure  
8. localStorage recovery of in-progress sessions  
9. Mobile SPA entry + Capacitor projects  
10. Temporary Works Consulting design referral CTA (to add, not remove)

## 10. Gaps driving CAD upgrade

Primary gap: site plan is **tile-stamp only**, not a construction planning drawing environment. Delegates cannot draw boundaries, dimension routes, fill zones, or inspect object properties — which is the core SMSTS paper exercise digitisation need.
