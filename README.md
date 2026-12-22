# Bethlehem Wing Tracker V2

Modern modular PWA for discovering chicken wing spots, comparing price-per-wing value, tracking weekly Wing Night deals, and scoring spots on **Crispiness**, **Sauce & Heat**, and **Value** across Bethlehem, PA and any US ZIP code.

## Tech Stack
- **Frontend:** React 19, TypeScript (strict), Vite, Tailwind CSS v4 (`@tailwindcss/vite`)
- **Map & Motion:** Leaflet (npm), GSAP (`useGSAP()`), Lucide icons, Web Audio API procedural SFX
- **Serverless Backend:** Netlify Functions (`netlify/functions/places.mjs`, `netlify/functions/enrich.mjs`)
- **Local Testing Database:** SQLite (`./data/local.db`) seeded via Node 24 built-in `node:sqlite`

## Key Technical Highlights
- **Hardened Serverless Proxy:** Strict exact-origin validation, input bounds checking, whitelisted payloads, header-based Gemini API key auth, and sanitized error responses.
- **API & Netlify Credit Protection:** Minimal Google Places Text Search Pro SKU `FieldMask` paired with **Netlify Durable CDN Caching** (`Netlify-CDN-Cache-Control: public, durable, s-maxage=3600, stale-while-revalidate=86400`).
- **3-Pillar Community Scoring:** Weighted Wing Score blending Crispiness (40%), Sauce & Heat (35%), and Value (25%) with instant `localStorage` persistence and SQLite local seeding.

## Local Setup
```bash
npm install
npm run db:seed
npm run dev
```

For full Netlify Functions emulation with server-side environment variables (`GOOGLE_PLACES_API_KEY`, `GEMINI_API_KEY`):
```bash
netlify dev
```
