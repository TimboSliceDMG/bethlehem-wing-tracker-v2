# Bethlehem Wing Tracker V2 - Project Rules

- **Stack:** React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 + GSAP + Leaflet + Netlify Functions + local SQLite (`./data/local.db`).
- **Commands:**
  - `npm run dev` - Local Vite dev server
  - `netlify dev` - Local dev with Netlify Functions
  - `npm run db:seed` / `npm run db:reset` - Rebuild `./data/local.db`
  - `npx tsc --noEmit && npm run build` - Pre-commit verification
- **Security & Quota:** Never expose API keys with `VITE_`. Keep `GOOGLE_PLACES_API_KEY` and `GEMINI_API_KEY` strictly in Netlify Functions with Durable CDN caching and minimal FieldMasks.
- **Anti-Hallucination & Grounding Check (Strict):** Verify all file paths, symbols, package versions, schemas, env vars, and API signatures against actual files or tools before referencing them; never claim tests, builds, or visual checks passed without running them in the current turn; state unknowns explicitly instead of guessing.
- **Obsidian DevVault Doc:** `~/Documents/DevVault/01_Projects/bethlehem-wing-tracker/bethlehem-wing-tracker.md`
