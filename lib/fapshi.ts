import crypto from "node:crypto";

const FAPSHI_API_URL =
  process.env.FAPSHI_API_URL || "https://sandbox.fapshi.com";
const FAPSHI_API_USER = process.env.FAPSHI_API_USER || "";
const FAPSHI_API_KEY = process.env.FAPSHI_API_KEY || "";
const FAPSHI_WEBHOOK_SECRET = process.env.FAPSHI_WEBHOOK_SECRET || "";

export type FapshiPlan = "MONTHLY" | "YEARLY";

export interface CreatePaymentLinkInput {
  amount: number;
  email: string;
  redirectUrl: string;
  externalId: string;
  userId: string;
  message?: string;
}

export interface CreatePaymentLinkResult {
  link: string;
  transId: string;
  dateInitiated?: string;
}

export interface FapshiWebhookPayload {
  transId?: string;
  transaction_id?: string;
  id?: string;
  status?: string;
  amount?: number | string;
  email?: string;
  externalId?: string;
  userId?: string;
  message?: string;
  [key: string]: unknown;
}

function getAuthHeaders() {
  return {
    apiuser: FAPSHI_API_USER,
    apikey: FAPSHI_API_KEY,
    "Content-Type": "application/json",
  };
}

export async function createFapshiPaymentLink(
  input: CreatePaymentLinkInput,
): Promise<CreatePaymentLinkResult> {
  const response = await fetch(`${FAPSHI_API_URL}/initiate-pay`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      amount: input.amount,
      email: input.email,
      redirectUrl: input.redirectUrl,
      userId: input.userId,
      externalId: input.externalId,
      message: input.message,
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Fapshi payment link creation failed (${response.status}): ${text}`,
    );
  }

  const data = (await response.json()) as Record<string, unknown>;
  const link = String(data.link || data.payment_url || data.url || "");
  const transId = String(data.transId || data.transaction_id || data.id || "");

  if (!link || !transId) {
    throw new Error("Fapshi response missing payment link or transaction id");
  }

  return {
    link,
    transId,
    dateInitiated:
      typeof data.dateInitiated === "string" ? data.dateInitiated : undefined,
  };
}

export function verifyFapshiWebhookSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  if (!signature || !FAPSHI_WEBHOOK_SECRET) return false;

  const expectedHex = crypto
    .createHmac("sha256", FAPSHI_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const expectedBase64 = crypto
    .createHmac("sha256", FAPSHI_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("base64");

  const safeEqual = (a: string, b: string) => {
    const aBuf = Buffer.from(a);
    const bBuf = Buffer.from(b);
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  };

  return (
    safeEqual(signature, expectedHex) || safeEqual(signature, expectedBase64)
  );
}

export function getFapshiWebhookSignature(request: Request): string | null {
  return (
    request.headers.get("x-fapshi-signature") ||
    request.headers.get("fapshi-signature") ||
    request.headers.get("x-webhook-signature")
  );
}
