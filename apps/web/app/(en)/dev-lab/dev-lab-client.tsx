'use client';
import { useEffect, useState } from 'react';

const SAMPLE_URL = 'https://media.vidload.test/media/original.mp4';

export function DevLabClient() {
  const [health, setHealth] = useState<string>('Checking /api/health/…');
  const [diagnostics, setDiagnostics] = useState<string>('');
  const [sampleResult, setSampleResult] = useState<string>('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/health/', { signal: AbortSignal.timeout(4000) })
      .then(async r => {
        const text = await r.text();
        setHealth(`HTTP ${r.status}\n${text}`);
      })
      .catch(e => setHealth(`Unavailable: ${e instanceof Error ? e.message : String(e)}`));

    fetch('/api/health/diagnostics', { signal: AbortSignal.timeout(4000) })
      .then(async r => {
        if (!r.ok) return;
        const text = await r.text();
        setDiagnostics(text);
      })
      .catch(() => {
        /* optional endpoint */
      });
  }, []);

  async function testOriginalSample() {
    setBusy(true);
    setSampleResult('');
    try {
      const res = await fetch('/api/v1/resolve/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: SAMPLE_URL, permissionConfirmed: true }),
      });
      const json = await res.json();
      setSampleResult(`HTTP ${res.status}\n${JSON.stringify(json, null, 2)}`);
    } catch (e) {
      setSampleResult(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="dev-card">
        <h2>API &amp; Engine Health</h2>
        <pre>{health}</pre>
        {diagnostics && (
          <>
            <h3>Diagnostics</h3>
            <pre>{diagnostics}</pre>
          </>
        )}
      </div>

      <div className="dev-card">
        <h2>Original Media Sample Fixture</h2>
        <p>
          Fixture URL: <code>{SAMPLE_URL}</code>
        </p>
        <button className="primary-cta" type="button" onClick={testOriginalSample} disabled={busy}>
          {busy ? 'Testing…' : 'Resolve sample fixture'}
        </button>
        {sampleResult && <pre>{sampleResult}</pre>}
      </div>
    </>
  );
}
