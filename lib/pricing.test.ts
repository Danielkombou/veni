import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_MONTHLY_PRICE_XAF,
  DEFAULT_YEARLY_PRICE_XAF,
  formatFcfa,
  getChargePriceXaf,
  getDisplayPriceXaf,
  parsePriceXaf,
} from "@/lib/pricing";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("plan prices in whole FCFA", () => {
  it("defaults to the prices on the landing page", () => {
    expect(DEFAULT_MONTHLY_PRICE_XAF).toBe(15_000);
    expect(DEFAULT_YEARLY_PRICE_XAF).toBe(150_000);
  });

  it("charges the default price when no env override is set", () => {
    vi.stubEnv("MONTHLY_PRICE_XAF", "");
    vi.stubEnv("YEARLY_PRICE_XAF", "");
    expect(getChargePriceXaf("MONTHLY")).toBe(15_000);
    expect(getChargePriceXaf("YEARLY")).toBe(150_000);
  });

  it("shows the default price when no public env override is set", () => {
    vi.stubEnv("NEXT_PUBLIC_MONTHLY_PRICE_XAF", "");
    vi.stubEnv("NEXT_PUBLIC_YEARLY_PRICE_XAF", "");
    expect(getDisplayPriceXaf("MONTHLY")).toBe(15_000);
    expect(getDisplayPriceXaf("YEARLY")).toBe(150_000);
  });

  it("honours an env override, in whole FCFA", () => {
    vi.stubEnv("MONTHLY_PRICE_XAF", "12000");
    vi.stubEnv("NEXT_PUBLIC_YEARLY_PRICE_XAF", "120000");
    expect(getChargePriceXaf("MONTHLY")).toBe(12_000);
    expect(getDisplayPriceXaf("YEARLY")).toBe(120_000);
  });

  it("never charges 0 or NaN because of a bad env value", () => {
    for (const bad of ["abc", "0", "-5", "1500.5", "  "]) {
      expect(parsePriceXaf(bad, 15_000)).toBe(15_000);
    }
    expect(parsePriceXaf(undefined, 15_000)).toBe(15_000);
  });

  it("formats prices with thousands separators", () => {
    expect(formatFcfa(15_000)).toBe("15,000 FCFA");
    expect(formatFcfa(150_000)).toBe("150,000 FCFA");
  });
});
