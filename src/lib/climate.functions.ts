import { createServerFn } from "@tanstack/react-start";
import { createPublicBackendClient } from "@/lib/public-backend.server";
import { carbonInputSchema, heatSimulationSchema } from "@/lib/climate-contracts";
import {
  CARBON_FACTORS,
  carbonTotal,
  cellTemp,
  summarize,
  type CarbonInput,
  type Cell,
  type LandCover,
} from "@/lib/heat-model";
import type { Database } from "@/integrations/supabase/types";

type NeighbourhoodRow = Database["public"]["Tables"]["neighbourhood_cells"]["Row"];

function mapNeighbourhoodCell(row: NeighbourhoodRow): Cell {
  return {
    id: row.id,
    name: row.name,
    dataStatus: row.data_status as "illustrative",
    cover: row.cover as LandCover,
    baseTemp: row.base_temp,
    population: row.population,
    builtUpDensity: row.built_up_density,
    imperviousCoverage: row.impervious_coverage,
    treeCanopy: row.tree_canopy,
    coolRoofCoverage: row.cool_roof_coverage,
    concreteVolumeM3: row.concrete_volume_m3,
    steelMassKg: row.steel_mass_kg,
  };
}

async function readNeighbourhoodCells(url: string, key: string): Promise<Cell[]> {
  const { data, error } = await createPublicBackendClient(url, key)
    .from("neighbourhood_cells")
    .select("id, name, data_status, cover, base_temp, population, built_up_density, impervious_coverage, tree_canopy, cool_roof_coverage, concrete_volume_m3, steel_mass_kg")
    .order("id", { ascending: true });
  if (error) {
    console.error("Neighbourhood dataset read failed", error);
    throw new Error("Unable to load the neighbourhood dataset");
  }
  return data.map(mapNeighbourhoodCell);
}

export const getNeighbourhoodCells = createServerFn({ method: "GET" }).handler(async () => {
  return readNeighbourhoodCells(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  );
});

export const getMaterialFactors = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await createPublicBackendClient(
    process.env["SUPABASE_URL"]!,
    process.env["SUPABASE_PUBLISHABLE_KEY"]!,
  )
    .from("material_factors")
    .select("id, material, data_status, placeholder, emission_factor, unit, source, geography, lifecycle_boundary, verification_status")
    .order("id", { ascending: true });
  if (error) {
    console.error("Material factor read failed", error);
    throw new Error("Unable to load material factors");
  }
  return data.map((row) => ({
    id: row.id,
    material: row.material,
    dataStatus: row.data_status,
    placeholder: row.placeholder,
    emissionFactor: row.emission_factor,
    unit: row.unit,
    source: row.source,
    geography: row.geography,
    lifecycleBoundary: row.lifecycle_boundary,
    verificationStatus: row.verification_status,
  }));
});

export const simulateHeatPlan = createServerFn({ method: "POST" })
  .inputValidator((input) => heatSimulationSchema.parse(input))
  .handler(async ({ data }) => {
    const grid = await readNeighbourhoodCells(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"]!,
    );
    const temperatures = Object.fromEntries(
      grid.map((cell) => [cell.id, cellTemp(cell, data.plan[cell.id] ?? "none", data.intensity)]),
    );
    return {
      temperatures,
      summary: summarize(grid, data.plan, data.intensity),
      dataStatus: "illustrative" as const,
    };
  });

export const calculateCarbonEmissions = createServerFn({ method: "POST" })
  .inputValidator((input) => carbonInputSchema.parse(input))
  .handler(async ({ data }) => {
    const parts: Record<keyof CarbonInput, number> = {
      electricityKwh: Math.max(0, data.electricityKwh) * CARBON_FACTORS.electricityKwh,
      dieselL: Math.max(0, data.dieselL) * CARBON_FACTORS.dieselL,
      petrolL: Math.max(0, data.petrolL) * CARBON_FACTORS.petrolL,
      wasteKg: Math.max(0, data.wasteKg) * CARBON_FACTORS.wasteKg,
    };
    const keys = Object.keys(parts) as (keyof CarbonInput)[];
    const topSource = keys.reduce((top, key) => parts[key] > parts[top] ? key : top, keys[0]!);
    const totalKg = carbonTotal(data);
    return {
      totalKg,
      yearlyKg: totalKg * 12,
      parts,
      topSource,
      dataStatus: "illustrative" as const,
    };
  });
