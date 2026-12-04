import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createFapshiPaymentLink } from "@/lib/fapshi";
import { getChargePriceXaf } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { plan?: string; organizationId?: string };
  try {
    body = (await request.json()) as {
      plan?: string;
      organizationId?: string;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const plan = body.plan;
  const organizationId = body.organizationId;

  if (plan !== "MONTHLY" && plan !== "YEARLY" && plan !== "PAY_AS_YOU_GO") {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  if (!organizationId) {
    return NextResponse.json(
      { error: "organizationId is required" },
      { status: 400 },
    );
  }

  const member = await prisma.member.findFirst({
    where: {
      organizationId,
      userId: session.user.id,
    },
  });

  if (!member) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const roleParts = member.role.split(",").map((r) => r.trim().toLowerCase());
  if (!roleParts.includes("owner") && !roleParts.includes("admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
  });

  if (!org) {
    return NextResponse.json(
      { error: "Organization not found" },
      { status: 404 },
    );
  }

  const amount = getChargePriceXaf(plan);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUrl = `${appUrl}/onboarding/complete?organizationId=${encodeURIComponent(organizationId)}${plan === "PAY_AS_YOU_GO" ? "&plan=PAY_AS_YOU_GO" : ""}`;

  const externalId = `org_${organizationId}_${plan}_${Date.now()}`;

  try {
    const paymentLink = await createFapshiPaymentLink({
      amount,
      email: session.user.email,
      redirectUrl,
      externalId,
      userId: session.user.id,
      message:
        plan === "PAY_AS_YOU_GO"
          ? "Veni pay-as-you-go event"
          : `Veni ${plan.toLowerCase()} subscription`,
    });

    if (plan === "PAY_AS_YOU_GO") {
      // A one-off payment: no subscription and no change to the organisation's
      // plan. The Fapshi webhook adds the event credit once it succeeds.
      await prisma.payment.create({
        data: {
          organizationId,
          provider: "FAPSHI",
          providerPaymentId: paymentLink.transId,
          amount,
          currency: "XAF",
          status: "PENDING",
          purpose: "ONE_TIME",
          metadata: { plan, externalId },
        },
      });

      return NextResponse.json({
        paymentUrl: paymentLink.link,
        transId: paymentLink.transId,
      });
    }

    const now = new Date();
    const periodEnd = new Date(now);
    if (plan === "YEARLY") {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    } else {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    }

    await prisma.$transaction(async (tx) => {
      const subscription = await tx.subscription.upsert({
        where: { organizationId },
        create: {
          organizationId,
          plan,
          status: "TRIALING",
          provider: "FAPSHI",
          providerSubscriptionId: paymentLink.transId,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
        update: {
          plan,
          status: "TRIALING",
          provider: "FAPSHI",
          providerSubscriptionId: paymentLink.transId,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
      });

      await tx.payment.create({
        data: {
          organizationId,
          subscriptionId: subscription.id,
          provider: "FAPSHI",
          providerPaymentId: paymentLink.transId,
          amount,
          currency: "XAF",
          status: "PENDING",
          purpose: "SUBSCRIPTION",
          metadata: {
            plan,
            externalId,
          },
        },
      });

      await tx.organization.update({
        where: { id: organizationId },
        data: {
          plan,
          subscriptionStatus: "TRIALING",
        },
      });
    });

    return NextResponse.json({
      paymentUrl: paymentLink.link,
      transId: paymentLink.transId,
    });
  } catch (error) {
    console.error("Failed to create Fapshi payment link", error);
    return NextResponse.json(
      { error: "Failed to create payment link" },
      { status: 500 },
    );
  }
}
