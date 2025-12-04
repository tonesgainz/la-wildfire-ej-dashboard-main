export interface CommunityData {
  // Core identifiers
  censusTract: string;
  tract: string;
  city: string;
  location: string;
  lat: number;
  lng: number;
  lon: number;

  // CalEnviroScreen indicators
  cesScore: number;
  cesPercentile: number;
  pollutionBurdenScore?: number;
  pollutionBurdenPctl: number;
  pm25Pctl: number;
  dieselPmPctl: number;
  toxicReleasePctl: number;
  asthmaPctl: number;
  cardioPctl?: number;
  popCharScore?: number;
  popCharPctl?: number;

  // Socioeconomic indicators
  povertyPercent: number;
  housingBurdenPercent: number;
  housingBurdenPctl: number;
  unemploymentPctl: number;

  // Health/environment extras (kept for legacy UI)
  aqi?: number;
  pm25?: number;
  asthma?: number;
  poverty?: number;
  hispanicPct?: number;
  ageUnder10?: number;
  ageOver65?: number;
  educationNoHS?: number;
  linguisticIsolation?: number;
  unemploymentRate?: number;
  uninsuredRate?: number;

  // Derived metrics
  nearestFire?: string;
  distanceToFireMi?: number;
  distanceToFire?: number;
  combinedVulnerability?: number;
  riskScore?: number;
  combinedRiskScore?: number;
}

export interface FireData {
  name: string;
  date: string;
  acres: number;
  lat: number;
  lng: number;
}

export interface SmokePlume {
  id: string;
  lat: number;
  lng: number;
  radius: number; // meters
  intensity: 'Light' | 'Moderate' | 'Heavy' | 'Hazardous';
  direction: string;
}
