"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { startPaymentAction, verifyMyPaymentAction } from "@/lib/actions/payments";
import { cn, formatMoney } from "@/lib/format";

type PaymentPanelProps = {
  bookingId: number;
  configured: boolean;
  status: string;
  summary: { quoted: number; paid: number; remaining: number; deposit: number; balance: number };
  depositPercent: number;
};

const CHANNELS = [
  { value: "mtn_momo", label: "MTN Mobile Money" },
  { value: "airtel_money", label: "Airtel Money" },
  { value: "card", label: "International card" },
];

export default function PaymentPanel({ bookingId, configured, status, summary, depositPercent }: PaymentPanelProps) {
  const [state, formAction, pending] = useActionState(startPaymentAction, {});
  const [channel, setChannel] = useState("mtn_momo");
  const [purpose, setPurpose] = useState<"deposit" | "balance">(summary.paid > 0 ? "balance" : "deposit");

  useEffect(() => {
    if (state.link) window.location.href = state.link;
  }, [state.link]);

  if (!summary.quoted) {
    return (
      <p className="mt-4 border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-mist">
        The studio has not added a quote to this booking yet. Once your scope is agreed, your quote and payment options appear here.
      </p>
    );
  }

  const canPay = (status === "confirmed" || status === "completed") && summary.remaining > 0;

  return (
    <div className="mt-5">
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-bone/55">Quoted total</dt>
          <dd className="font-semibold text-bone">{formatMoney(summary.quoted, "RWF")}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-bone/55">Paid and verified</dt>
          <dd className="font-semibold text-emerald-300">{formatMoney(summary.paid, "RWF")}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-white/10 pt-2.5">
          <dt className="text-bone/55">Remaining</dt>
          <dd className="font-bold text-bone">{formatMoney(summary.remaining, "RWF")}</dd>
        </div>
      </dl>

      {!canPay ? (
        <p className="mt-4 text-xs leading-relaxed text-mist">
          {summary.remaining <= 0
            ? "This booking is paid in full. Thank you."
            : status === "pending" || status === "reviewing"
              ? "Payment opens after the studio confirms your booking. Your request is still in review."
              : "Payments are closed for this booking."}
        </p>
      ) : !configured ? (
        <p className="mt-4 border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-mist">
          Online payments are not active yet. The studio will send you MTN Mobile Money, Airtel Money or bank instructions for the {depositPercent}% deposit ({formatMoney(summary.deposit, "RWF")}). When you pay, the studio records it here and your receipt appears in this workspace.
        </p>
      ) : (
        <form action={formAction} className="mt-5 space-y-4 border-t border-white/10 pt-5">
          <input type="hidden" name="booking_id" value={bookingId} />
          <input type="hidden" name="channel" value={channel} />
          <input type="hidden" name="purpose" value={purpose} />
          <fieldset>
            <legend className="label">Pay with</legend>
            <div className="grid gap-2">
              {CHANNELS.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setChannel(item.value)}
                  aria-pressed={channel === item.value}
                  className={cn(
                    "flex items-center justify-between border px-3.5 py-2.5 text-left text-sm transition-colors",
                    channel === item.value ? "border-ember bg-ember/10 text-bone" : "border-white/12 text-bone/70 hover:border-white/30",
                  )}
                >
                  {item.label}
                  <span className={cn("h-3.5 w-3.5 rounded-full border", channel === item.value ? "border-ember bg-ember" : "border-white/30")} />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="label">Amount</legend>
            <div className="grid gap-2">
              {summary.paid === 0 && (
                <button
                  type="button"
                  onClick={() => setPurpose("deposit")}
                  aria-pressed={purpose === "deposit"}
                  className={cn(
                    "flex items-center justify-between gap-3 border px-3.5 py-2.5 text-left text-sm transition-colors",
                    purpose === "deposit" ? "border-ember bg-ember/10 text-bone" : "border-white/12 text-bone/70 hover:border-white/30",
                  )}
                >
                  <span>Deposit ({depositPercent}%)</span>
                  <span className="font-mono text-xs">{formatMoney(summary.deposit, "RWF")}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setPurpose("balance")}
                aria-pressed={purpose === "balance"}
                className={cn(
                  "flex items-center justify-between gap-3 border px-3.5 py-2.5 text-left text-sm transition-colors",
                  purpose === "balance" ? "border-ember bg-ember/10 text-bone" : "border-white/12 text-bone/70 hover:border-white/30",
                )}
              >
                <span>{summary.paid === 0 ? "Full amount" : "Remaining balance"}</span>
                <span className="font-mono text-xs">{formatMoney(summary.balance, "RWF")}</span>
              </button>
            </div>
          </fieldset>

          {state.error && (
            <p role="alert" className="border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
              {state.error}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn-primary btn-sm w-full">
            {pending ? <><Loader2 size={13} className="animate-spin" /> Opening secure checkout…</> : "Continue to secure checkout"}
          </button>
          <p className="text-[0.68rem] leading-relaxed text-mist">
            You are redirected to Flutterwave&apos;s secure checkout. O N 1 Y never sees or stores your card details. Payments are verified with the provider and by the studio before they show as paid.
          </p>
        </form>
      )}
    </div>
  );
}

export function VerifyPaymentButton({ bookingId, reference }: { bookingId: number; reference: string }) {
  const [state, formAction, pending] = useActionState(verifyMyPaymentAction, {});
  return (
    <form action={formAction} className="inline-flex flex-col items-start gap-1.5">
      <input type="hidden" name="booking_id" value={bookingId} />
      <input type="hidden" name="reference" value={reference} />
      <button type="submit" disabled={pending} className="inline-flex items-center gap-1.5 rounded-full border border-ember/50 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember transition-colors hover:bg-ember hover:text-black disabled:opacity-50">
        {pending ? "Checking…" : "Check payment status"}
      </button>
      {state.error && <span role="alert" className="max-w-[220px] text-[0.68rem] leading-snug text-red-300">{state.error}</span>}
      {state.success && <span role="status" className="max-w-[220px] text-[0.68rem] leading-snug text-emerald-300">{state.success}</span>}
    </form>
  );
}
