import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  createLink: vi.fn(),
  paymentCreate: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/fapshi", () => ({
  createFapshiPaymentLink: mocks.createLink,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    member: { findFirst: vi.fn(async () => ({ role: "owner" })) },
    organization: { findUnique: vi.fn(async () => ({ id: "org_1" })) },
    payment: { create: mocks.paymentCreate },
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<void>) =>
      fn({
        subscription: { upsert: vi.fn(async () => ({ id: "sub_1" })) },
        payment: { create: mocks.paymentCreate },
        organization: { update: vi.fn() },
      }),
    ),
  },
}));

import { POST } from "@/app/api/billing/create-payment-link/route";

function request(plan: string) {
  return new Request("http://localhost/api/billing/create-payment-link", {
    method: "POST",
    body: JSON.stringify({ plan, organizationId: "org_1" }),
  });
}

beforeEach(() => {
  vi.stubEnv("MONTHLY_PRICE_XAF", "");
  vi.stubEnv("YEARLY_PRICE_XAF", "");
  vi.stubEnv("PAYG_PRICE_XAF", "");
  mocks.getSession.mockResolvedValue({
    user: { id: "user_1", email: "owner@example.com" },
  });
  mocks.createLink.mockResolvedValue({
    link: "https://pay.test/x",
    transId: "t1",
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("create-payment-link amounts", () => {
  it("asks Fapshi for 15,000 XAF on the monthly plan", async () => {
    const res = await POST(request("MONTHLY"));

    expect(res.status).toBe(200);
    expect(mocks.createLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 15_000 }),
    );
    expect(mocks.paymentCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ amount: 15_000, currency: "XAF" }),
    });
  });

  it("asks Fapshi for 150,000 XAF on the yearly plan", async () => {
    await POST(request("YEARLY"));

    expect(mocks.createLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 150_000 }),
    );
  });

  it("uses an env override as whole XAF, without scaling it", async () => {
    vi.stubEnv("MONTHLY_PRICE_XAF", "20000");
    await POST(request("MONTHLY"));

    expect(mocks.createLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 20_000 }),
    );
  });

  it("charges a pay-as-you-go event 5,000 whole XAF as one payment", async () => {
    const res = await POST(request("PAY_AS_YOU_GO"));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      paymentUrl: "https://pay.test/x",
      transId: "t1",
    });
    expect(mocks.createLink).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 5_000,
        redirectUrl: expect.stringContaining("plan=PAY_AS_YOU_GO"),
      }),
    );
    expect(mocks.paymentCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organizationId: "org_1",
        amount: 5_000,
        currency: "XAF",
        status: "PENDING",
        purpose: "ONE_TIME",
        providerPaymentId: "t1",
      }),
    });
  });

  it("lets PAYG_PRICE_XAF override the pay-as-you-go amount", async () => {
    vi.stubEnv("PAYG_PRICE_XAF", "7500");
    await POST(request("PAY_AS_YOU_GO"));

    expect(mocks.createLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 7_500 }),
    );
  });

  it("still rejects an unknown plan", async () => {
    const res = await POST(request("LIFETIME"));
    expect(res.status).toBe(400);
  });
});
