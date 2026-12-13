import type { AdviceInput, AdviceResult } from "./advice-schema";
import { fallbackAdvice } from "./fallback-advice";

export const AI_WAIT_MS = 20000;

// Uses AI when reachable; otherwise, on error, timeout or offline, the local rule-based engine.
export async function adviceWithFallback(
  input: AdviceInput,
  callAi: (input: AdviceInput) => Promise<AdviceResult>,
  waitMs = AI_WAIT_MS,
): Promise<AdviceResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return fallbackAdvice(input);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((res) => {
    timer = setTimeout(() => res(null), waitMs);
  });
  try {
    const r = await Promise.race([callAi(input).catch(() => null), timeout]);
    return r ?? fallbackAdvice(input);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
