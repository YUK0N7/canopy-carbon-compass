// Deterministic, offline rule-based guidance. Pure: same input always gives the same output.
import type { AdviceInput, AdviceResult } from "./advice-schema";

type Rec = { score: number; issue: string; action: string; expectedBenefit: string; tradeOff: string };

const fmtT = (kg: number) => `${(kg / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} t CO2e`;

export const HIGH_CARBON_KG = 3_000_000;

export function fallbackAdvice(input: AdviceInput): AdviceResult {
  const recs: Rec[] = [];
  const v = input.canopy + input.canopyIncrease > 100 ? 100 : input.canopy + input.canopyIncrease;
  const r = Math.min(100, input.coolRoof + input.coolRoofIncrease);

  if (v < 25) {
    recs.push({
      score: 100 + (25 - v) * 2,
      issue: `Low tree canopy coverage (${v}% in the current scenario).`,
      action: "Evaluate additional urban vegetation such as street trees, pocket parks or green corridors where space allows.",
      expectedBenefit: "Lower Heat Exposure Index through increased shading and vegetation cover.",
      tradeOff: "Competes for street and plot space; needs soil volume, irrigation and long-term maintenance.",
    });
  }
  if (input.impervious >= 70) {
    recs.push({
      score: 100 + (input.impervious - 70) * 2,
      issue: `High impervious surface coverage (${input.impervious}%).`,
      action: "Evaluate suitable permeable surfaces for parking, plazas and low-traffic paving.",
      expectedBenefit: "Reduced impervious share, which lowers the Heat Exposure Index and supports stormwater infiltration.",
      tradeOff: "Suitability depends on load requirements, ground conditions and maintenance regimes.",
    });
  }
  if (input.proposedCarbonKg >= HIGH_CARBON_KG) {
    recs.push({
      score: 100 + Math.min(60, (input.proposedCarbonKg - HIGH_CARBON_KG) / 100_000),
      issue: `High structural embodied carbon (${fmtT(input.proposedCarbonKg)} in the current specification).`,
      action: "Investigate lower-carbon material alternatives, such as supplementary cementitious blends or recycled-content steel, backed by verified EPDs.",
      expectedBenefit: "Lower cradle-to-gate (A1–A3) carbon intensity of the structural frame.",
      tradeOff: "Substitutions need structural verification; blended mixes may change curing times and supply availability.",
    });
  }
  if (r < 30) {
    recs.push({
      score: 80 + (30 - r),
      issue: `Limited cool-roof coverage (${r}% in the current scenario).`,
      action: "Evaluate reflective or cool-roof coatings on suitable flat and low-pitch roofs.",
      expectedBenefit: "Lower Heat Exposure Index through increased roof reflectance.",
      tradeOff: "Roof condition, glare to neighbours and coating durability need review.",
    });
  }
  if (input.builtUp >= 70) {
    recs.push({
      score: 70 + (input.builtUp - 70),
      issue: `High built-up density (${input.builtUp}%).`,
      action: "Evaluate shading structures, green walls or open-space retention in future redevelopment.",
      expectedBenefit: "Mitigates heat exposure in dense areas without changing built-up density in this model.",
      tradeOff: "Opportunities are limited by existing development and land availability.",
    });
  }
  if (input.concreteSpec === "cem1") {
    recs.push({
      score: 60,
      issue: "Concrete is specified as standard CEM I.",
      action: "Compare 30% fly ash or 50% GGBS blends with verified EPDs for suitable structural elements.",
      expectedBenefit: "Lower concrete emission factor in the A1–A3 boundary.",
      tradeOff: "Strength gain and curing times differ; requires structural engineer review.",
    });
  }
  if (input.steelSpec === "bof") {
    recs.push({
      score: 55,
      issue: "Steel is specified as basic oxygen furnace steel.",
      action: "Investigate EAF recycled-scrap steel with verified EPDs from available suppliers.",
      expectedBenefit: "Lower steel emission factor in the A1–A3 boundary.",
      tradeOff: "Regional supply and grade availability need confirmation.",
    });
  }
  const generic: Rec[] = [
    {
      score: 10,
      issue: "Scenario results are based on illustrative data.",
      action: "Commission on-site climate monitoring to validate canopy, roof and surface inputs.",
      expectedBenefit: "Higher confidence in Heat Exposure Index inputs before decisions.",
      tradeOff: "Requires time and monitoring resources.",
    },
    {
      score: 5,
      issue: "Structural quantities are unverified.",
      action: "Confirm concrete volumes and steel mass with a verified material takeoff.",
      expectedBenefit: "More reliable embodied carbon estimates.",
      tradeOff: "Requires design-stage drawings or surveys.",
    },
    {
      score: 1,
      issue: "Existing interventions should be maintained.",
      action: "Protect existing canopy and cool-roof coverage during redevelopment.",
      expectedBenefit: "Avoids increases in the Heat Exposure Index.",
      tradeOff: "May constrain construction staging.",
    },
  ];

  const top = [...recs].sort((a, b) => b.score - a.score);
  for (const g of generic) if (top.length < 3) top.push(g);

  const recommendations = top.slice(0, 3).map((rec, i) => ({
    priority: i + 1,
    issue: rec.issue,
    action: rec.action,
    expectedBenefit: rec.expectedBenefit,
    tradeOff: rec.tradeOff,
  }));

  const dHei = Math.round((input.proposedHei - input.baselineHei) * 10) / 10;
  return {
    source: "rule-based",
    summary: `${input.cellId} ${input.cellName} has a baseline Heat Exposure Index of ${input.baselineHei} and ${input.proposedHei} in the current scenario (change ${dHei >= 0 ? "+" : ""}${dHei}). Structural embodied carbon is ${fmtT(input.baselineCarbonKg)} at baseline and ${fmtT(input.proposedCarbonKg)} with the selected materials. These are illustrative scenario values, not achieved reductions.`,
    recommendations,
    dataLimitations: "Results use synthetic demo data and require on-site climate monitoring and structural verification.",
  };
}
