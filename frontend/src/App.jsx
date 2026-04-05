import React, { useState, useEffect, useCallback } from 'react';
import SearchBar from './components/SearchBar';
import ResultCard from './components/ResultCard';
import HistoryPanel from './components/HistoryPanel';
import ExportButtons from './components/ExportButtons';
import { enrichIOC, getHistory, getHistoryEntry, clearHistory } from './api/client';

export default function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await getHistory();
      setHistory(res.data || []);
    } catch {
      // Silent fail — history is non-critical
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const checkApiStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setApiStatus(data.apis);
    } catch {
      // Silent fail
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    checkApiStatus();
  }, [fetchHistory, checkApiStatus]);

  const handleSearch = async (raw) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await enrichIOC(raw);
      setResult(res.data);
      await fetchHistory();
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to enrich indicator. Check that the backend is running.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getHistoryEntry(id);
      setResult(res.data);
    } catch {
      setError('Failed to load history entry.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Clear all lookup history?')) return;
    try {
      await clearHistory();
      setHistory([]);
      setResult(null);
    } catch {
      setError('Failed to clear history.');
    }
  };

  const apisConfigured = apiStatus && (apiStatus.virustotal || apiStatus.abuseipdb);

  return (
    <div className="min-h-screen bg-soc-bg">
      {/* Header */}
      <header className="border-b border-soc-border bg-soc-panel">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">🛡️</span>
            <div>
              <h1 className="text-base font-bold text-soc-text tracking-tight">Threat Intel Dashboard</h1>
              <p className="text-xs text-soc-muted font-mono">IOC Enrichment — IP · Domain · Hash</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {/* API Status Pills */}
            {apiStatus && (
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-soc-muted">APIs:</span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded border ${apiStatus.virustotal ? 'text-green-400 border-green-800 bg-green-900/20' : 'text-soc-muted border-soc-border'}`}>
                  VT {apiStatus.virustotal ? '✓' : '—'}
                </span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded border ${apiStatus.abuseipdb ? 'text-green-400 border-green-800 bg-green-900/20' : 'text-soc-muted border-soc-border'}`}>
                  ABUSE {apiStatus.abuseipdb ? '✓' : '—'}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded border text-green-400 border-green-800 bg-green-900/20">
                  GEO ✓
                </span>
              </div>
            )}
            <ExportButtons disabled={history.length === 0} />
          </div>
        </div>
      </header>

      {/* API Key Warning Banner */}
      {apiStatus && !apisConfigured && (
        <div className="bg-yellow-900/20 border-b border-yellow-800/50 px-6 py-2">
          <p className="text-xs text-yellow-400 font-mono max-w-7xl mx-auto">
            ⚠️ No API keys configured — VirusTotal and AbuseIPDB results will be unavailable. Copy <code className="bg-soc-bg px-1 rounded">backend/.env.example</code> to <code className="bg-soc-bg px-1 rounded">backend/.env</code> and add your keys. Geolocation via ip-api.com works without a key.
          </p>
        </div>
      )}

      {/* Main Layout */}
      <main className="max-w-7xl mx-auto px-6 py-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Left Column: Search + Results */}
        <div className="space-y-5">
          <SearchBar onSearch={handleSearch} loading={loading} />

          {error && (
            <div className="panel p-4 border-red-800 bg-red-900/20 fade-in">
              <p className="text-sm text-red-400 font-mono">⚠️ {error}</p>
            </div>
          )}

          {loading && !result && (
            <div className="panel p-8 flex flex-col items-center gap-3 fade-in">
              <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
              <p className="text-sm text-soc-muted font-mono">Querying threat intelligence sources…</p>
            </div>
          )}

          {result && <ResultCard result={result} />}

          {!result && !loading && !error && (
            <div className="panel p-10 flex flex-col items-center gap-3 text-center fade-in">
              <span className="text-4xl opacity-40">🔍</span>
              <p className="text-soc-muted text-sm">Enter an IP address, domain, or file hash above to begin enrichment.</p>
              <p className="text-xs text-soc-muted font-mono">Powered by VirusTotal · AbuseIPDB · ip-api.com</p>
            </div>
          )}
        </div>

        {/* Right Column: History */}
        <div className="space-y-3">
          <HistoryPanel
            history={history}
            onSelect={handleSelectHistory}
            onClear={handleClearHistory}
            loading={historyLoading}
          />
          <p className="text-xs text-soc-muted font-mono px-1">
            Results cached 24h. Clicking a history entry skips API calls.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-soc-border mt-12 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="text-xs text-soc-muted font-mono">
            Threat Intel Dashboard · Built by Edward Marez · Devpost Spec-Driven Hackathon 2026
          </p>
          <div className="flex gap-4">
            <a href="https://www.virustotal.com" target="_blank" rel="noreferrer" className="text-xs text-soc-muted hover:text-soc-accent">VirusTotal</a>
            <a href="https://www.abuseipdb.com" target="_blank" rel="noreferrer" className="text-xs text-soc-muted hover:text-soc-accent">AbuseIPDB</a>
            <a href="https://ip-api.com" target="_blank" rel="noreferrer" className="text-xs text-soc-muted hover:text-soc-accent">ip-api.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
