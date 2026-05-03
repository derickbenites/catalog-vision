# Requirements checklist (assessment mapping)

Canonical requirements text lives in **[Assessment brief](../01-brief/assessment-brief.md)** only. This page maps **each requirement** to **where it is documented or implemented**.

| Requirement (summary) | Status | Evidence |
|----------------------|--------|----------|
| Image upload | Done | [`routes.ts`](../../backend/src/routes.ts) multipart `image` + MIME/size checks; [`SearchPage.tsx`](../../frontend/src/pages/SearchPage.tsx); [HTTP backend](../06-api/http-backend.md) |
| Ranked product matching | Done | [`orchestrator.ts`](../../backend/src/orchestrator.ts) + pipeline docs [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md) |
| Optional NL user prompt | Done | `prompt` in [`routes.ts`](../../backend/src/routes.ts); [`SearchPage.tsx`](../../frontend/src/pages/SearchPage.tsx) |
| Frontier AI provider + user API key at runtime, in-memory only | Done | Gemini + header in [`routes.ts`](../../backend/src/routes.ts); React-only key + legacy storage purge [`AppContext.tsx`](../../frontend/src/AppContext.tsx); [Gemini API](../05-integrations/gemini-api.md) |
| Admin page/tab for retrieval & ranking meta-parameters | Done | [`AdminPage.tsx`](../../frontend/src/pages/AdminPage.tsx); validation [`matchSettingsValidation.ts`](../../backend/src/matchSettingsValidation.ts); [Admin configuration](../02-product/admin-configuration.md) |
| Evaluation approach in README (+ optional lightweight mechanism) | Done | [`README.md`](../../README.md); Search feedback [`SearchPage.tsx`](../../frontend/src/pages/SearchPage.tsx); [`npm run smoke`](../../scripts/smoke.mjs); [Match quality evaluation](../08-engineering/match-quality-evaluation.md) |
| React + TS / Node + TS stack | Done | [`frontend/`](../../frontend/), [`backend/`](../../backend/); [Overview](../02-product/overview.md) |
| README: run locally, overview (retrieval/ranking focus), future work | Done | [`README.md`](../../README.md) |
| CHANGELOG with search focus + agent prompts where relevant | Done | [`CHANGELOG.md`](../../CHANGELOG.md) |

Mark **Done** once implementation and root docs exist; until then **Ready (spec)** means the doc set is sufficient to build.
