import React from 'react';
import { FireData, CommunityData } from '../types';
import { Flame, Activity, MapPin, AlertTriangle } from 'lucide-react';

interface InfoPanelProps {
  fires: FireData[];
  highlighted: CommunityData | null;
  onFireClick: (name: string) => void;
  communities: CommunityData[];
}

export const InfoPanel: React.FC<InfoPanelProps> = ({ fires, highlighted, communities, onFireClick }) => {
  
  const getVulnerabilityColor = (score: number) => {
    if (score >= 80) return '#D32F2F';
    if (score >= 60) return '#FF9800';
    if (score >= 40) return '#F9A825';
    return '#4CAF50';
  };

  const hotspots = communities
    .filter(c => (c.combinedVulnerability || 0) >= 80 && (c.povertyPercent || 0) >= 50 && (c.asthmaPctl || 0) >= 70)
    .sort((a, b) => (b.combinedVulnerability || 0) - (a.combinedVulnerability || 0))
    .slice(0, 6);

  const renderMeter = (label: string, value?: number, color = '#10b981', suffix = '', max = 100) => (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px] text-slate-400">
        <span>{label}</span>
        <span className="text-slate-200 font-mono">{value !== undefined ? `${value}${suffix}` : '–'}</span>
      </div>
      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(max, value || 0) / max * 100}%`,
            background: color
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Community Profile Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Activity className="w-24 h-24 text-teal-400" />
        </div>

        {highlighted ? (
          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                  {highlighted.location}
                  <span className="text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">Tract {highlighted.censusTract.slice(-4)}</span>
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                  <Flame className="w-3 h-3 text-orange-400" />
                  Nearest fire: {highlighted.nearestFire} · {highlighted.distanceToFireMi} mi
                </p>
              </div>
              <div className="relative w-28 h-28">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(${getVulnerabilityColor(highlighted.combinedVulnerability || 0)} ${(highlighted.combinedVulnerability || 0) * 3.6}deg, #111827 ${(highlighted.combinedVulnerability || 0) * 3.6}deg)`
                  }}
                />
                <div className="absolute inset-2 rounded-full bg-slate-900 border border-slate-700 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-slate-100">{(highlighted.combinedVulnerability || 0).toFixed(0)}</span>
                  <span className="text-[10px] text-slate-400">Vulnerability</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { label: 'Pollution Burden', value: highlighted.pollutionBurdenPctl, suffix: ' pctl' },
                { label: 'Asthma Burden', value: highlighted.asthmaPctl, suffix: ' pctl' },
                { label: 'Poverty Level', value: highlighted.povertyPercent, suffix: '%' },
                { label: 'Housing Burden', value: highlighted.housingBurdenPercent, suffix: '%' },
                { label: 'Vulnerability', value: highlighted.combinedVulnerability, suffix: '/100' },
              ].map((item, idx) => (
                <div key={idx} className="bg-slate-800/60 border border-slate-700 rounded-lg p-2.5">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">{item.label}</div>
                  <div className="text-sm font-bold text-slate-100">{item.value ?? '–'} <span className="text-[10px] text-slate-500">{item.suffix}</span></div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <div className="text-[11px] uppercase text-slate-400 font-bold">Community Profile</div>
              <div className="space-y-2">
                {renderMeter('CES 4.0 Percentile', highlighted.cesPercentile, '#ef4444')}
                {renderMeter('Pollution Burden Pctl', highlighted.pollutionBurdenPctl, '#f97316')}
                {renderMeter('PM2.5 Percentile', highlighted.pm25Pctl, '#60a5fa')}
                {renderMeter('Diesel PM Percentile', highlighted.dieselPmPctl, '#a855f7')}
                {renderMeter('Toxic Releases Pctl', highlighted.toxicReleasePctl, '#e879f9')}
                {renderMeter('Asthma Percentile', highlighted.asthmaPctl, '#22d3ee')}
                {renderMeter('Poverty %', highlighted.povertyPercent, '#fbbf24', '%')}
                {renderMeter('Housing Burden Pctl', highlighted.housingBurdenPctl, '#fb923c')}
                {renderMeter('Unemployment Pctl', highlighted.unemploymentPctl, '#f97316')}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-slate-500 relative z-10">
            <MapPin className="w-8 h-8 mb-2 opacity-50 text-indigo-400" />
            <p className="text-sm font-medium text-slate-300">Hover or click a tract</p>
            <p className="text-xs opacity-70">to open its community profile</p>
          </div>
        )}
      </div>

      {/* Hotspot Detection */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Vulnerability Hotspots
          </h2>
          <span className="text-[10px] text-slate-500">CV ≥ 80 · Poverty ≥ 50 · Asthma ≥ 70</span>
        </div>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          {hotspots.length ? hotspots.map((c, idx) => (
            <div key={c.censusTract} className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-2">
              <div>
                <div className="text-xs font-bold text-slate-200">{idx + 1}. {c.location}</div>
                <div className="text-[10px] text-slate-500">Nearest fire: {c.nearestFire} · {c.distanceToFireMi} mi</div>
              </div>
              <div className="text-right text-xs">
                <div className="text-orange-400 font-bold">{c.combinedVulnerability?.toFixed(1)}</div>
                <div className="text-slate-500 text-[10px]">Pov {c.povertyPercent}% · Asthma {c.asthmaPctl}</div>
              </div>
            </div>
          )) : (
            <p className="text-xs text-slate-500">No tracts meet the hotspot rule.</p>
          )}
        </div>
      </div>

      {/* Interactive Fire List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col shadow-lg overflow-hidden max-h-[240px]">
        <div className="p-3 border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10 flex justify-between items-center">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            Active Incidents
          </h2>
          <span className="text-[10px] text-slate-500 bg-slate-800 px-1.5 rounded">Click to Zoom</span>
        </div>
        <div className="overflow-y-auto p-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-700">
          {fires.map((fire, idx) => (
            <button
              key={idx}
              onClick={() => onFireClick(fire.name)}
              className="w-full text-left bg-slate-800/30 hover:bg-slate-800 border border-slate-700/30 hover:border-orange-500/50 p-2 rounded-lg flex justify-between items-center group transition-all"
            >
              <div>
                <h3 className="font-bold text-slate-300 text-xs group-hover:text-orange-400">{fire.name}</h3>
                <div className="text-[10px] text-slate-500">{fire.date}</div>
              </div>
              <div className="text-right">
                <span className="block text-sm font-mono font-bold text-orange-500/80 group-hover:text-orange-400">{fire.acres.toLocaleString()}</span>
                <span className="text-[9px] text-slate-600 uppercase">Acres</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
