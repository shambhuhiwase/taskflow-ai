import { useState } from 'react';
import { api } from '../api.js';

export default function AiPanel({ title, description, onUseDescription, onAddSteps }) {
  const [loading, setLoading] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function run(mode) {
    if (!title.trim()) return setError('Enter a task title first.');
    setLoading(mode);
    setError('');
    setResult(null);
    try {
      const data = await api('/ai/suggest', { method: 'POST', body: { mode, title, description } });
      setResult({ mode, ...data });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading('');
    }
  }

  return (
    <div className="ai-panel">
      <div className="row">
        <strong>✨ AI assistant</strong>
        <div>
          <button type="button" className="btn ghost" disabled={!!loading} onClick={() => run('describe')}>
            {loading === 'describe' ? 'Thinking…' : 'Generate description'}
          </button>
          <button type="button" className="btn ghost" disabled={!!loading} onClick={() => run('breakdown')}>
            {loading === 'breakdown' ? 'Thinking…' : 'Break into steps'}
          </button>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      {result && (
        <div className="ai-result">
          <small className="muted">Suggestion from {result.source === 'gemini' ? 'Gemini' : 'mock AI (no API key configured)'}</small>
          {result.mode === 'describe' ? (
            <>
              <p>{result.description}</p>
              <button type="button" className="btn primary" onClick={() => { onUseDescription(result.description); setResult(null); }}>
                Use this description
              </button>
            </>
          ) : (
            <>
              <ol>{result.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
              <button type="button" className="btn primary" onClick={() => { onAddSteps(result.steps); setResult(null); }}>
                Add as subtasks
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
