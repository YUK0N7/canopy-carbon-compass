import { describe, expect, it } from 'vitest';
import { CELLS, cellHei, riskBand } from '@/lib/engine';
import { computeCarbon, computeCellCarbon } from '@/lib/carbon-engine';
import { initialScenarios, scenarioRows, districtSummary, answerQuestion, scenarioExport, scenarioReport, DEMO_NOTICE } from '@/lib/scenario';
describe('studio scenarios',()=>{
 it('computes the weighted index from the specified four parameters',()=>{expect(cellHei(CELLS[0]!).baselineHei).toBe(89.3);});
 it('uses exact risk boundaries',()=>{expect([riskBand(34.9),riskBand(35),riskBand(64.9),riskBand(65)]).toEqual(['Lower','Moderate','Moderate','Higher']);});
 it('caps coverage at 100 and limits scenario sliders',()=>{expect(cellHei(CELLS[8]!,50,100)).toMatchObject({canopy:100,coolRoof:100}); expect(cellHei(CELLS[0]!,-10,200)).toMatchObject({canopy:5,coolRoof:100});});
 it('uses physical quantities and specified emission factors',()=>{expect(computeCarbon(14500,1120000,'ggbs50','eaf70')).toMatchObject({baselineKg:6768000,proposedKg:3769500});});
 it('preserves baseline when quantities change',()=>{const s=initialScenarios()['A1']!;const c=computeCellCarbon(CELLS[0]!,{...s,concreteM3:0,steelKg:0});expect(c).toMatchObject({baselineKg:6768000,proposedKg:0,reductionPct:100});expect(CELLS[0]!.concreteM3).toBe(14500);});
 it('isolates scenario edits to their own cell',()=>{const s=initialScenarios();s['A1']={...s['A1']!,canopyIncrease:20};const rows=scenarioRows(s);expect(rows[0]!.heat.proposedHei).toBe(85.3);expect(rows[1]!.heat.deltaHei).toBe(0);expect(districtSummary(rows).activeCells).toBe(1);});
 it('answers hottest and highest carbon from calculated facts',()=>{const rows=scenarioRows(initialScenarios());expect(answerQuestion('highest heat risk',rows)).toContain('A1');expect(answerQuestion('highest carbon',rows)).toContain('B1');});
 it('answers GGBS and 30% roof comparisons from engines',()=>{const rows=scenarioRows(initialScenarios());const expected=rows.reduce((a,r)=>a+computeCarbon(r.cell.concreteM3,r.cell.steelKg,'ggbs50','bof').proposedKg,0);expect(answerQuestion('How much carbon can GGBS save?',rows)).toContain(expected.toLocaleString('en-US'));const avg=CELLS.reduce((a,c)=>a+cellHei(c,0,30).proposedHei,0)/9;expect(answerQuestion('impact of a 30% cool roof increase',rows)).toContain(avg.toFixed(1));});
 it('exports all nine scenarios and limitations',()=>{const rows=scenarioRows(initialScenarios());const exported=scenarioExport(rows,'A1');expect(exported.cells).toHaveLength(9);expect(exported.notice).toBe(DEMO_NOTICE);expect(exported.cells[0]).toMatchObject({cell:{id:'A1'},scenario:{concreteM3:14500},heat:{baselineHei:89.3},carbon:{baselineKg:6768000}});expect(scenarioReport(rows)).toContain('C3 — Parkside Residences');});
});
