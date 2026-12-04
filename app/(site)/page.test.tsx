import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import HomePage from "@/app/(site)/page";
import { FREE_PILOT_CERTIFICATE_LIMIT } from "@/lib/plans";
import {
  DEFAULT_MONTHLY_PRICE_XAF,
  DEFAULT_YEARLY_PRICE_XAF,
  formatFcfa,
} from "@/lib/pricing";

afterEach(cleanup);

function planCard(name: string) {
  const heading = screen.getByRole("heading", { level: 3, name });
  const card = heading.closest("div.relative");
  if (!(card instanceof HTMLElement)) throw new Error(`No card for ${name}`);
  return within(card);
}

describe("pricing section", () => {
  it("shows the free pilot limit from lib/plans, not a hardcoded count", () => {
    render(<HomePage />);

    const free = planCard("Free Pilot");
    const noun =
      FREE_PILOT_CERTIFICATE_LIMIT === 1 ? "certificate" : "certificates";
    expect(
      free.getByText(`${FREE_PILOT_CERTIFICATE_LIMIT} ${noun} for preview`),
    ).toBeInTheDocument();
    expect(free.queryByText(/up to 3 certificates/i)).toBeNull();
  });

  it("does not promise PDF or ZIP export on the Free Pilot card", () => {
    render(<HomePage />);

    const free = planCard("Free Pilot");
    expect(free.queryByText(/pdf|zip/i)).toBeNull();
    expect(free.getByText(/preview only/i)).toBeInTheDocument();

    // Downloads are what the paid options sell.
    expect(
      planCard("Pay-as-you-go").getByText(/zip download/i),
    ).toBeInTheDocument();
  });

  it("offers a pay-as-you-go plan between the free and monthly plans", () => {
    render(<HomePage />);

    const names = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent)
      .filter((text) =>
        ["Free Pilot", "Pay-as-you-go", "Monthly Plan", "Yearly Plan"].includes(
          text ?? "",
        ),
      );
    expect(names).toEqual([
      "Free Pilot",
      "Pay-as-you-go",
      "Monthly Plan",
      "Yearly Plan",
    ]);

    const payg = planCard("Pay-as-you-go");
    expect(payg.getByText("5,000 FCFA")).toBeInTheDocument();
    expect(payg.getByText("/ event")).toBeInTheDocument();
    expect(payg.getByRole("button", { name: "Pay Per Event" })).toHaveAttribute(
      "href",
      "/sign-up?plan=pay-as-you-go",
    );
  });

  it("prices one event below a month of the cheapest paid plan", () => {
    render(<HomePage />);

    const amount = (name: string) =>
      Number(
        planCard(name).getByText(/FCFA$/).textContent?.replace(/[^\d]/g, ""),
      );
    expect(amount("Pay-as-you-go")).toBeLessThan(amount("Monthly Plan"));
  });

  // The landing cards and the billing defaults must say the same thing.
  it("matches the billing defaults for Monthly and Yearly", () => {
    render(<HomePage />);

    expect(
      planCard("Monthly Plan").getByText(formatFcfa(DEFAULT_MONTHLY_PRICE_XAF)),
    ).toBeInTheDocument();
    expect(
      planCard("Yearly Plan").getByText(formatFcfa(DEFAULT_YEARLY_PRICE_XAF)),
    ).toBeInTheDocument();
  });
});
