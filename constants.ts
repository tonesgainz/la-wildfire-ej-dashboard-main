import { FireData, SmokePlume } from './types';

// Baseline asthma rate for comparison (approximate state average)
export const STATE_ASTHMA_BASELINE = 35;

export const FIRE_DATA: FireData[] = [
  { name: "PALISADES", date: "1/7/2025", acres: 23448, lat: 34.0480, lng: -118.5400 },
  { name: "EATON", date: "1/8/2025", acres: 14056, lat: 34.1780, lng: -118.1050 },
  { name: "HUGHES", date: "1/22/2025", acres: 10396, lat: 34.6700, lng: -118.4400 },
  { name: "KENNETH", date: "1/9/2025", acres: 998, lat: 34.2050, lng: -118.2900 },
  { name: "HURST", date: "1/7/2025", acres: 831, lat: 34.3000, lng: -118.4500 },
  { name: "LIDIA", date: "1/8/2025", acres: 347, lat: 34.1000, lng: -118.1500 }
];

export const SMOKE_PLUMES: SmokePlume[] = [
  { id: 'sp-1', lat: 34.06, lng: -118.45, radius: 12000, intensity: 'Hazardous', direction: 'SE' },
  { id: 'sp-2', lat: 34.15, lng: -118.12, radius: 9000, intensity: 'Heavy', direction: 'S' },
  { id: 'sp-3', lat: 34.02, lng: -118.25, radius: 15000, intensity: 'Moderate', direction: 'E' }
];

// Embedded CSV that mirrors the requested ingestion schema so the app can
// hydrate communities offline without external requests.
export const COMMUNITY_CSV = `tract,city,lat,lon,ces_score,ces_percentile,pollution_burden_pctl,pm25_pctl,diesel_pm_pctl,toxic_releases_pctl,asthma_pctl,cardio_pctl,poverty_percent,housing_burden_percent,housing_burden_pctl,unemployment_pctl,pop_char_score,pop_char_pctl,aqi,pm25
6037204920,South LA,34.0175,-118.1975,82.39,94.1,93.18,88.5,86.2,77.4,76.1,72.0,62.6,20.3,63.97,61.53,88.2,91.4,156,65.4
6037542402,Compton,33.8819,-118.2124,80.71,92.0,90.5,84.7,83.0,74.0,85.0,74.0,43.5,23.1,58.0,55.0,82.1,88.0,142,58.2
6037543202,Compton,33.8798,-118.2300,79.29,90.0,88.9,82.5,82.0,72.0,92.0,80.0,56.8,24.7,61.0,63.0,83.0,89.0,138,55.1
6037203300,Downtown LA,34.0588,-118.2077,77.35,88.0,86.0,81.0,78.0,70.0,72.0,69.0,71.7,29.2,68.0,66.0,85.0,90.0,168,72.5
6037291220,Gardena,33.8322,-118.2866,77.25,87.0,85.5,68.0,75.0,71.0,68.0,66.0,51.5,21.4,57.0,52.0,78.0,82.0,115,41.3
6037433501,South El Monte,34.0436,-118.0562,76.91,86.0,85.0,72.0,74.0,73.0,70.0,67.0,61.1,25.3,60.0,58.0,80.0,84.0,145,59.8
6037243100,Watts,33.9317,-118.2618,76.85,85.5,84.8,70.0,73.0,70.0,95.0,78.0,73.5,28.7,72.0,71.0,88.0,92.0,132,52.0
6037227010,East LA,34.0202,-118.1725,76.65,85.0,84.0,73.0,72.0,69.0,78.0,73.0,68.6,27.5,70.0,65.0,87.0,91.0,155,64.2
6037532602,Bell Gardens,33.9715,-118.1408,76.01,84.0,83.0,69.0,71.0,70.0,77.0,70.0,54.7,22.3,62.0,60.0,79.0,85.0,135,54.5
6037204420,Boyle Heights,34.0304,-118.2144,75.29,83.0,82.0,72.0,70.0,68.0,82.0,71.0,63.4,26.4,66.0,63.0,86.0,90.0,162,68.1
6037224420,Lincoln Heights,34.0048,-118.2259,74.74,82.0,81.0,71.0,69.0,67.0,88.0,73.0,73.1,27.1,69.0,64.0,85.0,89.0,158,66.5
6037573202,Long Beach,33.7844,-118.2045,74.20,81.0,80.0,65.0,68.0,66.0,70.0,67.0,63.6,24.9,63.0,59.0,82.0,87.0,95,32.1
6037910402,Commerce,34.0131,-118.1583,73.66,80.0,79.0,69.0,68.0,65.0,68.0,66.0,48.0,23.3,59.0,57.0,81.0,86.0,148,61.2`;
