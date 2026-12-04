import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOrganizationEntitlement } from "@/lib/entitlement";
import {
  canGenerateCertificates,
  PAYG_EVENT_CERTIFICATE_LIMIT,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";

/**
 * Spends one pay-as-you-go event credit for a run of `count` certificates.
 * The 250-certificate cap is checked with the same helper the rest of the app
 * uses. Subscribers pass without spending anything.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let count: unknown;
  try {
    ({ count } = (await request.json()) as { count?: unknown });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (typeof count !== "number" || !Number.isInteger(count) || count < 1) {
    return NextResponse.json(
      { error: "count must be a positive whole number" },
      { status: 400 },
    );
  }

  const result = await getOrganizationEntitlement(session.user.id);
  if (!result || result.entitlement.tier === "free") {
    return NextResponse.json(
      { error: "No event credit available. Buy an event to continue." },
      { status: 402 },
    );
  }

  if (result.entitlement.tier === "subscription") {
    return NextResponse.json({
      ok: true,
      tier: "subscription",
      eventCredits: result.eventCredits,
    });
  }

  if (!canGenerateCertificates("PAY_AS_YOU_GO", 0, count)) {
    return NextResponse.json(
      {
        error: `One event can generate up to ${PAYG_EVENT_CERTIFICATE_LIMIT} certificates.`,
      },
      { status: 422 },
    );
  }

  // Decrement only while a credit remains, so two parallel runs cannot spend
  // the same credit twice.
  const spent = await prisma.organization.updateMany({
    where: { id: result.organizationId, eventCredits: { gt: 0 } },
    data: { eventCredits: { decrement: 1 } },
  });
  if (spent.count === 0) {
    return NextResponse.json(
      { error: "No event credit available. Buy an event to continue." },
      { status: 402 },
    );
  }

  return NextResponse.json({
    ok: true,
    tier: "event-credit",
    eventCredits: result.eventCredits - 1,
  });
}
