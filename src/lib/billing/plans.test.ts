import { describe, expect, it } from "vitest";

import { getPlanLimit, PLANS } from "@/lib/billing/plans";

describe("billing plans", () => {
  it("returns correct limits per plan", () => {
    expect(getPlanLimit("free")).toBe(5);
    expect(getPlanLimit("starter")).toBe(25);
    expect(getPlanLimit("pro")).toBe(100);
    expect(getPlanLimit("agency")).toBe(500);
  });

  it("agency plan has white label", () => {
    expect(PLANS.agency.whiteLabel).toBe(true);
  });
});
