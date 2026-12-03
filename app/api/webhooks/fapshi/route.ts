import { NextResponse } from "next/server";
import {
  getFapshiWebhookSignature,
  verifyFapshiWebhookSignature,
} from "@/lib/fapshi";
import { inngest } from "@/lib/inngest/client";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = getFapshiWebhookSignature(request);

  if (!verifyFapshiWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 },
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  await inngest.send({
    name: "fapshi/webhook.received",
    data: payload,
  });

  return NextResponse.json({ received: true });
}
