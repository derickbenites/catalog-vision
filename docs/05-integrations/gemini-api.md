# Gemini API integration

## Decision (locked)

**Provider:** **Google Gemini** via **Google AI Studio** API keys (`AIza…`), using the official **`@google/generative-ai`** SDK on Node.

Rationale for this take-home: multimodal vision + JSON-oriented generation in one surface, straightforward Node integration, and keys users often already have from AI Studio.

## Models (defaults)

| Role | Default model | Notes |
|------|----------------|-------|
| Image → structured signals | `gemini-2.5-flash` | Multimodal input + `responseMimeType: application/json` for `summary`, `categoryGuess`, `typeGuess`, `keywords[]` |
| Listwise re-rank (text-only) | `gemini-2.5-flash` | Same family by default; ranks a **bounded** candidate list — no second vision call |

Google rotates model endpoints; **unversioned legacy ids** (for example `gemini-1.5-flash`) may return **404**. Prefer **stable** names from [Gemini models](https://ai.google.dev/gemini-api/docs/models). If you hit **429 / quota exceeded**, try **`gemini-2.5-flash-lite`** or enable billing — see [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits).

Admin may override model id strings (see [Admin configuration](../02-product/admin-configuration.md)); implementation validates non-empty strings only (no persistence of user keys).

## Runtime API key (assessment constraint)

- **Source:** HTTP header on each match request — preferred: **`X-Google-Api-Key`**, alias: **`X-Gemini-Api-Key`** (same value).
- **Server handling:** read per request only, pass into `GoogleGenerativeAI` for that request. **Never** write user keys to disk, Redis, or logs.
- **Client:** collect key in React **memory state** (or context). Do **not** store in `localStorage` / `sessionStorage` / cookies.

Optional dev-only server override is **out of scope** for the assessed UX — reviewers expect explicit user-supplied runtime keys.

## SDK / endpoints

- **Official SDK:** `@google/generative-ai` (npm).
- **Auth:** API key header per request (not service account for the demo path).

## Payload shapes (conceptual)

### Vision extraction call

- **Input:** user image (bytes + MIME), optional user prompt text, optional temperature from Admin.
- **Output (JSON):** at minimum:

```json
{
  "summary": "short neutral furniture description",
  "categoryGuess": "string or empty",
  "typeGuess": "string or empty",
  "keywords": ["token", "..."]
}
```

### Re-rank call

- **Input:** structured summary + keywords + optional user prompt + array of `{ id, title, description }` capped by Admin `candidateLimit`.
- **Output (JSON):** `orderedIds` (Mongo `_id` strings, best-first) + optional `reasons` map id → short rationale.

Exact shapes live next to implementation types — mirror them in OpenAPI or Zod when routes exist ([HTTP backend](../06-api/http-backend.md)).

## Operational limits

- **Timeouts:** separate configurable timeouts for vision vs re-rank (Admin or server constants).
- **Retries:** bounded exponential backoff on 429 / transient 5xx for **idempotent** read-only ranking paths; fail fast with clear HTTP errors for auth (`401`).
- **Logging:** redact keys; log latency only if useful for demo.

## Related docs

- Pipeline: [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md)
- HTTP contract: [HTTP backend](../06-api/http-backend.md)
