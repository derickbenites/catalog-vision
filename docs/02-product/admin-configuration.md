# Admin and back-office configuration

Per **[Assessment brief](../01-brief/assessment-brief.md)**, the client must expose an **internal** Admin page or tab — not consumer marketing UI.

## Purpose

Central place for **meta-parameters** affecting Mongo retrieval tiers and Gemini ranking, sent to the backend as JSON (field `settings` on `POST /api/match`) — see [HTTP backend](../06-api/http-backend.md).

## UX guidelines

- Clearly label as **internal / configuration**.  
- Persist tuning in **memory only** unless you add explicit opt-in export — never persist user API keys.
- Optional **session preset**: Save / Restore saved / Restore defaults for matching settings — stays in React memory for this tab only (same rule as API keys: no disk).

## Parameters (locked names & defaults)

Maps 1:1 to the merged server object (camelCase):

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `candidateLimit` | number | `60` | Max products retrieved from Mongo for reranking |
| `outputTopK` | number | `10` | Final matches returned |
| `visionModel` | string | `gemini-2.5-flash` | Vision / JSON extraction model |
| `rerankModel` | string | `gemini-2.5-flash` | Listwise rerank model |
| `visionTemperature` | number | `0.2` | Vision sampling temperature |
| `rerankTemperature` | number | `0.1` | Rerank sampling temperature |
| `keywordCountForOr` | number | `5` | Keywords feeding Tier B `$or` ([Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md)) |
| `minCandidatesBeforeFallback` | number | `8` | Minimum retrieved docs before considering Tier D |
| `enableSparseCatalogFallback` | boolean | `true` | Allow Tier D bounded `find({}).limit(...)` |

Shared TypeScript shapes are duplicated minimally in `frontend/src/types.ts` and `backend/src/settings.ts` until a shared package exists.

## Related docs

- [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md)  
- [HTTP backend](../06-api/http-backend.md)  
- [Gemini API](../05-integrations/gemini-api.md)
