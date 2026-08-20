import { FarmState } from "./twin";

export type ScenarioKey =
  | "healthy"
  | "drought"
  | "overirrigation"
  | "pest"
  | "default";

export interface ScenarioDef {
  key: ScenarioKey;
  label: string;
  description: string;
  build: (base: FarmState) => FarmState;
}

const base: FarmState = {
  farmId: "F001",
  location: { lat: 20.29, lon: 85.82, district: "Khurda, Odisha" },
  crop: "paddy",
  sowingDate: "2026-05-20",
  cropStage: "Flowering",
  soil: {
    moisture: 58,
    ph: 6.7,
    n: 40,
    p: 25,
    k: 30,
    temperature: 28.4,
  },
  weather: {
    rainfallForecastMm: 12,
    tempMax: 34,
    tempMin: 24,
    humidity: 70,
  },
  satellite: { ndvi: 0.65 },
  farmerHistory: {
    pastYieldTph: 4.2,
    irrigationPattern: "flood",
    lastFertilizer: "Urea - 10 days ago",
  },
  updatedAt: new Date().toISOString(),
};

export const SCENARIOS: ScenarioDef[] = [
  {
    key: "healthy",
    label: "Healthy Crop",
    description: "Optimal soil & weather — minimal advisories, high confidence.",
    build: (b) => ({
      ...b,
      cropStage: "Flowering",
      soil: { ...b.soil, moisture: 60, n: 45, p: 28, k: 32, ph: 6.6 },
      weather: { ...b.weather, rainfallForecastMm: 8, tempMax: 32, humidity: 68 },
      satellite: { ndvi: 0.72 },
    }),
  },
  {
    key: "drought",
    label: "Drought Stress",
    description: "Low NDVI + high temp + dry soil → irrigate + drought alert.",
    build: (b) => ({
      ...b,
      cropStage: "Flowering",
      soil: { ...b.soil, moisture: 22, n: 38, temperature: 33 },
      weather: { ...b.weather, rainfallForecastMm: 0, tempMax: 39, humidity: 38 },
      satellite: { ndvi: 0.38 },
    }),
  },
  {
    key: "overirrigation",
    label: "Over-Irrigation Risk",
    description: "Heavy rain forecast + already moist soil → hold irrigation.",
    build: (b) => ({
      ...b,
      cropStage: "Vegetative",
      soil: { ...b.soil, moisture: 82 },
      weather: { ...b.weather, rainfallForecastMm: 45, tempMax: 31, humidity: 88 },
      satellite: { ndvi: 0.69 },
    }),
  },
  {
    key: "pest",
    label: "Pest / Disease Risk",
    description: "High humidity + flowering → fungal / pest advisory.",
    build: (b) => ({
      ...b,
      cropStage: "Flowering",
      soil: { ...b.soil, moisture: 56, n: 42 },
      weather: { ...b.weather, rainfallForecastMm: 6, tempMax: 31, humidity: 91 },
      satellite: { ndvi: 0.6 },
    }),
  },
];

export function makeBaseState(): FarmState {
  return JSON.parse(JSON.stringify(base));
}

export function applyScenario(key: ScenarioKey): FarmState {
  const def = SCENARIOS.find((s) => s.key === key);
  const st = makeBaseState();
  if (!def) return st;
  return { ...def.build(st), updatedAt: new Date().toISOString() };
}

// Realistic sensor tick with bounded noise for the live-sim toggle.
export function tickState(s: FarmState): FarmState {
  const jitter = (v: number, amp: number) =>
    Math.max(0, +(v + (Math.random() - 0.5) * amp).toFixed(1));
  return {
    ...s,
    soil: {
      ...s.soil,
      moisture: jitter(s.soil.moisture, 3),
      temperature: jitter(s.soil.temperature, 0.6),
      n: jitter(s.soil.n, 1.5),
    },
    weather: {
      ...s.weather,
      tempMax: jitter(s.weather.tempMax, 1),
      humidity: jitter(s.weather.humidity, 3),
    },
    satellite: { ndvi: +Math.min(0.9, jitter(s.satellite.ndvi, 0.02)).toFixed(2) },
    updatedAt: new Date().toISOString(),
  };
}
