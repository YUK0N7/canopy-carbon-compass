import { z } from "zod";

export const recommendationSchema = z.object({
  priority: z.number().int().min(1).max(3),
  issue: z.string().min(1),
  action: z.string().min(1),
  expectedBenefit: z.string().min(1),
  tradeOff: z.string().min(1),
});
export const adviceSchema = z.object({
  summary: z.string().min(1),
  recommendations: z.array(recommendationSchema).length(3),
  dataLimitations: z.string().min(1),
});
export type Advice = z.infer<typeof adviceSchema>;
export type AdviceResult = Advice & { source: "ai" | "rule-based" };

export const adviceInputSchema = z.object({
  cellId: z.string(),
  cellName: z.string(),
  builtUp: z.number(),
  impervious: z.number(),
  canopy: z.number(),
  coolRoof: z.number(),
  baselineHei: z.number(),
  proposedHei: z.number(),
  baselineCarbonKg: z.number(),
  proposedCarbonKg: z.number(),
  canopyIncrease: z.number(),
  coolRoofIncrease: z.number(),
  concreteSpec: z.string(),
  steelSpec: z.string(),
});
export type AdviceInput = z.infer<typeof adviceInputSchema>;

const FORBIDDEN = [/°/, /celsius/i, /fahrenheit/i, /\bdegrees?\b/i, /temperature/i, /[$€£]/, /\bcost/i, /saving/i, /budget/i, /\bprice/i, /dollar|euro|pound/i];

export function violatesRules(advice: Advice): boolean {
  const text = JSON.stringify(advice);
  return FORBIDDEN.some((re) => re.test(text));
}
