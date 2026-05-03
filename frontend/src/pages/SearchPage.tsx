import { type FormEvent, useState } from 'react';
import { useAppState } from '../AppContext';
import type { MatchResponse } from '../types';

type Vote = 'up' | 'down';

function IconChevronDown() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m6 9 6 6 6-6"
      />
    </svg>
  );
}

function IconChevronUp() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m18 15-6-6-6 6"
      />
    </svg>
  );
}

export function SearchPage() {
  const { apiKey, setApiKey, settings } = useAppState();
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResponse | null>(null);
  const [overallVote, setOverallVote] = useState<Vote | null>(null);
  const [voteByProductId, setVoteByProductId] = useState<Record<string, Vote>>({});
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [apiKeySectionOpen, setApiKeySectionOpen] = useState(true);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!apiKey.trim()) {
      setError('Paste your Google AI Studio API key — kept in memory for this tab only, not saved to disk.');
      return;
    }
    if (!file) {
      setError('Choose an image.');
      return;
    }

    const fd = new FormData();
    fd.append('image', file);
    if (prompt.trim()) fd.append('prompt', prompt.trim());
    fd.append('settings', JSON.stringify(settings));

    setLoading(true);
    try {
      const res = await fetch('/api/match', {
        method: 'POST',
        headers: { 'X-Google-Api-Key': apiKey.trim() },
        body: fd,
      });

      const json = (await res.json()) as MatchResponse | {
        error?: { message?: string; issues?: string[] };
      };
      if (!res.ok) {
        let msg =
          'error' in json && json.error?.message ?
            json.error.message
          : `Request failed (${res.status})`;
        const issues = json.error?.issues;
        if (Array.isArray(issues) && issues.length) {
          msg = `${msg}\n${issues.map((line) => `• ${line}`).join('\n')}`;
        }
        throw new Error(msg);
      }

      setResult(json as MatchResponse);
      setOverallVote(null);
      setVoteByProductId({});
      setExportNote(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  function setProductVote(id: string, vote: Vote) {
    setVoteByProductId((prev) => ({ ...prev, [id]: vote }));
  }

  async function copyFeedbackJson() {
    if (!result) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      overallMatchQuality: overallVote,
      perProduct: voteByProductId,
      context: {
        retrievalTier: result.meta.retrievalTier,
        candidateCount: result.meta.candidateCount,
        outputTopK: result.meta.settings.outputTopK,
      },
    };
    const text = JSON.stringify(payload, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      setExportNote('Copied feedback JSON to clipboard (demo / manual eval only).');
    } catch {
      setExportNote('Clipboard blocked — select and copy from the console or try HTTPS/localhost.');
      console.info('[catalog vision feedback export]', text);
    }
  }

  return (
    <div className="page">
      <div className="page-hero">
        <h1 className="hero-heading">
          <span className="hero-eyebrow">Picture a piece you love</span>
          <span className="hero-heading-accent text-gradient">We&apos;ll match it from our catalog</span>
        </h1>
        <p className="hero-tagline">
          Upload any furniture photo — we read shape, style, and category, then rank the closest fits from thousands of
          curated listings. Have something particular in mind? Add a quick note about materials, budget, or vibe and we&apos;ll
          steer what you see.
        </p>
        <p className="muted hero-tagline-note">
          Powered by vision AI, tiered catalog retrieval, and intelligent reranking — the README spells out the pipeline for
          reviewers and builders.
        </p>
      </div>

      <form className="search-form-stack" onSubmit={onSubmit}>
        <div className="card card-api-key">
          <div className="card-section-head">
            <div className="card-section-head-text">
              <span id="api-key-card-title" className="card-section-title">
                Google AI Studio API key
              </span>
              <span className="card-section-sub muted">
                Stored only in this browser tab&apos;s memory · cleared when you close the tab or reload · never written to disk
              </span>
            </div>
            <button
              type="button"
              className="btn-collapse"
              aria-expanded={apiKeySectionOpen}
              aria-controls="search-api-key-panel"
              aria-label={apiKeySectionOpen ? 'Collapse API key section' : 'Expand API key section'}
              title={apiKeySectionOpen ? 'Collapse' : 'Expand'}
              onClick={() => setApiKeySectionOpen((v) => !v)}
            >
              {apiKeySectionOpen ? <IconChevronUp /> : <IconChevronDown />}
            </button>
          </div>
          <div id="search-api-key-panel" hidden={!apiKeySectionOpen}>
            <div className="field field-flush-bottom">
              <input
                id="search-api-key-input"
                type="password"
                autoComplete="off"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                aria-labelledby="api-key-card-title"
              />
            </div>
            {apiKey.trim() ?
              <div className="api-key-session-actions">
                <button type="button" className="btn-secondary" onClick={() => setApiKey('')}>
                  Clear key from this session
                </button>
              </div>
            : null}
          </div>
        </div>

        <div className="card card-search-fields">
          <label className="field file-field">
            <span className="field-label">Image</span>
            <div className="file-shell">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <span className="file-trigger">Choose image</span>
              <span className={`file-name ${file ? 'has-file' : ''}`}>
                {file?.name ?? 'PNG, JPEG or WebP · click to browse'}
              </span>
            </div>
          </label>

          <label className="field">
            <span>Optional prompt</span>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} placeholder="e.g. Nordic wood, budget under $300" />
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Find matches'}
          </button>
        </div>
      </form>

      {error ?
        <div className="banner error">{error}</div>
      : null}

      {result ?
        <section className="card results">
          <h2>Understanding</h2>
          <p>{result.understanding.summary}</p>
          <div className="chips">
            <span className="chip">category: {result.understanding.categoryGuess || '—'}</span>
            <span className="chip">type: {result.understanding.typeGuess || '—'}</span>
          </div>
          <div className="chips">
            {result.understanding.keywords.map((k, idx) => (
              <span key={`${k}-${idx}`} className="chip ghost">
                {k}
              </span>
            ))}
          </div>

          <div className="meta muted">
            Retrieval tier <strong>{result.meta.retrievalTier}</strong> · candidates{' '}
            <strong>{result.meta.candidateCount}</strong>
          </div>

          <div className="eval-card">
            <h3 className="eval-title">Quick match feedback (this tab only)</h3>
            <p className="muted eval-hint">
              Not sent to the server. Cleared when you run a new search or reload the page. For the assessment: lightweight
              session signal while tuning retrieval/ranking.
            </p>
            <div className="eval-row">
              <span className="eval-label">Overall result list</span>
              <div className="eval-actions">
                <button
                  type="button"
                  className={`btn-thumb ${overallVote === 'up' ? 'active' : ''}`}
                  onClick={() => setOverallVote('up')}
                  aria-pressed={overallVote === 'up'}
                >
                  👍 Relevant
                </button>
                <button
                  type="button"
                  className={`btn-thumb ${overallVote === 'down' ? 'active' : ''}`}
                  onClick={() => setOverallVote('down')}
                  aria-pressed={overallVote === 'down'}
                >
                  👎 Off
                </button>
              </div>
            </div>
            <div className="eval-row wrap">
              <button type="button" className="btn-secondary" onClick={copyFeedbackJson}>
                Copy feedback as JSON
              </button>
              {exportNote ? <span className="muted eval-export-note">{exportNote}</span> : null}
            </div>
          </div>

          <h2>Matches</h2>
          <div className="grid">
            {result.matches.map((m) => (
              <article key={m._id} className="tile">
                <div className="tile-head">
                  <div className="tile-title">{m.title}</div>
                  <div className="tile-votes" aria-label="Per-item relevance">
                    <button
                      type="button"
                      className={`btn-thumb sm ${voteByProductId[m._id] === 'up' ? 'active' : ''}`}
                      onClick={() => setProductVote(m._id, 'up')}
                      aria-label="Mark as relevant"
                      aria-pressed={voteByProductId[m._id] === 'up'}
                    >
                      👍
                    </button>
                    <button
                      type="button"
                      className={`btn-thumb sm ${voteByProductId[m._id] === 'down' ? 'active' : ''}`}
                      onClick={() => setProductVote(m._id, 'down')}
                      aria-label="Mark as not relevant"
                      aria-pressed={voteByProductId[m._id] === 'down'}
                    >
                      👎
                    </button>
                  </div>
                </div>
                <div className="muted">
                  {m.category} · {m.type}
                </div>
                <div className="muted">
                  ${Number(m.price ?? 0).toFixed(2)} · {Number(m.width ?? 0)}×{Number(m.height ?? 0)}×
                  {Number(m.depth ?? 0)} cm
                </div>
                <p className="desc">{m.description}</p>
                {m.rationale ?
                  <p className="rationale">
                    <strong>Why:</strong> {m.rationale}
                  </p>
                : null}
              </article>
            ))}
          </div>
        </section>
      : null}
    </div>
  );
}
