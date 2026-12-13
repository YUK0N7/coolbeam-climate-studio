import { describe, it, expect } from "vitest";
import { SAMPLE_GRID, cellTemp, summarize, carbonTotal } from "@/lib/heat-model";

describe("heat model", () => {
  it("water cells don't cool from interventions", () => {
    const lake = SAMPLE_GRID.find((c) => c.cover === "water")!;
    expect(cellTemp(lake, "trees", 100)).toBe(lake.baseTemp);
  });
  it("trees on asphalt at full intensity cool by 3.5°C", () => {
    const c = SAMPLE_GRID.find((x) => x.id === "C2")!;
    expect(cellTemp(c, "trees", 100)).toBe(42.5);
  });
  it("empty plan costs nothing", () => {
    expect(summarize(SAMPLE_GRID, {}, 100).cost).toBe(0);
  });
  it("carbon total ignores negatives", () => {
    expect(carbonTotal({ electricityKwh: 100, dieselL: -5, petrolL: 0, wasteKg: 0 })).toBeCloseTo(45);
  });
});
