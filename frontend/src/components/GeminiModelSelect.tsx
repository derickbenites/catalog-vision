import { GEMINI_MODEL_CUSTOM, GEMINI_MODEL_OPTIONS, isGeminiPresetModelId } from '../constants/geminiModels';

type Props = {
  label: string;
  value: string;
  onChange: (nextId: string) => void;
};

export function GeminiModelSelect(props: Props) {
  const { label, value, onChange } = props;
  const presetMode = isGeminiPresetModelId(value);
  const selectValue = presetMode ? value : GEMINI_MODEL_CUSTOM;

  return (
    <div className="field gemini-model-field">
      <span>{label}</span>
      <select
        aria-label={`${label} preset`}
        value={selectValue}
        onChange={(e) => {
          const v = e.target.value;
          if (v === GEMINI_MODEL_CUSTOM) {
            onChange('');
            return;
          }
          onChange(v);
        }}
      >
        {GEMINI_MODEL_OPTIONS.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
        <option value={GEMINI_MODEL_CUSTOM}>Other… (type exact Gemini id)</option>
      </select>
      {!presetMode ?
        <input
          type="text"
          className="gemini-model-custom-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. gemini-2.5-flash"
          spellCheck={false}
          autoComplete="off"
          aria-label={`${label} custom id`}
        />
      : null}
      {!presetMode ?
        <span className="muted gemini-model-hint">
          Must match Google&apos;s Gemini model id format (gemini-…). Invalid ids fail when you search.
        </span>
      : null}
    </div>
  );
}
