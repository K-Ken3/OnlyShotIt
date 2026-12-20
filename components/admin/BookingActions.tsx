"use client";

import { useActionState } from "react";
import { updateBookingAction } from "@/lib/actions/admin";
import { toDateInput } from "@/lib/format";

type BookingActionsProps = {
  booking: {
    id: number;
    status: string;
    scheduled_date: string | Date | null;
    scheduled_time: string | null;
    preferred_date: string | Date;
    preferred_time: string;
    quoted_amount_rwf: number | null;
  };
};

const BTN_SECONDARY = "rounded-full border border-white/20 px-3.5 py-2 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-bone/80 transition-colors hover:border-bone/60 hover:text-bone disabled:opacity-50";

export default function BookingActions({ booking }: BookingActionsProps) {
  const [state, formAction, pending] = useActionState(updateBookingAction, {});
  const s = booking.status;
  const openRequest = s === "pending" || s === "reviewing";
  const active = openRequest || s === "confirmed";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={booking.id} />

      {active && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="sched-date">Approved date</label>
              <input id="sched-date" name="scheduled_date" type="date" defaultValue={toDateInput(booking.scheduled_date ?? booking.preferred_date)} className="field-box" />
            </div>
            <div>
              <label className="label" htmlFor="sched-time">Approved time</label>
              <input id="sched-time" name="scheduled_time" type="time" defaultValue={booking.scheduled_time ?? booking.preferred_time} className="field-box" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="quote">Quote in RWF (used for deposits and payments)</label>
            <input id="quote" name="quoted_amount_rwf" type="number" min="0" step="1000" defaultValue={booking.quoted_amount_rwf ?? ""} className="field-box" placeholder="e.g. 800000" />
          </div>
        </>
      )}

      <div>
        <label className="label" htmlFor="admin-note">Note to client / internal note</label>
        <textarea id="admin-note" name="note" rows={3} className="field-box resize-y" placeholder="This note is visible to the client in their workspace and in status emails." />
      </div>

      {state.error && <p role="alert" className="border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{state.error}</p>}
      {state.success && <p role="status" className="border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">{state.success}</p>}

      <div className="flex flex-wrap gap-2">
        {openRequest && (
          <>
            <button type="submit" name="action" value="confirm" disabled={pending} className="btn-primary btn-sm">
              {pending ? "Working…" : "Confirm booking"}
            </button>
            <button type="submit" name="action" value="review" disabled={pending} className={BTN_SECONDARY}>Mark in review</button>
            <button type="submit" name="action" value="reject" disabled={pending} className={`${BTN_SECONDARY} hover:border-red-400/60 hover:text-red-200`}>Reject request</button>
            <button type="submit" name="action" value="cancel" disabled={pending} className={`${BTN_SECONDARY} hover:border-red-400/60 hover:text-red-200`}>Cancel</button>
          </>
        )}
        {s === "confirmed" && (
          <>
            <button type="submit" name="action" value="reschedule" disabled={pending} className="btn-primary btn-sm">
              {pending ? "Working…" : "Reschedule"}
            </button>
            <button type="submit" name="action" value="complete" disabled={pending} className={`${BTN_SECONDARY} hover:border-emerald-400/60 hover:text-emerald-200`}>Mark completed</button>
            <button type="submit" name="action" value="cancel" disabled={pending} className={`${BTN_SECONDARY} hover:border-red-400/60 hover:text-red-200`}>Cancel booking</button>
          </>
        )}
        <button type="submit" name="action" value="note" disabled={pending} className={BTN_SECONDARY}>Save note</button>
      </div>

      <p className="text-[0.68rem] leading-relaxed text-mist">
        Confirming checks the slot again inside a database transaction, so two confirmed bookings can never share the same date and time. The client receives an email for confirmations, reschedules, rejections and cancellations.
      </p>
    </form>
  );
}
