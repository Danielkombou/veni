import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrganizationEntitlement } from "@/lib/entitlement";
import { FREE_ENTITLEMENT } from "@/lib/plans";

/**
 * What the signed-in user may generate and download right now. Anyone who is
 * signed out or has no organisation gets the free tier, never an error, so the
 * generator can always fall back to it.
 */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  const noStore = { headers: { "Cache-Control": "no-store" } };

  if (!session?.user) {
    return NextResponse.json({ ...FREE_ENTITLEMENT, eventCredits: 0 }, noStore);
  }

  const result = await getOrganizationEntitlement(session.user.id);
  if (!result) {
    return NextResponse.json({ ...FREE_ENTITLEMENT, eventCredits: 0 }, noStore);
  }

  return NextResponse.json(
    { ...result.entitlement, eventCredits: result.eventCredits },
    noStore,
  );
}
