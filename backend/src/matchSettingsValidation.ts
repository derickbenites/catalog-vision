import type { MatchSettings } from './settings.js';
import { defaultMatchSettings } from './settings.js';

/** Curated ids aligned with README — exposed for error messages and frontend parity. */
export const GEMINI_MODEL_PRESETS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.5-pro',
] as const;

/** Allows presets plus other plausible Gemini ids (digits/dots in names, e.g. gemini-2.5-flash). */
const GEMINI_MODEL_PATTERN = /^gemini-[a-z0-9][a-z0-9.-]{2,54}$/i;

export function isValidGeminiModelId(id: string): boolean {
  const t = id.trim();
  if (!t || t.length > 56) return false;
  if ((GEMINI_MODEL_PRESETS as readonly string[]).includes(t)) return true;
  return GEMINI_MODEL_PATTERN.test(t);
}

export type ValidateSettingsResult =
  | { ok: true; settings: MatchSettings }
  | { ok: false; message: string; issues: string[] };

function reqInt(raw: unknown, min: number, max: number): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw.trim()) : NaN;
  if (!Number.isFinite(n) || !Number.isInteger(n)) return null;
  if (n < min || n > max) return null;
  return n;
}

function reqFloat(raw: unknown, min: number, max: number): number | null {
  let n: number;
  if (typeof raw === 'number' && Number.isFinite(raw)) n = raw;
  else if (typeof raw === 'string') n = Number(raw.trim().replace(',', '.'));
  else return null;
  if (!Number.isFinite(n)) return null;
  if (n < min || n > max) return null;
  return n;
}

function reqModel(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const t = raw.trim();
  if (!isValidGeminiModelId(t)) return null;
  return t;
}

function reqBool(raw: unknown): boolean | null {
  if (typeof raw === 'boolean') return raw;
  return null;
}

/**
 * Validates merged settings from client JSON. Returns 400-worthy errors when out of range or malformed.
 */
export function parseAndValidateMatchSettings(partial: Partial<MatchSettings> | undefined): ValidateSettingsResult {
  const d = defaultMatchSettings;
  const p = partial ?? {};
  const issues: string[] = [];

  const candidateLimit = reqInt(p.candidateLimit ?? d.candidateLimit, 5, 250);
  const outputTopK = reqInt(p.outputTopK ?? d.outputTopK, 1, 25);
  const keywordCountForOr = reqInt(p.keywordCountForOr ?? d.keywordCountForOr, 1, 12);
  const minCandidatesBeforeFallback = reqInt(p.minCandidatesBeforeFallback ?? d.minCandidatesBeforeFallback, 0, 120);
  const visionTemperature = reqFloat(p.visionTemperature ?? d.visionTemperature, 0, 2);
  const rerankTemperature = reqFloat(p.rerankTemperature ?? d.rerankTemperature, 0, 2);

  if (candidateLimit === null) issues.push('candidateLimit must be an integer between 5 and 250');
  if (outputTopK === null) issues.push('outputTopK must be an integer between 1 and 25');
  if (keywordCountForOr === null) issues.push('keywordCountForOr must be an integer between 1 and 12');
  if (minCandidatesBeforeFallback === null)
    issues.push('minCandidatesBeforeFallback must be an integer between 0 and 120');
  if (visionTemperature === null) issues.push('visionTemperature must be a number between 0 and 2');
  if (rerankTemperature === null) issues.push('rerankTemperature must be a number between 0 and 2');

  const visionModel = reqModel(p.visionModel ?? d.visionModel);
  const rerankModel = reqModel(p.rerankModel ?? d.rerankModel);
  if (visionModel === null) {
    issues.push(
      `visionModel must be a supported Gemini id (e.g. ${GEMINI_MODEL_PRESETS.slice(0, 2).join(', ')}) or match gemini-* naming`,
    );
  }
  if (rerankModel === null) {
    issues.push(
      `rerankModel must be a supported Gemini id (e.g. ${GEMINI_MODEL_PRESETS.slice(0, 2).join(', ')}) or match gemini-* naming`,
    );
  }

  const enableSparseRaw = p.enableSparseCatalogFallback;
  const enableSparseCatalogFallback =
    enableSparseRaw === undefined ? d.enableSparseCatalogFallback : reqBool(enableSparseRaw);
  if (enableSparseCatalogFallback === null && enableSparseRaw !== undefined) {
    issues.push('enableSparseCatalogFallback must be a boolean');
  }

  const sparse = enableSparseCatalogFallback === null ? d.enableSparseCatalogFallback : enableSparseCatalogFallback;

  if (
    candidateLimit !== null &&
    outputTopK !== null &&
    outputTopK > candidateLimit
  ) {
    issues.push(`outputTopK (${outputTopK}) cannot be greater than candidateLimit (${candidateLimit})`);
  }

  if (issues.length) {
    const presetHint = GEMINI_MODEL_PRESETS.join(', ');
    return {
      ok: false,
      message: `Invalid settings: ${issues.join('; ')}. Recommended models: ${presetHint}.`,
      issues,
    };
  }

  if (
    candidateLimit === null ||
    outputTopK === null ||
    keywordCountForOr === null ||
    minCandidatesBeforeFallback === null ||
    visionTemperature === null ||
    rerankTemperature === null ||
    visionModel === null ||
    rerankModel === null
  ) {
    return { ok: false, message: 'Invalid settings', issues: ['Validation mismatch'] };
  }

  const settings: MatchSettings = {
    candidateLimit,
    outputTopK,
    visionModel,
    rerankModel,
    visionTemperature,
    rerankTemperature,
    keywordCountForOr,
    minCandidatesBeforeFallback,
    enableSparseCatalogFallback: sparse,
  };

  return { ok: true, settings };
}
