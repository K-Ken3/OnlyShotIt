import Link from "next/link";
import StateForm from "@/components/admin/StateForm";
import { failPaymentAction, verifyPaymentAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { one, sql } from "@/lib/db";
import { cn, formatDateTime, formatMoney } from "@/lib/format";
import { paymentsConfigured } from "@/lib/payments";

export const dynamic = "force-dynamic";

type Row = {
  id: number;
  booking_id: number;
  booking_reference: string;
  client_name: string;
  reference: string;
  provider: string;
  method: string;
  amount: string;
  currency: string;
  purpose: string;
  status: string;
  provider_ref: string;
  receipt_no: string;
  created_at: string;
  verified_at: string | null;
};

export default async function AdminPaymentsPage() {
  const user = await requireStaff();
  const isAdmin = user.role === "admin";
  const [payments, totals] = await Promise.all([
    sql<Row>(`
      SELECT p.id, p.booking_id, b.reference AS booking_reference, b.full_name AS client_name, p.reference, p.provider, p.method,
             p.amount::text, p.currency, p.purpose, p.status, p.provider_ref, p.receipt_no, p.created_at, p.verified_at
      FROM payments p JOIN bookings b ON b.id = p.booking_id
      ORDER BY p.created_at DESC LIMIT 200
    `),
    one<{ verified: number; pending: number }>(`
      SELECT COALESCE(SUM(amount) FILTER (WHERE status = 'verified'), 0)::float AS verified,
             COALESCE(SUM(amount) FILTER (WHERE status = 'pending'), 0)::float AS pending
      FROM payments
    `),
  ]);

  return (
    <div>
      <p className="kicker">Payments</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(2rem,4.4vw,3.6rem)] text-bone">PAYMENTS</h1>
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mist">
          Flutterwave checkout: {paymentsConfigured() ? "configured" : "not configured — offline payments only"}
        </p>
      </div>

      {!isAdmin && (
        <p className="mt-6 border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Only administrators can verify, fail or record payments. You can view the records here.
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="border border-white/10 bg-charcoal p-5">
          <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Verified revenue</p>
          <p className="mt-3 text-2xl font-black text-ember md:text-3xl">{formatMoney(totals?.verified ?? 0, "RWF")}</p>
          <p className="mt-1 text-xs text-mist">Sum of verified payments only</p>
        </div>
        <div className="border border-white/10 bg-charcoal p-5">
          <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Awaiting verification</p>
          <p className="mt-3 text-2xl font-black text-amber-200 md:text-3xl">{formatMoney(totals?.pending ?? 0, "RWF")}</p>
          <p className="mt-1 text-xs text-mist">Not counted as revenue</p>
        </div>
        <div className="border border-white/10 bg-charcoal p-5">
          <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Payment records</p>
          <p className="mt-3 text-2xl font-black text-bone md:text-3xl">{payments.length}</p>
          <p className="mt-1 text-xs text-mist">All providers, all time</p>
        </div>
      </div>

      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-mist">
        Revenue counts verified payments only. Online card and mobile-money payments are verified with Flutterwave (API check + webhook). Offline payments are recorded and verified by an administrator. Card details never reach this server.
      </p>

      {payments.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">
          No payments yet. Record an offline payment from a booking page, or activate Flutterwave for online checkout.
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-white/10">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-charcoal font-mono text-[0.52rem] uppercase tracking-[0.16em] text-mist">
              <tr>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Booking / client</th>
                <th className="px-4 py-3 font-medium">Purpose</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {payments.map((payment) => (
                <tr key={payment.id} className="align-top">
                  <td className="px-4 py-3.5">
                    <p className="font-mono text-xs text-bone/85">{payment.reference}</p>
                    <p className="mt-0.5 text-[0.68rem] text-mist">{payment.provider} · {payment.method}{payment.provider_ref ? ` · ${payment.provider_ref}` : ""}</p>
                    <p className="mt-0.5 text-[0.68rem] text-mist">{formatDateTime(payment.created_at)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/bookings/${payment.booking_id}`} className="font-mono text-xs text-ember hover:text-bone">{payment.booking_reference}</Link>
                    <p className="mt-0.5 text-xs text-mist">{payment.client_name}</p>
                  </td>
                  <td className="px-4 py-3.5 text-bone/70">{payment.purpose}</td>
                  <td className="px-4 py-3.5 font-semibold text-bone">{formatMoney(payment.amount, payment.currency)}</td>
                  <td className="px-4 py-3.5">
                    <span className={cn(
                      "border px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em]",
                      payment.status === "verified" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : payment.status === "failed" ? "border-red-500/40 bg-red-500/10 text-red-300" : "border-amber-500/40 bg-amber-500/10 text-amber-200",
                    )}>
                      {payment.status}
                    </span>
                    {payment.receipt_no && <p className="mt-1 font-mono text-[0.54rem] text-mist">{payment.receipt_no}</p>}
                  </td>
                  <td className="px-4 py-3.5">
                    {payment.status === "pending" && isAdmin ? (
                      <div className="flex flex-col items-start gap-2">
                        <StateForm action={verifyPaymentAction} submitLabel="Verify manually" submitClassName="!px-3 !py-1.5 !text-[0.54rem]">
                          <input type="hidden" name="payment_id" value={payment.id} />
                        </StateForm>
                        <form action={failPaymentAction}>
                          <input type="hidden" name="payment_id" value={payment.id} />
                          <button type="submit" className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-red-300 hover:text-red-200">Mark failed</button>
                        </form>
                      </div>
                    ) : payment.status === "verified" ? (
                      <p className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-mist">
                        {payment.verified_at ? formatDateTime(payment.verified_at) : "Verified"}
                      </p>
                    ) : (
                      <span className="text-xs text-mist">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
