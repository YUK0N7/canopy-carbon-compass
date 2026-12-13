import { describe, expect, it } from "vitest";
import { fallbackAdvice } from "@/lib/fallback-advice";
import { adviceWithFallback } from "@/lib/advice-client";
import { violatesRules, type AdviceInput } from "@/lib/advice-schema";

const base: AdviceInput = {
  cellId: "A1", cellName: "Harbour Industrial", builtUp: 85, impervious: 90, canopy: 5, coolRoof: 10,
  baselineHei: 79.8, proposedHei: 79.8, baselineCarbonKg: 6768000, proposedCarbonKg: 6768000,
  canopyIncrease: 0, coolRoofIncrease: 0, concreteSpec: "cem1", steelSpec: "bof",
};

describe("rule-based fallback", () => {
  it("returns exactly three labelled recommendations", () => {
    const r = fallbackAdvice(base);
    expect(r.source).toBe("rule-based");
    expect(r.recommendations.map((x) => x.priority)).toEqual([1, 2, 3]);
  });
  it("covers low canopy, high impervious and high carbon", () => {
    const text = fallbackAdvice(base).recommendations.map((x) => x.action).join(" ");
    expect(text).toMatch(/urban vegetation/);
    expect(text).toMatch(/permeable surfaces/);
    expect(text).toMatch(/verified EPDs/);
  });
  it("is deterministic and uses no temperature or cost terms", () => {
    expect(fallbackAdvice(base)).toEqual(fallbackAdvice(base));
    expect(violatesRules(fallbackAdvice(base))).toBe(false);
  });
  it("drops the canopy rule once canopy is high enough", () => {
    const r = fallbackAdvice({ ...base, canopyIncrease: 40 });
    expect(r.recommendations.some((x) => /vegetation/.test(x.action))).toBe(false);
  });
  it("falls back when AI fails or times out", async () => {
    expect((await adviceWithFallback(base, () => Promise.reject(new Error("x")))).source).toBe("rule-based");
    expect((await adviceWithFallback(base, () => new Promise(() => {}), 10)).source).toBe("rule-based");
  });
});
