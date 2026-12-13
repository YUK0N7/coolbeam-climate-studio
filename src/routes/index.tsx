import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Flame, Leaf, ArrowRight } from "lucide-react";
import { PageHeader, Panel, Stat } from "@/components/coolbeam/ui";
import { SAMPLE_GRID, heatLevel } from "@/lib/heat-model";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [ { title: "Overview — CoolBeam AI" }, { name: "description", content: "Urban heat and carbon insights at a glance." }, { property: "og:title", content: "Overview — CoolBeam AI" }, { property: "og:description", content: "Urban heat and carbon insights at a glance." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: Overview,
});

const SECTIONS = [
  { to: "/heat", icon: Flame, title: "Heat Intelligence", text: "Inspect a 3×3 city grid and simulate cooling interventions block by block." },
  { to: "/carbon", icon: Leaf, title: "Carbon Optimizer", text: "Estimate emissions from energy, fuel and waste, and see what cuts matter most." },
  { to: "/copilot", icon: Bot, title: "AI Climate Copilot", text: "Ask climate questions and get guided suggestions (sample responses for now)." },
] as const;

function Overview() {
  const temps = SAMPLE_GRID.map((c) => c.baseTemp);
  const hot = SAMPLE_GRID.filter((c) => heatLevel(c.baseTemp) === "extreme").length;
  const pop = SAMPLE_GRID.reduce((s, c) => s + c.population, 0);
  return (
    <>
      <PageHeader eyebrow="Overview" title="Cooler cities, lower carbon" description="CoolBeam AI helps planners find heat hotspots, compare cooling interventions and estimate their carbon impact." />
      <Panel title="Sample district snapshot" illustrative className="mb-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Peak surface temp" value={`${Math.max(...temps)}°C`} />
          <Stat label="Coolest zone" value={`${Math.min(...temps)}°C`} />
          <Stat label="Extreme-heat zones" value={`${hot} of ${SAMPLE_GRID.length}`} />
          <Stat label="Residents covered" value={pop.toLocaleString()} />
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-3">
        {SECTIONS.map(({ to, icon: Icon, title, text }) => (
          <Link key={to} to={to} className="group rounded-xl border bg-card p-5 shadow-sm transition hover:border-accent hover:shadow-md">
            <span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">Open <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </div>
    </>
  );
}
