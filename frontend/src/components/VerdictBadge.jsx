import React from 'react';

const ICONS = {
  malicious: '🔴',
  suspicious: '🟡',
  clean: '🟢',
  unknown: '⚪'
};

export default function VerdictBadge({ verdict, large = false }) {
  const cls = verdict ? `badge-${verdict}` : 'badge-unknown';
  const icon = ICONS[verdict] || '⚪';
  const label = verdict?.toUpperCase() || 'UNKNOWN';

  if (large) {
    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono font-bold text-base
        ${verdict === 'malicious' ? 'bg-red-900/40 text-red-400 border-red-700 glow-red' : ''}
        ${verdict === 'suspicious' ? 'bg-yellow-900/40 text-yellow-400 border-yellow-700 glow-yellow' : ''}
        ${verdict === 'clean' ? 'bg-green-900/40 text-green-400 border-green-700 glow-green' : ''}
        ${!verdict || verdict === 'unknown' ? 'bg-gray-800 text-gray-400 border-gray-600' : ''}
      `}>
        <span>{icon}</span>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <span className={cls}>{icon} {label}</span>
  );
}
