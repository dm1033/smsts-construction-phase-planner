# CAD Tool Requirements (Original Construction Planner)

**IP note:** Inspired by general CAD *usability principles* only. No Autodesk branding, icons, menus, trade dress, or code.

## Workspace chrome

1. **Top command bar** — scenario, phase, save status, undo/redo, select/delete, zoom, grid/snap, units, help, submit  
2. **Left palette** — expandable groups A–I (select, boundaries, roads, bases, excavations, signs, welfare, plant/TW, draw/annotate)  
3. **Central canvas** — grid, snap, pan, zoom, selection, handles  
4. **Right panel** — Properties / Safety / Evidence / Outcome / Comments  
5. **Bottom status** — cursor, scale, snap, selection, layer, completeness, warnings, score, autosave  

## Tool behaviour (minimum viable professional)

| Tool class | Draw mode | Default props | Warnings |
| --- | --- | --- | --- |
| Boundary / hoarding | Polyline or segment | height, material, public side | Incomplete boundary; gate into public |
| Road / route | Polyline | width, direction, surface | Ped/vehicle conflict; width vs plant |
| Zone fill | Rectangle / polygon | category, hatch, opacity | Zone over excavation without control |
| Excavation | Rectangle | L×W×D, support, edge prot. | Spoil close; no edge protection |
| Base / platform | Rectangle | thickness, load, plant | TW design likely required |
| Sign | Point | type, orientation | Sign without segregation |
| Placeable (existing) | Point stamp | type catalogue | Existing scoring rules |
| Dimension | 2-point | mm/m | — |
| Select/move/rotate | Click / drag | — | — |

## Layers (default)

Base Drawing · Site Boundary · Hoardings · Roads · Pedestrian · Welfare · Storage · Excavations · Temporary Works · Lifting · Fire & Emergency · Environmental · Dimensions · Signage · Annotations · Hazards  

## Accessibility

- ≥44px touch targets on primary tools  
- Tooltips + aria-labels  
- Patterns not colour-only for zones  
- Reduced-motion respect  
- Keyboard: V select, Del delete, Ctrl+Z/Y undo/redo, Esc cancel  

## Professional design escalation

Items likely needing TW design show banner + CTA → https://www.temporaryworksconsulting.com  
Game never claims structural adequacy.
