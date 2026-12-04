import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StepDone } from "@/components/step-done";

const props = {
  step: 5,
  recipientCount: 3,
  generatedPdfs: [{ name: "Daniel.pdf", blob: new Blob() }],
  onDownloadZip: vi.fn(),
  onDownloadSingle: vi.fn(),
  onReset: vi.fn(),
};

afterEach(cleanup);

describe("StepDone", () => {
  it("locks downloads on the free tier and links to a 5,000 FCFA event", () => {
    render(<StepDone {...props} isFreeTier />);

    expect(
      screen.getByRole("button", { name: /download zip archive/i }),
    ).toBeDisabled();
    expect(screen.getByRole("link", { name: /buy an event/i })).toHaveAttribute(
      "href",
      "/onboarding?plan=pay-as-you-go",
    );
    expect(screen.getByText(/5,000 FCFA/)).toBeInTheDocument();
  });

  it("enables downloads once an event credit or plan unlocks them", () => {
    render(<StepDone {...props} isFreeTier={false} />);

    expect(
      screen.getByRole("button", { name: /download zip archive/i }),
    ).toBeEnabled();
    expect(
      screen.queryByRole("link", { name: /buy an event/i }),
    ).not.toBeInTheDocument();
  });
});
