import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(async () => ({ messageId: "m1" })),
}));

vi.mock("nodemailer", () => ({
  default: { createTransport: () => ({ sendMail: mocks.sendMail }) },
}));
vi.mock("@/lib/prisma", () => ({
  prisma: { auditEvent: { create: vi.fn() } },
}));

import { sendPaymentReceiptEmail } from "@/lib/email";

describe("payment receipt email", () => {
  it("prints the amount in whole XAF, not divided by 100", async () => {
    await sendPaymentReceiptEmail({
      to: "owner@example.com",
      organizationName: "Acme",
      amount: 15_000,
      currency: "XAF",
      plan: "MONTHLY",
      paymentId: "pay_1",
    });

    const [message] = mocks.sendMail.mock.calls[0] as unknown as [
      { html: string },
    ];
    expect(message.html).toContain("15,000 XAF");
    expect(message.html).not.toContain("150 XAF");
  });
});
