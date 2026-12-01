import { describe, expect, it } from "vitest";
import { isValidEditionSize, isValidProjectSlug } from "./validation";

describe("project slug validation", () => {
  it("accepts lowercase URL-safe slugs", () => {
    expect(isValidProjectSlug("rs6-performance")).toBe(true);
  });
  it("rejects uppercase, spaces and short values", () => {
    expect(isValidProjectSlug("RS6 Performance")).toBe(false);
    expect(isValidProjectSlug("x")).toBe(false);
  });
});

describe("limited edition size validation", () => {
  it("accepts positive integer copy counts", () => {
    expect(isValidEditionSize(100)).toBe(true);
  });
  it("rejects zero, decimals and excessive quantities", () => {
    expect(isValidEditionSize(0)).toBe(false);
    expect(isValidEditionSize(1.5)).toBe(false);
    expect(isValidEditionSize(100001)).toBe(false);
  });
});
