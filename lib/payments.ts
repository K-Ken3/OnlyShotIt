import "server-only";
import { one, sql } from "./db";
import { logAudit } from "./audit";
import { sendEmail, mailIsConfigured } from "./mail";
import type { Booking, Payment } from "./types";

export type PaymentChannel = "mtn_momo" | "airtel_money" | "card";

export function paymentsConfigured(): boolean {
  return !!process.env.FLUTTERWAVE_SECRET_KEY;
}

export function enabledChannels(): PaymentChannel[] {
  return paymentsConfigured() ? ["mtn_momo", "airtel_money", "card"] : [];
}

export type PaymentSummary = { quoted: number; paid: number; remaining: number; deposit: number; balance: number };

/** Server-side payment math. The client never sends amounts. */
export async function getPaymentSummary(booking: Pick<Booking, "id" | "quoted_amount_rwf">, depositPercent: number): Promise<PaymentSummary> {
  const quoted = Number(booking.quoted_amount_rwf ?? 0);
  const row = await one<{ total: string }>(
    "SELECT COALESCE(SUM(amount), 0)::text AS total FROM payments WHERE booking_id = $1 AND status = 'verified'",
    [booking.id],
  );
  const paid = Number(row?.total ?? 0);
  const remaining = Math.max(0, quoted - paid);
  const deposit = Math.min(remaining, Math.round((quoted * depositPercent) / 100));
  return { quoted, paid, remaining, deposit, balance: remaining };
}

export function paymentPurposeLabel(purpose: string): string {
  return purpose === "deposit" ? "Deposit" : purpose === "balance" ? "Remaining balance" : "Full payment";
}

export function makePaymentReference(bookingRef: string, purpose: string): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PAY-${bookingRef}-${purpose.slice(0, 3).toUpperCase()}-${rand}`;
}

type InitInput = {
  booking: Booking;
  amount: number;
  currency: string;
  purpose: "deposit" | "balance" | "full";
  redirectUrl: string;
  channel?: PaymentChannel;
};

/** Creates a pending payment row and a Flutterwave checkout link. Never trusts amounts from the client. */
export async function initiateFlutterwavePayment(
  input: InitInput,
): Promise<{ ok: boolean; link?: string; reference?: string; error?: string }> {
  const secret = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!secret) return { ok: false, error: "Payments are not active yet. The studio has not connected a payment account." };
  if (!Number.isFinite(input.amount) || input.amount <= 0) return { ok: false, error: "Invalid amount." };

  const reference = makePaymentReference(input.booking.reference, input.purpose);
  const channelMap: Record<PaymentChannel, string> = {
    mtn_momo: "mobilemoneyrwanda",
    airtel_money: "mobilemoneyrwanda",
    card: "card",
  };

  try {
    const response = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: reference,
        amount: input.amount,
        currency: input.currency,
        redirect_url: input.redirectUrl,
        payment_options: input.channel ? channelMap[input.channel] : "card,mobilemoneyrwanda",
        customer: {
          email: input.booking.email,
          phonenumber: input.booking.phone,
          name: input.booking.full_name,
        },
        customizations: {
          title: "O N 1 Y Creatives",
          description: `${paymentPurposeLabel(input.purpose)} — ${input.booking.reference}`,
        },
        meta: { booking_id: input.booking.id, purpose: input.purpose },
      }),
    });
    const data = (await response.json()) as { status?: string; message?: string; data?: { link?: string } };
    if (!response.ok || data.status !== "success" || !data.data?.link) {
      return { ok: false, error: data.message ?? "The payment provider rejected the request." };
    }
    await sql(
      `INSERT INTO payments (booking_id, reference, provider, method, amount, currency, purpose, status)
       VALUES ($1, $2, 'flutterwave', $3, $4, $5, $6, 'pending')`,
      [input.booking.id, reference, input.channel ?? "card", input.amount, input.currency, input.purpose],
    );
    return { ok: true, link: data.data.link, reference };
  } catch {
    return { ok: false, error: "Could not reach the payment provider. Try again later." };
  }
}

type FlutterwaveVerify = {
  status?: string;
  data?: {
    status?: string;
    amount?: number;
    currency?: string;
    tx_ref?: string;
    id?: number;
    flw_ref?: string;
  };
};

export async function verifyFlutterwaveByReference(reference: string): Promise<{ ok: boolean; message: string }> {
  const secret = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!secret) return { ok: false, message: "Payment provider is not configured." };
  const payment = await one<Payment>("SELECT * FROM payments WHERE reference = $1", [reference]);
  if (!payment) return { ok: false, message: "Payment not found." };
  if (payment.status === "verified") return { ok: true, message: "Already verified." };

  try {
    const verifyUrl = `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`;
    const response = await fetch(verifyUrl, { headers: { Authorization: `Bearer ${secret}` } });
    const data = (await response.json()) as FlutterwaveVerify;
    const tx = data.data;
    const amountOk = !!tx && Math.abs(Number(tx.amount) - Number(payment.amount)) < 1;
    const currencyOk = !!tx && String(tx.currency).toUpperCase() === payment.currency.toUpperCase();
    if (data.status === "success" && tx?.status === "successful" && tx.tx_ref === reference && amountOk && currencyOk) {
      await markPaymentVerified(payment.id, String(tx.flw_ref ?? tx.id ?? ""), "flutterwave");
      return { ok: true, message: "Payment verified." };
    }
    await sql("UPDATE payments SET status = 'failed' WHERE id = $1 AND status = 'pending'", [payment.id]);
    return { ok: false, message: "The provider has not confirmed this payment." };
  } catch {
    return { ok: false, message: "Could not verify the payment with the provider." };
  }
}

export async function markPaymentVerified(
  paymentId: number,
  providerRef: string,
  actorEmail: string,
): Promise<void> {
  const payment = await one<Payment>(
    "UPDATE payments SET status = 'verified', provider_ref = $2, verified_at = now(), verified_by = $3, receipt_no = COALESCE(NULLIF(receipt_no, ''), $4) WHERE id = $1 AND status <> 'verified' RETURNING *",
    [paymentId, providerRef, actorEmail, `RCPT-${String(paymentId).padStart(5, "0")}`],
  );
  if (!payment) return;
  const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [payment.booking_id]);
  await sql("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'payment_verified', $2, $3)", [
    payment.booking_id,
    `Payment ${payment.reference} verified (${payment.currency} ${Number(payment.amount).toLocaleString("en-US")}, ${paymentPurposeLabel(payment.purpose)}). Receipt ${payment.receipt_no}.`,
    actorEmail,
  ]);
  if (booking) {
    await sendEmail({
      to: booking.email,
      subject: `Payment receipt ${payment.receipt_no} — ${booking.reference}`,
      html: `<p>Hello ${booking.full_name},</p><p>We received and verified your ${paymentPurposeLabel(payment.purpose).toLowerCase()} of <strong>${payment.currency} ${Number(payment.amount).toLocaleString("en-US")}</strong> for booking <strong>${booking.reference}</strong>.</p><p>Receipt number: <strong>${payment.receipt_no}</strong><br/>Reference: ${payment.reference}</p><p>Thank you,<br/>O N 1 Y Creatives</p>`,
    });
  }
}
