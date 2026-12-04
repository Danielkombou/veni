import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  orgFindFirst: vi.fn(),
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    organization: { findFirst: mocks.orgFindFirst },
    user: { update: vi.fn() },
  },
}));

import OnboardingCompletePage from "@/app/onboarding/complete/page";

async function show(params: Record<string, string>) {
  render(
    await OnboardingCompletePage({ searchParams: Promise.resolve(params) }),
  );
}

beforeEach(() => {
  mocks.getSession.mockResolvedValue({ user: { id: "user_1" } });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("onboarding complete after a pay-as-you-go payment", () => {
  it("confirms the credit once the webhook has added it", async () => {
    mocks.orgFindFirst.mockResolvedValue({
      plan: "PAY_AS_YOU_GO",
      subscriptionStatus: "TRIALING",
      eventCredits: 1,
    });
    await show({ organizationId: "org_1", plan: "PAY_AS_YOU_GO" });

    expect(
      screen.getByText(/you have 1 event credit\. .*up to 250 certificates/i),
    ).toBeInTheDocument();
  });

  it("says the credit is being added while the webhook is pending", async () => {
    mocks.orgFindFirst.mockResolvedValue({
      plan: "FREE_PILOT",
      subscriptionStatus: "TRIALING",
      eventCredits: 0,
    });
    await show({ organizationId: "org_1", plan: "PAY_AS_YOU_GO" });

    expect(
      screen.getByText(/your event credit is being added/i),
    ).toBeInTheDocument();
  });
});
