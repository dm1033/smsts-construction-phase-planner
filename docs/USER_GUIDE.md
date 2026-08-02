# User Guide — Construction Phase Planning Challenge

## What this is

An SMSTS / CDM 2015 educational planner. You act as **Principal Contractor**: establish the site, write RAMS, draw a construction phase plan with CAD-style tools, then respond to emergencies.

- **Pass mark:** 80%  
- **Critical spatial failures** (for example welfare inside a crane operating radius, blocked emergency access) **block a clean pass** until corrected  
- This is **training only** — it does not replace a formal Construction Phase Plan or Temporary Works design  

---

## Demonstration for new users

On the home screen:

| Button | Purpose |
| --- | --- |
| **Watch demonstration** | 10-step product walkthrough (use for sales / induction) |
| **Detailed instructions** | Expandable how-to for every stage |
| **Guided practice** | Opens Urban scenario with 45-minute timer and on-screen **Coach** tips |

During play, toggle **Coach** in the top bar for phase-specific tips.

A full sales/tutor script lives in [DEMONSTRATION_GUIDE.md](./DEMONSTRATION_GUIDE.md).

---

## Quick start (delegates)

1. Optionally enable **Training timer (45 min)**.  
2. Choose a scenario → **Open briefing**.  
3. Read constraints → **Enter site · start clock**.  
4. Complete four stages in order (tabs at the top).  
5. **Submit** for a scored debrief. Export PNG/JSON if you need a record.

### Scenarios

| Scenario | Typical focus |
| --- | --- |
| Urban high-rise residential | Public interface, basements, services, neighbours |
| Highway works | Live traffic, excavations, deliveries |
| Industrial plant upgrade | Plant, formwork, permits, lifting |

---

## The four stages

### Stage 1 — Site establishment & logistics

**Goal:** Welfare, perimeter security, safe access/egress and induction **before** groundworks.

1. Click **Place establishment starter kit** (optional fast start).  
2. Improve the plan with CAD tools (see below).  
3. Write short justifications where prompted (perimeter, access).  
4. Tick the confirmation checkbox → **Continue to RAMS**.

Checklist mindset:

- Continuous hoarding / controlled gates (Reg 18)  
- Schedule 2 welfare suite  
- Segregated pedestrian vs vehicle routes (Regs 17, 27, 28)  
- Assembly, fire point, emergency access starting points  

### Stage 2 — RAMS

**Goal:** Proportionate risk assessment and method statements.

1. **Include** at least four significant hazards.  
2. For each: who is harmed, likelihood/severity, **hierarchy of controls**, method steps, residual risk, regulation references, monitoring.  
3. Prefer elimination / engineering controls over PPE-only.  
4. Reference Temporary Works / BS 5975 and permit-to-load thinking where plant or excavations appear.  
5. Complete written justifications (including TW approach).  
6. Continue to Stage 3 when ready.

### Stage 3 — Construction phase site layout

**Goal:** Main works layout with Temporary Works awareness and clear logistics.

1. Place **main works kit** and/or draw excavations, bases, storage, plant.  
2. Watch the **outcomes strip** and fix critical/unsafe warnings.  
3. Toggle **Radius** to review indicative crane envelopes.  
4. On TW-flagged items, open **Safety** → acknowledge design/permit need (link to professional design support).  
5. Add **dimensions** on key clearances.  
6. Continue to emergencies when the layout is competent.

### Stage 4 — Emergencies & close-out

**Goal:** Respond under time pressure and close the plan.

1. Two emergencies are injected (scenario-relevant).  
2. Write **actions** and **justification** for each; tick if you updated the layout.  
3. Complete emergency procedures and health & safety file notes.  
4. **Submit** for scoring.

---

## CAD site plan workspace

### Screen layout

| Region | Contents |
| --- | --- |
| Command bar | Undo/redo, select, delete, duplicate, zoom, grid, snap, units, radius, export, help, submit |
| Left palette | Tool groups + object catalogue |
| Canvas | Site grid (1 cell = 1 m), locked constraints, north arrow, scale |
| Right panel | Properties / Safety / Evidence / Outcome / Comments + layers + background image |
| Status bar | Cursor, tool, snap, selection, completeness, warnings, save state |

On phones/tablets use tabs: **Catalogue · Plan · Props**.

### How to draw

