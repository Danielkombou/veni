import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import OnboardingPage from "@/app/onboarding/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

beforeEach(() => {
  // The page resumes at the step after the last saved one, so step 3 saved
  // lands on step 4, the plan picker.
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ step: 3, completed: false, data: {}, profile: {} }),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("onboarding plan step prices", () => {
  it("shows 15,000 FCFA / month and 150,000 FCFA / year by default", async () => {
    render(<OnboardingPage />);

    expect(await screen.findByText("15,000 FCFA / month")).toBeInTheDocument();
    expect(screen.getByText("150,000 FCFA / year")).toBeInTheDocument();
    expect(screen.getByText("0 FCFA")).toBeInTheDocument();
  });

  it("never shows the old minor-unit amounts", async () => {
    render(<OnboardingPage />);
    await screen.findByText("15,000 FCFA / month");

    expect(document.body.textContent).not.toMatch(/500000|5000000|XAF/);
  });
});

describe("onboarding pay-as-you-go option", () => {
  it("lists a 5,000 FCFA per event option with the 250 cap", async () => {
    render(<OnboardingPage />);

    expect(await screen.findByText("5,000 FCFA / event")).toBeInTheDocument();
    expect(screen.getByText("Pay as you go")).toBeInTheDocument();
    expect(screen.getByText(/up to 250 certificates/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/500000|5000000|XAF/);
  });

  it("preselects it when the landing card sent ?plan=pay-as-you-go", async () => {
    window.history.pushState({}, "", "/onboarding?plan=pay-as-you-go");
    try {
      render(<OnboardingPage />);

      await screen.findByText("5,000 FCFA / event");
      expect(
        screen.getByRole("button", { name: /continue to payment/i }),
      ).toBeEnabled();
    } finally {
      window.history.pushState({}, "", "/");
    }
  });

  it("does not preselect any plan without the query", async () => {
    render(<OnboardingPage />);

    await screen.findByText("5,000 FCFA / event");
    expect(
      screen.getByRole("button", { name: /continue to payment/i }),
    ).toBeDisabled();
  });

  it("takes the chosen event to Fapshi checkout as a PAY_AS_YOU_GO payment", async () => {
    const calls: { url: string; body: unknown }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: { body?: string }) => {
        calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });
        if (url === "/api/onboarding/step" && init?.body) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              success: true,
              requiresPayment: true,
              organizationId: "org_1",
              plan: "PAY_AS_YOU_GO",
            }),
          };
        }
        if (url === "/api/billing/create-payment-link") {
          return {
            ok: true,
            status: 200,
            json: async () => ({ paymentUrl: "about:blank#paid" }),
          };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ step: 3, completed: false, data: {} }),
        };
      }),
    );
    render(<OnboardingPage />);

    fireEvent.click(await screen.findByText("Pay as you go"));
    fireEvent.click(
      screen.getByRole("button", { name: /continue to payment/i }),
    );

    await waitFor(() =>
      expect(calls.map((c) => c.url)).toContain(
        "/api/billing/create-payment-link",
      ),
    );
    expect(
      calls.find((c) => c.url === "/api/onboarding/step" && c.body)?.body,
    ).toMatchObject({ step: 4, data: { plan: "PAY_AS_YOU_GO" } });
    expect(
      calls.find((c) => c.url === "/api/billing/create-payment-link")?.body,
    ).toEqual({ plan: "PAY_AS_YOU_GO", organizationId: "org_1" });
  });
});
