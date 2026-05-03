import type { MatchSettings } from './types';

/** Keeps outputTopK ≤ candidateLimit before applying Admin edits or restoring a snapshot. */
export function clampMatchSettings(s: MatchSettings): MatchSettings {
  let n = { ...s };
  if (n.outputTopK > n.candidateLimit) n = { ...n, outputTopK: n.candidateLimit };
  return n;
}
