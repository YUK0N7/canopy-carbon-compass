import { CELLS, cellHei, riskBand } from './engine';
import { computeCellCarbon, type ConcreteSpec, type SteelSpec } from './carbon-engine';
export const DEMO_NOTICE = 'Illustrative demo data — unverified';
export type Scenario = { canopyIncrease: number; coolRoofIncrease: number; concrete: ConcreteSpec; steel: SteelSpec; concreteM3: number; steelKg: number };
export function initialScenarios(): Record<string, Scenario> {
  return Object.fromEntries(CELLS.map(c => [c.id, { canopyIncrease: 0, coolRoofIncrease: 0, concrete: 'cem1', steel: 'bof', concreteM3: c.concreteM3, steelKg: c.steelKg }]));
}
export function scenarioRows(scenarios: Record<string, Scenario>) {
  const defaults = initialScenarios();
  return CELLS.map(cell => {
    const scenario = scenarios[cell.id] ?? defaults[cell.id]!;
    return { cell, scenario, heat: cellHei(cell, scenario.canopyIncrease, scenario.coolRoofIncrease), carbon: computeCellCarbon(cell, scenario), notice: DEMO_NOTICE };
  });
}
export type ScenarioRow = ReturnType<typeof scenarioRows>[number];
export function districtSummary(rows: ScenarioRow[]) {
  const baselineCarbonKg = rows.reduce((a, r) => a + r.carbon.baselineKg, 0);
  const proposedCarbonKg = rows.reduce((a, r) => a + r.carbon.proposedKg, 0);
  return { averageHei: rows.reduce((a, r) => a + r.heat.proposedHei, 0) / rows.length, hotspots: rows.filter(r => riskBand(r.heat.proposedHei) === 'Higher').length, baselineCarbonKg, proposedCarbonKg, activeCells: rows.filter(r => r.scenario.canopyIncrease || r.scenario.coolRoofIncrease || r.scenario.concrete !== 'cem1' || r.scenario.steel !== 'bof' || r.scenario.concreteM3 !== r.cell.concreteM3 || r.scenario.steelKg !== r.cell.steelKg).length };
}
export function scenarioExport(rows: ScenarioRow[], selectedCellId: string) {
  return { application: 'CoolBeam AI', version: 1, notice: DEMO_NOTICE, boundary: 'A1–A3', selectedCellId, district: districtSummary(rows), cells: rows };
}
export function scenarioReport(rows: ScenarioRow[]) {
  return ['CoolBeam AI — Scenario report', DEMO_NOTICE, 'Structural embodied carbon: cradle-to-gate A1–A3. Proposed changes are not achieved reductions.', ...rows.map(r => `${r.cell.id} — ${r.cell.name}\n${DEMO_NOTICE}\nCanopy +${r.scenario.canopyIncrease} pts; cool roofs +${r.scenario.coolRoofIncrease} pts\nConcrete ${r.scenario.concreteM3} m³ (${r.scenario.concrete}); steel ${r.scenario.steelKg} kg (${r.scenario.steel})\nHEI ${r.heat.baselineHei} → ${r.heat.proposedHei}; delta ${r.heat.deltaHei}\nCarbon ${r.carbon.baselineKg} → ${r.carbon.proposedKg} kg CO2e; delta ${r.carbon.deltaKg}; reduction ${r.carbon.reductionPct.toFixed(1)}%`), 'Material substitutions require structural verification and verified EPDs.'].join('\n\n');
}
export function answerQuestion(question: string, rows: ScenarioRow[]): string {
  const q = question.toLowerCase();
  const highest = [...rows].sort((a,b) => b.heat.proposedHei - a.heat.proposedHei)[0]!;
  if (/ggbs|slag|fly ash|eaf|material/.test(q)) {
    const alternative = rows.map(r => computeCellCarbon(r.cell, { ...r.scenario, concrete: /fly ash/.test(q) ? 'flyash30' : 'ggbs50', steel: /eaf|steel/.test(q) ? 'eaf70' : r.scenario.steel }));
    const baseline = alternative.reduce((a,r) => a+r.baselineKg,0);
    const proposed = alternative.reduce((a,r) => a+r.proposedKg,0);
    return `With the requested material alternative and current scenario quantities, district carbon is ${proposed.toLocaleString('en-US')} kg CO2e compared with ${baseline.toLocaleString('en-US')} kg CO2e at baseline. This is a proposed scenario, not an achieved reduction. Material substitutions require structural verification and verified EPDs.`;
  }
  if (/roof|canopy|vegetation/.test(q)) {
    const amount = Math.max(0, Number(q.match(/(\d+(?:\.\d+)?)\s*(?:%|point|pt)/)?.[1] ?? 30));
    const canopy = /canopy|vegetation/.test(q);
    const changes = rows.map(r => cellHei(r.cell, canopy ? amount : r.scenario.canopyIncrease, canopy ? r.scenario.coolRoofIncrease : amount));
    const avg = changes.reduce((a,r) => a+r.proposedHei,0)/changes.length;
    return `Applying a +${Math.min(amount, canopy ? 50 : 100)} percentage-point ${canopy ? 'canopy' : 'cool-roof'} increase to every cell gives a district average HEI of ${avg.toFixed(1)}. Effective coverage is capped at 100%; other heat settings are retained. This is an illustrative scenario.`;
  }
  if (/carbon/.test(q)) {
    const r = [...rows].sort((a,b)=>b.carbon.proposedKg-a.carbon.proposedKg)[0]!;
    return `${r.cell.id} — ${r.cell.name} has the highest proposed structural carbon: ${r.carbon.proposedKg.toLocaleString('en-US')} kg CO2e (A1–A3).`;
  }
  if (/heat|risk|hotspot/.test(q)) return `${highest.cell.id} — ${highest.cell.name} has the highest proposed HEI at ${highest.heat.proposedHei} (${riskBand(highest.heat.proposedHei)} risk). ${districtSummary(rows).hotspots} cells have HEI ≥65.`;
  return 'Ask about heat hotspots, canopy or cool-roof increases, highest-carbon cells, or GGBS, fly ash and EAF material comparisons. This rule-based query bar only answers from the calculated scenario.';
}
