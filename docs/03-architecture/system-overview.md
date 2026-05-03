# Solution architecture

## Overview

Catalog Vision is a **Vite + React + TypeScript** client talking to a **Node.js + TypeScript** API (**Express** assumed). The API reads the furniture catalog from **MongoDB (read-only)** and calls **Google Gemini** for (1) multimodal structured understanding and (2) text-only listwise re-ranking over a bounded candidate set ([Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md)). Tunable behavior is surfaced in an **Admin** route.

## Component diagram

```mermaid
flowchart LR
  subgraph client [ReactClient]
    UI[SearchAndAdminUI]
  end
  subgraph server [NodeBackend]
    API[HttpAPI]
    Match[MatchingPipeline]
  end
  subgraph external [External]
    AI[Gemini_API]
  end
  subgraph data [Data]
    Mongo[(MongoDB_readonly)]
  end
  UI -->|"upload_image_optional_text_admin_config"| API
  API --> Match
  Match -->|retrieval_queries| Mongo
  Match -->|vision_or_scoring| AI
  API -->|ranked_products| UI
```

## Request path (conceptual)

1. **Ingress:** validate payload (image bounds, MIME, optional prompt).
2. **Catalog access:** pull a **candidate set** from Mongo using a strategy documented in [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md).
3. **AI:** compress the image (and prompt) into labels, embeddings, or scores; optionally re-rank candidates.
4. **Egress:** return ordered product ids + minimal display fields + optional short rationale.

## Design constraints (working notes)

- **Retrieval:** balance cost and latency (Mongo pre-filter vs. wide candidate pool + re-rank). Capture the final tradeoff in the root `README.md`.
- **Ranking:** Admin knobs must map to real pipeline parameters — avoid decorative controls.
- **Operations:** enforce upload size/type limits, timeouts on AI calls, clear HTTP errors for upstream failures.

See also [MongoDB catalog](../07-data/mongodb-catalog.md), [Gemini API](../05-integrations/gemini-api.md), [HTTP backend](../06-api/http-backend.md).
