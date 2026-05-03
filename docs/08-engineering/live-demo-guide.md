# Live demo delivery

Target length: **~3–5 minutes** unless interviewers ask for depth.

## Setup

- [ ] Fresh browser session or cleared local admin overrides  
- [ ] Valid API key ready (pasted at runtime — not from disk)  
- [ ] Mongo read-only URI configured via env  
- [ ] Single “happy path” image (clear furniture photo)  
- [ ] Optional: `npm run smoke` with API running confirms health endpoint  

## Flow

1. **Problem:** image-based discovery in a large catalog  
2. **Show:** upload → optional prompt → ranked results  
3. **Optional:** thumbs + **Copy feedback as JSON** (session-only evaluation hook)  
4. **Show:** Admin adjust one parameter → visible change in behavior (prepare one before/after)  
5. **Call out:** read-only DB, in-memory key, tradeoffs + evaluation approach per root `README.md`  

## Fallbacks

- If AI provider errors: show friendly message + logged request id (if any)  
- If matches weak: explain one tuning knob or limitation honestly — assessors value judgment  

## Links

- Requirement checklist: [Requirements checklist](../09-submission/requirements-checklist.md)  
- Architecture diagram: [System overview](../03-architecture/system-overview.md)  