| Action | How |
| --- | --- |
| Polyline (boundary, hoarding, road, walkway, emergency access) | Select tool → click points → **Enter**, double-click, or **Finish line** |
| Rectangle (bases, excavations, platforms, hatch zones) | Click corner A, then corner B |
| Dimension | Click start, click end (switch m/mm on command bar) |
| Stamp (signs, welfare, plant, catalogue) | Select tool → single click on plan |
| Move | Select tool (V), drag object |
| Multi-select | Multi-Select tool or Shift+click |
| Lock object | Properties checkbox or Lock tool |
| Background plan | Properties panel when nothing selected → choose image |

### Tool groups (summary)

1. **Select and Edit** — select, multi-select, move, rotate, delete, undo/redo, copy, lock/unlock  
2. **Boundaries and Hoardings** — site boundary, timber/steel/heras/security, gates  
3. **Roads and Routes** — temp/haul roads, one-way/two-way, delivery & emergency, walkways, crossings, parking, wheel wash  
4. **Bases and Platforms** — welfare/crane/scaffold bases, piling mat, MEWP/working platforms, laydown, washout, fuel  
5. **Excavations** — open dig, trench, basement, trench box, spoil, edge protection, exclusion  
6. **Traffic and Safety Signs** — entrance, PPE, services, fire, assembly, TW permit, etc.  
7. **Welfare and Facilities** — office, toilets, canteen, drying, first aid, induction, compound, lighting  
8. **Plant, Lifting and TW** — crane, banksman, scaffold, formwork, propping, cofferdam, plant park  
9. **Drawing and Annotation** — line, rect, hatch zone, dimension, measure, text note  

### Shortcuts

| Key | Action |
| --- | --- |
| V | Select |
| M | Move |
| D | Dimension |
| Z | Hatch zone |
| R | Rotate selected |
| G | Toggle grid |
| S | Toggle snap |
| Del / Backspace | Delete selected |
| Ctrl/Cmd+Z | Undo |
| Ctrl/Cmd+Y or Shift+Ctrl+Z | Redo |
| Ctrl/Cmd+D | Duplicate |
| Esc | Cancel draft / return to select |
| ? | Help overlay |
| Enter | Finish polyline |

### Temporary works notice

Crane bases, piling mats, scaffold bases, formwork, propping and similar items show:

**Professional Temporary Works Design Likely to Be Required**

with a link to professional design support. Acknowledge design/permit in the Safety tab.  
**The app does not perform structural design or verification.**

### Outcomes engine (examples)

- Welfare inside crane radius → **critical**  
- Emergency route blocked by plant/storage → **critical**  
- Deep excavation without edge protection thinking → **critical**  
- Pedestrian route through plant → **unsafe**  
- Vehicle/pedestrian conflict without crossing → **poor**  
- Spoil too close to dig → **unsafe**  
- Fuel near ignition → **critical**  
- Delayed: programme/environment consequences from early choices  

### Export

- **PNG** — plan image  
- **JSON** — project data for tutor review  
- **Print/PDF** — browser print dialog  

Progress is **autosaved** in this browser (local storage).

---

## Scoring

| Domain | Max points |
| --- | --- |
| Layout / CDM Part 4 | 35 |
| RAMS quality | 25 |
| Written justifications | 20 |
| Sequencing / TW process | 10 |
| Emergency response | 10 |
| **Total** | **100** |

**Pass:** total ≥ 80 **and** no blocking critical spatial failures.

The debrief shows strengths, gaps, regulation status and planning outcomes for tutor discussion.

---

## Tips for a strong score

1. Use the establishment kit, then **improve** it with drawn hoarding and routes.  
2. Keep **welfare outside** lifting radii and plant areas.  
3. **Segregate** pedestrians and vehicles; add crossings where they meet.  
4. Keep **emergency access** clear.  
5. **Dimension** key clearances; justify important placements.  
6. Write RAMS with real method steps and hierarchy — not PPE-only.  
7. Acknowledge **TW design** where flagged.  
8. Fix red critical warnings **before** submit.  

---

## Accessibility & devices

- Large click targets on tools; keyboard shortcuts for common actions  
- Layer colours + hatch patterns (not colour-only)  
- Mobile: use Catalogue for stamps, Plan for canvas, Props for properties  
- Prefer laptop for full CAD drawing in class  

---

## Support wording for tutors

> Educational simulation of construction phase planning under CDM 2015.  
> Does not constitute a Construction Phase Plan, Temporary Works design, or legal advice.  
> Critical failures and scores are teaching signals — tutors remain responsible for assessment judgements on formal courses.  
