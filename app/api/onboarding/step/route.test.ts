import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  userFindUnique: vi.fn(),
  userUpdate: vi.fn(),
  orgUpdate: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: mocks.userFindUnique, update: mocks.userUpdate },
    organization: { update: mocks.orgUpdate },
  },
}));

import { POST } from "@/app/api/onboarding/step/route";

const post = (plan: string) =>
  POST(
    new Request("http://localhost/api/onboarding/step", {
      method: "POST",
      body: JSON.stringify({ step: 4, data: { plan } }),
    }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getSession.mockResolvedValue({ user: { id: "user_1" } });
  mocks.userFindUnique.mockResolvedValue({
    onboardingStep: 3,
    onboardingCompleted: false,
    onboardingData: { organizationId: "org_1" },
  });
});

describe("onboarding step 4 plan choice", () => {
  it("sends pay-as-you-go to payment without touching the organisation", async () => {
    const res = await post("pay_as_you_go");

    expect(await res.json()).toMatchObject({
      success: true,
      requiresPayment: true,
      organizationId: "org_1",
      plan: "PAY_AS_YOU_GO",
    });
    expect(mocks.orgUpdate).not.toHaveBeenCalled();
    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: "user_1" },
      data: expect.objectContaining({
        onboardingData: expect.objectContaining({ plan: "PAY_AS_YOU_GO" }),
      }),
    });
  });

  it("still sends the subscription plans to payment", async () => {
    const res = await post("MONTHLY");
    expect(await res.json()).toMatchObject({
      requiresPayment: true,
      plan: "MONTHLY",
    });
  });

  it("rejects an unknown plan", async () => {
    expect((await post("LIFETIME")).status).toBe(400);
  });
});
