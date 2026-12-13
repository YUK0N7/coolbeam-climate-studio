import { describe, expect, it } from "vitest";
import gridDataset from "@/data/neighbourhood-grid.json";
import materialDataset from "@/data/material-factors.json";

const percentageFields = [
  "builtUpDensity",
  "imperviousCoverage",
  "treeCanopy",
  "coolRoofCoverage",
] as const;

const requiredCellFields = [
  "id",
  "name",
  "dataStatus",
  ...percentageFields,
  "concreteVolumeM3",
  "steelMassKg",
] as const;

const requiredFactorMetadata = [
  "emissionFactor",
  "unit",
  "source",
  "geography",
  "lifecycleBoundary",
  "verificationStatus",
] as const;

describe("neighbourhood grid dataset", () => {
  it("contains nine uniquely identified illustrative cells with every required field", () => {
    expect(gridDataset.cells).toHaveLength(9);
    expect(new Set(gridDataset.cells.map((cell) => cell.id)).size).toBe(9);
    for (const cell of gridDataset.cells) {
      for (const field of requiredCellFields) expect(cell).toHaveProperty(field);
      expect(cell.dataStatus).toBe("illustrative");
    }
  });

  it("keeps every percentage indicator between 0 and 100", () => {
    for (const cell of gridDataset.cells) {
      for (const field of percentageFields) {
        expect(Number.isFinite(cell[field])).toBe(true);
        expect(cell[field]).toBeGreaterThanOrEqual(0);
        expect(cell[field]).toBeLessThanOrEqual(100);
      }
    }
  });

  it("keeps concrete volume and steel mass non-negative", () => {
    for (const cell of gridDataset.cells) {
      expect(cell.concreteVolumeM3).toBeGreaterThanOrEqual(0);
      expect(cell.steelMassKg).toBeGreaterThanOrEqual(0);
    }
  });

  it("contains no geographic coordinate fields", () => {
    const serialized = JSON.stringify(gridDataset);
    expect(serialized).not.toMatch(/"(latitude|longitude|coordinates|geometry)"/i);
  });
});

describe("material factors dataset", () => {
  it("labels every placeholder factor illustrative and unverified with complete metadata", () => {
    expect(materialDataset.dataStatus).toBe("illustrative");
    expect(materialDataset.verificationStatus).toBe("unverified");
    expect(materialDataset.factors.length).toBeGreaterThan(0);
    for (const factor of materialDataset.factors) {
      for (const field of requiredFactorMetadata) expect(factor).toHaveProperty(field);
      expect(factor.placeholder).toBe(true);
      expect(factor.dataStatus).toBe("illustrative");
      expect(factor.verificationStatus).toBe("unverified");
      expect(factor.source).toMatch(/illustrative placeholder/i);
      expect(factor.emissionFactor).toBeGreaterThanOrEqual(0);
    }
  });
});
