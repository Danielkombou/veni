import { describe, expect, it } from "vitest";

import { readPlanIntent, withPlanIntent } from "@/lib/plan-intent";

describe("plan intent", () => {
  it("accepts only the pay-as-you-go value", () => {
    expect(readPlanIntent("?plan=pay-as-you-go")).toBe("pay-as-you-go");
    expect(readPlanIntent("?plan=monthly")).toBeNull();
    expect(readPlanIntent("?plan=//evil.example")).toBeNull();
    expect(readPlanIntent("")).toBeNull();
  });

  it("appends the intent to a path only when there is one", () => {
    expect(withPlanIntent("/onboarding", "pay-as-you-go")).toBe(
      "/onboarding?plan=pay-as-you-go",
    );
    expect(withPlanIntent("/onboarding", null)).toBe("/onboarding");
  });
});
