import React from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Label,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { CommunityData } from '../types';

interface ChartsProps {
  data: CommunityData[];
  highlighted: CommunityData | null;
}

export const Charts: React.FC<ChartsProps> = ({ data, highlighted }) => {
  const colorByVulnerability = (score: number) => {
    if (score >= 80) return '#D32F2F';
    if (score >= 60) return '#FF9800';
    if (score >= 40) return '#F9A825';
    return '#4CAF50';
  };

  const vulnerableTop = [...data]
    .sort((a, b) => (b.combinedVulnerability || 0) - (a.combinedVulnerability || 0))
    .slice(0, 10)
    .map((d) => ({
      name: d.location,
      vuln: parseFloat((d.combinedVulnerability || 0).toFixed(1)),
    }));

  const histogramBins = Array.from({ length: 10 }, (_, i) => ({
    bucket: `${i * 10}-${(i + 1) * 10}`,
    min: i * 10,
    max: (i + 1) * 10,
    count: 0,
  }));
  data.forEach((c) => {
    const v = c.combinedVulnerability || 0;
    const idx = Math.min(histogramBins.length - 1, Math.floor(v / 10));
    histogramBins[idx].count += 1;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
      {/* Pollution vs Asthma Scatter */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg min-h-[220px]">
        <h3 className="text-sm font-bold text-slate-100 mb-1 flex items-center gap-2">
          <span className="w-2 h-2 bg-blue-500 rounded-full" />
          Pollution vs Asthma
        </h3>
        <p className="text-[10px] text-slate-400 mb-2">Color encodes Combined Vulnerability.</p>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                type="number"
                dataKey="pm25Pctl"
                name="PM2.5 Pctl"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10 }}
              >
                <Label value="PM2.5 Percentile" offset={0} position="insideBottom" fill="#64748b" fontSize={10} dy={5} />
              </XAxis>
              <YAxis
                type="number"
                dataKey="asthmaPctl"
                name="Asthma Pctl"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10 }}
              >
                <Label value="Asthma ED Visit Percentile" angle={-90} position="insideLeft" fill="#64748b" fontSize={10} />
              </YAxis>
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', fontSize: '12px' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Scatter
                name="Communities"
                data={data}
                shape="circle"
                fill="#38bdf8"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colorByVulnerability(entry.combinedVulnerability || 0)} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Housing Burden vs Poverty */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg min-h-[220px]">
        <h3 className="text-sm font-bold text-slate-100 mb-1 flex items-center gap-2">
          <span className="w-2 h-2 bg-amber-400 rounded-full" />
          Housing Burden vs Poverty
        </h3>
        <p className="text-[10px] text-slate-400 mb-2">Do high rent-burden tracts also show higher poverty?</p>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                type="number"
                dataKey="housingBurdenPctl"
                name="Housing Burden Pctl"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10 }}
              >
                <Label value="Housing Burden Percentile" offset={0} position="insideBottom" fill="#64748b" fontSize={10} dy={5} />
              </XAxis>
              <YAxis
                type="number"
                dataKey="povertyPercent"
                name="Poverty %"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10 }}
              >
                <Label value="Poverty Rate (%)" angle={-90} position="insideLeft" fill="#64748b" fontSize={10} />
              </YAxis>
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', fontSize: '12px' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Scatter
                name="Communities"
                data={data}
                shape="circle"
                fill="#fb923c"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-housing-${index}`} fill={colorByVulnerability(entry.combinedVulnerability || 0)} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Vulnerability Distribution */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg min-h-[220px]">
        <h3 className="text-sm font-bold text-slate-100 mb-1 flex items-center gap-2">
          <span className="w-2 h-2 bg-lime-400 rounded-full" />
          Vulnerability Distribution
        </h3>
        <p className="text-[10px] text-slate-400 mb-2">Histogram of Combined Vulnerability across all tracts.</p>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={histogramBins} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="bucket" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} />
              <Bar dataKey="count" name="Tracts" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top 10 Vulnerable Communities */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col shadow-lg min-h-[220px]">
        <h3 className="text-sm font-bold text-slate-100 mb-1 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full" />
          Top 10 Most Vulnerable
        </h3>
        <p className="text-[10px] text-slate-400 mb-2">Ordered by Combined Vulnerability Score.</p>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={vulnerableTop}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 50, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#94a3b8"
                tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                width={80}
              />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} />
              <Bar dataKey="vuln" name="Combined Vulnerability" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={18}>
                {vulnerableTop.map((entry, index) => (
                  <Cell key={`cell-top-${index}`} fill={index < 3 ? '#b91c1c' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
