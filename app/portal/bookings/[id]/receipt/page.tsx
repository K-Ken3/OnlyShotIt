import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PrintButton from "@/components/portal/PrintButton";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import { formatDateTime, formatMoney } from "@/lib/format";
import { paymentPurposeLabel } from "@/lib/payments";
import { getSiteSettings } from "@/lib/settings";
import type { Booking, Payment } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ payment?: string }> };

export default async function ReceiptPage({ params, searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fportal");
  const { id } = await params;
  const { payment: paymentParam } = await searchParams;
  const bookingId = Number(id);
  const paymentId = Number(paymentParam);
  if (!Number.isInteger(bookingId) || !Number.isInteger(paymentId)) notFound();

  const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
  if (!booking) notFound();
  const owns = booking.user_id === user.id || booking.email.toLowerCase() === user.email.toLowerCase();
  if (!owns && !isStaff(user)) notFound();

  const payment = await one<Payment>("SELECT * FROM payments WHERE id = $1 AND booking_id = $2 AND status = 'verified'", [paymentId, bookingId]);
  if (!payment) notFound();
  const settings = await getSiteSettings();

  return (
    <div className="container-x py-10 md:py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link href={`/portal/bookings/${booking.id}`} className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-mist hover:text-bone">
          ← Back to project
        </Link>
        <PrintButton />
      </div>

      <div className="mx-auto max-w-3xl bg-bone p-8 text-ink md:p-12">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-ink pb-6">
          <div>
            <p className="text-lg font-black uppercase tracking-[0.3em]">O N 1 Y™</p>
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.22em] opacity-60">{settings.legalName}</p>
          </div>
          <div className="text-right font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] opacity-70">
            <p>{settings.email}</p>
            <p>{settings.phone}</p>
            <p>{settings.location.split("·")[0]}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] opacity-55">Official receipt</p>
            <h1 className="mt-2 text-3xl font-black uppercase tracking-tight">Payment receipt</h1>
          </div>
          <div className="text-right text-sm">
            <p><strong>Receipt no.</strong> {payment.receipt_no || `RCPT-${String(payment.id).padStart(5, "0")}`}</p>
            <p><strong>Verified:</strong> {formatDateTime(payment.verified_at)}</p>
            <p><strong>Payment ref:</strong> <span className="font-mono text-xs">{payment.reference}</span></p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-ink/20 pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] opacity-55">Received from</p>
            <p className="mt-2 font-semibold">{booking.full_name}</p>
            <p>{booking.email}</p>
            <p>{booking.phone}</p>
          </div>
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] opacity-55">For booking</p>
            <p className="mt-2 font-semibold">{booking.reference}</p>
            <p>{booking.service_name} — {booking.package_name}</p>
          </div>
        </div>

        <table className="mt-8 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/30 font-mono text-[0.58rem] uppercase tracking-[0.18em] opacity-60">
              <th className="py-2 font-medium">Description</th>
              <th className="py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-ink/10">
              <td className="py-4">
                <p className="font-semibold">{paymentPurposeLabel(payment.purpose)} — {booking.service_name}</p>
                <p className="mt-1 text-xs opacity-60">
                  Method: {payment.provider === "manual" ? `Manual / offline (${payment.method})` : `${payment.provider} · ${payment.method}`}
                  {payment.provider_ref ? ` · Provider ref ${payment.provider_ref}` : ""}
                </p>
              </td>
              <td className="py-4 text-right font-semibold">{formatMoney(payment.amount, payment.currency)}</td>
            </tr>
            <tr>
              <td className="py-4 text-right font-bold uppercase tracking-[0.12em]">Total verified</td>
              <td className="py-4 text-right text-lg font-black">{formatMoney(payment.amount, payment.currency)}</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-8 border-t border-ink/20 pt-5 text-xs leading-relaxed opacity-70">
          <p>Status: <strong>Verified</strong>{payment.verified_by ? ` by ${payment.verified_by}` : ""}.</p>
          <p className="mt-2">
            This receipt confirms payment received toward the booking above. It is not a tax invoice. For any question about this payment, contact {settings.email} and quote receipt {payment.receipt_no || payment.id}.
          </p>
        </div>
      </div>
    </div>
  );
}
