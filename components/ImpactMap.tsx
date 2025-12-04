import React, { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, Circle, Popup, Tooltip as LeafletTooltip, useMap, LayersControl, LayerGroup } from 'react-leaflet';
import { CommunityData, FireData, SmokePlume } from '../types';
import L, { LatLngTuple } from 'leaflet';
import { Flame, Wind } from 'lucide-react';

interface ImpactMapProps {
  communities: CommunityData[];
  fires: FireData[];
  smokePlumes: SmokePlume[];
  onHover: (community: CommunityData | null) => void;
  highlighted: CommunityData | null;
  activeFireId: string | null;
  showPollution: boolean;
  showPoverty: boolean;
  showPm: boolean;
  showVulnerability: boolean;
  showHotspots: boolean;
  showFires: boolean;
}

// CSS for animations and smoke effects
const mapStyles = `
  @keyframes ripple {
    0% { transform: scale(0.8); opacity: 1; border-width: 2px; }
    100% { transform: scale(2.5); opacity: 0; border-width: 0px; }
  }
  @keyframes fire-flicker {
    0% { transform: scale(1) rotate(-3deg); opacity: 0.9; }
    25% { transform: scale(1.1) rotate(3deg); opacity: 1; }
    50% { transform: scale(0.95) rotate(-3deg); opacity: 0.85; }
    75% { transform: scale(1.05) rotate(3deg); opacity: 1; }
    100% { transform: scale(1) rotate(-3deg); opacity: 0.9; }
  }
  @keyframes smoke-drift {
    0% { transform: translate(0, 0) scale(1); opacity: 0.4; }
    50% { transform: translate(10px, -5px) scale(1.05); opacity: 0.3; }
    100% { transform: translate(0, 0) scale(1); opacity: 0.4; }
  }
  .fire-marker-container {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .fire-ripple {
    position: absolute;
    border-radius: 50%;
    border: 2px solid #f97316;
    box-shadow: 0 0 10px #c2410c;
    width: 100%;
    height: 100%;
    animation: ripple 2s cubic-bezier(0, 0.2, 0.8, 1) infinite;
  }
  .fire-icon-wrapper {
    position: relative;
    z-index: 10;
    animation: fire-flicker 1.5s ease-in-out infinite alternate;
    filter: drop-shadow(0 0 6px rgba(234, 88, 12, 0.6));
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .smoke-plume {
    filter: blur(8px);
    animation: smoke-drift 8s ease-in-out infinite alternate;
    transform-origin: center;
  }
`;

