import React, { useState, useMemo, useEffect } from 'react';
import { COMMUNITY_CSV, FIRE_DATA, SMOKE_PLUMES } from './constants';
import { ImpactMap } from './components/ImpactMap';
import { Charts } from './components/Charts';
import { InfoPanel } from './components/InfoPanel';
import { AIChat } from './components/AIChat';
import { CommunityData } from './types';
import { Flame, Home, Map, BookOpen, X, ChevronRight, MousePointer, Table } from 'lucide-react';
import { point, distance } from '@turf/turf';
import Analysis from './components/Analysis';
import CoverPage from './components/CoverPage';
import LoadingScreen from './components/LoadingScreen';
import LearnMore from './components/LearnMore';

type TabType = 'map' | 'insights' | 'data' | 'learn';

// Lightweight CSV parser tailored to the embedded CalEnviroScreen sample.
const parseCommunityCsv = (csv: string): CommunityData[] => {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());

  return lines.slice(1).map(line => {
    const cols = line.split(',').map(c => c.trim());
    const row: any = {};
    headers.forEach((header, idx) => {
      const value = cols[idx];
      if (header === 'tract' || header === 'city') {
        row[header] = value;
      } else {
        row[header] = parseFloat(value);
      }
    });

    // Normalize fields to match the UI expectations.
    return {
      censusTract: row.tract,
      tract: row.tract,
      city: row.city,
      location: row.city,
      lat: row.lat,
      lng: row.lon,
      lon: row.lon,
      cesScore: row.ces_score,
      cesPercentile: row.ces_percentile,
      pollutionBurdenPctl: row.pollution_burden_pctl,
      pollutionBurdenScore: row.pollution_burden_pctl, // proxy when only pct is available
      pm25Pctl: row.pm25_pctl,
      dieselPmPctl: row.diesel_pm_pctl,
      toxicReleasePctl: row.toxic_releases_pctl,
      asthmaPctl: row.asthma_pctl,
      cardioPctl: row.cardio_pctl,
      povertyPercent: row.poverty_percent,
      housingBurdenPercent: row.housing_burden_percent,
      housingBurdenPctl: row.housing_burden_pctl,
      unemploymentPctl: row.unemployment_pctl,
      popCharScore: row.pop_char_score,
      popCharPctl: row.pop_char_pctl,
      aqi: row.aqi,
      pm25: row.pm25,
      // Legacy aliases used in existing UI
      asthma: row.asthma_pctl,
      poverty: row.poverty_percent,
    } as CommunityData;
  });
};

