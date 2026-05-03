# Backend — Node.js

## Stack choices (locked)

- **Runtime:** Node.js + TypeScript  
- **HTTP framework:** Express — minimal middleware ecosystem (`multer` for multipart). Alternatives (Fastify/Hono) are fine if equivalently documented; Express is the default assumed in this repo’s docs until code exists.

## Service layout

```
Transport (routes + validation)
  → MatchingOrchestrator (see ../04-pipeline/retrieval-and-ranking.md)
      → MongoCatalogRepository (../07-data/mongodb-catalog.md)
      → Google Generative AI client (../05-integrations/gemini-api.md)
```

Keep orchestration unit-testable with injected repos/clients.

## HTTP API

### `GET /api/health`

- **200:** `{ "ok": true }` — optional Mongo ping `{ ok, mongo: "up"|"down" }` without leaking internals.

### `POST /api/match`

Multipart form (`multipart/form-data`):

| Field | Required | Notes |
|-------|----------|--------|
| `image` | yes | Binary — PNG/JPEG/WebP; enforce max size server-side (e.g. 5–12 MB configurable). |
| `prompt` | no | Plaintext optional user NL steering. |
| `settings` | no | JSON string of Admin settings subset (see [Admin configuration](../02-product/admin-configuration.md)); merged over server defaults and **validated** (numeric bounds, Gemini model id shape, `outputTopK` ≤ `candidateLimit`) — invalid payloads return **`400`** with `error.code` **`invalid_settings`** and an **`issues`** array. |

Headers:

| Header | Required | Notes |
|--------|----------|--------|
| `X-Google-Api-Key` | yes* | Google AI Studio API key — memory-only handling ([Gemini API](../05-integrations/gemini-api.md)). |
| `X-Gemini-Api-Key` | alt | Same key as above (alias). *One of the two headers must be present. |

**200 JSON response (shape):**

```json
{
  "understanding": {
    "summary": "…",
    "categoryGuess": "…",
    "typeGuess": "…",
    "keywords": ["…"]
  },
  "matches": [
    {
      "_id": "…",
      "title": "…",
      "description": "…",
      "category": "…",
      "type": "…",
      "price": 0,
      "width": 0,
      "height": 0,
      "depth": 0,
      "rationale": "optional short text"
    }
  ],
  "meta": {
    "retrievalTier": "A|B|C|D",
    "candidateCount": 0,
    "settings": { }
  }
}
```

**Error responses:** JSON `{ "error": { "code": "…", "message": "…", "issues"?: string[] } }` with appropriate status — `400` validation or malformed settings (`invalid_settings`), oversized multipart (`file_too_large`), other Multer failures (`upload_error`), unknown Gemini model id after upstream call (`gemini_model_not_found`), `401` missing/invalid key, `429` rate limits / quota (`gemini_rate_limit`), `502` upstream Gemini failure, `500` unexpected (`internal_error` from uncaught middleware failures).

### CORS

Allow configured dev origin(s) for the Vite dev server; credentials as needed.

## Validation

- Reject unsupported MIME types and zero-byte files before model calls.
- Cap request body / field sizes at reverse-proxy and Express level.

## Related docs

- [System overview](../03-architecture/system-overview.md)  
- [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md)  
- [Gemini API](../05-integrations/gemini-api.md)  
- [MongoDB catalog](../07-data/mongodb-catalog.md)
