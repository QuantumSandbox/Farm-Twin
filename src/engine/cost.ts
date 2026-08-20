// Reference price / cost table for cost-benefit calculations (demo values, ₹).
export const REF = {
  pricePerTph: 22000, // ₹ per tonne paddy
  acrePerHa: 2.47,
  // input costs
  irrigationPerMmHa: 380, // ₹ to apply 1mm water across 1 ha (pump + labour)
  ureaPerKg: 42, // ₹/kg
  dapPerKg: 56,
  mopPerKg: 38,
  pestPerHa: 2200,
  // expected agronomic response
  yieldGainIrrigation: 0.55, // t/ha recovered by timely irrigation
  yieldGainN: 0.4, // t/ha from correcting N deficit
  yieldGainP: 0.18,
  yieldGainK: 0.15,
  yieldLossPest: 0.7, // t/ha avoided by pest action
  waterSaveHold: 25, // mm water saved by holding irrigation
};

export function money(v: number): string {
  const r = Math.round(v);
  return "₹" + r.toLocaleString("en-IN");
}
