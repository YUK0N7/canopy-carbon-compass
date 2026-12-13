import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { CELLS, cellHei, riskBand, type RiskBand } from "@/lib/engine";
import { CONCRETE_SPECS, STEEL_SPECS, computeCarbon, type ConcreteSpec, type SteelSpec } from "@/lib/carbon-engine";
import { getClimateAdvice } from "@/lib/climate-advice.functions";
import { adviceWithFallback } from "@/lib/advice-client";
import type { AdviceResult } from "@/lib/advice-schema";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CoolBeam AI — Heat & Carbon Studio" },
      { name: "description", content: "Simulate heat exposure and structural embodied carbon across a 3x3 neighbourhood grid." },
      { property: "og:title", content: "CoolBeam AI — Heat & Carbon Studio" },
      { property: "og:description", content: "Heat Exposure Index and A1–A3 embodied carbon scenario studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Studio,
});

const Disclaimer = () => <p className="mt-3 text-xs italic text-muted-foreground">Illustrative demo data — unverified</p>;

const bandClass: Record<RiskBand, string> = {
  Lower: "bg-risk-low text-white",
  Moderate: "bg-risk-mid text-foreground",
  Higher: "bg-risk-high text-white",
};
const Pill = ({ hei }: { hei: number }) => {
  const b = riskBand(hei);
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${bandClass[b]}`}>{b} risk</span>;
};
const t = (kg: number) => (kg / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 });

function Studio() {
  const [cellId, setCellId] = useState("A1");
  const [dV, setDV] = useState(0);
  const [dR, setDR] = useState(0);
  const [concrete, setConcrete] = useState<ConcreteSpec>("cem1");
  const [steel, setSteel] = useState<SteelSpec>("bof");
  const [advice, setAdvice] = useState<AdviceResult | null>(null);
  const [loading, setLoading] = useState(false);
  const callAi = useServerFn(getClimateAdvice);

  const cell = CELLS.find((c) => c.id === cellId) ?? CELLS[0]!;
  const heat = cellHei(cell, dV, dR);
  const carbon = useMemo(() => computeCarbon(cell.concreteM3, cell.steelKg, concrete, steel), [cell, concrete, steel]);

  async function generate() {
    setLoading(true);
    setAdvice(null);
    const input = {
      cellId: cell.id, cellName: cell.name, builtUp: cell.builtUp, impervious: cell.impervious,
      canopy: cell.canopy, coolRoof: cell.coolRoof, baselineHei: heat.baselineHei, proposedHei: heat.proposedHei,
      baselineCarbonKg: carbon.baselineKg, proposedCarbonKg: carbon.proposedKg,
      canopyIncrease: dV, coolRoofIncrease: dR, concreteSpec: concrete, steelSpec: steel,
    };
    setAdvice(await adviceWithFallback(input, (data) => callAi({ data })));
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 font-sans">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">CoolBeam AI</p>
        <h1 className="font-display text-4xl font-bold">Heat &amp; Carbon Studio</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">Heat Exposure Index (0–100) and cradle-to-gate A1–A3 structural carbon for nine neighbourhood cells.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-display text-lg font-semibold">Neighbourhood grid</h2>
          <div className="grid grid-cols-3 gap-2">
            {CELLS.map((c) => {
              const h = cellHei(c).baselineHei;
              return (
                <button key={c.id} onClick={() => { setCellId(c.id); setAdvice(null); }}
                  className={`rounded-lg border p-3 text-left transition-colors hover:bg-accent ${c.id === cellId ? "border-primary ring-2 ring-primary" : ""}`}>
                  <div className="text-xs text-muted-foreground">{c.id}</div>
                  <div className="truncate text-sm font-medium">{c.name}</div>
                  <div className="mt-1 font-display text-2xl font-bold">{h}</div>
                  <Pill hei={h} />
                </button>
              );
            })}
          </div>
          <Disclaimer />
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-display text-lg font-semibold">{cell.id} — {cell.name}</h2>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div>Built-up density: <b>{cell.builtUp}%</b></div>
            <div>Impervious surface: <b>{cell.impervious}%</b></div>
            <div>Tree canopy: <b>{cell.canopy}%</b> → <b>{heat.canopy}%</b></div>
            <div>Cool roofs: <b>{cell.coolRoof}%</b> → <b>{heat.coolRoof}%</b></div>
          </dl>
          <div className="mt-5 space-y-5">
            <label className="block text-sm">Tree canopy increase: <b>+{dV} pts</b>
              <Slider className="mt-2" aria-label="Tree canopy increase" min={0} max={50} step={1} value={[dV]} onValueChange={(v) => setDV(v[0] ?? 0)} />
            </label>
            <label className="block text-sm">Cool-roof increase: <b>+{dR} pts</b>
              <Slider className="mt-2" aria-label="Cool-roof increase" min={0} max={100} step={1} value={[dR]} onValueChange={(v) => setDR(v[0] ?? 0)} />
            </label>
            <button onClick={() => { setDV(0); setDR(0); }} className="text-sm text-primary underline">Reset to Baseline</button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">Baseline HEI</div><div className="font-display text-2xl font-bold">{heat.baselineHei}</div><Pill hei={heat.baselineHei} /></div>
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">Proposed HEI</div><div className="font-display text-2xl font-bold">{heat.proposedHei}</div><Pill hei={heat.proposedHei} /></div>
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">ΔHEI</div><div className="font-display text-2xl font-bold">{heat.deltaHei}</div></div>
          </div>
          <Disclaimer />
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-display text-lg font-semibold">Structural embodied carbon (A1–A3)</h2>
          <p className="mt-1 text-sm text-muted-foreground">Concrete {cell.concreteM3.toLocaleString()} m³ · Steel {cell.steelKg.toLocaleString()} kg. Heat interventions do not change structural quantities.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Concrete spec
              <select aria-label="Concrete spec" value={concrete} onChange={(e) => setConcrete(e.target.value as ConcreteSpec)} className="mt-1 w-full rounded-md border bg-background p-2">
                {Object.entries(CONCRETE_SPECS).map(([k, s]) => <option key={k} value={k}>{s.label} ({s.factor})</option>)}
              </select>
            </label>
            <label className="text-sm">Steel spec
              <select aria-label="Steel spec" value={steel} onChange={(e) => setSteel(e.target.value as SteelSpec)} className="mt-1 w-full rounded-md border bg-background p-2">
                {Object.entries(STEEL_SPECS).map(([k, s]) => <option key={k} value={k}>{s.label} ({s.factor})</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">Baseline</div><div className="font-display text-xl font-bold">{t(carbon.baselineKg)} t</div></div>
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">Proposed</div><div className="font-display text-xl font-bold">{t(carbon.proposedKg)} t</div></div>
            <div className="rounded-lg bg-muted p-3"><div className="text-xs">Reduction</div><div className="font-display text-xl font-bold">{carbon.reductionPct.toFixed(1)}%</div></div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{Math.round(carbon.proposedKg).toLocaleString()} kg CO2e proposed · Δ {Math.round(carbon.deltaKg).toLocaleString()} kg CO2e</p>
          <Disclaimer />
        </section>

        <section className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold">Resilience guidance</h2>
            <button onClick={generate} disabled={loading} className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60">
              {loading ? "Generating…" : "Generate AI Guidance"}
            </button>
          </div>
          {advice && (
            <div className="mt-4" data-testid="advice">
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${advice.source === "ai" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground border"}`}>
                {advice.source === "ai" ? "AI-Generated Guidance" : "Rule-Based Guidance (not AI-generated)"}
              </span>
              <p className="mt-3 text-sm">{advice.summary}</p>
              <ol className="mt-3 space-y-3">
                {advice.recommendations.map((r) => (
                  <li key={r.priority} className="rounded-lg border p-3 text-sm">
                    <div className="font-semibold">{r.priority}. {r.issue}</div>
                    <div className="mt-1">{r.action}</div>
                    <div className="mt-1 text-muted-foreground"><b>Benefit:</b> {r.expectedBenefit}</div>
                    <div className="text-muted-foreground"><b>Trade-off:</b> {r.tradeOff}</div>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-muted-foreground">{advice.dataLimitations}</p>
            </div>
          )}
          <Disclaimer />
        </section>
      </div>
    </main>
  );
}
