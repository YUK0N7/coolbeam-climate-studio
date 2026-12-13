import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, Panel, Stat, IllustrativeBadge } from "@/components/coolbeam/ui";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SAMPLE_GRID, INTERVENTIONS, cellTemp, heatLevel, summarize, suitability, type Intervention } from "@/lib/heat-model";

export const Route = createFileRoute("/heat")({
  head: () => ({ meta: [ { title: "Heat Intelligence — CoolBeam AI" }, { name: "description", content: "Explore a city heat grid and simulate cooling interventions." }, { property: "og:title", content: "Heat Intelligence — CoolBeam AI" }, { property: "og:description", content: "Explore a city heat grid and simulate cooling interventions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: HeatPage,
});

const LEVEL_CLASS = { extreme: "bg-heat-extreme text-foreground", high: "bg-heat-high", moderate: "bg-heat-moderate", low: "bg-heat-low" } as const;
const OPTIONS = Object.keys(INTERVENTIONS) as Intervention[];

function HeatPage() {
  const [selected, setSelected] = useState("B2");
  const [plan, setPlan] = useState<Record<string, Intervention>>({});
  const [intensity, setIntensity] = useState(70);
  const cell = SAMPLE_GRID.find((c) => c.id === selected) ?? SAMPLE_GRID[0]!;
  const current = plan[cell.id] ?? "none";
  const summary = useMemo(() => summarize(SAMPLE_GRID, plan, intensity), [plan, intensity]);

  const autoPlan = () => {
    const next: Record<string, Intervention> = {};
    for (const c of SAMPLE_GRID) {
      let best: Intervention = "none"; let score = 0;
      for (const o of OPTIONS) { const s = INTERVENTIONS[o].cooling * suitability(c.cover, o); if (s > score) { score = s; best = o; } }
      if (heatLevel(c.baseTemp) === "extreme" || heatLevel(c.baseTemp) === "high") next[c.id] = best;
    }
    setPlan(next);
  };

  return (
    <>
      <PageHeader eyebrow="Heat Intelligence" title="City heat grid" description="Select a zone, assign an intervention and watch the illustrative temperature and impact update." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Sample district · surface temperature" illustrative>
          <div className="grid grid-cols-3 gap-2" role="grid">
            {SAMPLE_GRID.map((c) => {
              const t = cellTemp(c, plan[c.id] ?? "none", intensity);
              const lvl = heatLevel(t);
              return (
                <button key={c.id} onClick={() => setSelected(c.id)} aria-pressed={selected === c.id} aria-label={`${c.name} ${t}°C`}
                  className={cn("aspect-square rounded-lg p-2 text-left transition sm:p-3", LEVEL_CLASS[lvl], selected === c.id ? "ring-4 ring-primary ring-offset-2" : "hover:scale-[1.02]")}>
                  <span className="block text-xs font-semibold opacity-80">{c.id}</span>
                  <span className="block text-lg font-bold sm:text-2xl">{t}°</span>
                  <span className="line-clamp-2 block text-xs">{c.name}</span>
                  {(plan[c.id] ?? "none") !== "none" && <span className="mt-1 hidden rounded bg-background/70 px-1 text-[10px] text-foreground sm:inline-block">{INTERVENTIONS[plan[c.id]!].label}</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
            {(["extreme", "high", "moderate", "low"] as const).map((l) => (
              <span key={l} className="flex items-center gap-1"><span className={cn("size-3 rounded", LEVEL_CLASS[l])} />{l}</span>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title={`${cell.name} (${cell.id})`}>
            <p className="mb-3 text-sm text-muted-foreground">Land cover: <b className="capitalize text-foreground">{cell.cover}</b> · Residents: {cell.population.toLocaleString()} · Baseline {cell.baseTemp}°C <IllustrativeBadge /></p>
            <div className="grid grid-cols-2 gap-2">
              {OPTIONS.map((o) => (
                <Button key={o} variant={current === o ? "default" : "outline"} size="sm" disabled={o !== "none" && suitability(cell.cover, o) === 0}
                  onClick={() => setPlan((p) => ({ ...p, [cell.id]: o }))}>{INTERVENTIONS[o].label}</Button>
              ))}
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm"><span>Coverage intensity</span><b>{intensity}%</b></div>
              <Slider value={[intensity]} min={10} max={100} step={5} onValueChange={(v) => setIntensity(v[0] ?? intensity)} aria-label="Coverage intensity" />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={autoPlan}>Auto-suggest plan</Button>
              <Button variant="ghost" size="sm" onClick={() => setPlan({})}>Reset</Button>
            </div>
          </Panel>
          <Panel title="Plan results" illustrative>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Avg temp (before → after)" value={`${summary.avgBefore}° → ${summary.avgAfter}°`} hint={`−${Math.round((summary.avgBefore - summary.avgAfter) * 10) / 10}°C`} />
              <Stat label="Residents cooled" value={summary.peopleCooled.toLocaleString()} />
              <Stat label="Estimated cost" value={`$${summary.cost.toLocaleString()}`} />
              <Stat label="CO₂ avoided / yr" value={`${summary.co2} t`} />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
