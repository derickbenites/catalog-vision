# Frontend — React + TypeScript

## Stack choices (locked)

- **Bundler / dev server:** Vite + `react-ts` template  
- **Routing:** `react-router-dom` with at least `/` (search) and `/admin` (internal configuration)  
- **Styling:** implementer’s choice (CSS modules / vanilla / lightweight lib) — keep dependencies few

## Screens

### `/` — Search

- Image file input + optional prompt textarea  
- “Run match” submits `POST /api/match` as `FormData` with `image`, optional `prompt`, optional `settings` JSON string from current Admin store  
- Results list showing title, category/type, price, dimensions, rationale when present  
- **Session-only match feedback (assessment):** thumbs for overall list relevance and per result; **Copy feedback as JSON** for offline logging — React state only, never sent to the API ([`README.md`](../../README.md) **Match quality evaluation**).

### `/admin`

- Form fields mirroring Admin parameters in [Admin configuration](admin-configuration.md)  
- **Session-only defaults:** React `useState` at root or lightweight context — **no `localStorage`** for API keys  
- Export/import JSON **optional** for demo convenience (still keys excluded)

## Runtime Google AI Studio key handling

- Single controlled input (“Google AI Studio API key”) kept in React **memory state**  
- Send only via header `X-Google-Api-Key` per request (alias `X-Gemini-Api-Key` also accepted server-side — [Gemini API](../05-integrations/gemini-api.md))  
- Clear on full page reload by default (acceptable — avoids persistence violation)

## Networking

- Dev proxy in Vite → backend `/api` or absolute URL via `VITE_API_BASE_URL`

## UX cross-links

- Copy/degraded states per [UX notes](ux-notes.md)
