import React from 'react';
import { exportCSV, exportJSON } from '../api/client';

export default function ExportButtons({ disabled }) {
  return (
    <div className="flex gap-2 flex-wrap">
      <button
        onClick={exportCSV}
        disabled={disabled}
        className="btn-ghost flex items-center gap-1.5 text-xs"
        title="Export history as CSV"
      >
        <span>📥</span>
        <span>Export CSV</span>
      </button>
      <button
        onClick={exportJSON}
        disabled={disabled}
        className="btn-ghost flex items-center gap-1.5 text-xs"
        title="Export history as JSON"
      >
        <span>📋</span>
        <span>Export JSON</span>
      </button>
    </div>
  );
}
