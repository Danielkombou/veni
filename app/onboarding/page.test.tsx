import { cleanup, render, screen } from "@testing-library/react";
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
