# Scoring and Outcome Audit

## Mapping table

| Current Feature | Current Trigger | Current Outcome | Retain/Revise/Remove | New CAD Tool Link | Test Required |
| --- | --- | --- | --- | --- | --- |
| Required placeables | Type present on map | Layout pts; gaps if missing | **Retain** | Place / stamp tools | Yes |
| Welfare suite | toilet+canteen+first-aid+induction | +3 layout; strength | **Retain** | Welfare group | Yes |
| Perimeter security | ≥4 hoarding + gate | +3 layout | **Revise** — also accept drawn boundary polyline length | Hoarding polyline | Yes |
| Ped/vehicle routes | ped-route + vehicle-route tiles | +3 layout | **Revise** — accept drawn routes | Road tools | Yes |
| Emergency layout | assembly+fire+emerg-route | +3 layout | **Retain** | Signs + emergency placeables | Yes |
| TW elements | exc-support/propping/formwork | +2 layout | **Revise** — platforms/excavations count | Bases + excavations | Yes |
| Services mark | service-mark tile | +1 layout | **Retain** | Signs / services | Yes |
| RAMS count/quality | Included hazards + text | RAMS pts | **Retain** | — | Yes |
| TW register | Checkbox | RAMS+seq | **Retain** | TW props panel | Yes |
| Justifications | Free text | Just pts | **Retain** + per-object justifications feed | Properties Evidence tab | Yes |
| Phase 1 complete | Checkbox | Seq pts | **Retain** | — | Yes |
| H&S file notes | Text | Seq pts | **Retain** | — | Yes |
| Emergency procedures | Text | Emerg pts | **Retain** | — | Yes |
| Emergency responses | Keyword match | Emerg pts | **Retain** | — | Yes |
| Spatial critical fails | None | None | **Add** | Outcome engine | Yes |
| Delayed consequences | None | None | **Add** (educational messages) | Outcome engine | Yes |
| TW design referral | None | None | **Add** | Properties Safety tab | Yes |
| 80% pass | Total ≥80 | Pass/Fail | **Retain** | — | Yes |
| Critical fail override | None | — | **Add** — critical fails cap pass | Outcome engine | Yes |

## New outcome classes

Outstanding · Good · Acceptable · Incomplete · Poor · Unsafe · Critical Failure  

## Critical failures (new)

- Welfare / induction inside crane operating radius  
- Pedestrian route through uncontrolled plant area  
- Emergency access blocked by storage/plant  
- Deep excavation without edge protection note  
- Spoil / plant at excavation edge  
- No public protection on urban scenario  
- Fuel store adjacent fire point without control note  
- TW load item without design/permit acknowledgement  

Critical failures: immediate warning, decision event log, tutor review flag, prevent clean pass unless corrected.
