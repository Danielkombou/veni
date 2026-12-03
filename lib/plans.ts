/**
 * Plan quotas shared by server enforcement and any client check.
 * Free Pilot may generate this many certificates and still cannot download them.
 */
export const FREE_PILOT_CERTIFICATE_LIMIT = 1;

export const PLANS = {
  FREE_PILOT: "FREE_PILOT",
  MONTHLY: "MONTHLY",
  YEARLY: "YEARLY",
} as const;

export type PlanId = (typeof PLANS)[keyof typeof PLANS];

const PAID_PLANS = new Set<string>([PLANS.MONTHLY, PLANS.YEARLY]);

/** Null means the plan has no certificate-count cap. */
export function certificateLimitFor(plan: string): number | null {
  if (PAID_PLANS.has(plan)) return null;
  return FREE_PILOT_CERTIFICATE_LIMIT;
}

/**
 * Free Pilot cannot download. Paid plans can. Anything else stays blocked,
 * which is the existing free-tier rule.
 */
export function canDownloadCertificates(plan: string): boolean {
  return PAID_PLANS.has(plan);
}

/**
 * Whether `requested` more certificates fit in the plan quota.
 * A request of 0 is allowed. Paid plans are uncapped.
 */
export function canGenerateCertificates(
  plan: string,
  certificatesUsed: number,
  requested = 1,
): boolean {
  if (requested < 0 || certificatesUsed < 0) return false;
  if (requested === 0) return true;
  const limit = certificateLimitFor(plan);
  if (limit === null) return true;
  return certificatesUsed + requested <= limit;
}
