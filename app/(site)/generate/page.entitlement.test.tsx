import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GeneratePage from "@/app/(site)/generate/page";
import type { TemplateImage } from "@/lib/templateUtils";

vi.mock("@/lib/pdfClient", () => ({ getPdfTemplate: vi.fn() }));

const getImageTemplate = vi.fn<() => Promise<TemplateImage>>();
vi.mock("@/lib/templateUtils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/templateUtils")>()),
  getImageTemplate: (...args: Parameters<typeof getImageTemplate>) =>
    getImageTemplate(...args),
}));

vi.mock("@/lib/pdfGenerate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/pdfGenerate")>()),
  generateAllPdfs: async function* (params: { recipients: unknown[] }) {
    yield {
      progress: 100,
      pdfs: params.recipients.map((_, i) => ({
        name: `cert-${i}.pdf`,
        blob: new Blob(["pdf"]),
      })),
    };
  },
}));

const EVENT_CREDIT = {
  tier: "event-credit",
  certificateLimit: 250,
  canDownload: true,
  requiresEventCredit: true,
  eventCredits: 1,
};
const FREE = {
  tier: "free",
  certificateLimit: 1,
  canDownload: false,
  requiresEventCredit: false,
  eventCredits: 0,
};

const fetchMock = vi.fn();

function mockApi(entitlement: unknown, consume: { ok: boolean }) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/billing/entitlement") {
      return { ok: true, json: async () => entitlement };
    }
    return consume.ok
      ? { ok: true, json: async () => ({ ok: true }) }
      : { ok: false, json: async () => ({ error: "No event credit left" }) };
  });
}

async function walkToPreview() {
  getImageTemplate.mockResolvedValue({
    dataUrl: "data:image/png;base64,x",
    width: 2970,
    height: 2100,
  } as unknown as TemplateImage);
  render(<GeneratePage />);
  const file = new File(["x"], "cert.png", { type: "image/png" });
  fireEvent.change(
    screen.getByLabelText(/drop your png \/ jpg \/ pdf template here/i),
    { target: { files: [file] } },
  );
  await screen.findByText("Selected: cert.png");
  fireEvent.click(screen.getByRole("button", { name: /continue to step 2/i }));
  fireEvent.click(screen.getByRole("button", { name: /continue to step 3/i }));
  fireEvent.click(screen.getByRole("button", { name: /continue to preview/i }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(window, "alert").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("generator with a pay-as-you-go event credit", () => {
  it("spends one credit, generates the batch and unlocks the downloads", async () => {
    mockApi(EVENT_CREDIT, { ok: true });
    await walkToPreview();

    const generate = await screen.findByRole("button", {
      name: /generate 3 certificates$/i,
    });
    expect(screen.getByText(/uses 1 event credit/i)).toBeInTheDocument();
    fireEvent.click(generate);

    expect(
      await screen.findByRole("button", { name: /download zip archive/i }),
    ).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/billing/consume-event-credit",
      expect.objectContaining({ method: "POST", body: '{"count":3}' }),
    );
  });

  it("generates nothing when the server refuses the credit", async () => {
    mockApi(EVENT_CREDIT, { ok: false });
    await walkToPreview();

    fireEvent.click(
      await screen.findByRole("button", { name: /generate 3 certificates$/i }),
    );

    await waitFor(() =>
      expect(window.alert).toHaveBeenCalledWith("No event credit left"),
    );
    expect(
      screen.queryByRole("button", { name: /download zip archive/i }),
    ).not.toBeInTheDocument();
  });

  it("stays on the free tier without an entitlement", async () => {
    mockApi(FREE, { ok: true });
    await walkToPreview();

    expect(
      await screen.findByRole("button", { name: /generate 1 certificate$/i }),
    ).toBeInTheDocument();
    // The preview step no longer carries the free-tier upsell paragraph.
    expect(
      screen.queryByRole("link", { name: /buy an event for/i }),
    ).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalledWith(
      "/api/billing/consume-event-credit",
      expect.anything(),
    );
  });
});
