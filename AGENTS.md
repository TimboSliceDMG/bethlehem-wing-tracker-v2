# Bethlehem Wing Tracker V2 - Agent Context

## Architecture
- `src/types/wing.ts` - Strict TypeScript types for WingSpot, CommunityReview, WingNightDay, FilterState
- `src/data/config.ts` - Centralized `APP_CONFIG` constants (map defaults, rating weights, animation timings)
- `src/data/seedSpots.ts` - Curated Bethlehem, PA / Lehigh Valley wing spot dataset with real pricing & wing night specials
- `src/hooks/useWingTracker.ts` - State, filtering, sorting, localStorage persistence, and ZIP lookup via `/api/places` (`/.netlify/functions/places`)
- `src/hooks/useSoundEffects.ts` - Procedural Web Audio API feedback with pitch jitter and mute toggle
- `src/components/ui/` - Modular HUD, filter bar, spot cards, interactive Leaflet map, detail & community rating modal
- `netlify/functions/places.mjs` - Hardened Google Places API (New) Text Search Pro SKU proxy with Netlify Durable CDN caching
- `netlify/functions/enrich.mjs` - Hardened Gemini Search Grounding menu & wing night enricher
- `scripts/db-seed.mjs` & `scripts/db-reset.mjs` - Repeatable local SQLite (`./data/local.db`) setup using Node 24 built-in `node:sqlite`

## Agent Update Log
- **2026-12-21:** Scaffolded Bethlehem Wing Tracker V2 on React 19, TypeScript, Vite, Tailwind v4, Leaflet, GSAP, Web Audio, hardened Netlify Functions, and local SQLite seed/reset scripts.
