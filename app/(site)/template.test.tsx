import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import SiteTemplate from "@/app/(site)/template";

afterEach(cleanup);

describe("site template", () => {
  it("renders the page inside a flex column that keeps the layout filling the screen", () => {
    render(
      <SiteTemplate>
        <p>Page body</p>
      </SiteTemplate>,
    );

    expect(screen.getByText("Page body").parentElement).toHaveClass(
      "flex",
      "flex-1",
      "flex-col",
    );
  });

  it("renders again after a navigation remount", () => {
    const first = render(
      <SiteTemplate>
        <p>One</p>
      </SiteTemplate>,
    );
    first.unmount();
    render(
      <SiteTemplate>
        <p>Two</p>
      </SiteTemplate>,
    );

    expect(screen.getByText("Two")).toBeInTheDocument();
  });
});
