import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  memberFindFirst: vi.fn(),
  updateMany: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    member: { findFirst: mocks.memberFindFirst },
    organization: { updateMany: mocks.updateMany },
  },
}));

import { POST } from "@/app/api/billing/consume-event-credit/route";

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/billing/consume-event-credit", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );

function org(plan: string, subscriptionStatus: string, eventCredits: number) {
  mocks.memberFindFirst.mockResolvedValue({
    role: "owner",
    organization: { id: "org_1", plan, subscriptionStatus, eventCredits },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSession.mockResolvedValue({ user: { id: "user_1" } });
  mocks.updateMany.mockResolvedValue({ count: 1 });
  org("PAY_AS_YOU_GO", "TRIALING", 1);
});

describe("POST /api/billing/consume-event-credit", () => {
  it("spends one credit for an event of exactly 250 certificates", async () => {
    const res = await post({ count: 250 });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, eventCredits: 0 });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: "org_1", eventCredits: { gt: 0 } },
      data: { eventCredits: { decrement: 1 } },
    });
  });

  it("refuses 251 certificates and keeps the credit", async () => {
    const res = await post({ count: 251 });
    expect(res.status).toBe(422);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("answers 402 when no credit is left", async () => {
    org("PAY_AS_YOU_GO", "TRIALING", 0);
    expect((await post({ count: 10 })).status).toBe(402);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("answers 402 when a parallel run took the last credit", async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });
    expect((await post({ count: 10 })).status).toBe(402);
  });

  it("lets an active subscriber through without spending anything", async () => {
    org("YEARLY", "ACTIVE", 0);
    const res = await post({ count: 5000 });
    expect(await res.json()).toMatchObject({ ok: true, tier: "subscription" });
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("rejects signed-out callers and bad counts", async () => {
    expect((await post({ count: 0 })).status).toBe(400);
    expect((await post({ count: "5" })).status).toBe(400);
    mocks.getSession.mockResolvedValue(null);
    expect((await post({ count: 5 })).status).toBe(401);
  });
});
