// Illustrative heat model — sample numbers only, not real measurements.
export type LandCover = "asphalt" | "rooftop" | "concrete" | "park" | "water" | "residential";
export type Intervention = "none" | "trees" | "cool-roof" | "green-roof" | "reflective-pavement";

export interface Cell {
  id: string;
  name: string;
  cover: LandCover;
  baseTemp: number; // °C, illustrative surface temperature
  population: number;
}

export const SAMPLE_GRID: Cell[] = [
  { id: "A1", name: "Market Square", cover: "concrete", baseTemp: 41.2, population: 3200 },
  { id: "A2", name: "Transit Hub", cover: "asphalt", baseTemp: 43.8, population: 5400 },
  { id: "A3", name: "Old Town Homes", cover: "residential", baseTemp: 38.6, population: 6100 },
  { id: "B1", name: "Riverside Park", cover: "park", baseTemp: 31.4, population: 900 },
  { id: "B2", name: "Business District", cover: "rooftop", baseTemp: 44.5, population: 7800 },
  { id: "B3", name: "Factory Row", cover: "rooftop", baseTemp: 45.1, population: 2300 },
  { id: "C1", name: "Lake Edge", cover: "water", baseTemp: 28.9, population: 400 },
  { id: "C2", name: "Highway Junction", cover: "asphalt", baseTemp: 46.0, population: 1500 },
  { id: "C3", name: "School Campus", cover: "concrete", baseTemp: 40.3, population: 2800 },
];

export const INTERVENTIONS: Record<Intervention, { label: string; cooling: number; costPerCell: number; co2PerYear: number }> = {
  none: { label: "No change", cooling: 0, costPerCell: 0, co2PerYear: 0 },
  trees: { label: "Street trees", cooling: 3.5, costPerCell: 120000, co2PerYear: 18 },
  "cool-roof": { label: "Cool roofs", cooling: 2.8, costPerCell: 90000, co2PerYear: 12 },
  "green-roof": { label: "Green roofs", cooling: 3.2, costPerCell: 160000, co2PerYear: 15 },
  "reflective-pavement": { label: "Reflective pavement", cooling: 2.2, costPerCell: 70000, co2PerYear: 6 },
};

/** How well an intervention suits a land cover (0–1). Water/park cells barely benefit. */
export function suitability(cover: LandCover, i: Intervention): number {
  if (i === "none") return 0;
  if (cover === "water") return 0;
  if (cover === "park") return i === "trees" ? 0.3 : 0;
  if (i === "cool-roof" || i === "green-roof") return cover === "rooftop" ? 1 : cover === "residential" ? 0.7 : 0.2;
  if (i === "reflective-pavement") return cover === "asphalt" ? 1 : cover === "concrete" ? 0.8 : 0.3;
  return cover === "asphalt" || cover === "concrete" ? 1 : 0.8; // trees
}

export function cellTemp(cell: Cell, i: Intervention, intensity: number): number {
  const drop = INTERVENTIONS[i].cooling * suitability(cell.cover, i) * (intensity / 100);
  return Math.round((cell.baseTemp - drop) * 10) / 10;
}

export function heatLevel(t: number): "extreme" | "high" | "moderate" | "low" {
  if (t >= 43) return "extreme";
  if (t >= 39) return "high";
  if (t >= 34) return "moderate";
  return "low";
}

export function summarize(grid: Cell[], plan: Record<string, Intervention>, intensity: number) {
  let cost = 0, co2 = 0, before = 0, after = 0, peopleCooled = 0;
  for (const c of grid) {
    const i = plan[c.id] ?? "none";
    const t = cellTemp(c, i, intensity);
    before += c.baseTemp; after += t;
    if (i !== "none") {
      cost += INTERVENTIONS[i].costPerCell * (intensity / 100);
      co2 += INTERVENTIONS[i].co2PerYear * suitability(c.cover, i) * (intensity / 100);
      if (c.baseTemp - t > 0) peopleCooled += c.population;
    }
  }
  const n = grid.length || 1;
  return {
    avgBefore: Math.round((before / n) * 10) / 10,
    avgAfter: Math.round((after / n) * 10) / 10,
    cost: Math.round(cost),
    co2: Math.round(co2 * 10) / 10,
    peopleCooled,
  };
}

// Carbon calculator — illustrative emission factors (kg CO2e per unit)
export const CARBON_FACTORS = { electricityKwh: 0.45, dieselL: 2.68, petrolL: 2.31, wasteKg: 0.58 } as const;
export type CarbonInput = Record<keyof typeof CARBON_FACTORS, number>;
export function carbonTotal(input: CarbonInput): number {
  return (Object.keys(CARBON_FACTORS) as (keyof typeof CARBON_FACTORS)[]).reduce(
    (s, k) => s + Math.max(0, input[k]) * CARBON_FACTORS[k], 0);
}
