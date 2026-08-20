import { FarmState, CropStage } from "./twin";
import { REF } from "./cost";
import { getProfile, rankCrops } from "./crops";

export type RecType = "irrigation" | "nutrient" | "risk" | "crop";
export type RecPriority = "high" | "medium" | "low";

export interface Factor {
  label: string;
  weight: number; // 0..1, relative contribution
  detail: string;
}

export interface CostBenefit {
  cost: number; // ₹/ha
  benefit: number; // ₹/ha
  net: number; // ₹/ha
  perAcreNet: number;
  summary: string;
}

export interface Recommendation {
  id: string;
  type: RecType;
  priority: RecPriority;
  title: string;
  action: string;
  confidence: number; // 0..1
  confidenceBreakdown: { rule: number; freshness: number; trust: number };
  factors: Factor[];
  costBenefit: CostBenefit;
  ruleTrace: string[];
  createdAt: string;
}

interface RuleCtx {
  trust: number; // 0..1 EMA trust for rules
}

let recCounter = 0;
function rid(): string {
  recCounter += 1;
  return `R${Date.now().toString(36)}-${recCounter}`;
}

function clamp(v: number, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

function buildConfidence(
  ruleStrength: number,
  freshness: number,
  trust: number
): { confidence: number; breakdown: Recommendation["confidenceBreakdown"] } {
  const rule = clamp(ruleStrength);
  const fr = clamp(freshness);
  const tr = clamp(trust);
  const confidence = clamp(0.55 * rule + 0.2 * fr + 0.25 * tr);
  return {
    confidence,
    breakdown: {
      rule: +rule.toFixed(2),
      freshness: +fr.toFixed(2),
      trust: +tr.toFixed(2),
    },
  };
}

export function normaliseFactors(factors: Factor[]): Factor[] {
  const total = factors.reduce((a, f) => a + f.weight, 0) || 1;
  return factors
    .map((f) => ({ ...f, weight: +(f.weight / total).toFixed(3) }))
    .sort((a, b) => b.weight - a.weight);
}

// ---- Rule catalog -------------------------------------------------------

export function generateRecommendations(
  s: FarmState,
  ctx: RuleCtx
): Recommendation[] {
  const recs: Recommendation[] = [];
  const stage = s.cropStage as CropStage;
  const profile = getProfile(s.crop);
  const opt = profile.optimalMoisture[stage];
  const now = new Date().toISOString();

  // 1. IRRIGATION: dry soil + no rain → irrigate
  if (s.soil.moisture < opt - 5 && s.weather.rainfallForecastMm < 5) {
    const deficit = opt - s.soil.moisture;
    const mm = Math.min(40, Math.round(deficit * 0.8));
    const cost = mm * REF.irrigationPerMmHa;
    const benefit = profile.yieldGainIrrigation * profile.pricePerTph;
    const factors: Factor[] = [
      { label: `Soil moisture ${s.soil.moisture}% (optimal ${opt}%)`, weight: 0.5, detail: "Below threshold for flowering-stage paddy." },
      { label: `No rainfall forecast (${s.weather.rainfallForecastMm} mm)`, weight: 0.3, detail: "No natural replenishment expected." },
      { label: `${stage} stage — water sensitive`, weight: 0.2, detail: "Moisture deficit now directly cuts yield." },
    ];
    const { confidence, breakdown } = buildConfidence(
      0.9,
      0.95,
      ctx.trust
    );
    recs.push({
      id: rid(),
      type: "irrigation",
      priority: "high",
      title: `Irrigate ${mm} mm today`,
      action: `Apply ${mm} mm (≈ ${(mm * 10000 * 0.001).toFixed(0)} m³/ha) of water within 24h to recover moisture to ~${opt}%.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost,
        benefit,
        net: benefit - cost,
        perAcreNet: (benefit - cost) / REF.acrePerHa,
        summary: `Avoids ~${profile.yieldGainIrrigation} t/ha yield loss.`,
      },
      ruleTrace: [
        `R1 soil.moisture ${s.soil.moisture} < ${opt - 5}`,
        `R2 rainfallForecastMm ${s.weather.rainfallForecastMm} < 5`,
        `→ volume = round((optimal - moisture) * 0.8) = ${mm} mm`,
      ],
      createdAt: now,
    });
  }

  // 2. HOLD IRRIGATION: rain coming + moist soil
  if (s.soil.moisture > opt && s.weather.rainfallForecastMm > 20) {
    const saved = REF.waterSaveHold * REF.irrigationPerMmHa;
    const factors: Factor[] = [
      { label: `Rainfall forecast ${s.weather.rainfallForecastMm} mm`, weight: 0.45, detail: "Heavy rain will replenish soil moisture." },
      { label: `Soil already moist (${s.soil.moisture}%)`, weight: 0.4, detail: "Above optimal — extra water risks waterlogging." },
      { label: `${stage} stage`, weight: 0.15, detail: "Waterlogging root damage avoided." },
    ];
    const { confidence, breakdown } = buildConfidence(0.85, 0.95, ctx.trust);
    recs.push({
      id: rid(),
      type: "irrigation",
      priority: "medium",
      title: "Hold irrigation — save water",
      action: `Skip scheduled irrigation; expected rainfall covers demand and prevents waterlogging.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost: 0,
        benefit: saved,
        net: saved,
        perAcreNet: saved / REF.acrePerHa,
        summary: `Saves ~${REF.waterSaveHold} mm water/ha.`,
      },
      ruleTrace: [
        `R3 soil.moisture ${s.soil.moisture} > ${opt}`,
        `R4 rainfallForecastMm ${s.weather.rainfallForecastMm} > 20`,
        `→ hold irrigation, water saved = ${REF.waterSaveHold} mm/ha`,
      ],
      createdAt: now,
    });
  }

  // 3. NUTRIENT N
  if (s.soil.n < profile.nThreshold && (stage === "Vegetative" || stage === "Flowering")) {
    const dose = Math.round((profile.nThreshold - s.soil.n) * profile.ureaDoseFactor);
    const cost = dose * REF.ureaPerKg;
    const benefit = profile.yieldGainN * profile.pricePerTph;
    const factors: Factor[] = [
      { label: `Soil N ${s.soil.n} kg/ha (low)`, weight: 0.55, detail: `Below the ${profile.nThreshold} kg/ha sufficiency for ${profile.label}.` },
      { label: `${stage} stage demand high`, weight: 0.3, detail: "N drives tillering & grain fill." },
      { label: `Last fertilizer: ${s.farmerHistory.lastFertilizer}`, weight: 0.15, detail: "Top-dress to sustain uptake." },
    ];
    const { confidence, breakdown } = buildConfidence(0.8, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "nutrient",
      priority: s.soil.n < 35 ? "high" : "medium",
      title: `Apply Urea ${dose} kg/ha`,
      action: `Top-dress ${dose} kg/ha Urea (46% N) within 3 days, preferably before a light irrigation.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost,
        benefit,
        net: benefit - cost,
        perAcreNet: (benefit - cost) / REF.acrePerHa,
        summary: `Recovers ~${profile.yieldGainN} t/ha grain.`,
      },
      ruleTrace: [
        `R5 soil.n ${s.soil.n} < ${profile.nThreshold}`,
        `R6 stage ∈ {Vegetative, Flowering}`,
        `→ dose = round((nThreshold - n) * ${profile.ureaDoseFactor}) = ${dose} kg/ha`,
      ],
      createdAt: now,
    });
  }

  // 3b. NUTRIENT P — phosphorus deficit
  if (s.soil.p < profile.pThreshold && (stage === "Vegetative" || stage === "Flowering")) {
    const dose = Math.round((profile.pThreshold - s.soil.p) * 1.1);
    const cost = dose * REF.dapPerKg;
    const benefit = REF.yieldGainP * profile.pricePerTph;
    const factors: Factor[] = [
      { label: `Soil P ${s.soil.p} kg/ha (low)`, weight: 0.55, detail: `Below the ${profile.pThreshold} kg/ha sufficiency for ${profile.label}.` },
      { label: `${stage} stage demand high`, weight: 0.3, detail: "P supports root growth & flowering." },
      { label: `Last fertilizer: ${s.farmerHistory.lastFertilizer}`, weight: 0.15, detail: "Correct with DAP / SSP." },
    ];
    const { confidence, breakdown } = buildConfidence(0.78, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "nutrient",
      priority: s.soil.p < profile.pThreshold - 10 ? "high" : "medium",
      title: `Apply DAP ${dose} kg/ha`,
      action: `Apply ${dose} kg/ha DAP (18-46-0) as basal/top-dress to correct P deficit.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost,
        benefit,
        net: benefit - cost,
        perAcreNet: (benefit - cost) / REF.acrePerHa,
        summary: `Recovers ~${REF.yieldGainP} t/ha grain.`,
      },
      ruleTrace: [
        `R5b soil.p ${s.soil.p} < ${profile.pThreshold}`,
        `R6b stage ∈ {Vegetative, Flowering}`,
        `→ dose = round((pThreshold - p) * 1.1) = ${dose} kg/ha`,
      ],
      createdAt: now,
    });
  }

  // 3c. SOIL pH IMBALANCE
  if (s.soil.ph < 5.5 || s.soil.ph > 7.8) {
    const acidic = s.soil.ph < 5.5;
    const cost = acidic ? 1800 : 1500;
    const benefit = 0.32 * profile.pricePerTph;
    const factors: Factor[] = [
      { label: `Soil pH ${s.soil.ph} (${acidic ? "acidic" : "alkaline"})`, weight: 0.55, detail: acidic ? "Acidity locks P & micronutrients." : "Alkalinity induces micronutrient deficiency." },
      { label: `${profile.label} prefers pH 6.0–7.2`, weight: 0.3, detail: "Yield falls outside this band." },
      { label: `Current NPK may be masked`, weight: 0.15, detail: "Correct pH before fertilising." },
    ];
    const { confidence, breakdown } = buildConfidence(0.75, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "risk",
      priority: Math.abs(s.soil.ph - 6.6) > 1.2 ? "high" : "medium",
      title: acidic ? "Acidic soil — apply lime" : "Alkaline soil — apply gypsum",
      action: acidic
        ? `Apply agricultural lime ~${Math.round(cost / 40)} kg/ha and retest pH after 3 weeks.`
        : `Apply gypsum + compost and flush with light irrigation; avoid alkaline water.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost,
        benefit,
        net: benefit - cost,
        perAcreNet: (benefit - cost) / REF.acrePerHa,
        summary: `Recovers nutrient-use efficiency (~0.32 t/ha).`,
      },
      ruleTrace: [`R5c soil.ph ${s.soil.ph} ${acidic ? "< 5.5" : "> 7.8"}`, `→ pH correction advisory`],
      createdAt: now,
    });
  }

  // 4. RISK: drought stress
  if (s.satellite.ndvi < 0.45 && s.weather.tempMax > 35) {
    const factors: Factor[] = [
      { label: `NDVI ${s.satellite.ndvi} (low vigor)`, weight: 0.5, detail: "Canopy stressed / thinning." },
      { label: `Max temp ${s.weather.tempMax}°C`, weight: 0.35, detail: "Heat accelerates moisture loss." },
      { label: `Soil moisture ${s.soil.moisture}%`, weight: 0.15, detail: "Compounds stress." },
    ];
    const { confidence, breakdown } = buildConfidence(0.88, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "risk",
      priority: "high",
      title: "Drought stress alert",
      action: `Prioritise irrigation and consider mulching / shifting to early morning watering to cut evaporative loss.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost: 0,
        benefit: profile.yieldGainIrrigation * profile.pricePerTph,
        net: profile.yieldGainIrrigation * profile.pricePerTph,
        perAcreNet: (profile.yieldGainIrrigation * profile.pricePerTph) / REF.acrePerHa,
        summary: `Mitigates heat + water stress yield loss.`,
      },
      ruleTrace: [
        `R7 ndvi ${s.satellite.ndvi} < 0.45`,
        `R8 tempMax ${s.weather.tempMax} > 35`,
        `→ drought-stress advisory`,
      ],
      createdAt: now,
    });
  }

  // 5. RISK: pest / disease
  if (s.weather.humidity > 80 && s.weather.tempMax >= 28 && s.weather.tempMax <= 34 && stage === "Flowering") {
    const cost = REF.pestPerHa;
    const benefit = profile.yieldLossPest * profile.pricePerTph;
    const factors: Factor[] = [
      { label: `Humidity ${s.weather.humidity}%`, weight: 0.45, detail: "High humidity favours fungal pathogens." },
      { label: `Temp ${s.weather.tempMax}°C (optimal for pests)`, weight: 0.3, detail: "Warm + humid = blast/sheath blight risk." },
      { label: `Flowering stage`, weight: 0.25, detail: "Infections now slash grain set." },
    ];
    const { confidence, breakdown } = buildConfidence(0.78, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "risk",
      priority: "high",
      title: "Pest / disease risk",
      action: `Scout field for blast & sheath blight; apply recommended fungicide/bio-pesticide preventively if spots appear.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost,
        benefit,
        net: benefit - cost,
        perAcreNet: (benefit - cost) / REF.acrePerHa,
        summary: `Avoids ~${profile.yieldLossPest} t/ha loss.`,
      },
      ruleTrace: [
        `R9 humidity ${s.weather.humidity} > 80`,
        `R10 tempMax ${s.weather.tempMax} ∈ [28,34]`,
        `R11 stage = Flowering`,
        `→ pest/disease advisory`,
      ],
      createdAt: now,
    });
  }

  // 6. CROP CHOICE: if current crop is poorly suited vs a better alternative
  const ranked = rankCrops(s);
  const currentRank = ranked.find((r) => r.crop.id === s.crop);
  const curScore = currentRank ? currentRank.score : 0;
  const best = ranked[0];
  if (best.crop.id !== s.crop && best.score - curScore > 0.2) {
    const factors: Factor[] = [
      { label: `Current crop suitability ${Math.round(curScore * 100)}%`, weight: 0.4, detail: `${profile.label} is a weak match for current soil/weather.` },
      { label: `${best.crop.label} suitability ${Math.round(best.score * 100)}%`, weight: 0.4, detail: "Better aligned with moisture, temperature & nutrients." },
      { label: `Moisture ${s.soil.moisture}% vs optimal ${best.crop.optimalMoisture[stage]}%`, weight: 0.2, detail: "Closer to the alternative's ideal band." },
    ];
    const { confidence, breakdown } = buildConfidence(0.7, 0.9, ctx.trust);
    recs.push({
      id: rid(),
      type: "crop",
      priority: "medium",
      title: `Consider switching to ${best.crop.label}`,
      action: `Conditions favour ${best.crop.label} (suitability ${Math.round(
        best.score * 100
      )}%). For the next sowing, plan a rotation to improve yield and resilience.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors(factors),
      costBenefit: {
        cost: 0,
        benefit: 0,
        net: 0,
        perAcreNet: 0,
        summary: `Planned rotation for better resilience.`,
      },
      ruleTrace: [
        `R12 rankCrops → best=${best.crop.id} (${best.score}) vs current=${s.crop} (${curScore})`,
        `R13 delta > 0.2 → crop-switch advisory`,
      ],
      createdAt: now,
    });
  }

  if (recs.length === 0) {
    // Healthy: emit a reassurance recommendation
    const { confidence, breakdown } = buildConfidence(0.7, 0.95, ctx.trust);
    recs.push({
      id: rid(),
      type: "irrigation",
      priority: "low",
      title: "Crop status nominal",
      action: `All key parameters within optimal range. Continue routine monitoring; no urgent input needed.`,
      confidence,
      confidenceBreakdown: breakdown,
      factors: normaliseFactors([
        { label: `Soil moisture ${s.soil.moisture}% (optimal)`, weight: 0.4, detail: "Well buffered." },
        { label: `NDVI ${s.satellite.ndvi} (healthy canopy)`, weight: 0.35, detail: "Vegetation index in healthy band." },
        { label: `No extreme forecast`, weight: 0.25, detail: "Weather stable." },
      ]),
      costBenefit: {
        cost: 0,
        benefit: 0,
        net: 0,
        perAcreNet: 0,
        summary: `No action — avoid unnecessary input cost.`,
      },
      ruleTrace: [`No rule fired — all params within safe bands.`],
      createdAt: now,
    });
  }

  const order: Record<RecPriority, number> = { high: 0, medium: 1, low: 2 };
  return recs.sort((a, b) => order[a.priority] - order[b.priority]);
}
