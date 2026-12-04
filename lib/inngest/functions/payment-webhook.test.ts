import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  paymentUpdate: vi.fn(),
  paymentUpdateMany: vi.fn(),
  orgUpdate: vi.fn(),
  orgUpdateMany: vi.fn(),
  userUpdate: vi.fn(),
  auditCreate: vi.fn(),
}));

// createFunction returns the handler itself so the test can call it directly.
vi.mock("@/lib/inngest/client", () => ({
  inngest: {
    createFunction: (_config: unknown, handler: unknown) => handler,
  },
}));
vi.mock("@/lib/prisma", () => {
  const tx = {
    payment: { updateMany: mocks.paymentUpdateMany },
    organization: { update: mocks.orgUpdate, updateMany: mocks.orgUpdateMany },
    user: { update: mocks.userUpdate },
    auditEvent: { create: mocks.auditCreate },
  };
  return {
    prisma: {
      payment: {
        findUnique: mocks.findUnique,
        update: mocks.paymentUpdate,
      },
      organization: { update: mocks.orgUpdate },
      user: { update: mocks.userUpdate },
      subscription: { update: vi.fn() },
      auditEvent: { create: mocks.auditCreate },
      $transaction: vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) =>
        fn(tx),
      ),
    },
  };
});

import { reconcileFapshiPayment } from "@/lib/inngest/functions/payment-webhook";

type Handler = (args: {
  event: { data: Record<string, unknown> };
  step: { run: <T>(id: string, fn: () => Promise<T>) => Promise<T> };
}) => Promise<Record<string, unknown>>;

const handler = reconcileFapshiPayment as unknown as Handler;
const step = { run: <T>(_id: string, fn: () => Promise<T>) => fn() };

function webhook(status: string) {
  return handler({
    event: { data: { transId: "t1", status } },
    step,
  });
}

const onePayment = {
  id: "pay_1",
  organizationId: "org_1",
  purpose: "ONE_TIME",
  status: "PENDING",
  subscription: null,
  confirmedAt: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.findUnique.mockResolvedValue(onePayment);
  mocks.paymentUpdateMany.mockResolvedValue({ count: 1 });
  mocks.orgUpdate.mockResolvedValue({ ownerId: "user_1" });
  mocks.orgUpdateMany.mockResolvedValue({ count: 1 });
});

describe("pay-as-you-go webhook crediting", () => {
  it("grants exactly one event credit when the payment succeeds", async () => {
    const result = await webhook("SUCCESSFUL");

    expect(result).toMatchObject({ success: true, creditGranted: true });
    expect(mocks.paymentUpdateMany).toHaveBeenCalledWith({
      where: { id: "pay_1", status: { not: "SUCCEEDED" } },
      data: expect.objectContaining({ status: "SUCCEEDED" }),
    });
    expect(mocks.orgUpdate).toHaveBeenCalledWith({
      where: { id: "org_1" },
      data: { eventCredits: { increment: 1 } },
      select: { ownerId: true },
    });
    expect(mocks.orgUpdateMany).toHaveBeenCalledWith({
      where: { id: "org_1", plan: "FREE_PILOT" },
      data: { plan: "PAY_AS_YOU_GO" },
    });
    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: { onboardingCompleted: true, onboardingStep: 5 },
    });
    expect(mocks.auditCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: "event_credit_granted" }),
    });
  });

  it("does not credit a redelivered webhook twice", async () => {
    mocks.findUnique.mockResolvedValue({ ...onePayment, status: "SUCCEEDED" });
    const already = await webhook("SUCCESSFUL");
    expect(already).toMatchObject({ idempotent: true });

    // Two deliveries race past the first read: only one flips the status.
    mocks.findUnique.mockResolvedValue(onePayment);
    mocks.paymentUpdateMany.mockResolvedValue({ count: 0 });
    const raced = await webhook("SUCCESSFUL");
    expect(raced).toMatchObject({ creditGranted: false });
    expect(mocks.orgUpdate).not.toHaveBeenCalled();
  });

  it("does not credit a failed or pending payment", async () => {
    mocks.paymentUpdate.mockResolvedValue({ ...onePayment, status: "FAILED" });
    await webhook("FAILED");
    await webhook("CREATED");

    expect(mocks.paymentUpdateMany).not.toHaveBeenCalled();
    expect(mocks.orgUpdate).not.toHaveBeenCalled();
    expect(mocks.paymentUpdate).toHaveBeenCalledTimes(2);
  });

  it("leaves the subscription path alone for a subscription payment", async () => {
    mocks.findUnique.mockResolvedValue({
      ...onePayment,
      purpose: "SUBSCRIPTION",
      subscriptionId: "sub_1",
      subscription: { plan: "MONTHLY" },
    });
    mocks.paymentUpdate.mockResolvedValue({
      ...onePayment,
      purpose: "SUBSCRIPTION",
      subscriptionId: "sub_1",
      subscription: { plan: "MONTHLY" },
    });
    await webhook("SUCCESSFUL");

    expect(mocks.paymentUpdateMany).not.toHaveBeenCalled();
    expect(mocks.orgUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { subscriptionStatus: "ACTIVE", plan: "MONTHLY" },
      }),
    );
  });
});