const App: React.FC = () => {
  const [highlightedCommunity, setHighlightedCommunity] = useState<CommunityData | null>(null);
  const [vulnerabilityThreshold, setVulnerabilityThreshold] = useState<number>(0);
  const [activeFireId, setActiveFireId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('map');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [guideStep, setGuideStep] = useState<number>(0);
  const [showPollution, setShowPollution] = useState(true);
  const [showPoverty, setShowPoverty] = useState(true);
  const [showPm, setShowPm] = useState(true);
  const [showVulnerability, setShowVulnerability] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);
  const [showFires, setShowFires] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Simulate initial loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const baseCommunities = useMemo(() => parseCommunityCsv(COMMUNITY_CSV), []);

  // Geospatial Processing using Turf.js + Combined Vulnerability
  const processedCommunityData = useMemo(() => {
    return baseCommunities.map(community => {
      const from = point([community.lng, community.lat]);
      let minDistance = Infinity;
      let nearestFireName = '';

      FIRE_DATA.forEach(fire => {
        const to = point([fire.lng, fire.lat]);
        const d = distance(from, to, { units: 'miles' });
        if (d < minDistance) {
          minDistance = d;
          nearestFireName = fire.name;
        }
      });

      // Combined Vulnerability Score per spec
      const combinedVulnerabilityRaw =
        (community.pollutionBurdenPctl * 0.35) +
        (community.asthmaPctl * 0.25) +
        (community.povertyPercent * 0.20) +
        (community.housingBurdenPctl * 0.20);

      const combinedVulnerability = Math.min(100, Math.round((combinedVulnerabilityRaw + Number.EPSILON) * 10) / 10);
      const distanceMi = parseFloat(minDistance.toFixed(1));

      // Risk blends vulnerability with proximity
      const riskScore = parseFloat((combinedVulnerability / Math.max(1, distanceMi)).toFixed(1));

      return {
        ...community,
        nearestFire: nearestFireName,
        distanceToFireMi: distanceMi,
        distanceToFire: distanceMi,
        combinedVulnerability,
        riskScore,
        combinedRiskScore: riskScore,
      };
    });
  }, [baseCommunities]);

  const filteredCommunities = useMemo(() => {
    return processedCommunityData.filter(c => c.combinedVulnerability >= vulnerabilityThreshold);
  }, [processedCommunityData, vulnerabilityThreshold]);

  const searchedCommunities = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return filteredCommunities;
    return filteredCommunities.filter(c =>
      c.location.toLowerCase().includes(term) ||
      c.censusTract.includes(term)
    );
  }, [filteredCommunities, searchTerm]);

  // HUD Statistics
  const totalAcres = FIRE_DATA.reduce((sum, f) => sum + f.acres, 0);
  const avgAsthma = Math.round(processedCommunityData.reduce((sum, c) => sum + c.asthma, 0) / processedCommunityData.length);
  const trackedCount = filteredCommunities.length;

  // Show loading screen initially
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Tab configuration
  const tabs = [
    { id: 'map' as TabType, label: 'Map View', icon: Map },
    { id: 'insights' as TabType, label: 'Community Insights', icon: Home },
    { id: 'data' as TabType, label: 'Data Explorer', icon: Table },
    { id: 'learn' as TabType, label: 'Learn More', icon: BookOpen },
  ];

  // Guide steps for user onboarding
  const guideSteps = [
    {
      title: 'Welcome!',
      description: 'Explore the LA Wildfire Environmental Justice Dashboard. Click the tabs above to navigate between views.',
      target: 'tabs',
    },
    {
      title: 'Map View',
      description: 'Use the three-panel layout: left filters, center map, right insights.',
      target: 'map',
    },
    {
      title: 'Community Insights',
      description: 'See high-level takeaways, charts, and comparisons.',
      target: 'insights',
    },
    {
      title: 'Data Explorer',
      description: 'Review the tract-level dataset in a sortable table.',
      target: 'data',
    },
    {
      title: 'Learn More Tab',
      description: 'Quick summaries of Davis (1999), Schlanger (2025), and EJ frameworks.',
      target: 'learn',
    },
  ];

  const handleNextGuideStep = () => {
    if (guideStep < guideSteps.length - 1) {
      setGuideStep(guideStep + 1);
    } else {
      setShowGuide(false);
    }
  };

  const handleDismissGuide = () => {
    setShowGuide(false);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden font-sans selection:bg-orange-500/30 text-slate-100">

      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/95 backdrop-blur flex items-center justify-between px-6 shrink-0 z-50 shadow-lg shadow-black/20">
        <div className="flex items-center gap-3">
          <div className="bg-orange-500/20 p-2 rounded-lg border border-orange-500/50 animate-pulse">
             <Flame className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100">
              LA Wildfire Analysis <span className="text-orange-500 font-light">| v2.0</span>
            </h1>
            <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">Environmental Justice Impact Dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-8">
            {/* HUD Stats */}
            {activeTab === 'map' && (
                <div className="hidden lg:flex gap-8">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Total Burned</span>
                        <span className="text-lg font-mono font-bold text-orange-500">{totalAcres.toLocaleString()} <span className="text-xs text-orange-500/60">ac</span></span>
                    </div>
                    <div className="flex flex-col items-end border-l border-slate-800 pl-8">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Avg Asthma Rate</span>
                        <span className="text-lg font-mono font-bold text-blue-400">{avgAsthma} <span className="text-xs text-blue-400/60">/10k</span></span>
                    </div>
                    <div className="flex flex-col items-end border-l border-slate-800 pl-8">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Communities</span>
                        <span className="text-lg font-mono font-bold text-slate-200">{trackedCount}</span>
                    </div>
                </div>
            )}

            {/* Tab Navigation */}
            <nav className="flex items-center gap-1 bg-slate-800/50 p-1.5 rounded-xl relative">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      nav-tab-button
                      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
                      transition-all duration-300 ease-out relative overflow-hidden
                      ${isActive
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                        : 'text-slate-300 hover:text-white'
                      }
                    `}
                  >
                    {/* Hover glow effect for inactive tabs */}
                    {!isActive && (
                      <span className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-orange-500/20 to-orange-500/0 opacity-0 hover-glow transition-opacity duration-300" />
                    )}
                    {/* Active tab shine effect */}
                    {isActive && (
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-tab-shine" />
                    )}
                    <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'animate-bounce-subtle' : ''}`} />
                    <span className="hidden sm:inline relative z-10">{tab.label}</span>
                  </button>
                );
              })}

              {/* Guide tooltip pointing to tabs */}
              {showGuide && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 translate-y-full z-50">
                  <div className="relative bg-slate-800 border border-orange-500/50 rounded-xl p-4 shadow-xl shadow-black/30 w-72 animate-guide-appear">
                    {/* Arrow pointing up */}
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-800 border-l border-t border-orange-500/50 rotate-45" />

                    {/* Guide content */}
                    <div className="relative">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <MousePointer className="w-4 h-4 text-orange-400 animate-bounce" />
                          <h3 className="font-bold text-orange-400">{guideSteps[guideStep].title}</h3>
                        </div>
                        <button
                          onClick={handleDismissGuide}
                          className="text-slate-500 hover:text-slate-300 transition-colors p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">{guideSteps[guideStep].description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          {guideSteps.map((_, i) => (
                            <div
                              key={i}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                i === guideStep ? 'bg-orange-500' : 'bg-slate-600'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          onClick={handleNextGuideStep}
                          className="flex items-center gap-1 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors"
                        >
                          {guideStep < guideSteps.length - 1 ? 'Next' : 'Got it!'}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </nav>
        </div>
      </header>

      {/* Content based on active tab */}
      {activeTab === 'map' && (
        <main className="flex-1 p-3 lg:p-6 overflow-hidden relative">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 h-full">
            {/* Left sidebar */}
            <div className="xl:col-span-3 bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 overflow-y-auto">
              <div>
                <h3 className="text-sm font-bold">Filters</h3>
                <p className="text-xs text-slate-500">Combined Vulnerability threshold</p>
                <div className="mt-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={vulnerabilityThreshold}
                    onChange={(e) => setVulnerabilityThreshold(parseFloat(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>0</span>
                    <span>{vulnerabilityThreshold}</span>
                    <span>100</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold">Layers</h3>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showPollution} onChange={(e) => setShowPollution(e.target.checked)} /> Pollution Burden</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showPoverty} onChange={(e) => setShowPoverty(e.target.checked)} /> Poverty</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showPm} onChange={(e) => setShowPm(e.target.checked)} /> PM2.5</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showVulnerability} onChange={(e) => setShowVulnerability(e.target.checked)} /> Vulnerability</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showHotspots} onChange={(e) => setShowHotspots(e.target.checked)} /> Hotspots</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showFires} onChange={(e) => setShowFires(e.target.checked)} /> Fires</label>
              </div>

              <div>
                <h3 className="text-sm font-bold mb-1">Search Tracts</h3>
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by tract or name"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-500"
                />
                <div className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                  {searchedCommunities.slice(0, 6).map(c => (
                    <button
                      key={c.censusTract}
                      onClick={() => setHighlightedCommunity(c)}
                      className="w-full text-left text-xs bg-slate-800/70 hover:bg-slate-800 border border-slate-700 px-2 py-1 rounded"
                    >
                      {c.location} ({c.censusTract})
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs text-slate-500">
                Legend highlights: Pollution (purple ramp), PM2.5 (deep red ramp), Poverty (yellow-red ramp), Vulnerability (green→red), Fires (orange outlines).
              </div>
            </div>

            {/* Map */}
            <div className="xl:col-span-6 flex flex-col min-h-[400px] rounded-xl overflow-hidden shadow-2xl border border-slate-700">
              <ImpactMap
                communities={searchedCommunities}
                fires={FIRE_DATA}
                smokePlumes={SMOKE_PLUMES}
                onHover={setHighlightedCommunity}
                highlighted={highlightedCommunity}
                activeFireId={activeFireId}
                showPollution={showPollution}
                showPoverty={showPoverty}
                showPm={showPm}
                showVulnerability={showVulnerability}
                showHotspots={showHotspots}
                showFires={showFires}
              />
            </div>

            {/* Right Column */}
            <div className="xl:col-span-3 flex flex-col gap-4 overflow-y-auto pr-1">
              <InfoPanel
                fires={FIRE_DATA}
                highlighted={highlightedCommunity}
                communities={searchedCommunities}
                onFireClick={setActiveFireId}
              />
              <div className="flex-1 min-h-[320px]">
                <Charts data={searchedCommunities} highlighted={highlightedCommunity} />
              </div>
            </div>
          </div>
        </main>
      )}
      {activeTab === 'map' && <AIChat communities={processedCommunityData} fires={FIRE_DATA} />}

      {activeTab === 'insights' && (
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-6">
          <CoverPage />
          <Analysis />
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <Charts data={processedCommunityData} highlighted={highlightedCommunity} />
          </div>
        </main>
      )}

      {activeTab === 'data' && (
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h2 className="text-lg font-bold mb-2">Data Explorer</h2>
            <p className="text-sm text-slate-400 mb-4">Census tract indicators with combined vulnerability.</p>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="bg-slate-800 text-slate-200">
                  <tr>
                    <th className="p-2 text-left">Tract</th>
                    <th className="p-2 text-left">Community</th>
                    <th className="p-2 text-left">CES</th>
                    <th className="p-2 text-left">Pollution</th>
                    <th className="p-2 text-left">PM2.5</th>
                    <th className="p-2 text-left">Asthma</th>
                    <th className="p-2 text-left">Poverty%</th>
                    <th className="p-2 text-left">Housing%</th>
                    <th className="p-2 text-left">Combined</th>
                  </tr>
                </thead>
                <tbody>
                  {processedCommunityData.map((c) => (
                    <tr key={c.censusTract} className="border-b border-slate-800 hover:bg-slate-800/50">
                      <td className="p-2">{c.censusTract}</td>
                      <td className="p-2">{c.location}</td>
                      <td className="p-2">{c.cesScore}</td>
                      <td className="p-2">{c.pollutionBurdenPctl}</td>
                      <td className="p-2">{c.pm25Pctl}</td>
                      <td className="p-2">{c.asthmaPctl}</td>
                      <td className="p-2">{c.povertyPercent}</td>
                      <td className="p-2">{c.housingBurdenPercent}</td>
                      <td className="p-2">{c.combinedVulnerability}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {activeTab === 'learn' && (
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          <LearnMore />
        </main>
      )}

      {/* Custom styles for animations */}
      <style>{`
        @keyframes tab-shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-tab-shine {
          animation: tab-shine 2s ease-in-out infinite;
        }

        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 1s ease-in-out infinite;
        }

        @keyframes guide-appear {
          0% {
            opacity: 0;
            transform: translateY(-10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-guide-appear {
          animation: guide-appear 0.3s ease-out forwards;
        }

        /* Enhanced hover effects for nav buttons */
        .nav-tab-button:not(.bg-gradient-to-r):hover .hover-glow {
          opacity: 1;
        }

        .nav-tab-button:not(.bg-gradient-to-r):hover {
          background: linear-gradient(135deg, rgba(249, 115, 22, 0.15) 0%, rgba(251, 146, 60, 0.1) 100%);
          border: 1px solid rgba(249, 115, 22, 0.3);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.2);
        }

        .nav-tab-button:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
};

export default App;
