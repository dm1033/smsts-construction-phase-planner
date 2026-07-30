# Product & sales roadmap  
## SMSTS Construction Phase Planner (digital CPP exercise)

**Positioning:** Replace paper flipchart / sketch “construction phase planning” exercises on SMSTS (and related) courses with a **scored, browser-based site planner**. Every delegate sees the same constraints, produces a plan against CDM 2015 Part 4 (Regs 16–35), RAMS, and emergencies — trainers get consistent marking.

**Not legal advice / not a substitute for a real Construction Phase Plan.** Training & assessment aid only.

---

## 1. Why this sells with every SMSTS course

| Paper today | Digital product |
| --- | --- |
| Uneven quality; hard to mark fairly | Fixed scenarios + objective scoring (80% pass) |
| Hard to run online / hybrid | Works in browser; same for classroom and remote |
| Weak Part 4 coverage | Live Regs 16–35 checklist + gap report |
| No timed pressure | 4h assessment / 45m training timer |
| No emergency drill | Two random emergencies, keyword-scored |

**Buyer:** Approved training organisations (ATOs), in-house CITB centres, large contractors’ academies, colleges.  
**User:** SMSTS / SSSTS / Temporary Works Coordinator / PC awareness delegates.  
**Champion:** Course director / lead tutor who currently runs the “draw the site” session.

---

## 2. Packaging (what you sell)

### SKU A — **Course seat licence** (primary)
- Price model: **£X per delegate seat** bundled into SMSTS course fee  
- One attempt (or N attempts) per seat, scenario set locked for that course date  
- Trainer dashboard: cohort pass rate, average scores, common gaps  
- **Target:** included in **every** SMSTS booking (“digital CPP lab included”)

### SKU B — **Centre annual licence**
- Unlimited seats for one ATO / site for 12 months  
- Custom logo, 3 default scenarios + optional custom scenario pack  
- LMS / SCORM or LTI launch (Phase 2)  
- **Target:** multi-course centres that want predictable cost

### SKU C — **Enterprise / contractor academy**
- SSO, private scenarios (real project-like PCI packs, anonymised)  
- Export PDF “trainee CPP evidence” pack for competence records  
- API / LMS integration, SLA, white-label domain

### Optional add-ons
- Extra scenario packs (rail, utilities, housebuilder, demolition)  
- Temporary Works deep-dive module (BS 5975 process map)  
- SSSTS shorter exercise (same engine, lighter content)  
- Tutor “marking override” + free-text feedback  

---

## 3. Competitive / pricing sketch (illustrative)

| | Seat | Centre annual | Enterprise |
| --- | --- | --- | --- |
| List | £12–25 / seat | £2.5k–6k / yr | Custom |
| Bundle into SMSTS | +£15–40 on course fee (margin shared) | — | — |
| Gross margin target | >85% SaaS after year 1 | >80% | 70%+ |

**Rule of thumb:** If SMSTS list is ~£300–500, a **£15–25 digital lab** is easy to swallow when it **replaces a half-day of inconsistent paper marking**.

Pilot offer: first 5 ATOs — free for one cohort in exchange for case study + logo.

---

## 4. Product maturity roadmap

### Now — **MVP (sellable pilot)** ✅ in progress
- [x] 3 scenarios (urban / highway / industrial)  
- [x] 4 phases: establishment, RAMS, Part 4 layout, emergencies  
- [x] Canvas site plan + placeables + scoring ≥80%  
- [x] Bright “site city-builder” visual language (original art direction)  
- [x] Netlify-ready web deploy  
- [ ] Tutor PDF export of score + reg gaps  
- [ ] Seat code / access key gate (no open public free-for-all for paid courses)  
- [ ] Simple admin: create course, generate N seat codes  

**Pilot exit criteria:** 3 ATOs, ≥150 delegates, ≥4.0/5 tutor satisfaction, pass-rate data usable in marketing.

### Phase 1 — **Course product (0–3 months)** — *sell with every SMSTS*
1. **Access control:** seat codes, course date, expiry  
2. **Trainer console:** roster, live progress, force-submit, reissue seat  
3. **Evidence pack PDF:** scenario brief, layout snapshot, RAMS text, score breakdown, reg matrix  
4. **Branding:** ATO logo + colours on home + report  
5. **Content pack v1:** tutor guide (how to run the 2–4h session), marking policy, appeals note  
6. **Commercial:** Stripe / invoice, T&Cs, DPA, accessibility statement (WCAG 2.2 AA path)  
7. **Support:** help@ + 48h SLA for centres  

