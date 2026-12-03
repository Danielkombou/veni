import type { Prisma } from "@/lib/generated/prisma";
import { inngest } from "@/lib/inngest/client";
import { prisma } from "@/lib/prisma";

type WebhookPayload = Record<string, unknown>;

function getProviderPaymentId(payload: WebhookPayload): string | null {
  const value =
    payload.transId ||
    payload.transaction_id ||
    payload.transactionId ||
    payload.id;
  return typeof value === "string" && value.length > 0 ? value : null;
}

function getStatus(
  payload: WebhookPayload,
): "SUCCEEDED" | "FAILED" | "PENDING" {
  const raw = String(payload.status || "").toLowerCase();
  if (
    ["success", "successful", "succeeded", "completed", "paid"].includes(raw)
  ) {
    return "SUCCEEDED";
  }
  if (["failed", "error", "declined", "cancelled", "canceled"].includes(raw)) {
    return "FAILED";
  }
  return "PENDING";
}

export const reconcileFapshiPayment = inngest.createFunction(
  {
    id: "reconcile-fapshi-payment",
    concurrency: 10,
    retries: 5,
    triggers: [{ event: "fapshi/webhook.received" }],
  },
  async ({ event, step }) => {
    const payload = event.data as WebhookPayload;
    const providerPaymentId = getProviderPaymentId(payload);

    if (!providerPaymentId) {
      return { ignored: true, reason: "missing-provider-payment-id" };
    }

    const status = getStatus(payload);

    const payment = await step.run("find-payment", async () => {
      return prisma.payment.findUnique({
        where: { providerPaymentId },
        include: { subscription: true },
      });
    });

    if (!payment) {
      return { ignored: true, reason: "payment-not-found", providerPaymentId };
    }

    if (payment.status === "SUCCEEDED") {
      return { idempotent: true, paymentId: payment.id };
    }

    const updatedPayment = await step.run("update-payment", async () => {
      return prisma.payment.update({
        where: { id: payment.id },
        data: {
          status,
          metadata: payload as Prisma.InputJsonObject,
          confirmedAt:
            status === "SUCCEEDED" ? new Date() : payment.confirmedAt,
        },
        include: { subscription: true },
      });
    });

    if (status === "SUCCEEDED") {
      await step.run("activate-subscription", async () => {
        const now = new Date();
        const periodEnd = new Date(now);
        const plan = updatedPayment.subscription?.plan;

        if (plan === "YEARLY") {
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
        } else {
          periodEnd.setMonth(periodEnd.getMonth() + 1);
        }

        if (updatedPayment.subscriptionId) {
          await prisma.subscription.update({
            where: { id: updatedPayment.subscriptionId },
            data: {
              status: "ACTIVE",
              currentPeriodStart: now,
              currentPeriodEnd: periodEnd,
            },
          });
        }

        const org = await prisma.organization.update({
          where: { id: updatedPayment.organizationId },
          data: {
            subscriptionStatus: "ACTIVE",
            plan: plan ?? undefined,
          },
          select: { ownerId: true },
        });

        if (org.ownerId) {
          await prisma.user.update({
            where: { id: org.ownerId },
            data: {
              onboardingCompleted: true,
              onboardingStep: 5,
            },
          });
        }

        await prisma.auditEvent.create({
          data: {
            organizationId: updatedPayment.organizationId,
            action: "subscription_activated",
            targetType: "Subscription",
            targetId: updatedPayment.subscriptionId ?? updatedPayment.id,
            metadata: {
              paymentId: updatedPayment.id,
              providerPaymentId,
            },
          },
        });
      });
    }

    return { success: true, paymentId: updatedPayment.id, status };
  },
);
