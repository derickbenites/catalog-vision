#!/usr/bin/env node
/**
 * Lightweight smoke check: GET /api/health (backend must be running).
 *
 * Env:
 *   SMOKE_API_URL — base URL (default http://localhost:3001)
 *   SMOKE_REQUIRE_MONGO=1 — exit 1 if mongo !== "up"
 */

const base = (process.env.SMOKE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const url = `${base}/api/health`;

try {
  const res = await fetch(url);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    console.error(`[smoke] Non-JSON response (${res.status}): ${text.slice(0, 200)}`);
    process.exit(1);
  }

  if (!res.ok || json.ok !== true) {
    console.error('[smoke] Unexpected health payload:', json);
    process.exit(1);
  }

  console.log('[smoke] OK', json);

  if (json.mongo !== 'up') {
    console.warn('[smoke] Mongo is not "up" — check MONGODB_URI and network.');
    if (process.env.SMOKE_REQUIRE_MONGO === '1') process.exit(1);
  }

  process.exit(0);
} catch (e) {
  console.error('[smoke] Request failed:', e instanceof Error ? e.message : e);
  console.error(`[smoke] Is the API running at ${url}?`);
  process.exit(1);
}
