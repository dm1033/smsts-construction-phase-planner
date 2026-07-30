# SMSTS Construction Phase Plan (CPP) Educational Game

**SimCity-style 2D training simulator** for UK **CDM 2015** construction phase planning — aligned with CITB SMSTS learning outcomes, HSE **L153**, **HSG150** site set-up, and CDM Part 4 (Regs 16–35).

Act as **Principal Contractor**: plan three scenarios, complete four phases (establishment, RAMS, layout, emergencies), justify decisions, and score **≥ 80%** to pass. Default assessment window: **4 hours** (training mode: 45 minutes).

## Live features

| Phase | What you do |
| --- | --- |
| **1 – Site establishment** | Place perimeter, welfare (Schedule 2 / HSG150), ped/vehicle segregation, induction, fire & assembly |
| **2 – RAMS** | Risk assessments & method statements with hierarchy of control / SFARP justifications |
| **3 – Part 4 layout** | Drag-and-drop plan view for Regs 16–35 (traffic, excavations, TW, emergency routes, lighting…) |
| **4 – Emergencies** | Two random incidents — structured response scored against procedure |

**Pass mark:** 80% overall (layout, RAMS, justifications, emergency response).

## Deploy on Netlify

This repo is configured for **Netlify** via [`netlify.toml`](./netlify.toml).

### One-click / UI

1. [Netlify](https://app.netlify.com) → **Add new site** → **Import an existing project**
2. Connect GitHub → select **`dm1033/smsts-construction-phase-planner`**
3. Build settings are read from `netlify.toml`:
   - **Build command:** `npm run build:netlify`
   - **Publish directory:** `dist`
   - **Node:** 22
4. Deploy site

### CLI

```bash
npm install
npm run build:netlify   # Netlify CI sets NITRO_PRESET=netlify
npx netlify deploy --prod --dir=dist
```

Or link the repo once:

```bash
npx netlify init
npx netlify deploy --build --prod
```

No environment variables are required for the core training game (client-side state + localStorage).

### Build speed (Netlify)

| Optimisation | Effect |
| --- | --- |
| `build:netlify` | Vite/Nitro only — skips DB migrate |
| `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` | Avoids multi‑hundred‑MB browser download |
| `.npmrc` prefer-offline / no audit/fund | Faster `npm ci` |
| Vite `sourcemap: false` + no size report | Shorter compile step |
| Lockfile committed | Deterministic, cache-friendly installs |

First build is cold (full install). Subsequent deploys reuse Netlify’s npm cache.

## Local development

```bash
npm install
npm run dev      # http://localhost:8080
npm run build    # production build (+ optional migrate)
npm run typecheck
```

## Stack

- React 19 · TypeScript · Vite 8  
- TanStack Start / Router  
- Tailwind CSS v4  
- Zustand (game state)  
- HTML5 Canvas (2D site plan)  
- Nitro (Netlify / Vercel presets)

## Training alignment (not a legal substitute)

| Reference | Use in game |
| --- | --- |
| CDM 2015 Part 4 (Regs 16–35) | Layout checklist & scoring |
| CDM Schedule 2 | Welfare requirements |
| L153 (Managing H&S in construction) | CPP structure, PC duties |
| HSG150 §2 Setting up the site | Establishment phase standards |
| CIS80 | Simple CPP thinking |
| BS 5975 | Temporary works awareness |

This is an **educational / assessment simulation**. Always follow current HSE guidance and competent advice on live projects.

## Licence

Educational use. HSE publication names are referenced for training alignment only; no HSE endorsement is claimed.

## Android & iOS

Capacitor hybrid builds ship the same training game offline on tablets and phones.

| | |
| --- | --- |
| **Android APK** | `releases/SMSTS-CDM-Planner-debug.apk` — rebuild with `npm run apk:debug` |
| **iOS** | `ios/` Xcode project — open on a **Mac**, sign, archive to IPA |
| **Docs** | [MOBILE.md](./MOBILE.md) |

```bash
npm run build:mobile   # static SPA → mobile-www/
npm run cap:sync       # copy into android/ + ios/
npm run apk:debug      # Gradle debug APK → releases/
```
