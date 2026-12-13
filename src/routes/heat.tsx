import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, Panel, Stat, IllustrativeBadge } from "@/components/coolbeam/ui";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { getNeighbourhoodCells, simulateHeatPlan } from "@/lib/climate.functions";
import { INTERVENTIONS, cellTemp, heatLevel, summarize, suitability, type Intervention } from "@/lib/heat-model";
import { cn } from "@/lib/utils";

const gridQueryOptions = queryOptions({
  queryKey: ["neighbourhood-cells"],
  queryFn: () => getNeighbourhoodCells(),
  staleTime: Number.POSITIVE_INFINITY,
});

function heatSimulationQueryOptions(plan: Record<string, Intervention>, intensity: number) {
  return queryOptions({
    queryKey: ["heat-simulation", plan, intensity],
    queryFn: () => simulateHeatPlan({ data: { plan, intensity } }),
  });
}

export const Route = createFileRoute("/heat")({
  head: () => ({ meta: [{ title: "Heat Intelligence — CoolBeam AI" }, { name: "description", content: "Explore a city heat grid and simulate cooling interventions." }, { property: "og:title", content: "Heat Intelligence — CoolBeam AI" }, { property: "og:description", content: "Explore a city heat grid and simulate cooling interventions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(gridQueryOptions);
    await context.queryClient.ensureQueryData(heatSimulationQueryOptions({}, 70));
  },
  component: HeatPage,
});

const LEVEL_CLASS = { extreme: "bg-heat-extreme text-foreground", high: "bg-heat-high", moderate: "bg-heat-moderate", low: "bg-heat-low" } as const;
const OPTIONS = Object.keys(INTERVENTIONS) as Intervention[];

function HeatPage() {
  const [selected, setSelected] = useState("B2");
  const [plan, setPlan] = useState<Record<string, Intervention>>({});
  const [intensity, setIntensity] = useState(70);
  const { data: grid } = useSuspenseQuery(gridQueryOptions);
  const { data: simulation, isError, isFetching } = useQuery({
    ...heatSimulationQueryOptions(plan, intensity),
    placeholderData: (previous) => previous,
  });
  const cell = grid.find((item) => item.id === selected) ?? grid[0]!;
  const current = plan[cell.id] ?? "none";
  const summary = simulation?.summary ?? summarize(grid, plan, intensity);

  const autoPlan = () => {
    const next: Record<string, Intervention> = {};
    for (const item of grid) {
      let best: Intervention = "none";
      let score = 0;
      for (const option of OPTIONS) {
        const optionScore = INTERVENTIONS[option].cooling * suitability(item.cover, option);
        if (optionScore > score) {
          score = optionScore;
          best = option;
        }
      }
      if (heatLevel(item.baseTemp) === "extreme" || heatLevel(item.baseTemp) === "high") next[item.id] = best;
    }
    setPlan(next);
  };

  return (
    <>
      <PageHeader eyebrow="Heat Intelligence" title="City heat grid" description="Select a zone, assign an intervention and watch the illustrative temperature and impact update." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Sample district · surface temperature" illustrative>
          <div className="grid grid-cols-3 gap-2" role="grid">
            {grid.map((item) => {
              const temperature = simulation?.temperatures[item.id] ?? cellTemp(item, plan[item.id] ?? "none", intensity);
              const level = heatLevel(temperature);
              return (
                <button key={item.id} onClick={() => setSelected(item.id)} aria-pressed={selected === item.id} aria-label={`${item.name} ${temperature}°C`}
                  className={cn("aspect-square rounded-lg p-2 text-left transition sm:p-3", LEVEL_CLASS[level], selected === item.id ? "ring-4 ring-primary ring-offset-2" : "hover:scale-[1.02]")}>
                  <span className="block text-xs font-semibold opacity-80">{item.id}</span>
                  <span className="block text-lg font-bold sm:text-2xl">{temperature}°</span>
                  <span className="line-clamp-2 block text-xs">{item.name}</span>
                  {(plan[item.id] ?? "none") !== "none" && <span className="mt-1 hidden rounded bg-background/70 px-1 text-[10px] text-foreground sm:inline-block">{INTERVENTIONS[plan[item.id]!].label}</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
            {(["extreme", "high", "moderate", "low"] as const).map((level) => (
              <span key={level} className="flex items-center gap-1"><span className={cn("size-3 rounded", LEVEL_CLASS[level])} />{level}</span>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title={`${cell.name} (${cell.id})`}>
            <p className="mb-3 text-sm text-muted-foreground">Land cover: <b className="capitalize text-foreground">{cell.cover}</b> · Residents: {cell.population.toLocaleString()} · Baseline {cell.baseTemp}°C <IllustrativeBadge /></p>
            <div className="grid grid-cols-2 gap-2">
              {OPTIONS.map((option) => (
                <Button key={option} variant={current === option ? "default" : "outline"} size="sm" disabled={option !== "none" && suitability(cell.cover, option) === 0}
                  onClick={() => setPlan((previous) => ({ ...previous, [cell.id]: option }))}>{INTERVENTIONS[option].label}</Button>
              ))}
            </div>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm"><span>Coverage intensity</span><b>{intensity}%</b></div>
              <Slider value={[intensity]} min={10} max={100} step={5} onValueChange={(value) => setIntensity(value[0] ?? intensity)} aria-label="Coverage intensity" />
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
            <p className="mt-3 text-xs text-muted-foreground" role="status">
              {isError ? "Backend unavailable; showing local illustrative estimates." : isFetching ? "Updating backend simulation…" : "Grid and results calculated by the CoolBeam backend."}
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
