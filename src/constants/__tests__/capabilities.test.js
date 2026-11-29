/* eslint-env jest */
import { CAPABILITY_STATUS, isCapabilityVisible } from "../Capabilities";

describe("isCapabilityVisible", () => {
  it("treats a missing capability declaration as visible", () => {
    expect(isCapabilityVisible({ x: CAPABILITY_STATUS.ENABLED }, undefined)).toBe(true);
    expect(isCapabilityVisible(undefined, undefined)).toBe(true);
  });

  it("shows ENABLED and DEGRADED capabilities", () => {
    expect(isCapabilityVisible({ x: CAPABILITY_STATUS.ENABLED }, "x")).toBe(true);
    expect(isCapabilityVisible({ x: CAPABILITY_STATUS.DEGRADED }, "x")).toBe(true);
  });

  it("hides DISABLED and missing capabilities", () => {
    expect(isCapabilityVisible({ x: CAPABILITY_STATUS.DISABLED }, "x")).toBe(false);
    expect(isCapabilityVisible({}, "x")).toBe(false);
    expect(isCapabilityVisible(undefined, "x")).toBe(false);
  });
});
