/**
 * Subscription prices, in whole FCFA (XAF).
 *
 * XAF has no minor unit and Fapshi's `/initiate-pay` takes `amount` as a whole
 * number of XAF (minimum 100), so these values are charged, stored in
 * `Payment.amount` and shown to people exactly as written. There is no
 * division by 100 anywhere.
 */
export const DEFAULT_MONTHLY_PRICE_XAF = 15_000;
export const DEFAULT_YEARLY_PRICE_XAF = 150_000;
/** One pay-as-you-go event: a single payment, not a subscription. */
export const DEFAULT_PAYG_PRICE_XAF = 5_000;

export type PaidPlan = "MONTHLY" | "YEARLY" | "PAY_AS_YOU_GO";

const DEFAULT_PRICES_XAF: Record<PaidPlan, number> = {
  MONTHLY: DEFAULT_MONTHLY_PRICE_XAF,
  YEARLY: DEFAULT_YEARLY_PRICE_XAF,
  PAY_AS_YOU_GO: DEFAULT_PAYG_PRICE_XAF,
};

/**
 * Reads a whole-FCFA price from an env value. A missing, blank, non-numeric,
 * fractional or non-positive value falls back, so a typo in an env var can
 * never charge 0 or NaN.
 */
export function parsePriceXaf(raw: string | undefined, fallback: number) {
  const value = Number(raw);
  return raw?.trim() && Number.isInteger(value) && value > 0 ? value : fallback;
}

/** The amount the payment provider is asked to collect for a plan. */
export function getChargePriceXaf(plan: PaidPlan): number {
  const raw = {
    MONTHLY: process.env.MONTHLY_PRICE_XAF,
    YEARLY: process.env.YEARLY_PRICE_XAF,
    PAY_AS_YOU_GO: process.env.PAYG_PRICE_XAF,
  }[plan];
  return parsePriceXaf(raw, DEFAULT_PRICES_XAF[plan]);
}

/**
 * The price shown in the UI. Client code can only read `NEXT_PUBLIC_*`
 * variables, and only through literal `process.env.NAME` accesses, which is why
 * each plan is spelled out here instead of indexing process.env.
 */
export function getDisplayPriceXaf(plan: PaidPlan): number {
  const raw = {
    MONTHLY: process.env.NEXT_PUBLIC_MONTHLY_PRICE_XAF,
    YEARLY: process.env.NEXT_PUBLIC_YEARLY_PRICE_XAF,
    PAY_AS_YOU_GO: process.env.NEXT_PUBLIC_PAYG_PRICE_XAF,
  }[plan];
  return parsePriceXaf(raw, DEFAULT_PRICES_XAF[plan]);
}

/** 15000 -> "15,000". Fixed locale so server and client render the same. */
export function formatXaf(amount: number): string {
  return amount.toLocaleString("en-US");
}

/** 15000 -> "15,000 FCFA". */
export function formatFcfa(amount: number): string {
  return `${formatXaf(amount)} FCFA`;
}
