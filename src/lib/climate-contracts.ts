import { z } from "zod";
import type { CarbonInput } from "@/lib/heat-model";

export const interventionSchema = z.enum([
  "none",
  "trees",
  "cool-roof",
  "green-roof",
  "reflective-pavement",
]);

export const heatSimulationSchema = z.object({
  plan: z.record(z.string(), interventionSchema),
  intensity: z.number().finite().min(10).max(100),
});

export const carbonInputSchema = z.object({
  electricityKwh: z.number().finite(),
  dieselL: z.number().finite(),
  petrolL: z.number().finite(),
  wasteKg: z.number().finite(),
});

export const DEFAULT_CARBON_INPUT: CarbonInput = {
  electricityKwh: 1200,
  dieselL: 80,
  petrolL: 60,
  wasteKg: 150,
};
