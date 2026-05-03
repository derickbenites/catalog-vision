# Quality and evaluation

The assessment requires **thinking through evaluation** of match quality and documenting it in **`README.md`**. This file expands rationale and optional product hooks.

## What “good” means here

- **Top relevance:** visually similar furniture category/type; coherent with optional NL constraints  
- **Stability:** similar inputs yield explainably similar outputs under fixed Admin settings  
- **Latency/cost:** acceptable for interactive demo under normal API quotas  

## README-level narrative

Summarize for reviewers:

1. **Offline / manual:** curated image set + expected categories or exemplar SKUs  
2. **Online / lightweight:** thumbs-up/down per session on the Search page + JSON export (implemented); not persisted server-side  
3. **Smoke automation:** root script **`npm run smoke`** hits `GET /api/health` ([`scripts/smoke.mjs`](../../scripts/smoke.mjs)); golden-path match in CI remains optional (needs secrets + fixture image).

## Lightweight in-product mechanism

Implemented on **`/` Search** (session-only):

- Thumbs for **overall** match quality and **per returned product**  
- **Copy feedback as JSON** — clipboard export for demos / manual evaluation workflows  

Still optional / complementary:

- Regression checklist markdown  
- Persisted feedback (would require explicit opt-in storage — out of scope for default UX)

Coordinate copy with [Documentation conventions](documentation-conventions.md) to avoid contradicting `README.md`.
