// Pure, deterministic cradle-to-gate (A1–A3) structural embodied carbon engine.
export const CONCRETE_SPECS = {
  cem1: { label: "Standard CEM I", factor: 320 },
  flyash30: { label: "30% Fly Ash Blend", factor: 240 },
  ggbs50: { label: "50% GGBS Slag Blend", factor: 175 },
} as const;
export const STEEL_SPECS = {
  bof: { label: "Basic Oxygen Furnace steel", factor: 1.9 },
  eaf70: { label: "70% EAF recycled scrap steel", factor: 1.1 },
} as const;
export type ConcreteSpec = keyof typeof CONCRETE_SPECS;
export type SteelSpec = keyof typeof STEEL_SPECS;

export function computeCarbon(concreteM3: number, steelKg: number, concrete: ConcreteSpec, steel: SteelSpec) {
  const baselineConcrete = concreteM3 * CONCRETE_SPECS.cem1.factor;
  const baselineSteel = steelKg * STEEL_SPECS.bof.factor;
  const proposedConcrete = concreteM3 * CONCRETE_SPECS[concrete].factor;
  const proposedSteel = steelKg * STEEL_SPECS[steel].factor;
  const baselineKg = baselineConcrete + baselineSteel;
  const proposedKg = proposedConcrete + proposedSteel;
  const deltaKg = proposedKg - baselineKg;
  const reductionPct = baselineKg > 0 ? (-deltaKg / baselineKg) * 100 : 0;
  return { baselineConcrete, baselineSteel, proposedConcrete, proposedSteel, baselineKg, proposedKg, deltaKg, reductionPct };
}

// Compare edited physical quantities with the immutable original takeoff.
export function computeCellCarbon(cell: { concreteM3: number; steelKg: number }, scenario: { concreteM3: number; steelKg: number; concrete: ConcreteSpec; steel: SteelSpec }) {
  const baseline = computeCarbon(cell.concreteM3, cell.steelKg, 'cem1', 'bof');
  const proposed = computeCarbon(scenario.concreteM3, scenario.steelKg, scenario.concrete, scenario.steel);
  const deltaKg = proposed.proposedKg - baseline.baselineKg;
  return { ...proposed, baselineConcrete: baseline.baselineConcrete, baselineSteel: baseline.baselineSteel, baselineKg: baseline.baselineKg, deltaKg, reductionPct: baseline.baselineKg > 0 ? -deltaKg / baseline.baselineKg * 100 : 0 };
}
