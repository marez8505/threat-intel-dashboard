import React from 'react';
import VerdictBadge from './VerdictBadge';

function SourceSection({ title, icon, children, available, reason }) {
  return (
    <div className="source-card">
      <div className="flex items-center justify-between">
        <span className="source-label">{icon} {title}</span>
        {!available && (
          <span className="text-xs text-soc-muted italic">{reason || 'Unavailable'}</span>
        )}
      </div>
      {available ? children : (
        <p className="text-xs text-soc-muted">
          {reason?.includes('API key') ? (
            <span>Add your API key to <code className="bg-soc-bg px-1 rounded">backend/.env</code> to enable this source.</span>
          ) : reason}
        </p>
      )}
    </div>
  );
}

function StatItem({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-center py-1 border-b border-soc-border/50 last:border-0">
      <span className="source-label">{label}</span>
      <span className={`text-sm font-mono ${highlight || 'text-soc-text'}`}>{value ?? '—'}</span>
    </div>
  );
}

export default function ResultCard({ result }) {
  const { indicator, type, verdict, threatScore, timestamp, fromCache, sources } = result;
  const { virustotal: vt, abuseipdb: abuse, geolocation: geo } = sources || {};

  const vtColor = vt?.detections > 5 ? 'text-red-400' : vt?.detections > 0 ? 'text-yellow-400' : 'text-green-400';

  return (
    <div className="panel p-6 space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-soc-muted uppercase tracking-widest border border-soc-border px-2 py-0.5 rounded">
              {type}
            </span>
            {fromCache && (
              <span className="text-xs text-soc-muted italic">cached</span>
            )}
          </div>
          <h3 className="text-lg font-mono text-soc-text break-all">{indicator}</h3>
          <p className="text-xs text-soc-muted">{new Date(timestamp).toLocaleString()}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <VerdictBadge verdict={verdict} large />
          <div className="flex items-center gap-2">
            <span className="text-xs text-soc-muted font-mono">Threat Score:</span>
            <span className={`text-sm font-mono font-bold ${threatScore >= 60 ? 'text-red-400' : threatScore >= 20 ? 'text-yellow-400' : 'text-green-400'}`}>
              {threatScore}/100
            </span>
          </div>
        </div>
      </div>

      {/* Threat Score Bar */}
      <div className="space-y-1">
        <div className="h-1.5 bg-soc-bg rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${threatScore >= 60 ? 'bg-red-500' : threatScore >= 20 ? 'bg-yellow-500' : 'bg-green-500'}`}
            style={{ width: `${threatScore}%` }}
          />
        </div>
      </div>

      {/* Sources Grid */}
      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">

        {/* VirusTotal */}
        <SourceSection
          title="VirusTotal"
          icon="🦠"
          available={vt?.available}
          reason={vt?.reason}
        >
          <StatItem label="Detections" value={`${vt?.detections ?? 0} / ${vt?.total ?? 0}`} highlight={vtColor} />
          <StatItem label="Malicious" value={vt?.malicious} highlight={vt?.malicious > 0 ? 'text-red-400' : 'text-green-400'} />
          <StatItem label="Suspicious" value={vt?.suspicious} highlight={vt?.suspicious > 0 ? 'text-yellow-400' : 'text-green-400'} />
          {vt?.flaggedEngines?.length > 0 && (
            <div className="pt-1">
              <p className="source-label mb-1">Flagged by</p>
              <div className="flex flex-wrap gap-1">
                {vt.flaggedEngines.map(eng => (
                  <span key={eng} className="text-xs font-mono bg-red-900/30 text-red-300 border border-red-800/50 px-1.5 py-0.5 rounded">
                    {eng}
                  </span>
                ))}
              </div>
            </div>
          )}
          {vt?.notFound && (
            <p className="text-xs text-soc-muted italic">No VT record for this indicator.</p>
          )}
          {vt?.permalink && (
            <a href={vt.permalink} target="_blank" rel="noreferrer" className="text-xs text-soc-accent hover:underline block pt-1">
              View on VirusTotal →
            </a>
          )}
        </SourceSection>

        {/* AbuseIPDB */}
        <SourceSection
          title="AbuseIPDB"
          icon="🚨"
          available={abuse?.available}
          reason={abuse?.reason}
        >
          <StatItem
            label="Abuse Score"
            value={`${abuse?.abuseScore ?? 0}%`}
            highlight={
              (abuse?.abuseScore ?? 0) > 75 ? 'text-red-400' :
              (abuse?.abuseScore ?? 0) > 25 ? 'text-yellow-400' :
              'text-green-400'
            }
          />
          <StatItem label="Total Reports" value={abuse?.totalReports} />
          <StatItem label="ISP" value={abuse?.isp} />
          <StatItem label="Country" value={abuse?.countryName || abuse?.country} />
          <StatItem label="Usage Type" value={abuse?.usageType} />
          {abuse?.isWhitelisted && (
            <p className="text-xs text-green-400 font-mono">✓ Whitelisted</p>
          )}
        </SourceSection>

        {/* Geolocation */}
        <SourceSection
          title="Geolocation"
          icon="🌐"
          available={geo?.available}
          reason={geo?.reason}
        >
          {geo?.isPrivate ? (
            <p className="text-xs text-soc-muted font-mono">Private / reserved IP range — no geolocation available.</p>
          ) : (
            <>
              <StatItem label="Country" value={geo?.country} />
              <StatItem label="Region" value={geo?.region} />
              <StatItem label="City" value={geo?.city} />
              <StatItem label="Coordinates" value={geo?.lat && geo?.lon ? `${geo.lat.toFixed(2)}, ${geo.lon.toFixed(2)}` : null} />
              <StatItem label="ISP" value={geo?.isp} />
              <StatItem label="ASN" value={geo?.asn} />
              <StatItem label="Timezone" value={geo?.timezone} />
            </>
          )}
        </SourceSection>
      </div>
    </div>
  );
}
