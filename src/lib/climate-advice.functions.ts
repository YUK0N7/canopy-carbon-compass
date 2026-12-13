import { createServerFn } from "@tanstack/react-start";
import { adviceInputSchema, adviceSchema, violatesRules, type AdviceResult } from "./advice-schema";
import { fallbackAdvice } from "./fallback-advice";
import { requestAiAdvice } from "./climate-advice.server";

export const getClimateAdvice = createServerFn({ method: "POST" })
  .inputValidator((d) => adviceInputSchema.parse(d))
  .handler(async ({ data }): Promise<AdviceResult> => {
    try {
      const text = await requestAiAdvice(data);
      const parsed = adviceSchema.safeParse(JSON.parse(text));
      if (parsed.success && !violatesRules(parsed.data)) return { ...parsed.data, source: "ai" };
      console.error("AI advice failed validation");
    } catch (e) {
      console.error("AI advice failed", e);
    }
    return fallbackAdvice(data);
  });
