import { describe, expect, it } from "vitest";

import {
  canDownloadCertificates,
  canGenerateCertificates,
  certificateLimitFor,
  FREE_PILOT_CERTIFICATE_LIMIT,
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
