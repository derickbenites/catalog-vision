# Documentation index

Specs for **Catalog Vision** (Image-Based Product Search assessment). **Top-level folders** under `docs/` use **`01–09` prefixes** in **recommended reading order** (below); names stay semantic (`01-brief`, `04-pipeline`, …). Individual **files** are not numbered.

> **Note:** This file is the **table of contents** for `docs/`. The repository **[`README.md`](../README.md)** at the project root is the assessment runbook (how to run, high-level overview, future work).

## Recommended reading order

Use this **numbered path** when reviewing docs end-to-end (adjust skips as needed):

1. **[Assessment brief](01-brief/assessment-brief.md)** — canonical assessment text + Catalog Vision intent  
2. **[Overview](02-product/overview.md)** — stack and scope  
3. **[Requirements & flows](02-product/requirements-and-flows.md)** — FR / use cases  
4. **[UX notes](02-product/ux-notes.md)** — surfaces and states  
5. **[System overview](03-architecture/system-overview.md)** — components and flow  
6. **[Retrieval & ranking](04-pipeline/retrieval-and-ranking.md)** — **core:** tiers A–D and Gemini pipeline  
7. **[Gemini API](05-integrations/gemini-api.md)** — keys, models, payloads  
8. **[HTTP backend](06-api/http-backend.md)** — `POST /api/match`, errors  
9. **[MongoDB catalog](07-data/mongodb-catalog.md)** — read-only schema and queries  
10. **[Frontend](02-product/frontend.md)** — UI contract  
11. **[Admin configuration](02-product/admin-configuration.md)** — tunable meta-parameters  
12. **[Match quality evaluation](08-engineering/match-quality-evaluation.md)** — relevance + lightweight hooks  
13. **[Security & privacy](08-engineering/security-and-privacy.md)**  
14. **[Testing & quality](08-engineering/testing-and-quality.md)**  
15. **[Local development](08-engineering/local-development.md)** — env, smoke, troubleshooting  
16. **[Documentation conventions](08-engineering/documentation-conventions.md)** — README / CHANGELOG contract  
17. **[Live demo guide](08-engineering/live-demo-guide.md)**  
18. **[Docker & CI](08-engineering/docker-and-ci.md)** — placeholder  
19. **[Requirements checklist](09-submission/requirements-checklist.md)** — assessment rows → evidence  

**Fast path** (minimum context before code dive): steps **1**, **6**, **8**, **19**.

---

## Reference by topic

Grouped for lookup (same files as above).

### Brief & product

- [Assessment brief](01-brief/assessment-brief.md)  
- [Overview](02-product/overview.md)  
- [Requirements & flows](02-product/requirements-and-flows.md)  
- [UX notes](02-product/ux-notes.md)  
- [Frontend](02-product/frontend.md)  
- [Admin configuration](02-product/admin-configuration.md)  

### Architecture & pipeline

- [System overview](03-architecture/system-overview.md)  
- [Retrieval & ranking](04-pipeline/retrieval-and-ranking.md)  

### API, data & integrations

- [HTTP backend](06-api/http-backend.md)  
- [MongoDB catalog](07-data/mongodb-catalog.md)  
- [Gemini API](05-integrations/gemini-api.md)  

### Engineering & submission

- [Match quality evaluation](08-engineering/match-quality-evaluation.md)  
- [Security & privacy](08-engineering/security-and-privacy.md)  
- [Testing & quality](08-engineering/testing-and-quality.md)  
- [Local development](08-engineering/local-development.md)  
- [Docker & CI](08-engineering/docker-and-ci.md)  
- [Documentation conventions](08-engineering/documentation-conventions.md)  
- [Live demo guide](08-engineering/live-demo-guide.md)  
- [Requirements checklist](09-submission/requirements-checklist.md)  
