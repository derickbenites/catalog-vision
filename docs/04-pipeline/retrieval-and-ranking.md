# Matching: retrieval and ranking

This document is the **primary technical narrative** for assessors beyond the root `README.md`. Keep it synchronized with actual code paths once implemented.

## Objectives

- Maximize **relevance** of top-K matches for a furniture photo (plus optional NL steering).
- Stay efficient enough for **thousands→much larger** catalogs without scoring the full collection in the model.

## Decided approach (KISS)

**Hybrid two-call Gemini pipeline** (no offline embedding index over Mongo — avoids ops complexity for the assessment):

1. **Understand (multimodal):** Gemini vision-capable model produces **structured JSON** describing the piece (`summary`, guesses for `category`/`type`, `keywords[]`). See [Gemini API](../05-integrations/gemini-api.md).
2. **Retrieve (Mongo, cheap):** build a **bounded candidate set** using lexical signals derived from JSON — never load whole catalog into the LLM context.
3. **Rank (text-only LLM listwise):** send summary + keywords + optional user prompt + compact `{title, description}` snippets for each candidate; model returns ordered ids + optional short rationales.

Why listwise rerank instead of per-request embeddings over dozens/hundreds of products: fewer moving parts than batched embedding fan-out, predictable latency with a tight candidate cap, still evaluates **matching quality** strongly when retrieval is sane.

## Retrieval tiers (deterministic fallback chain)

Apply **in order** until `candidateLimit` docs are collected or inputs exhausted:

1. **Tier A — structured filters:** if `categoryGuess` / `typeGuess` are non-empty, `find` with case-insensitive substring/`$regex` match on those fields **plus** keyword `$regex` on `title`/`description`.
2. **Tier B — keywords only:** `$or` of regex conditions across `title`, `description`, `category`, `type` for top N keywords (Admin: `keywordCountForOr`).
3. **Tier C — broaden:** drop weakest keyword or drop category/type filter; repeat with same cap.
4. **Tier D — last resort for sparse matches:** random or recency-based `find({}).limit(candidateLimit)` **only** if earlier tiers return &lt; `minCandidatesBeforeFallback` — document in README that this is a demo safety net (tunable off via Admin).

Shape queries to benefit from **whatever indexes exist**; see [MongoDB catalog](../07-data/mongodb-catalog.md).

## Ranking stage

- Input list size ≤ `candidateLimit` (Admin).
- Ask the model for **strict JSON**: `orderedIds` array (Mongo `_id` strings) length ≤ `outputTopK`, optional `reasons` map id → string.
- Post-validate ids (drop unknowns, dedupe), then hydrate from Mongo for the response payload.

## Admin-exposed parameters

Authoritative names for shared client/server types:

| Key | Meaning | Suggested default |
|-----|---------|-------------------|
| `candidateLimit` | Max Mongo docs passed to rerank | `60` |
| `outputTopK` | Final matches returned | `10` |
| `visionModel` | Gemini multimodal model id | `gemini-2.5-flash` |
| `rerankModel` | Gemini text model id | `gemini-2.5-flash` |
| `visionTemperature` | Vision call temperature | `0.2` |
| `rerankTemperature` | Rerank call temperature | `0.1` |
| `keywordCountForOr` | Top-K keywords used in Tier B `$or` | `5` |
| `minCandidatesBeforeFallback` | When to allow Tier D | `8` |
| `enableSparseCatalogFallback` | Toggle Tier D | `true` in dev demo, `false` for stricter eval |

Details: [Admin configuration](../02-product/admin-configuration.md).

## Scale notes

- Retrieval must cap with `candidateLimit`; rerank cost is ~O(candidates) in **tokens**, not catalog size.
- If the catalog grows massively, future work is precomputed embeddings or Atlas Vector Search — out of scope for initial delivery but mention in README **Future work**.

## Non-goals (this iteration)

- Training custom models  
- Writing to Mongo  
- Persisting user images by default  