// Component to fix map size on initial render
const MapResizer: React.FC = () => {
  const map = useMap();
  
  useEffect(() => {
    // Invalidate size after a short delay to ensure container is fully rendered
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    
    // Also handle window resize
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [map]);

  return null;
};

// Component to handle map interactions from external props
const MapController: React.FC<{ activeFireId: string | null; fires: FireData[] }> = ({ activeFireId, fires }) => {
  const map = useMap();
  
  useEffect(() => {
    if (activeFireId) {
      const fire = fires.find(f => f.name === activeFireId);
      if (fire) {
        map.flyTo([fire.lat, fire.lng], 11, { duration: 1.5 });
      }
    }
  }, [activeFireId, fires, map]);

  return null;
};

// Heatmap Layer to visualize density of high-risk communities
const HeatmapLayer: React.FC<{ communities: CommunityData[] }> = ({ communities }) => {
  return (
    <>
      {communities.map((c, idx) => {
        const intensity = Math.max(0, (c.cesScore - 70) / 15);
        if (intensity <= 0) return null;

        return (
          <Circle
            key={`heat-${idx}`}
            center={[c.lat, c.lng]}
            radius={2000 + (intensity * 1500)}
            pathOptions={{
              stroke: false,
              fillColor: '#ef4444',
              fillOpacity: 0.08,
            }}
            interactive={false}
          />
        );
      })}
    </>
  );
};

// Smoke Plume Layer
const SmokeLayer: React.FC<{ plumes: SmokePlume[] }> = ({ plumes }) => {
  const getColor = (intensity: string) => {
    switch (intensity) {
      case 'Hazardous': return '#7f1d1d'; // Dark Red/Brown
      case 'Heavy': return '#78350f'; // Brown
      case 'Moderate': return '#d97706'; // Amber
      default: return '#9ca3af'; // Gray
    }
  };

  return (
    <>
      {plumes.map((plume) => (
         <Circle
            key={plume.id}
            center={[plume.lat, plume.lng]}
            radius={plume.radius}
            pathOptions={{
               className: 'smoke-plume',
               fillColor: getColor(plume.intensity),
               fillOpacity: 0.35,
               stroke: false
            }}
            interactive={false}
         />
      ))}
    </>
  );
};

// Animated Fire Layer
const FireLayer: React.FC<{ fires: FireData[] }> = ({ fires }) => {
  const map = useMap();

  const createFireIcon = (acres: number) => {
    const size = Math.max(40, Math.sqrt(acres) * 0.5); 
    const iconSize = size * 0.6; 
    
    return L.divIcon({
      className: '', 
      html: `
        <div class="fire-marker-container" style="width: ${size}px; height: ${size}px;">
          <div class="fire-ripple"></div>
          <div class="fire-ripple" style="animation-delay: 0.6s;"></div>
          <div class="fire-icon-wrapper" style="width: ${iconSize}px; height: ${iconSize}px;">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;">
               <defs>
                 <linearGradient id="fireGradient-${acres}" x1="0" y1="1" x2="0" y2="0">
                   <stop offset="10%" stop-color="#ea580c" />
                   <stop offset="90%" stop-color="#fbbf24" />
                 </linearGradient>
               </defs>
               <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.1.2-2.2.6-3.3a1 1 0 0 0 .9 2.8z" fill="url(#fireGradient-${acres})" stroke="#7c2d12" stroke-width="0.5" />
            </svg>
          </div>
        </div>
      `,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
  };

  return (
    <>
      {fires.map((fire) => (
        <Marker
          key={fire.name}
          position={[fire.lat, fire.lng]}
          icon={createFireIcon(fire.acres)}
          eventHandlers={{
            click: () => {
               map.flyTo([fire.lat, fire.lng], 12, { duration: 1.5 });
            }
          }}
        >
           <LeafletTooltip direction="top" offset={[0, -20]} className="bg-slate-900 border-orange-500 text-orange-100 font-bold rounded-lg shadow-lg p-0">
                <div className="text-center p-1">
                  <div className="uppercase tracking-wide text-xs">{fire.name} Fire</div>
                  <div className="text-[10px] font-normal text-orange-300">{fire.acres.toLocaleString()} acres</div>
                </div>
           </LeafletTooltip>
        </Marker>
      ))}
    </>
  );
};

export const ImpactMap: React.FC<ImpactMapProps> = ({ communities, fires, smokePlumes, onHover, highlighted, activeFireId, showPollution, showPoverty, showPm, showVulnerability, showHotspots, showFires }) => {
  const center: LatLngTuple = [34.05, -118.25]; // Centered on LA

  const getVulnerabilityColor = (score: number) => {
    if (score >= 80) return '#D32F2F';
    if (score >= 60) return '#FF9800';
    if (score >= 40) return '#F9A825';
    return '#4CAF50';
  };

  const getPmColor = (pctl: number) => {
    if (pctl >= 85) return '#FF7043';
    if (pctl >= 70) return '#FFB74D';
    if (pctl >= 50) return '#FFD54F';
    return '#81C784';
  };

  const getHousingColor = (pctl: number) => {
    if (pctl >= 80) return '#F57C00';
    if (pctl >= 65) return '#FFCA28';
    if (pctl >= 50) return '#FFE082';
    return '#66BB6A';
  };

  const getPovertyColor = (poverty: number) => {
    if (poverty >= 60) return '#FF6F00';
    if (poverty >= 45) return '#FFA000';
    if (poverty >= 30) return '#FFB300';
    if (poverty >= 20) return '#FFD54F';
    return '#FFF59D';
  };

  const getPollutionColor = (pctl: number) => {
    if (pctl >= 90) return '#6A1B9A';
    if (pctl >= 70) return '#8E24AA';
    if (pctl >= 50) return '#AB47BC';
    if (pctl >= 30) return '#CE93D8';
    return '#E1BEE7';
  };

  const getPointBorder = (community: CommunityData) => {
    return highlighted?.censusTract === community.censusTract ? '#ffffff' : '#111827';
  };

  const getAQIColor = (aqi: number) => {
      if (aqi > 150) return 'text-red-500';
      if (aqi > 100) return 'text-orange-500';
      if (aqi > 50) return 'text-yellow-500';
      return 'text-green-500';
  };

  return (
    <div className="h-full w-full relative bg-slate-900 z-0">
      <style>{mapStyles}</style>
      <MapContainer
        center={center}
        zoom={10}
        scrollWheelZoom={true}
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapResizer />
        <MapController activeFireId={activeFireId} fires={fires} />

        <LayersControl position="topright" collapsed={false}>
          {showPollution && (
            <LayersControl.Overlay name="Pollution Burden" checked>
              <LayerGroup>
                {communities.map((community) => (
                  <Circle
                    key={`pollution-${community.censusTract}`}
                    center={[community.lat, community.lng]}
                    radius={1900}
                    pathOptions={{
                      stroke: false,
                      fillColor: getPollutionColor(community.pollutionBurdenPctl || 0),
                      fillOpacity: 0.35,
                    }}
                    eventHandlers={{ click: () => onHover(community) }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                      <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-xl text-slate-100 min-w-[200px]">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-sm">{community.location}</span>
                          <span className="text-xs text-purple-300 font-semibold">Pollution Burden</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Pollution Burden Pctl</span>
                            <span className="font-mono text-slate-200">{community.pollutionBurdenPctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Diesel PM Pctl</span>
                            <span className="font-mono text-slate-200">{community.dieselPmPctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Toxic Releases Pctl</span>
                            <span className="font-mono text-slate-200">{community.toxicReleasePctl}</span>
                          </div>
                        </div>
                      </div>
                    </LeafletTooltip>
                  </Circle>
                ))}
              </LayerGroup>
            </LayersControl.Overlay>
          )}

          {showVulnerability && (
            <LayersControl.Overlay name="Community Points" checked>
              <LayerGroup>
                {communities.map((community) => (
                  <CircleMarker
                    key={community.censusTract}
                    center={[community.lat, community.lng]}
                    radius={highlighted?.censusTract === community.censusTract ? 11 : 7}
                    pathOptions={{
                      fillColor: getVulnerabilityColor(community.combinedVulnerability || community.cesScore),
                      fillOpacity: 0.95,
                      weight: highlighted?.censusTract === community.censusTract ? 3 : 1,
                      stroke: true,
                      color: getPointBorder(community)
                    }}
                    eventHandlers={{
                      mouseover: () => onHover(community),
                      mouseout: () => onHover(null),
                      click: () => onHover(community)
                    }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                      <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-xl text-slate-100 min-w-[220px]">
                        <div className="flex justify-between items-center mb-2 pb-1 border-b border-slate-700">
                          <span className="font-bold text-sm">{community.location}</span>
                          {community.aqi && (
                            <div className={`flex items-center gap-1 text-xs font-bold ${getAQIColor(community.aqi)}`}>
                              <Wind className="w-3 h-3" />
                              AQI {community.aqi}
                            </div>
                          )}
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Combined Vulnerability:</span>
                            <span className="font-mono text-orange-400 font-bold">{community.combinedVulnerability?.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">CES Score / Pctl:</span>
                            <span className="font-mono text-red-400 font-bold">{community.cesScore} / {community.cesPercentile}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Pollution Burden Pctl:</span>
                            <span className="font-mono text-slate-200">{community.pollutionBurdenPctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">PM2.5 Pctl:</span>
                            <span className="font-mono text-slate-200">{community.pm25Pctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Housing Burden Pctl:</span>
                            <span className="font-mono text-slate-200">{community.housingBurdenPctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Asthma Pctl:</span>
                            <span className="font-mono text-slate-200">{community.asthmaPctl}</span>
                          </div>
                          <div className="mt-2 pt-2 border-t border-slate-800 flex items-center gap-2 text-orange-300">
                            <Flame className="w-3 h-3" />
                            <span>{community.distanceToFire} mi to {community.nearestFire} Fire · Risk {community.riskScore}</span>
                          </div>
                        </div>
                      </div>
                    </LeafletTooltip>
                  </CircleMarker>
                ))}
              </LayerGroup>
            </LayersControl.Overlay>
          )}

          {showHotspots && (
            <LayersControl.Overlay name="Vulnerability Hotspots" checked>
              <LayerGroup>
                {communities.map((community) => (
                  <Circle
                    key={`vuln-${community.censusTract}`}
                    center={[community.lat, community.lng]}
                    radius={1800}
                    pathOptions={{
                      stroke: false,
                      fillColor: getVulnerabilityColor(community.combinedVulnerability || 0),
                      fillOpacity: 0.35,
                    }}
                    eventHandlers={{ click: () => onHover(community) }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                      <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-xl text-slate-100 min-w-[200px]">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-sm">{community.location}</span>
                          <span className="text-xs text-orange-300 font-semibold">Hotspot</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Combined Vulnerability</span>
                            <span className="font-mono text-orange-400 font-bold">{community.combinedVulnerability?.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Poverty %</span>
                            <span className="font-mono text-slate-200">{community.povertyPercent}</span>
                          </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Housing Burden Pctl</span>
                          <span className="font-mono text-slate-200">{community.housingBurdenPctl}</span>
                        </div>
                      </div>
                    </div>
                  </LeafletTooltip>
                </Circle>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
          )}

          {showPm && (
            <LayersControl.Overlay name="PM2.5 Sensitivity">
              <LayerGroup>
                {communities.map((community) => (
                  <Circle
                    key={`pm-${community.censusTract}`}
                    center={[community.lat, community.lng]}
                    radius={1600}
                    pathOptions={{
                      stroke: false,
                      fillColor: getPmColor(community.pm25Pctl),
                      fillOpacity: 0.3,
                    }}
                    eventHandlers={{ click: () => onHover(community) }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                      <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-xl text-slate-100 min-w-[200px]">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-sm">{community.location}</span>
                          <span className="text-xs text-blue-300 font-semibold">PM2.5</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">PM2.5 Percentile</span>
                            <span className="font-mono text-slate-200">{community.pm25Pctl}</span>
                          </div>
                          {community.pm25 && (
                            <div className="flex justify-between">
                              <span className="text-slate-400">PM2.5 (µg/m³)</span>
                              <span className="font-mono text-slate-200">{community.pm25}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-slate-400">Diesel PM Pctl</span>
                            <span className="font-mono text-slate-200">{community.dieselPmPctl}</span>
                          </div>
                        </div>
                      </div>
                  </LeafletTooltip>
                </Circle>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
          )}

          {showPoverty && (
            <LayersControl.Overlay name="Poverty Rate">
              <LayerGroup>
                {communities.map((community) => (
                  <Circle
                    key={`poverty-${community.censusTract}`}
                    center={[community.lat, community.lng]}
                    radius={1500}
                    pathOptions={{
                      stroke: false,
                      fillColor: getPovertyColor(community.povertyPercent || 0),
                      fillOpacity: 0.35,
                    }}
                    eventHandlers={{ click: () => onHover(community) }}
                  >
                    <LeafletTooltip direction="top" offset={[0, -10]} opacity={1} className="custom-tooltip">
                      <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-xl text-slate-100 min-w-[200px]">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-sm">{community.location}</span>
                          <span className="text-xs text-amber-300 font-semibold">Poverty</span>
                        </div>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Poverty %</span>
                            <span className="font-mono text-slate-200">{community.povertyPercent}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Unemployment Pctl</span>
                            <span className="font-mono text-slate-200">{community.unemploymentPctl}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Housing Burden Pctl</span>
                            <span className="font-mono text-slate-200">{community.housingBurdenPctl}</span>
                          </div>
                        </div>
                      </div>
                  </LeafletTooltip>
                </Circle>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>
          )}

          {showFires && (
            <LayersControl.Overlay name="Fire Proximity" checked>
              <LayerGroup>
                <FireLayer fires={fires} />
              </LayerGroup>
            </LayersControl.Overlay>
          )}

          <LayersControl.Overlay name="Smoke Plumes" checked>
            <LayerGroup>
              <SmokeLayer plumes={smokePlumes} />
            </LayerGroup>
          </LayersControl.Overlay>
        </LayersControl>
      </MapContainer>
      
      {/* Legend */}
      <div className="absolute bottom-6 left-6 bg-slate-950/90 border border-slate-800 p-4 rounded-xl z-[1000] text-xs shadow-2xl w-64">
        <h4 className="font-bold text-slate-100 mb-3 uppercase tracking-wider text-[10px]">Layers</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#D32F2F]"></span>
            <span className="text-slate-300">Combined Vulnerability 80-100</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#FF9800]"></span>
            <span className="text-slate-300">Vulnerability 60-80</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#F9A825]"></span>
            <span className="text-slate-300">Vulnerability 40-60</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#4CAF50]"></span>
            <span className="text-slate-300">Lower (&lt;40)</span>
          </div>
          <div className="flex items-center gap-3 pt-1 border-t border-slate-800 mt-2">
             <div className="w-3 h-3 rounded-full border border-orange-500 bg-orange-900/50"></div>
             <span className="text-orange-300">Active Fire (acres scaled)</span>
          </div>
          <div className="flex items-center gap-3">
             <div className="w-3 h-3 rounded-full bg-amber-700/50 blur-[1px]"></div>
             <span className="text-amber-400/80">Smoke Plume</span>
          </div>
        </div>
      </div>
    </div>
  );
};
