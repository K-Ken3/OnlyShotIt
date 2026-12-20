import { NextResponse } from "next/server";
import { logAudit } from "@/lib/audit";
import { one } from "@/lib/db";
import { verifyFlutterwaveByReference } from "@/lib/payments";
import type { Payment } from "@/lib/types";

export const runtime = "nodejs";

/**
 * Flutterwave webhook. Configure the webhook URL in the Flutterwave dashboard and set
 * FLUTTERWAVE_WEBHOOK_HASH to the same secret hash. Payment status is always re-verified with the API.
 */
export async function POST(request: Request) {
  const hash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!hash) return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  if (request.headers.get("verif-hash") !== hash) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let payload: { event?: string; data?: { status?: string; tx_ref?: string; id?: number; amount?: number; currency?: string } };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const txRef = payload.data?.tx_ref;
  if (!txRef) return NextResponse.json({ received: true });
  const payment = await one<Payment>("SELECT * FROM payments WHERE reference = $1", [txRef]);
  if (!payment) return NextResponse.json({ received: true });

  if (payload.data?.status === "successful" || payload.event === "charge.completed") {
    const result = await verifyFlutterwaveByReference(txRef);
    await logAudit(null, "payment_webhook", "payment", payment.id, { reference: txRef, ok: result.ok });
  } else if (payload.data?.status === "failed") {
    await one("UPDATE payments SET status = 'failed' WHERE id = $1 AND status = 'pending' RETURNING id", [payment.id]);
  }

  return NextResponse.json({ received: true });
}
