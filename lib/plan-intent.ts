/**
 * The landing pricing card links to /sign-up?plan=pay-as-you-go. These helpers
 * carry that choice through sign-up (or sign-in) into onboarding, where the
 * plan step preselects it. Only the one known value is accepted, so the query
 * string can never inject anything into a redirect.
 */
export const PAYG_PLAN_PARAM = "pay-as-you-go";

export type PlanIntent = typeof PAYG_PLAN_PARAM;

export function readPlanIntent(search: string): PlanIntent | null {
  const value = new URLSearchParams(search).get("plan");
  return value === PAYG_PLAN_PARAM ? PAYG_PLAN_PARAM : null;
}

export function withPlanIntent(path: string, intent: PlanIntent | null) {
  return intent ? `${path}?plan=${intent}` : path;
}
