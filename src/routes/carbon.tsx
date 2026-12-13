import { queryOptions, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, Panel, Stat } from "@/components/coolbeam/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateCarbonEmissions } from "@/lib/climate.functions";
import { DEFAULT_CARBON_INPUT } from "@/lib/climate-contracts";
import { CARBON_FACTORS, carbonTotal, type CarbonInput } from "@/lib/heat-model";

function carbonQueryOptions(input: CarbonInput) {
  return queryOptions({
    queryKey: ["carbon-estimate", input],
    queryFn: () => calculateCarbonEmissions({ data: input }),
  });
}

export const Route = createFileRoute("/carbon")({
  head: () => ({ meta: [{ title: "Carbon Optimizer — CoolBeam AI" }, { name: "description", content: "Estimate monthly emissions from energy, fuel and waste." }, { property: "og:title", content: "Carbon Optimizer — CoolBeam AI" }, { property: "og:description", content: "Estimate monthly emissions from energy, fuel and waste." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(carbonQueryOptions(DEFAULT_CARBON_INPUT)),
  component: CarbonPage,
});

const FIELDS: { key: keyof CarbonInput; label: string; unit: string }[] = [
  { key: "electricityKwh", label: "Electricity", unit: "kWh / month" },
  { key: "dieselL", label: "Diesel", unit: "litres / month" },
  { key: "petrolL", label: "Petrol", unit: "litres / month" },
  { key: "wasteKg", label: "Landfill waste", unit: "kg / month" },
];

function CarbonPage() {
  const [input, setInput] = useState<CarbonInput>(DEFAULT_CARBON_INPUT);
  const { data: estimate, isError, isFetching } = useQuery({
    ...carbonQueryOptions(input),
    placeholderData: (previous) => previous,
  });
  const total = estimate?.totalKg ?? carbonTotal(input);
  const yearlyTotal = estimate?.yearlyKg ?? total * 12;
  const parts = FIELDS.map((field) => ({
    ...field,
    kg: estimate?.parts[field.key] ?? Math.max(0, input[field.key]) * CARBON_FACTORS[field.key],
  }));
  const top = [...parts].sort((a, b) => b.kg - a.kg)[0];

  return (
    <>
      <PageHeader eyebrow="Carbon Optimizer" title="Carbon calculator" description="An early version of the calculator. Enter monthly usage to see an illustrative emissions estimate." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Monthly activity">
          <div className="space-y-4">
            {FIELDS.map((field) => (
              <div key={field.key}>
                <Label htmlFor={field.key}>{field.label} <span className="text-muted-foreground">({field.unit})</span></Label>
                <Input id={field.key} type="number" min={0} className="mt-1" value={input[field.key]}
                  onChange={(event) => setInput((previous) => ({ ...previous, [field.key]: Number(event.target.value) || 0 }))} />
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Estimate" illustrative>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Monthly total" value={`${(total / 1000).toFixed(2)} t CO₂e`} />
            <Stat label="Yearly total" value={`${(yearlyTotal / 1000).toFixed(1)} t CO₂e`} />
          </div>
          <div className="mt-5 space-y-3">
            {parts.map((part) => (
              <div key={part.key}>
                <div className="flex justify-between text-sm"><span>{part.label}</span><span>{Math.round(part.kg)} kg</span></div>
                <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-accent" style={{ width: `${total ? (part.kg / total) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>
          {top && total > 0 && <p className="mt-5 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">Biggest source: <b>{top.label}</b>. A 20% cut here would save about {Math.round(top.kg * 0.2 * 12)} kg CO₂e per year.</p>}
          <p className="mt-3 text-xs text-muted-foreground" role="status">
            {isError ? "Backend unavailable; showing local illustrative estimates." : isFetching ? "Updating backend estimate…" : "Calculated by the CoolBeam backend using sample emission factors."}
          </p>
        </Panel>
      </div>
    </>
  );
}
