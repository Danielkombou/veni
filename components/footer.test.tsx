import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Footer } from "@/components/footer";
import { ThemeProvider } from "@/components/providers/theme-provider";

// base-ui's floating menus measure their trigger, which jsdom cannot do.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

function renderFooter() {
  return render(
    <ThemeProvider>
      <Footer year={new Date().getFullYear()} />
    </ThemeProvider>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("footer", () => {
  it("shows the brand, the copyright line and the theme toggle", () => {
    renderFooter();

    expect(screen.getByRole("link", { name: "Veni home" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByText(/all rights reserved/i).textContent).toContain(
      String(new Date().getFullYear()),
    );
    expect(screen.getByRole("button", { name: "Theme" })).toBeInTheDocument();
  });

  it("groups its links into Product and Get started columns", () => {
    renderFooter();

    const product = screen.getByRole("navigation", { name: "Product" });
    expect(
      Array.from(product.querySelectorAll("a")).map((a) => a.textContent),
    ).toEqual(["How It Works", "Who It's For", "Pricing", "FAQ"]);
    expect(
      screen.getByRole("navigation", { name: "Get started" }),
    ).toBeVisible();
  });

  // Regression: the footer once linked to /#vision, a section that does not
  // exist on the landing page.
  it("only links to anchors that exist on the landing page", () => {
    renderFooter();

    const hrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "");
    expect(hrefs).not.toContain("/#vision");
    const anchors = hrefs.filter((href) => href.startsWith("/#"));
    for (const anchor of anchors) {
      expect([
        "/#how-it-works",
        "/#who-its-for",
        "/#pricing",
        "/#faq",
      ]).toContain(anchor);
    }
  });

  it("switches to dark and back to light from the footer toggle", () => {
    renderFooter();

    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("veni-theme")).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: "Theme" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("veni-theme")).toBe("light");
  });
});
