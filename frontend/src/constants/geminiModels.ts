/** Keep ids aligned with backend `GEMINI_MODEL_PRESETS` in `backend/src/matchSettingsValidation.ts`. */
export const GEMINI_MODEL_OPTIONS: readonly { id: string; label: string }[] = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash — recommended default' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite — lighter quota footprint' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro — higher quality / slower' },
] as const;

export const GEMINI_MODEL_CUSTOM = '__custom__';

const presetIds = new Set(GEMINI_MODEL_OPTIONS.map((o) => o.id));

export function isGeminiPresetModelId(id: string): boolean {
  return presetIds.has(id.trim());
}
