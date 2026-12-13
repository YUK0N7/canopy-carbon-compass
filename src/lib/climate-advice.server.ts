import { streamResponse } from "@lovable.dev/ai-gateway";
import type { AdviceInput } from "./advice-schema";

const SYSTEM = `You are CoolBeam AI's urban climate planning assistant. You receive calculated indicators from a deterministic engine. Explain the results and give exactly three prioritised recommendations.
Rules: use only supplied numbers; never invent emission factors or recalculate values; never describe Heat Exposure Index changes as temperature; never mention costs, money or savings; state data is illustrative; do not prescribe structural decisions (note substitutions need structural verification); do not claim reductions are achieved; end with one short data-limitations statement.`;

const rec = {
  type: "object",
  additionalProperties: false,
  required: ["priority", "issue", "action", "expectedBenefit", "tradeOff"],
  properties: {
    priority: { type: "integer" },
    issue: { type: "string" },
    action: { type: "string" },
    expectedBenefit: { type: "string" },
    tradeOff: { type: "string" },
  },
};
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "recommendations", "dataLimitations"],
  properties: {
    summary: { type: "string" },
    recommendations: { type: "array", items: rec, minItems: 3, maxItems: 3 },
    dataLimitations: { type: "string" },
  },
};

export async function requestAiAdvice(input: AdviceInput): Promise<string> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: SYSTEM,
    input: JSON.stringify(input),
    text: { format: { type: "json_schema", name: "climate_advice", schema, strict: true } },
  });
  let out = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") out += ev.delta;
  }
  return out;
}
