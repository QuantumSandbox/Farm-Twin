import { CropStage, FarmState } from "./twin";

export interface CropProfile {
  id: string;
  label: string;
  emoji: string;
  optimalMoisture: Record<CropStage, number>;
  nThreshold: number; // kg/ha sufficiency
  pThreshold: number;
  kThreshold: number;
  ureaDoseFactor: number;
  pricePerTph: number; // ₹ per tonne
  yieldGainIrrigation: number; // t/ha recovered
  yieldGainN: number;
  yieldLossPest: number;
  idealTemp: number; // °C
}

export const CROPS: CropProfile[] = [
  {
    id: "paddy",
    label: "Paddy (Rice)",
    emoji: "🌾",
    optimalMoisture: { Sowing: 70, Vegetative: 55, Flowering: 60, Harvest: 45 },
    nThreshold: 45,
    pThreshold: 25,
    kThreshold: 30,
    ureaDoseFactor: 1.2,
    pricePerTph: 22000,
    yieldGainIrrigation: 0.55,
    yieldGainN: 0.4,
    yieldLossPest: 0.7,
    idealTemp: 32,
  },
  {
    id: "wheat",
    label: "Wheat",
    emoji: "🌿",
    optimalMoisture: { Sowing: 60, Vegetative: 50, Flowering: 55, Harvest: 40 },
    nThreshold: 50,
    pThreshold: 25,
    kThreshold: 25,
    ureaDoseFactor: 1.0,
    pricePerTph: 24000,
    yieldGainIrrigation: 0.45,
    yieldGainN: 0.42,
    yieldLossPest: 0.6,
    idealTemp: 24,
  },
  {
    id: "maize",
    label: "Maize",
    emoji: "🌽",
    optimalMoisture: { Sowing: 60, Vegetative: 55, Flowering: 58, Harvest: 45 },
    nThreshold: 55,
    pThreshold: 30,
    kThreshold: 30,
    ureaDoseFactor: 1.1,
    pricePerTph: 20000,
    yieldGainIrrigation: 0.5,
    yieldGainN: 0.45,
    yieldLossPest: 0.6,
    idealTemp: 28,
  },
  {
    id: "soybean",
    label: "Soybean",
    emoji: "🫘",
    optimalMoisture: { Sowing: 55, Vegetative: 50, Flowering: 52, Harvest: 40 },
    nThreshold: 40,
    pThreshold: 30,
    kThreshold: 30,
    ureaDoseFactor: 0.9,
    pricePerTph: 38000,
    yieldGainIrrigation: 0.4,
    yieldGainN: 0.35,
    yieldLossPest: 0.5,
    idealTemp: 27,
  },
  {
    id: "cotton",
    label: "Cotton",
    emoji: "🪴",
    optimalMoisture: { Sowing: 55, Vegetative: 48, Flowering: 50, Harvest: 40 },
    nThreshold: 50,
    pThreshold: 25,
    kThreshold: 25,
    ureaDoseFactor: 1.0,
    pricePerTph: 60000,
    yieldGainIrrigation: 0.5,
    yieldGainN: 0.4,
    yieldLossPest: 0.7,
    idealTemp: 30,
  },
  {
    id: "pulses",
    label: "Pulses (Gram)",
    emoji: "🫛",
    optimalMoisture: { Sowing: 50, Vegetative: 45, Flowering: 48, Harvest: 38 },
    nThreshold: 35,
    pThreshold: 25,
    kThreshold: 20,
    ureaDoseFactor: 0.7,
    pricePerTph: 70000,
    yieldGainIrrigation: 0.35,
    yieldGainN: 0.3,
    yieldLossPest: 0.4,
    idealTemp: 26,
  },
];

export function getProfile(id: string): CropProfile {
  return CROPS.find((c) => c.id === id) ?? CROPS[0];
}

// 0..1 suitability of a crop to the current twin conditions.
export function suitability(c: CropProfile, s: FarmState): number {
  const opt = c.optimalMoisture[s.cropStage];
  const mScore = Math.max(0, 1 - Math.abs(s.soil.moisture - opt) / 30);
  const tScore = Math.max(0, 1 - Math.abs(s.weather.tempMax - c.idealTemp) / 12);
  const nScore = Math.max(0, 1 - Math.abs(s.soil.n - c.nThreshold) / 40);
  return +(0.45 * mScore + 0.35 * tScore + 0.2 * nScore).toFixed(3);
}

export function rankCrops(s: FarmState): { crop: CropProfile; score: number }[] {
  return CROPS.map((c) => ({ crop: c, score: suitability(c, s) })).sort(
    (a, b) => b.score - a.score
  );
}
