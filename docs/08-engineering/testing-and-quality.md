# Tests and code quality

Stub — define minimal bar once tooling exists.

## Suggested baseline

- **Smoke:** `npm run smoke` (health endpoint) while API is running — [`scripts/smoke.mjs`](../../scripts/smoke.mjs)  
- **Unit:** pure ranking/scoring helpers with fixed fixtures  
- **Integration:** API happy-path against mocked AI / Mongo test container (optional for small take-home)  
- **Lint/format:** ESLint + Prettier (or biome) aligned across frontend/backend  

Keep coverage proportional — brief prioritizes retrieval quality over exhaustive QA harnesses.
