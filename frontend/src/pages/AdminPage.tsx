import { useRef, useState } from 'react';
import { GeminiModelSelect } from '../components/GeminiModelSelect';
import { useAppState } from '../AppContext';
import { clampMatchSettings } from '../matchSettingsClamp';
import type { MatchSettings } from '../types';

function NumberField<K extends keyof MatchSettings>(props: {
  label: string;
  fieldKey: K;
  settings: MatchSettings;
  onChange: (next: MatchSettings) => void;
  step?: string;
  min?: number;
  max?: number;
}) {
  const { label, fieldKey, settings, onChange, step, min, max } = props;
  const value = settings[fieldKey];
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={typeof value === 'number' ? value : Number(value)}
        onChange={(e) =>
          onChange({
            ...settings,
            [fieldKey]: Number(e.target.value),
          })
        }
      />
    </label>
  );
}

export function AdminPage() {
  const {
    settings,
    setSettings,
    savedSettingsSnapshot,
    saveSettingsSnapshot,
    restoreSettingsFromSnapshot,
    restoreSettingsDefaults,
  } = useAppState();
  const [presetMessage, setPresetMessage] = useState<string | null>(null);
  const presetTimerRef = useRef(0);

  function applySettings(next: MatchSettings) {
    setSettings(clampMatchSettings(next));
  }

  const outputTopKMax = Math.min(25, settings.candidateLimit);

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-title-row">
          <h1>Admin · matching configuration</h1>
          <span className="admin-badge">Internal</span>
        </div>
        <p className="muted">
          Controls for retrieval tiers and reranking. Live edits apply immediately; use <strong>Save preset</strong> to stash a
          snapshot in this tab&apos;s memory (restore anytime). Nothing here is written to disk — the Google AI Studio key stays on
          Search only.
        </p>
      </div>

      <div className="admin-toolbar">
        <div className="admin-toolbar-row">
          <p className="admin-toolbar-note muted">
            Changes take effect on the <strong>next</strong> search from the Search page — there is no server-side save in this demo.
            Models and numeric bounds are validated on the server before calling Gemini.
          </p>
          <div className="admin-toolbar-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                saveSettingsSnapshot();
                window.clearTimeout(presetTimerRef.current);
                setPresetMessage('Preset saved for this tab only — not written to disk.');
                presetTimerRef.current = window.setTimeout(() => setPresetMessage(null), 3200);
              }}
            >
              Save preset
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!savedSettingsSnapshot}
              title={
                savedSettingsSnapshot ? 'Reload matching settings from your saved preset' : 'Save a preset first'
              }
              onClick={() => restoreSettingsFromSnapshot()}
            >
              Restore saved preset
            </button>
            <button type="button" className="btn-secondary" onClick={() => restoreSettingsDefaults()}>
              Restore defaults
            </button>
          </div>
        </div>
        {presetMessage ?
          <p className="admin-toolbar-feedback muted">{presetMessage}</p>
        : null}
      </div>

      <div className="admin-stack">
        <section className="card admin-card">
          <header className="admin-card-head">
            <h2 className="admin-card-title">Retrieval & output</h2>
            <p className="admin-card-desc">MongoDB candidate cap and how many matches the UI shows after reranking.</p>
          </header>
          <div className="grid-two">
            <NumberField
              label="candidateLimit (Mongo cap)"
              fieldKey="candidateLimit"
              settings={settings}
              onChange={applySettings}
              min={5}
              max={250}
            />
            <NumberField
              label="outputTopK"
              fieldKey="outputTopK"
              settings={settings}
              onChange={applySettings}
              min={1}
              max={outputTopKMax}
            />
          </div>
        </section>

        <section className="card admin-card">
          <header className="admin-card-head">
            <h2 className="admin-card-title">Gemini models & sampling</h2>
            <p className="admin-card-desc">
              Pick a preset or enter another Gemini id — typos and non-Gemini names are rejected before the API runs.
            </p>
          </header>
          <div className="grid-two">
            <GeminiModelSelect
              label="visionModel"
              value={settings.visionModel}
              onChange={(visionModel) => applySettings({ ...settings, visionModel })}
            />

            <GeminiModelSelect
              label="rerankModel"
              value={settings.rerankModel}
              onChange={(rerankModel) => applySettings({ ...settings, rerankModel })}
            />

            <NumberField
              label="visionTemperature"
              fieldKey="visionTemperature"
              settings={settings}
              onChange={applySettings}
              step="0.05"
              min={0}
              max={2}
            />
            <NumberField
              label="rerankTemperature"
              fieldKey="rerankTemperature"
              settings={settings}
              onChange={applySettings}
              step="0.05"
              min={0}
              max={2}
            />
          </div>
        </section>

        <section className="card admin-card">
          <header className="admin-card-head">
            <h2 className="admin-card-title">Keywords & sparse fallback</h2>
            <p className="admin-card-desc">How many keywords feed the OR query and when Tier D bounded scan is allowed.</p>
          </header>
          <div className="grid-two">
            <NumberField
              label="keywordCountForOr"
              fieldKey="keywordCountForOr"
              settings={settings}
              onChange={applySettings}
              min={1}
              max={12}
            />
            <NumberField
              label="minCandidatesBeforeFallback"
              fieldKey="minCandidatesBeforeFallback"
              settings={settings}
              onChange={applySettings}
              min={0}
              max={120}
            />

            <label className="field checkbox grid-span-full">
              <input
                type="checkbox"
                checked={settings.enableSparseCatalogFallback}
                onChange={(e) => applySettings({ ...settings, enableSparseCatalogFallback: e.target.checked })}
              />
              <span>enableSparseCatalogFallback (Tier D bounded scan)</span>
            </label>
          </div>
        </section>
      </div>
    </div>
  );
}
