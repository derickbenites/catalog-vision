# Security and privacy

## API keys

- **User frontier keys:** memory-only storage; document exact mechanism (Redacted logs; never echo full key).  
- **Mongo read-only URI:** treat as secret in CI/production configs; prefer env vars ([Assessment brief](../01-brief/assessment-brief.md)).

## Uploads

- Validate size/type server-side; reject decompression bombs / absurd dimensions  
- Do not persist uploads unless explicitly designed — default **no retention**

## Logging

Avoid logging raw images or full Mongo documents in production.
