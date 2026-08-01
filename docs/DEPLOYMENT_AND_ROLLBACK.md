# Deployment and Rollback

## Deploy (web)

```bash
npm run build:netlify
# Netlify publish: dist
```

Or connect GitHub repo `smsts-construction-phase-planner` to Netlify (see `netlify.toml`).

## Deploy (Android)

```bash
npm run apk:debug
# → releases/SMSTS-CDM-Planner-debug.apk
```

## Branch

Feature work lives on:

`grok/cad-style-construction-site-planner`

Do not merge without human review (per project instruction).

## Rollback

```bash
git checkout main
# or revert merge commit
git revert <sha>
```

Client state:

```js
localStorage.removeItem('cdm-site-planner-v3')
localStorage.removeItem('cdm-site-planner-v2') // legacy
```

## Database

No schema migration for game state (client-only). Auth/PGlite scaffold unchanged.
