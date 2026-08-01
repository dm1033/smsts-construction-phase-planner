# Improvement Backlog

## Sprint 0 — Audit (done)

- [x] Run app, document CURRENT_BUILD_AUDIT.md  
- [x] CURRENT_BUILD_OUTCOMES.md  
- [x] Feature register, CAD requirements, scoring audit  
- [x] Branch `grok/cad-style-construction-site-planner`  

## Sprint 1 — CAD workspace shell (done)

- [x] Command bar  
- [x] Left tool palette (grouped)  
- [x] Enhanced canvas (snap, grid, pan, multi-tool)  
- [x] Properties / Safety panel  
- [x] Status bar  
- [x] Layers  
- [x] Undo / redo  
- [x] Dimensions tool  
- [x] Zone fill tool  
- [x] Polyline boundary / road / hoarding  
- [x] Excavation + base props  
- [x] Outcome engine + critical fails  
- [x] TW design CTA  
- [x] Export PNG / JSON / print plan  
- [x] Autosave status indicator  
- [x] Integrate scoring extensions  
- [x] Wire Phase 1 & 3 to CAD workspace  
- [x] Preserve RAMS / emergencies / report  

## Sprint 2 — CAD depth (this delivery)

- [x] Expanded tool catalogue (boundaries, roads, bases, plant, signs, welfare)  
- [x] Crane operating radius overlay + editable radius  
- [x] Background site-plan image import + opacity + lock  
- [x] Layer lock controls  
- [x] Help dialog + expanded keyboard shortcuts  
- [x] Delayed programme / environment outcomes  
- [x] Fuel vs ignition critical spatial fail  
- [x] Route-through-excavation critical fail  
- [x] One-way route direction arrows  
- [x] Mobile catalogue / plan / props tabs  

## Sprint 3 — Remaining polish

- [ ] True PDF via dedicated library (print/PDF still browser print + PNG)  
- [ ] Tutor override UI for critical fails  
- [ ] Full Playwright suite for every toolbar button  
- [ ] Seat codes / multi-tenant  
- [ ] Scale calibration for imported background images  
- [ ] Group / ungroup selection sets  

## Rollback

```bash
git checkout main
# or
git revert <cad-merge-commit>
```

localStorage key: `cdm-site-planner-v3` (zustand persist) — clear if schema breaks:

```js
localStorage.removeItem('cdm-site-planner-v3')
```
