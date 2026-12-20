"use server";

import { revalidatePath } from "next/cache";
import { logAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { errorMessage, fieldErrors, str, type ActionState } from "@/lib/forms";
import { initiateFlutterwavePayment, paymentsConfigured, verifyFlutterwaveByReference } from "@/lib/payments";
import { getAvailabilitySettings } from "@/lib/settings";
import type { Booking } from "@/lib/types";

function ownsBooking(user: { id: number; email: string }, booking: Booking): boolean {
  return booking.user_id === user.id || booking.email.toLowerCase() === user.email.toLowerCase();
}

export async function startPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const bookingId = Number(str(formData, "booking_id")) || 0;
  const purpose = str(formData, "purpose");
  const channel = str(formData, "channel");

  if (!["deposit", "balance", "full"].includes(purpose)) return fieldErrors(["Choose what you want to pay."]);
  if (!paymentsConfigured()) {
    return fieldErrors(["Online payments are not active yet. The studio will send you payment instructions."]);
  }
  try {
    const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
    if (!booking || !ownsBooking(user, booking)) return fieldErrors(["Booking not found."]);
    if (booking.status !== "confirmed" && booking.status !== "completed") {
      return fieldErrors(["Payments open after the studio confirms your booking."]);
    }
    const quoted = Number(booking.quoted_amount_rwf ?? 0);
    if (!quoted) return fieldErrors(["The studio has not added a quote to this booking yet."]);

    const paidRow = await one<{ total: string }>(
      "SELECT COALESCE(SUM(amount), 0)::text AS total FROM payments WHERE booking_id = $1 AND status = 'verified'",
      [bookingId],
    );
    const paid = Number(paidRow?.total ?? 0);
    const remaining = Math.max(0, quoted - paid);
    if (remaining <= 0) return fieldErrors(["This booking is already paid in full."]);

    const availability = await getAvailabilitySettings();
    const deposit = Math.min(remaining, Math.round((quoted * availability.depositPercent) / 100));
    const amount = purpose === "deposit" ? deposit : remaining;

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
    const result = await initiateFlutterwavePayment({
      booking,
      amount,
      currency: "RWF",
      purpose: purpose as "deposit" | "balance" | "full",
      redirectUrl: `${siteUrl}/portal/bookings/${booking.id}?payment=return`,
      channel: channel === "mtn_momo" || channel === "airtel_money" || channel === "card" ? channel : undefined,
    });
    if (!result.ok || !result.link) return fieldErrors([result.error ?? "Could not start the payment."]);
    await logAudit(user, "payment_started", "booking", booking.id, { purpose, reference: result.reference });
    revalidatePath(`/portal/bookings/${booking.id}`);
    return { ok: true, link: result.link, ref: result.reference };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function verifyMyPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const bookingId = Number(str(formData, "booking_id")) || 0;
  const reference = str(formData, "reference");
  if (!paymentsConfigured()) {
    return fieldErrors(["Online payment verification is not active. The studio will confirm your payment manually."]);
  }
  try {
    const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
    if (!booking || !ownsBooking(user, booking)) return fieldErrors(["Booking not found."]);
    const payment = await one<{ reference: string }>("SELECT reference FROM payments WHERE reference = $1 AND booking_id = $2", [reference, bookingId]);
    if (!payment) return fieldErrors(["Payment not found for this booking."]);
    const result = await verifyFlutterwaveByReference(payment.reference);
    await logAudit(user, "payment_verify_attempt", "booking", bookingId, { reference, ok: result.ok });
    revalidatePath(`/portal/bookings/${bookingId}`);
    return result.ok ? { ok: true, success: "Payment verified. Your receipt is ready below." } : { error: result.message };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}
