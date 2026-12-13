// Pure, deterministic Heat Exposure Index engine. No UI imports.
export type Cell = {
  readonly id: string;
  readonly name: string;
  readonly builtUp: number;
  readonly impervious: number;
  readonly canopy: number;
  readonly coolRoof: number;
  readonly concreteM3: number;
  readonly steelKg: number;
};

const raw: Cell[] = [
  { id: "A1", name: "Harbour Industrial", builtUp: 85, impervious: 90, canopy: 5, coolRoof: 10, concreteM3: 14500, steelKg: 1120000 },
  { id: "A2", name: "North Terminal", builtUp: 70, impervious: 80, canopy: 12, coolRoof: 15, concreteM3: 9200, steelKg: 740000 },
  { id: "A3", name: "Rail Yard District", builtUp: 65, impervious: 75, canopy: 10, coolRoof: 5, concreteM3: 8100, steelKg: 610000 },
  { id: "B1", name: "Central Commercial", builtUp: 80, impervious: 85, canopy: 15, coolRoof: 20, concreteM3: 18400, steelKg: 1480000 },
  { id: "B2", name: "Civic Square", builtUp: 60, impervious: 65, canopy: 25, coolRoof: 30, concreteM3: 7600, steelKg: 590000 },
  { id: "B3", name: "Cultural Precinct", builtUp: 55, impervious: 60, canopy: 30, coolRoof: 25, concreteM3: 6200, steelKg: 480000 },
  { id: "C1", name: "Westside High-Density", builtUp: 75, impervious: 78, canopy: 18, coolRoof: 15, concreteM3: 12100, steelKg: 980000 },
  { id: "C2", name: "Riverfront Quarter", builtUp: 45, impervious: 50, canopy: 40, coolRoof: 35, concreteM3: 4800, steelKg: 360000 },
  { id: "C3", name: "Parkside Residences", builtUp: 35, impervious: 40, canopy: 55, coolRoof: 20, concreteM3: 3400, steelKg: 240000 },
];

export const CELLS: readonly Cell[] = Object.freeze(raw.map((c) => Object.freeze({ ...c })));

export type RiskBand = "Lower" | "Moderate" | "Higher";

export function computeHei(b: number, i: number, v: number, r: number): number {
  const hei = 0.35 * b + 0.3 * i + 0.2 * (100 - v) + 0.15 * (100 - r);
  return Math.round(hei * 10) / 10;
}

export function riskBand(hei: number): RiskBand {
  if (hei < 35) return "Lower";
  if (hei < 65) return "Moderate";
  return "Higher";
}

export function adjusted(cell: Cell, canopyIncrease: number, coolRoofIncrease: number) {
  const canopy = Math.min(100, cell.canopy + Math.max(0, Math.min(50, canopyIncrease)));
  const coolRoof = Math.min(100, cell.coolRoof + Math.max(0, Math.min(100, coolRoofIncrease)));
  return { canopy, coolRoof };
}

export function cellHei(cell: Cell, canopyIncrease = 0, coolRoofIncrease = 0) {
  const a = adjusted(cell, canopyIncrease, coolRoofIncrease);
  const baselineHei = computeHei(cell.builtUp, cell.impervious, cell.canopy, cell.coolRoof);
  const proposedHei = computeHei(cell.builtUp, cell.impervious, a.canopy, a.coolRoof);
  return { baselineHei, proposedHei, deltaHei: Math.round((proposedHei - baselineHei) * 10) / 10, ...a };
}
