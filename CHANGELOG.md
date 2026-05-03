# Changelog

All notable changes to Catalog Vision will be documented here with emphasis on search/matching behavior.

## [Unreleased]

### Added

- Monorepo scaffold (`backend` Express API + `frontend` Vite/React UI) implementing the documented matching pipeline:
  - Gemini (Google AI Studio) vision JSON extraction → Mongo tiered lexical retrieval → Gemini listwise rerank JSON ([`docs/04-pipeline/retrieval-and-ranking.md`](docs/04-pipeline/retrieval-and-ranking.md)).
  - `POST /api/match` multipart contract ([`docs/06-api/http-backend.md`](docs/06-api/http-backend.md)).
  - `/admin` route exposing tunable Meta-parameters ([`docs/02-product/admin-configuration.md`](docs/02-product/admin-configuration.md)).
- Startup logging of Mongo `products` indexes for operator visibility ([`docs/07-data/mongodb-catalog.md`](docs/07-data/mongodb-catalog.md)).
- **Assessment alignment — evaluation:** README section **Match quality evaluation** (offline precision@k narrative, in-session feedback, smoke automation); Search page **session-only thumbs** (overall + per match) and **Copy feedback as JSON** (clipboard); root script **`npm run smoke`** → `GET /api/health` ([`scripts/smoke.mjs`](scripts/smoke.mjs)).
- **Documentation layout:** specs under numbered topic folders **`docs/01-brief/` … `docs/09-submission/`** (order matches [`docs/INDEX.md`](docs/INDEX.md) reading path); hub [`docs/INDEX.md`](docs/INDEX.md); legacy flat `docs/NN-*.md` filenames removed earlier.
- **Settings validation:** server-side parsing and bounds checks for Admin `settings` (`invalid_settings` + `issues`); Gemini model presets / custom id UI on Admin ([`backend/src/matchSettingsValidation.ts`](backend/src/matchSettingsValidation.ts)).
- **Admin session presets:** **Save preset**, **Restore saved preset**, **Restore defaults** — snapshots kept in React memory for this tab only (no disk), aligned with assessment memory-only posture for secrets/user tuning.
- **Upload errors:** Multer failures (e.g. oversize image) return JSON **`file_too_large`** / **`upload_error`** instead of raw Express HTML defaults ([`backend/src/app.ts`](backend/src/app.ts)).

### Changed

- Match pipeline failure logs use **message-only** lines to reduce accidental leakage of verbose upstream error payloads ([`backend/src/routes.ts`](backend/src/routes.ts)).
- README adds **Assessment alignment**, **Security & privacy (demo scope)**, and troubleshooting for **`invalid_settings`** / **`file_too_large`**.

### Motivation

Translate the modular documentation under [`docs/`](docs/) into runnable software so reviewers can judge retrieval relevance end-to-end during the live demo.

### Prompt / instructions reference

- User request: continue after locking architecture/provider docs — implement runnable stack aligned with [`README.md`](README.md) and [`docs/INDEX.md`](docs/INDEX.md).
- User request: close gaps vs assessment — explicit README evaluation narrative, lightweight in-product feedback (memory-only), and automated health smoke.
- User request: reorganize `docs/` into topic folders (`brief/`, `product/`, `pipeline/`, …) for Catalog Vision-specific identity while preserving assessment fidelity (documentation-only change).
- User request: rename `docs/README.md` → `docs/INDEX.md` so only the repo root keeps `README.md`.
- User request: prefix top-level `docs/` folders as `01-brief` … `09-submission` following [`docs/INDEX.md`](docs/INDEX.md) reading order.
- User request: mitigate Admin misconfiguration — bounded numeric settings + Gemini model allowlist/pattern validation; presets in UI.
- User request: Admin Save / Restore preset / Restore defaults without persisting API keys or settings to disk.
- User request: general review — safer logging, Multer JSON errors, README/CHANGELOG alignment, duplicate clamp helper consolidated (`frontend/src/matchSettingsClamp.ts`).
