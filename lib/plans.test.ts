import { describe, expect, it } from "vitest";

import {
  canDownloadCertificates,
  canGenerateCertificates,
  certificateLimitFor,
  FREE_ENTITLEMENT,
  FREE_PILOT_CERTIFICATE_LIMIT,
  PAYG_EVENT_CERTIFICATE_LIMIT,
  resolveEntitlement,
} from "@/lib/plans";

describe("free-tier certificate limit", () => {
  it("caps Free Pilot generation at 1 certificate", () => {
    expect(FREE_PILOT_CERTIFICATE_LIMIT).toBe(1);
    expect(certificateLimitFor("FREE_PILOT")).toBe(1);
  });

  it("allows a Free Pilot org to generate its one certificate", () => {
    expect(canGenerateCertificates("FREE_PILOT", 0, 1)).toBe(true);
  });

  it("blocks a Free Pilot org from generating a second certificate", () => {
    expect(canGenerateCertificates("FREE_PILOT", 0, 2)).toBe(false);
    expect(canGenerateCertificates("FREE_PILOT", 1, 1)).toBe(false);
    expect(canGenerateCertificates("FREE_PILOT", 1, 5)).toBe(false);
  });

  it("keeps downloads disabled on the free tier", () => {
    expect(canDownloadCertificates("FREE_PILOT")).toBe(false);
  });

  it("leaves paid plans uncapped and able to download", () => {
    expect(certificateLimitFor("MONTHLY")).toBeNull();
    expect(certificateLimitFor("YEARLY")).toBeNull();
    expect(canGenerateCertificates("MONTHLY", 0, 5)).toBe(true);
    expect(canGenerateCertificates("YEARLY", 40, 100)).toBe(true);
    expect(canDownloadCertificates("MONTHLY")).toBe(true);
    expect(canDownloadCertificates("YEARLY")).toBe(true);
  });

  it("treats an unknown plan like Free Pilot", () => {
    expect(certificateLimitFor("")).toBe(1);
    expect(canGenerateCertificates("TRIAL", 0, 1)).toBe(true);
    expect(canGenerateCertificates("TRIAL", 0, 2)).toBe(false);
    expect(canDownloadCertificates("TRIAL")).toBe(false);
  });
});

describe("pay-as-you-go event limit", () => {
  it("caps one event at 250 certificates", () => {
    expect(PAYG_EVENT_CERTIFICATE_LIMIT).toBe(250);
    expect(certificateLimitFor("PAY_AS_YOU_GO")).toBe(250);
  });

  it("reuses the shared limit check: 250 fits, 251 does not", () => {
    expect(canGenerateCertificates("PAY_AS_YOU_GO", 0, 250)).toBe(true);
    expect(canGenerateCertificates("PAY_AS_YOU_GO", 0, 251)).toBe(false);
    // The cap is per event, so earlier events never use it up.
    expect(canGenerateCertificates("PAY_AS_YOU_GO", 0, 1)).toBe(true);
  });
});

describe("resolveEntitlement", () => {
  const entitlement = (
    plan: string,
    subscriptionStatus: string,
    eventCredits: number,
  ) => resolveEntitlement({ plan, subscriptionStatus, eventCredits });

  it("gives an active subscription uncapped downloads", () => {
    for (const plan of ["MONTHLY", "YEARLY"]) {
      expect(entitlement(plan, "ACTIVE", 0)).toEqual({
        tier: "subscription",
        certificateLimit: null,
        canDownload: true,
        requiresEventCredit: false,
      });
    }
  });

  it("does not trust a plan whose payment has not landed yet", () => {
    expect(entitlement("MONTHLY", "TRIALING", 0).tier).toBe("free");
    expect(entitlement("YEARLY", "PAST_DUE", 0).canDownload).toBe(false);
  });

  it("lets an unspent event credit run one 250-certificate event", () => {
    expect(entitlement("PAY_AS_YOU_GO", "TRIALING", 1)).toEqual({
      tier: "event-credit",
      certificateLimit: 250,
      canDownload: true,
      requiresEventCredit: true,
    });
    expect(entitlement("FREE_PILOT", "TRIALING", 3).tier).toBe("event-credit");
  });

  it("falls back to the free tier once the credits are spent", () => {
    expect(entitlement("PAY_AS_YOU_GO", "TRIALING", 0)).toEqual(
      FREE_ENTITLEMENT,
    );
    expect(FREE_ENTITLEMENT).toMatchObject({
      certificateLimit: 1,
      canDownload: false,
    });
  });
});
