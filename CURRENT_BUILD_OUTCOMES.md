# Current Build Outcomes Report

## What the build already achieves

- Full SMSTS-aligned **4-phase** Construction Phase Plan exercise  
- **SimCity-style** bright 2D grid site plan with placeable CDM elements  
- Live **Regs 16–35** checklist feedback  
- **RAMS** editor with hierarchy of control  
- Written **justifications** (SFARP language scoring)  
- **Two injected emergencies** with structured response  
- **80% pass** threshold with breakdown report  
- Training (45 min) / assessment (4 h) timers  
- **localStorage** session persistence  
- Netlify web + Android debug APK packaging  

## What delegate actions currently affect

| Action | Effect |
| --- | --- |
| Place required tiles | Layout score ↑; reg checklist ticks |
| Place welfare suite | Schedule 2 strength; layout +3 |
| Place ≥4 hoarding + gate | Reg 18 security strength |
| Ped + vehicle routes | Regs 17/27/28 strength |
| Assembly + fire + emerg route | Regs 30–32 strength |
| TW elements (exc-support etc.) | Reg 19 strength |
| Complete Phase 1 checkbox | Sequencing points |
| Fill RAMS (≥4 hazards) | RAMS score |
| TW register checkbox | RAMS + sequencing |
| Justification text quality | Justification score |
| Emergency response keywords | Emergency score |
| Starter kits | Bulk placement (still scored) |

## Scores presently generated

| Category | Max | Mechanism |
| --- | --- | --- |
| Layout / Part 4 | 35 | Required placeables + welfare/security/access/emergency/TW heuristics |
| RAMS quality | 25 | Hazard count, hierarchy, method text, TW reference |
| Justifications | 20 | Count + keyword/length quality |
| Sequencing / TW | 10 | Phase 1, TW register, H&S file notes |
| Emergency response | 10 | Procedures + 2 scenario emergencies |
| **Total** | **100** | Pass ≥ **80** |

Also: `gaps[]`, `strengths[]`, `regStatus[]` for report UI.

## Consequences currently shown

- Immediate: toast on blocked placement / kit place  
- Immediate: live score preview + reg checklist colours  
- On submit: Pass/Fail, category bars, strengths/gaps, reg matrix  
- **Not shown:** delayed programme slips, cost overruns, enforcement narratives, near-miss stories, multi-stage consequence chains  

## Reports produced

- On-screen **assessment report** only  
- No PDF, PNG plan export, JSON backup, or tutor review pack  

## Incomplete (must improve)

1. Spatial conflict detection (crane radius vs welfare, spoil vs edge, etc.)  
2. Drawing tools (boundary, road polylines, dimensions, hatch)  
3. Object properties & justifications per object  
4. Layers, undo/redo, save status indicator  
5. Critical failure classification  
6. Professional TW design escalation CTA  
7. Export pack  
8. Delayed educational outcomes  
9. Mobile simplified placement mode  

## Preserve during redesign

All scenario data, scoring formula structure (weights can be *extended* not gutted), phase flow, RAMS, emergencies, kits, persist middleware, and report categories.
