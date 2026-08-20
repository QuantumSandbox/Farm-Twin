export type CropStage = "Sowing" | "Vegetative" | "Flowering" | "Harvest";

export interface SensorPoint {
  t: string; // ISO timestamp
  value: number;
}

export interface FarmState {
  farmId: string;
  location: { lat: number; lon: number; district: string };
  crop: string;
  sowingDate: string;
  cropStage: CropStage;
  soil: {
    moisture: number; // %
    ph: number;
    n: number; // kg/ha
    p: number;
    k: number;
    temperature: number; // °C
  };
  weather: {
    rainfallForecastMm: number; // next 3 days
    tempMax: number;
    tempMin: number;
    humidity: number; // %
  };
  satellite: { ndvi: number };
  farmerHistory: {
    pastYieldTph: number;
    irrigationPattern: string;
    lastFertilizer: string;
  };
  updatedAt: string;
}

export interface FarmHistory {
  moisture: SensorPoint[];
  ndvi: SensorPoint[];
  tempMax: SensorPoint[];
}

export const STAGE_ORDER: CropStage[] = [
  "Sowing",
  "Vegetative",
  "Flowering",
  "Harvest",
];

export function daysSinceSowing(sowingDate: string, now = new Date()): number {
  const s = new Date(sowingDate).getTime();
  return Math.max(0, Math.round((now.getTime() - s) / 86400000));
}

export function stageFromDays(days: number): CropStage {
  if (days < 15) return "Sowing";
  if (days < 55) return "Vegetative";
  if (days < 100) return "Flowering";
  return "Harvest";
}

export const stageOptimalMoisture: Record<CropStage, number> = {
  Sowing: 70,
  Vegetative: 55,
  Flowering: 60,
  Harvest: 45,
};
