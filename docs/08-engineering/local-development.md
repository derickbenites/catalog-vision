# Developer experience

## Running locally

From repository root:

```bash
npm install
cp backend/.env.example backend/.env
# Set MONGODB_URI in backend/.env (see docs/01-brief/assessment-brief.md — never commit secrets).
```

Terminal A — API (default http://localhost:3001):

```bash
npm run dev -w backend
```

Terminal B — UI (default http://localhost:5173, proxies `/api`):

```bash
npm run dev -w frontend
```

### Environment

| Variable | Location | Purpose |
|----------|----------|---------|
| `MONGODB_URI` | `backend/.env` | Read-only catalog connection |
| `PORT` | `backend/.env` | API port (default `3001`) |
| `CORS_ORIGIN` | `backend/.env` | Optional comma-separated origins (defaults include Vite dev URLs) |

Google AI Studio keys are **never** stored here — users paste them at runtime in the Search UI (`X-Google-Api-Key`).

### Smoke check

With API running:

```bash
npm run smoke
```

Optional: `SMOKE_API_URL`, `SMOKE_REQUIRE_MONGO=1` — see [`README.md`](../../README.md).

### Troubleshooting

- **`tsx: not found`** — Ensure **`npm install`** was run from the **repo root** (workspaces). Backend uses `npx tsx` in `npm run dev`; without installing deps, `tsx` will be missing.

### Builds

```bash
npm run build -w backend
npm run build -w frontend
```

Root contract summary: [Documentation conventions](documentation-conventions.md). Documentation index: **[`INDEX.md`](../INDEX.md)** · runbook **[`README.md`](../../README.md)** (repository root).