### Phase 2 — **Scale (3–9 months)**
1. LMS: SCORM 1.2 / LTI 1.3 deep link  
2. Scenario builder (tutor uploads constraints → generates locked zones)  
3. More packs: housebuilding, demolition, rail possessions, basements  
4. Analytics: weak regs nationally (anonymised) — content for tutor webinars  
5. Mobile polish (tablet-first classroom)  
6. Optional proctoring lite (fullscreen + idle warnings) for remote SMSTS  

### Phase 3 — **Platform (9–18 months)**
1. Full competence portfolio: SSSTS, SMSTS refresher, TW awareness  
2. Contractor enterprise library (private PCI-based scenarios)  
3. Multilingual if exporting beyond UK  
4. Partner channel: CITB-related bookshops / course marketplaces  

---

## 5. Go-to-market (sell into “every course”)

### Channel sequence
1. **Direct to ATOs** you already know (warm intros)  
2. **LinkedIn + CITB / CONIAC / safety networks** — “replace the flipchart” message  
3. **Reseller / white-label** with large national trainers  
4. **Conference demos** (Safety & Health Expo, sector shows)  

### Sales motion (30-minute close)
1. Pain: “How do you mark the CPP drawing fairly online?”  
2. Demo: 4 minutes on Urban Infill scenario → score report  
3. Bundle: seat price vs time saved marking  
4. Pilot: one cohort free / discounted  
5. Convert: annual centre licence or seat draw-down pack  

### Messaging pillars
- **Fairness** — same brief, same rubric  
- **Clarity** — Part 4 becomes spatial, not abstract  
- **Hybrid-ready** — classroom, remote, blended  
- **Evidence** — PDF for quality audit / EQA  

---

## 6. Delivery model for a live SMSTS day

| Time | Activity |
| --- | --- |
| 0:00–0:15 | Login, seat code, briefing video (5 min) |
| 0:15–0:30 | PCI / constraints walkthrough (tutor) |
| 0:30–2:30 | Phases 1–3 (plan + RAMS + layout) |
| 2:30–3:15 | Phase 4 emergencies + submit |
| 3:15–3:45 | Auto scores; tutor-led debrief on top 5 gaps |
| After | PDF evidence emailed / downloaded |

Training mode (45 min) for short courses or taster sessions.

---

## 7. Risks & compliance

| Risk | Mitigation |
| --- | --- |
| Seen as “game not serious” | Brand as **lab / assessment simulator**; CITB-aligned language; no cartoon IP |
| Copyright / third-party game look | **Original** bright city-builder art; never EA/SimCity assets or names |
| Out-of-date regs | Annual content review against HSE / L153; version stamp on reports |
| Accessibility | Keyboard paths, contrast, captions on any video |
| Data protection | UK GDPR; seat PII minimised; retention policy |
| Over-claiming | Disclaimer: training aid only |

---

## 8. Success metrics (first 12 months)

| Metric | Target |
| --- | --- |
| Paying ATOs | 15 |
| Seats consumed | 5,000+ |
| Attach rate (“sold with course”) | ≥60% of pilot ATO SMSTS runs |
| Tutor NPS | ≥40 |
| Mean score improvement after debrief retry | +8 points |
| Support tickets / 100 seats | <5 |

---

## 9. Immediate build backlog (engineering)

Priority for a **sellable** pilot:

1. Seat-code gate + course entity  
2. Report PDF (layout screenshot + scores + reg matrix)  
3. Trainer roster CSV import  
4. Scenario content freeze + version id on certificate line  
5. Production monitoring + backup  
6. Accessibility pass on core flows  
7. Pricing page + checkout (or invoice-only for v1)  

Visual / engagement (this release):

- Bright grass map, chunky placeable “blocks”, sunny UI  
- Scenario cards as product hero  
- Clear SMSTS value props on home  

---

## 10. One-line pitch

> **“Every SMSTS delegate leaves with a scored digital Construction Phase Plan lab — not a photo of a flipchart.”**

---

*Document owner: product. Update when packaging or pricing changes.*
