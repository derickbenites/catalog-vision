# Catalog Vision

Focused full-stack demo for **image-based furniture search** against the read-only MongoDB catalog from the hiring assessment.

## Retrieval & ranking (high level)

1. **Understand:** **Gemini** multimodal (`gemini-2.5-flash` by default) produces structured JSON (`summary`, `categoryGuess`, `typeGuess`, `keywords`).
2. **Retrieve:** MongoDB candidate pull uses tiered lexical regex queries (`A→B→C`) with optional bounded fallback (`Tier D`) controlled from Admin settings — see [`docs/04-pipeline/retrieval-and-ranking.md`](docs/04-pipeline/retrieval-and-ranking.md).
3. **Rank:** A second **Gemini** JSON call **listwise reranks** the bounded candidate list using titles/descriptions plus the summary/prompt.

Tradeoffs: simple to ship with strong qualitative matches when retrieval catches sensible candidates; regex-heavy tiers may COLLSCAN — mitigate via low `candidateLimit` (future: Atlas Search / embeddings index).

## Match quality evaluation (assessment)

How we think about **relevance** beyond “the API returns JSON”:

1. **Manual / offline (strongest signal for tuning):** a small **frozen set** of furniture photos with **expected category or exemplar product ids** from the catalog. For each image, record **precision@k** (are top‑K matches plausibly the same kind of piece?) and **failure cases** (wrong category, retrieval tier stuck in broad fallback). Use this when changing Admin defaults or prompt wording.
2. **Interactive / lightweight (in-product):** after each search, the Search page offers **session-only thumbs** (overall list + per result) and **“Copy feedback as JSON”** for pasting into notes or a spreadsheet during a demo. Nothing is persisted or sent to the backend — aligns with the brief’s **memory-only** posture for user data.
3. **Automation:** `npm run smoke` calls `GET /api/health` (see below) to verify the API is up; a full **golden-path** match still needs Mongo + a valid Gemini key, so it stays a manual or CI-secret step until you add fixture images and a key in CI.

More detail: [`docs/08-engineering/match-quality-evaluation.md`](docs/08-engineering/match-quality-evaluation.md).

### Smoke check

With the backend running:

```bash
npm run smoke
```

Optional: `SMOKE_API_URL=http://127.0.0.1:3001 npm run smoke` · fail if Mongo is down: `SMOKE_REQUIRE_MONGO=1 npm run smoke`.

## Assessment alignment (functional)

| Brief expectation | How this repo behaves |
|-------------------|----------------------|
| Runtime API key, memory-only | Search holds the key in React state only; legacy browser storage key is cleared on load; header `X-Google-Api-Key` per request — **never logged** intentionally on the server. |
| Admin meta-parameters | `/admin` tuning is sent as JSON `settings` on `POST /api/match`; values validated server-side (`invalid_settings` + `issues` on failure). |
| Session presets (Admin UI) | **Save preset** / **Restore saved preset** / **Restore defaults** keep snapshots **only in tab memory** — no disk persistence (same posture as the API key rule). |

## Security & privacy (demo scope)

- Treat this stack as **local / demo**: `/admin` has **no authentication** — fine for assessment and localhost; do not expose raw to the public internet without hardening.
- The Gemini key is visible in browser DevTools (request headers); never commit keys or paste them into screenshots you share widely.
- **`backend/.env`** holds `MONGODB_URI` — keep it out of git (see `.gitignore`); production-style deployments should use secrets managers and tighten **CORS** (`CORS_ORIGIN`), not `*`.

## Prerequisites

- Node.js 20+
- MongoDB URI (read-only assessment catalog — copy into `backend/.env`, never commit secrets)
- User-supplied **Google AI Studio API key at runtime** (memory-only — sent as `X-Google-Api-Key` from the Search page)

## Setup

```bash
cd catalogVision
npm install

cp backend/.env.example backend/.env
# Edit backend/.env and set MONGODB_URI (see docs/01-brief/assessment-brief.md)
```

## Run locally

Two terminals:

```bash
# Terminal A — API :3001
npm run dev -w backend

# Terminal B — UI :5173 (proxies /api → backend)
npm run dev -w frontend
```

Open http://localhost:5173 — paste your Google AI Studio key on the Search page, upload an image, optionally add steering text. Tune retrieval/ranking defaults under `/admin`.

### Health check

`GET http://localhost:3001/api/health` returns `{ ok: true, mongo: "up"|"down" }`.

### Troubleshooting

- **`429` / model `404` from Gemini:** Older ids (for example **`gemini-1.5-flash`**) often return **404** on the current API — use a **stable** id from [Gemini models](https://ai.google.dev/gemini-api/docs/models) (defaults: **`gemini-2.5-flash`**). Free-tier limits still vary by model (`gemini-2.0-flash` etc.) — adjust under **`/admin`**, wait for cooldown, or enable billing — see [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits).

- **`tsx: not found` when starting the backend** — Run **`npm install` from the repository root** so workspace devDependencies (including `tsx`) are installed. The backend `dev` script runs **`npx tsx`** so it resolves the **local** binary after install.

- **`400` `invalid_settings`:** Admin JSON failed validation (bounds or Gemini model id shape). Adjust fields under **`/admin`** or tap **Restore defaults**. Errors list **`issues`** in the Search UI banner when returned.

- **`400` `file_too_large`:** Image exceeds the server multipart limit (12 MB).

- **Vite logs on WSL** (`QStandardPaths`, `Dropped Escape`) — usually harmless GUI/runtime warnings; if `http://localhost:5173` loads, you can ignore them.

- **`npm install` looks stuck** — Stop with `Ctrl+C`. Ensure you run **`npm install` from the repository root** (not only inside `backend/`). See where it blocks with `npm install --loglevel verbose`. If it keeps happening: remove partial installs — `rm -rf node_modules backend/node_modules frontend/node_modules package-lock.json` — then run `npm install` again. Stick to **one** package manager: if you use **npm**, delete **`pnpm-lock.yaml`** so flows do not conflict. This repo ships an [`.npmrc`](.npmrc) with longer fetch timeouts for flaky networks.

## Documentation

Specs are grouped under **`docs/`** with **numbered top-level folders (`01–09`)** in **recommended reading order** — full map and paths in **[`docs/INDEX.md`](docs/INDEX.md)**.

| Topic | Entry points |
|-------|----------------|
| Assessment brief | [`docs/01-brief/assessment-brief.md`](docs/01-brief/assessment-brief.md) |
| Retrieval & ranking | [`docs/04-pipeline/retrieval-and-ranking.md`](docs/04-pipeline/retrieval-and-ranking.md) |
| HTTP API | [`docs/06-api/http-backend.md`](docs/06-api/http-backend.md) |
| Gemini keys & models | [`docs/05-integrations/gemini-api.md`](docs/05-integrations/gemini-api.md) |
| MongoDB catalog | [`docs/07-data/mongodb-catalog.md`](docs/07-data/mongodb-catalog.md) |
| Requirements checklist | [`docs/09-submission/requirements-checklist.md`](docs/09-submission/requirements-checklist.md) |

## Repository documentation deliverables

- This README — overview, runbook, retrieval/ranking tradeoffs, **evaluation** (above)  
- [`CHANGELOG.md`](CHANGELOG.md) — implementation milestones  
- Detailed specs under [`docs/`](docs/) (indexed in [`docs/INDEX.md`](docs/INDEX.md))

## Future enhancements

- Atlas Search / vector index + caching embeddings  
- Stronger deterministic retrieval once real indexes are catalogued  
- Golden-path CI (fixture image + secrets) building on `npm run smoke`  
- Docker Compose for repeatable demos  
