/**
 * Plan quotas shared by server enforcement and any client check.
 * Free Pilot may generate this many certificates and still cannot download them.
 */
export const FREE_PILOT_CERTIFICATE_LIMIT = 1;

/**
 * One pay-as-you-go event credit covers one event of up to this many
 * certificates. Unlike the Free Pilot cap it is per event, not lifetime.
 */
export const PAYG_EVENT_CERTIFICATE_LIMIT = 250;

export const PLANS = {
  FREE_PILOT: "FREE_PILOT",
  MONTHLY: "MONTHLY",
  YEARLY: "YEARLY",
  PAY_AS_YOU_GO: "PAY_AS_YOU_GO",
} as const;

export type PlanId = (typeof PLANS)[keyof typeof PLANS];

const PAID_PLANS = new Set<string>([PLANS.MONTHLY, PLANS.YEARLY]);

/** Null means the plan has no certificate-count cap. */
export function certificateLimitFor(plan: string): number | null {
  if (PAID_PLANS.has(plan)) return null;
  if (plan === PLANS.PAY_AS_YOU_GO) return PAYG_EVENT_CERTIFICATE_LIMIT;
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

export type Entitlement = {
  /** Which kind of access this is. */
  tier: "free" | "subscription" | "event-credit";
  /** Most certificates one run may produce. Null means uncapped. */
  certificateLimit: number | null;
  canDownload: boolean;
  /** True when each run spends one pay-as-you-go event credit. */
  requiresEventCredit: boolean;
};

/**
 * What an organisation may do right now. A subscription only counts while it
 * is ACTIVE: the plan is set when the payment link is created, before the
 * payment lands. Without an active subscription, an unspent event credit
 * unlocks one event; otherwise it is the free tier.
 */
export function resolveEntitlement({
  plan,
  subscriptionStatus,
  eventCredits,
}: {
  plan: string;
  subscriptionStatus: string;
  eventCredits: number;
}): Entitlement {
  if (PAID_PLANS.has(plan) && subscriptionStatus === "ACTIVE") {
    return {
      tier: "subscription",
      certificateLimit: null,
      canDownload: true,
      requiresEventCredit: false,
    };
  }
  if (eventCredits > 0) {
    return {
      tier: "event-credit",
      certificateLimit: PAYG_EVENT_CERTIFICATE_LIMIT,
      canDownload: true,
      requiresEventCredit: true,
    };
  }
  return {
    tier: "free",
    certificateLimit: FREE_PILOT_CERTIFICATE_LIMIT,
    canDownload: false,
    requiresEventCredit: false,
  };
}

/** The entitlement of someone who is not signed in, or has no organisation. */
export const FREE_ENTITLEMENT: Entitlement = resolveEntitlement({
  plan: PLANS.FREE_PILOT,
  subscriptionStatus: "TRIALING",
  eventCredits: 0,
});
