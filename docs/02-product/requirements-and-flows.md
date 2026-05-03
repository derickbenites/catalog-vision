# Requirements and use cases

Source of canonical rules: **[Assessment brief](../01-brief/assessment-brief.md)** (assessment brief).

## Functional requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-1 | User can upload at least one product image accepted by the client/server validation | Must |
| FR-2 | System returns **ranked** furniture matches from the read-only catalog | Must |
| FR-3 | User can optionally supply a short natural-language query to steer or narrow results | Must |
| FR-4 | User supplies a frontier-model **API key at runtime**; key is held **in memory only** (no disk persistence) | Must |
| FR-5 | Client exposes an **internal Admin** surface (page or tab) configuring retrieval/ranking **meta-parameters** | Must |
| FR-6 | README documents how match quality would be evaluated; product may include a **lightweight** evaluation aid | Must / Should |
| FR-7 | Graceful degradation for bad images / API failures / weak matches | Should (nice-to-have per brief) |

## Primary use case — ranked visual search

1. **Actor:** end user  
2. **Preconditions:** catalog reachable read-only; user has valid API key for chosen provider  
3. **Flow:** upload image → optional text prompt → submit → view ordered results  
4. **Success:** top results are semantically plausible furniture matches for the image (assessor judges relevance)

## Secondary use case — tune matching behavior

1. **Actor:** internal operator / developer  
2. **Flow:** open Admin → adjust meta-parameters (see [Admin configuration](admin-configuration.md)) → repeat search  
3. **Success:** parameter changes observable in retrieval/ranking behavior (no cosmetic-only controls)

## Non-goals (implicit)

- Mutating catalog data or MongoDB indexes  
- Persisting user API keys  
- Consumer-grade merchandising CMS beyond matching configuration  
