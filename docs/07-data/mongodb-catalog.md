# Database — MongoDB (read-only catalog)

Canonical connection details and schema: **[Assessment brief](../01-brief/assessment-brief.md)** § Product Catalog.

## Usage rules

- **Read-only:** no migrations, writes, or index changes against the hosted catalog.
- **Collection:** `products`
- **Environment:** `MONGODB_URI` for the assessment connection string (never commit to a public repo).

## Fields (reference)

| Field | Type | Notes |
|-------|------|-------|
| `title` | string | |
| `description` | string | Rich text for lexical/semantic signals |
| `category` | string | Filter / display |
| `type` | string | Filter / display |
| `price` | number | USD |
| `width`, `height`, `depth` | number | Centimeters |

## Index discovery (required once in code)

At service startup (or behind a dev-only `/api/debug/indexes` guarded in non-prod), run `collection.indexes()` / `listIndexes()` and **log names + keys once**. Implementation must:

1. Prefer operators covered by indexes when obvious (e.g. equality before regex where possible).
2. Avoid `$where` and full-collection scans except Tier D fallback documented in [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md).

Because indexes cannot be altered per assessment rules, retrieval logic stays **defensive**: regex-heavy queries may COLLSCAN — mitigate strictly via low `candidateLimit` + reranking quality.

## Query patterns aligned with retrieval tiers

Tier definitions live in [Retrieval & ranking](../04-pipeline/retrieval-and-ranking.md). Mongo-side sketches:

### Tier A — category/type + keywords

```javascript
{
  $and: [
    {
      $or: [
        { category: { $regex: categoryGuess, $options: 'i' } },
        { type: { $regex: typeGuess, $options: 'i' } },
      ],
    },
    {
      $or: keywords.flatMap((k) => [
        { title: { $regex: escapeRegex(k), $options: 'i' } },
        { description: { $regex: escapeRegex(k), $options: 'i' } },
      ]),
    },
  ],
}
```

(`escapeRegex` mandatory to avoid ReDoS from model output.)

### Tier B — keywords across core text fields

```javascript
{
  $or: keywords.flatMap((k) => ([
    { title: { $regex: escapeRegex(k), $options: 'i' } },
    { description: { $regex: escapeRegex(k), $options: 'i' } },
    { category: { $regex: escapeRegex(k), $options: 'i' } },
    { type: { $regex: escapeRegex(k), $options: 'i' } },
  ])),
}
```

Always `.limit(candidateLimit)` from Admin payload.

### Tier D — bounded scan fallback

```javascript
products.find({}).limit(candidateLimit)
```

Only when enabled via Admin and sparse Tier A/B/C results — clearly labeled in API/README.

## Privacy

Catalog is third-party read-only data; avoid dumping full documents in production logs.
