import { type Entitlement, resolveEntitlement } from "@/lib/plans";
import { prisma } from "@/lib/prisma";

export type OrganizationEntitlement = {
  organizationId: string;
  eventCredits: number;
  entitlement: Entitlement;
};

/**
 * The entitlement of the organisation a user belongs to, or null when they
 * have none yet. Owned organisations come first, then the oldest membership.
 */
export async function getOrganizationEntitlement(
  userId: string,
): Promise<OrganizationEntitlement | null> {
  const membership = await prisma.member.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: {
      role: true,
      organization: {
        select: {
          id: true,
          plan: true,
          subscriptionStatus: true,
          eventCredits: true,
        },
      },
    },
  });
  const org = membership?.organization;
  if (!org) return null;

  return {
    organizationId: org.id,
    eventCredits: org.eventCredits,
    entitlement: resolveEntitlement({
      plan: org.plan,
      subscriptionStatus: org.subscriptionStatus,
      eventCredits: org.eventCredits,
    }),
  };
}
