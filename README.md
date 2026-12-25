# Bethlehem Wing Tracker V2

Modern modular PWA for discovering chicken wing spots, comparing price-per-wing value, tracking weekly Wing Night deals, and scoring spots on **Crispiness**, **Sauce & Heat**, and **Value** across Bethlehem, PA and any US ZIP code.

**Live Demo:** [https://timboslicedmg.github.io/bethlehem-wing-tracker-v2/](https://timboslicedmg.github.io/bethlehem-wing-tracker-v2/)

## Tech Stack
- **Frontend:** React 19, TypeScript (strict), Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand, Zod
- **Testing & A11y:** Vitest + React Testing Library (`@testing-library/react`), Playwright + `@axe-core/playwright`
- **Map & Motion:** Leaflet (npm), GSAP (`useGSAP()`), Lucide icons, Web Audio API procedural SFX
- **Cloud Sync:** Supabase Postgres (`community_reviews` and `partner_spots` with Row Level Security and explicit Data API grants)
- **Serverless Proxy (Optional Netlify Mode):** Netlify Functions (`netlify/functions/places.mjs`, `netlify/functions/enrich.mjs`)
- **Local Testing Database:** SQLite (`./data/local.db`) seeded via Node 24 built-in `node:sqlite`
- **Hosting & CI/CD:** GitHub Pages via `.github/workflows/deploy.yml`

## Key Technical Highlights
- **3-Pillar Community Scoring & Live Cloud Sync:** Weighted Wing Score blending Crispiness (40%), Sauce & Heat (35%), and Value (25%), with instant `localStorage` persistence and shared Supabase Postgres review sync.
- **Rankings Board, Wing Passport & Wing Picker:** Top-3 podium leaderboard across 5 ranking categories, Saved/Visited Wing Passport tracking, and an animated "Tonight's Wing Picker" roulette modal.
- **Owner Dev Panel:** Hidden 5-tap logo gesture (`Ctrl+Shift+D`) for local spot curation, Verified Partner badges, Featured Deal banner controls, and JSON export.
- **Custom Spot Photography:** All 17 curated Bethlehem spots feature bespoke, optimized 960x540 food photography in `public/assets/spots/` (zero external image CDN dependencies).
- **Hardened Serverless Proxy & Quota Protection:** Minimal Google Places Text Search Pro SKU `FieldMask`, strict exact-origin validation, header-based Gemini API key auth, and Netlify Durable CDN caching (`Netlify-CDN-Cache-Control: public, durable, s-maxage=3600, stale-while-revalidate=86400`).

## Local Setup
```bash
npm install
npm run db:seed
npm run dev
```

## Verification & Testing
```bash
npm run typecheck   # tsc --noEmit
npm test            # Vitest unit, store, validation, and RTL component tests
npm run build       # tsc -b + Vite production bundle
npm run test:e2e    # Playwright smoke + axe-core accessibility scan
```

## Measured Results (Production Build & CI Suite)
| Metric | Value |
| --- | --- |
| Main JS chunk (`dist/assets/index-*.js`) | 643.97 kB raw / 197.51 kB gzip |
| CSS bundle (`dist/assets/index-*.css`) | 70.82 kB raw / 15.17 kB gzip |
| HTML entry (`dist/index.html`) | 0.70 kB raw / 0.41 kB gzip |
| Build time (`vite build`) | 3.37s |
| Unit & RTL tests (`vitest run`) | 16 passed (5 test files, 2.16s) |
| E2E & A11y smoke (`playwright test`) | 2 passed (2.8s, 0 serious/critical axe violations) |

For full Netlify Functions emulation with server-side environment variables (`GOOGLE_PLACES_API_KEY`, `GEMINI_API_KEY`):
```bash
netlify dev
```
