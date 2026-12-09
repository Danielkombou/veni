import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import {
  FREE_PILOT_CERTIFICATE_LIMIT,
  PAYG_EVENT_CERTIFICATE_LIMIT,
} from "@/lib/plans";
import { prisma } from "@/lib/prisma";

const FREE_PILOT_ACTIVE_MESSAGE = `Your Free Pilot plan is active. You can generate up to ${FREE_PILOT_CERTIFICATE_LIMIT} certificate${FREE_PILOT_CERTIFICATE_LIMIT === 1 ? "" : "s"} for preview.`;

export default async function OnboardingCompletePage({
  searchParams,
}: {
  searchParams: Promise<{
    plan?: string;
    organizationId?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const session = await auth.api.getSession({
    headers: await import("next/headers").then((m) => m.headers()),
  });

  const error = params.error;
  const orgId = params.organizationId;

  let statusMessage = "Your onboarding is complete.";
  let isSuccess = !error;

  if (error) {
    statusMessage =
      "Payment was not completed. You can go back to onboarding and try again.";
    isSuccess = false;
  } else if (orgId && session?.user) {
    const org = await prisma.organization.findFirst({
      where: { id: orgId, ownerId: session.user.id },
      select: { subscriptionStatus: true, plan: true, eventCredits: true },
    });

    if (params.plan === "PAY_AS_YOU_GO") {
      // Fapshi redirects here before its webhook may have landed, so a credit
      // that is not there yet is "being added", not a failure.
      if (org && org.eventCredits > 0) {
        const credits = org.eventCredits;
        statusMessage = `Payment received. You have ${credits} event credit${credits === 1 ? "" : "s"}. Each one covers an event of up to ${PAYG_EVENT_CERTIFICATE_LIMIT} certificates with PDF and ZIP download.`;
      } else {
        statusMessage =
          "Payment received. Your event credit is being added. If it doesn’t appear shortly, refresh this page.";
      }
    } else if (org?.subscriptionStatus === "ACTIVE") {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { onboardingCompleted: true, onboardingStep: 5 },
      });
      statusMessage = `Your ${org.plan.toLowerCase()} plan is active. You’re ready to generate certificates.`;
    } else if (params.plan === "FREE_PILOT") {
      statusMessage = FREE_PILOT_ACTIVE_MESSAGE;
    } else {
      statusMessage =
        "Payment received. Your subscription is being activated. If it doesn’t update shortly, refresh this page.";
    }
  } else if (params.plan === "FREE_PILOT") {
    statusMessage = FREE_PILOT_ACTIVE_MESSAGE;
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-2xl">
          {isSuccess ? "Onboarding complete" : "Payment incomplete"}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground">{statusMessage}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          {isSuccess ? (
            <>
              <Button render={<Link href="/dashboard" />} className="sm:flex-1">
                Go to dashboard
              </Button>
              <Button
                variant="outline"
                render={<Link href="/generate" />}
                className="sm:flex-1"
              >
                Go to generator
              </Button>
            </>
          ) : (
            <>
              <Button render={<Link href="/generate" />} className="sm:flex-1">
                Go to generator
              </Button>
              <Button
                variant="outline"
                render={<Link href="/onboarding" />}
                className="sm:flex-1"
              >
                Retry onboarding
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
