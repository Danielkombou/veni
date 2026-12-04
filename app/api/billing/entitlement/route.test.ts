import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  memberFindFirst: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: { member: { findFirst: mocks.memberFindFirst } },
}));

import { GET } from "@/app/api/billing/entitlement/route";

const get = () => GET(new Request("http://localhost/api/billing/entitlement"));

function org(plan: string, subscriptionStatus: string, eventCredits: number) {
  mocks.memberFindFirst.mockResolvedValue({
    role: "owner",
    organization: { id: "org_1", plan, subscriptionStatus, eventCredits },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSession.mockResolvedValue({ user: { id: "user_1" } });
});

describe("GET /api/billing/entitlement", () => {
  it("gives a signed-out visitor the free tier", async () => {
    mocks.getSession.mockResolvedValue(null);
    const body = await (await get()).json();
    expect(body).toMatchObject({ tier: "free", certificateLimit: 1 });
    expect(body.canDownload).toBe(false);
  });

  it("unlocks one 250-certificate event for a paid-for credit", async () => {
    org("PAY_AS_YOU_GO", "TRIALING", 2);
    const body = await (await get()).json();
    expect(body).toEqual({
      tier: "event-credit",
      certificateLimit: 250,
      canDownload: true,
      requiresEventCredit: true,
      eventCredits: 2,
    });
  });

  it("is back to free once the credits are spent", async () => {
    org("PAY_AS_YOU_GO", "TRIALING", 0);
    expect((await (await get()).json()).tier).toBe("free");
  });

  it("treats an active subscription as uncapped", async () => {
    org("MONTHLY", "ACTIVE", 0);
    const body = await (await get()).json();
    expect(body).toMatchObject({
      tier: "subscription",
      certificateLimit: null,
    });
  });
});
