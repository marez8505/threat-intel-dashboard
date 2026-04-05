import React from 'react';
import VerdictBadge from './VerdictBadge';

export default function HistoryPanel({ history, onSelect, onClear, loading }) {
  if (loading) {
    return (
      <div className="panel p-4 space-y-2">
        <p className="source-label">Recent Lookups</p>
        <div className="flex justify-center py-4">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="panel p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="source-label">Recent Lookups ({history.length})</span>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-soc-muted hover:text-red-400 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="text-xs text-soc-muted italic text-center py-4">
          No lookups yet. Search an IOC above to get started.
        </p>
      ) : (
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {history.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onSelect(entry.id)}
              className="w-full text-left px-3 py-2 rounded-lg hover:bg-soc-bg transition-colors group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-soc-text truncate group-hover:text-soc-accent transition-colors flex-1">
                  {entry.indicator}
                </span>
                <VerdictBadge verdict={entry.verdict} />
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-soc-muted border border-soc-border px-1.5 py-0.5 rounded font-mono">
                  {entry.type}
                </span>
                <span className="text-xs text-soc-muted">
                  {new Date(entry.created_at).toLocaleString()}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
