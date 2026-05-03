# Project overview

**Catalog Vision** implements image-driven discovery over a **read-only** MongoDB furniture catalog with optional natural-language steering and an internal **Admin** configuration surface.

## Stack (mandatory)

- **Frontend:** React + TypeScript (**Vite** dev/build)
- **Backend:** Node.js + TypeScript (**Express** + multipart parsing)

## Implementation defaults (locked in docs)

- **AI:** Google Gemini (`gemini-2.5-flash` vision + rerank defaults) — see [Gemini API](../05-integrations/gemini-api.md)

## Scope snapshot

| In scope | Out of scope (unless you explicitly extend) |
|----------|---------------------------------------------|
| Upload image, ranked matches, optional prompt | Writable catalog / admin CRUD on products |
| Runtime user API key, memory-only | Persisted secrets or OAuth for catalog DB |
| Internal Admin tuning UI | Public CMS or merchandising workflows |

Deep requirements: [Requirements & flows](requirements-and-flows.md). Canonical brief: [Assessment brief](../01-brief/assessment-brief.md).
