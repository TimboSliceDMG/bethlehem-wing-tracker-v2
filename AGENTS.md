# Bethlehem Wing Tracker V2 - Agent Context

## Architecture
- `src/types/wing.ts` - Strict TypeScript types for `WingSpot`, `CommunityReview`, `WingNightDay`, `FilterState`, `ViewMode`
- `src/data/config.ts` - Centralized `APP_CONFIG` constants (map defaults, rating weights, storage keys, animation timings)
- `src/data/seedSpots.ts` - Curated 17-spot Bethlehem, PA / Lehigh Valley wing spot dataset with real pricing and wing night specials
- `src/lib/supabase.ts` - Optional Supabase Postgres client (`fetchSharedReviews`, `publishSharedReview`) using trimmed `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
- `src/hooks/useWingTracker.ts` - State, filtering, sorting, Wing Passport (saved/visited), Dev Panel overrides, `localStorage` persistence, Supabase review sync, and ZIP lookup
- `src/hooks/useSoundEffects.ts` - Procedural Web Audio API feedback with pitch jitter and mute toggle
- `src/components/ui/` - Modular HUD (`HeaderBar`, `FilterBar`, `FeaturedDealBanner`, `SpotCard`, `WingMap`, `RankingsBoard`, `SpotDetailModal`, `WingSpinnerModal`, `DevPanelModal`)
- `supabase/migrations/20261222000000_init_wing_tracker.sql` - Postgres schema, RLS policies, and explicit `anon`/`authenticated` Data API grants for `community_reviews` and `partner_spots`
- `netlify/functions/places.mjs` - Hardened Google Places API (New) Text Search Pro SKU proxy with Netlify Durable CDN caching
- `netlify/functions/enrich.mjs` - Hardened Gemini Search Grounding menu and wing night enricher
- `scripts/db-seed.mjs` & `scripts/db-reset.mjs` - Repeatable local SQLite (`./data/local.db`) setup using Node 24 built-in `node:sqlite`
- `public/assets/spots/b-1.jpg` .. `b-17.jpg` - 17 bespoke, optimized 960x540 custom wing-spot editorial photos mapped by spot ID in `src/utils/spotImages.ts`
- `.github/workflows/deploy.yml` - Automated GitHub Pages build and deploy pipeline

## Verification & Grounding (Strict)
- **Anti-Hallucination & Grounding Check:** Always verify file paths, symbol names, exports, package versions, DB schemas, env vars, and external API signatures from actual files or tools before referencing them. Never claim a typecheck, test, build, or visual check passed without running it in the current turn, and explicitly flag unknowns instead of guessing or fabricating placeholders.

## Agent Update Log
- **2026-12-21:** Scaffolded Bethlehem Wing Tracker V2 on React 19, TypeScript, Vite, Tailwind v4, Leaflet, GSAP, Web Audio, hardened Netlify Functions, and local SQLite seed/reset scripts.
- **2026-12-22:** Launched GitHub Pages deployment (`https://timboslicedmg.github.io/bethlehem-wing-tracker-v2/`), added Rankings Board, Wing Passport, Wing Spinner, Owner Dev Panel, and Supabase Postgres sync. Added explicit `anon`/`authenticated` Data API grants in the Supabase migration, verified live HTTP 200 responses on both Supabase tables, and trimmed `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` in `src/lib/supabase.ts` to guard against trailing whitespace in CI env vars.
- **2026-12-22:** Replaced all Wikimedia Commons stock URLs in `src/utils/spotImages.ts` with 17 bespoke custom-generated 960x540 JPEG spot images (`public/assets/spots/b-1.jpg` through `b-17.jpg`, 1.7 MB total).
