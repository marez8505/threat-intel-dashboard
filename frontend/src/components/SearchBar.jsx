import React, { useState } from 'react';

const EXAMPLES = [
  { label: 'IP', value: '8.8.8.8' },
  { label: 'Domain', value: 'google.com' },
  { label: 'SHA256', value: '275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f' }
];

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  };

  return (
    <div className="panel p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-soc-accent animate-pulse" />
        <h2 className="text-sm font-mono text-soc-muted uppercase tracking-widest">IOC Enrichment</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter IP address, domain, or file hash…"
          className="flex-1 bg-soc-bg border border-soc-border rounded-lg px-4 py-3 text-sm font-mono text-soc-text placeholder-soc-muted focus:outline-none focus:border-soc-accent transition-colors"
          disabled={loading}
          autoFocus
        />
        <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading || !value.trim()}>
          {loading ? (
            <>
              <div className="spinner" />
              <span>Enriching…</span>
            </>
          ) : (
            <>
              <span>🔍</span>
              <span>Enrich</span>
            </>
          )}
        </button>
      </form>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-soc-muted">Try:</span>
        {EXAMPLES.map(ex => (
          <button
            key={ex.label}
            onClick={() => setValue(ex.value)}
            className="text-xs font-mono text-soc-accent hover:text-blue-300 transition-colors border border-soc-border hover:border-soc-accent px-2 py-1 rounded"
            disabled={loading}
          >
            {ex.label}: {ex.value.length > 20 ? ex.value.slice(0, 20) + '…' : ex.value}
          </button>
        ))}
      </div>
    </div>
  );
}
