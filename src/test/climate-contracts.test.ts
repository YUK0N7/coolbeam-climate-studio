import { describe, expect, it } from "vitest";
import { carbonInputSchema, heatSimulationSchema } from "@/lib/climate-contracts";

describe("backend climate contracts", () => {
  it("accepts a valid heat simulation request", () => {
    const result = heatSimulationSchema.parse({ plan: { B2: "cool-roof" }, intensity: 70 });
    expect(result.plan["B2"]).toBe("cool-roof");
  });

  it("rejects coverage outside the supported 10–100 range", () => {
    expect(() => heatSimulationSchema.parse({ plan: {}, intensity: 101 })).toThrow();
    expect(() => heatSimulationSchema.parse({ plan: {}, intensity: 0 })).toThrow();
  });

  it("rejects unknown interventions", () => {
    expect(() => heatSimulationSchema.parse({ plan: { B2: "unknown" }, intensity: 70 })).toThrow();
  });

  it("rejects non-finite carbon inputs", () => {
    expect(() => carbonInputSchema.parse({ electricityKwh: Number.NaN, dieselL: 0, petrolL: 0, wasteKg: 0 })).toThrow();
  });
});
