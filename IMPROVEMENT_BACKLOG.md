# Improvement Backlog

## Sprint 0 — Audit (done in branch start)

- [x] Run app, document CURRENT_BUILD_AUDIT.md  
- [x] CURRENT_BUILD_OUTCOMES.md  
- [x] Feature register, CAD requirements, scoring audit  
- [x] Branch `grok/cad-style-construction-site-planner`  

## Sprint 1 — CAD workspace shell (this delivery)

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

## Sprint 2 — Polish

- [ ] Background image import + scale calibration  
- [ ] True PDF via dedicated library  
- [ ] Tutor override UI  
- [ ] Full keyboard shortcut suite  
- [ ] Mobile catalogue-first mode  
- [ ] Automated Playwright suite for every tool  
- [ ] Seat codes / multi-tenant  

## Rollback

```bash
git checkout main
# or
git revert <cad-merge-commit>
```

localStorage key: `smsts-cpp-game` (zustand persist) — clear if schema breaks:

```js
localStorage.removeItem('smsts-cpp-game')
```
