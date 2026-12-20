import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import { addBlackoutAction, removeBlackoutAction, saveAvailabilityAction } from "@/lib/actions/admin";
import { DAY_KEYS, DAY_LABELS } from "@/lib/booking";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { getAvailabilitySettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminAvailabilityPage() {
  const user = await requireStaff();
  const isAdmin = user.role === "admin";
  const [availability, blackouts] = await Promise.all([
    getAvailabilitySettings(),
    sql<{ id: number; date: string; reason: string }>("SELECT id, to_char(date, 'YYYY-MM-DD') AS date, reason FROM availability_blocks ORDER BY date ASC"),
  ]);

  return (
    <div>
      <p className="kicker">Calendar</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">AVAILABILITY</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        These rules control which dates and times clients can request. Confirmed bookings automatically block their slot. Requests are always checked again when you confirm them.
      </p>

      {!isAdmin && (
        <p className="mt-6 border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Only administrators can change availability settings. You can view the current rules below.
        </p>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <section className="border border-white/10 bg-charcoal p-5 md:p-6 xl:col-span-7">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Working hours & booking rules</h2>
          <div className="mt-5">
            <StateForm action={saveAvailabilityAction} submitLabel="Save availability" showSubmit={isAdmin}>
              <fieldset disabled={!isAdmin} className="space-y-6 disabled:opacity-60">
                <div className="border border-white/10">
                  {DAY_KEYS.map((day) => {
                    const info = availability.workingHours[day];
                    return (
                      <div key={day} className="grid grid-cols-12 items-center gap-3 border-b border-white/8 px-4 py-3 last:border-b-0">
                        <label className="col-span-4 flex items-center gap-2.5 text-sm text-bone sm:col-span-3">
                          <input type="checkbox" name={`hours_${day}_open`} defaultChecked={info.open} className="h-4 w-4 accent-[#ff4d00]" />
                          {DAY_LABELS[day]}
                        </label>
                        <div className="col-span-4 sm:col-span-4">
                          <label className="sr-only" htmlFor={`hours_${day}_start`}>{DAY_LABELS[day]} opening time</label>
                          <input id={`hours_${day}_start`} name={`hours_${day}_start`} type="time" defaultValue={info.start} className="field-box !py-2" />
                        </div>
                        <span className="col-span-1 text-center text-mist">–</span>
                        <div className="col-span-3 sm:col-span-4">
                          <label className="sr-only" htmlFor={`hours_${day}_end`}>{DAY_LABELS[day]} closing time</label>
                          <input id={`hours_${day}_end`} name={`hours_${day}_end`} type="time" defaultValue={info.end} className="field-box !py-2" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="slot-minutes">Slot length (minutes)</label>
                    <input id="slot-minutes" name="slotMinutes" type="number" min="30" max="480" step="30" defaultValue={availability.slotMinutes} className="field-box" />
                    <p className="mt-2 text-xs text-mist">Time between offered start times. 120 gives 09:00, 11:00, 13:00…</p>
                  </div>
                  <div>
                    <label className="label" htmlFor="lead-days">Minimum notice (days)</label>
                    <input id="lead-days" name="leadTimeDays" type="number" min="0" max="60" defaultValue={availability.leadTimeDays} className="field-box" />
                    <p className="mt-2 text-xs text-mist">How many days ahead clients can first book.</p>
                  </div>
                  <div>
                    <label className="label" htmlFor="horizon-days">Booking window (days ahead)</label>
                    <input id="horizon-days" name="horizonDays" type="number" min="7" max="730" defaultValue={availability.horizonDays} className="field-box" />
                  </div>
                  <div>
                    <label className="label" htmlFor="deposit-percent">Deposit percentage (%)</label>
                    <input id="deposit-percent" name="depositPercent" type="number" min="0" max="100" defaultValue={availability.depositPercent} className="field-box" />
                  </div>
                  <div>
                    <label className="label" htmlFor="currency">Display currency</label>
                    <select id="currency" name="currency" defaultValue={availability.currency} className="field-box">
                      <option value="RWF">RWF — Rwandan franc</option>
                      <option value="USD">USD — US dollar</option>
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="usd-rate">Reference rate (RWF per USD)</label>
                    <input id="usd-rate" name="usdRate" type="number" min="1" step="1" defaultValue={availability.usdRate} className="field-box" />
                    <p className="mt-2 text-xs text-mist">Used only for guidance. Checkout charges are in RWF unless changed in code.</p>
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="policies">Booking policy (shown on the booking page and confirmation step)</label>
                  <textarea id="policies" name="policies" rows={4} defaultValue={availability.policies} className="field-box resize-y" />
                </div>
              </fieldset>
            </StateForm>
          </div>
        </section>

        <section className="border border-white/10 bg-charcoal p-5 md:p-6 xl:col-span-5">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Blackout dates</h2>
          <p className="mt-2 text-xs leading-relaxed text-mist">Block days when the studio is closed: travel, editing days, public holidays, personal leave.</p>

          {isAdmin && (
            <div className="mt-5">
              <StateForm action={addBlackoutAction} submitLabel="Block this date">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="blackout-date">Date</label>
                    <input id="blackout-date" name="date" type="date" required className="field-box" />
                  </div>
                  <div>
                    <label className="label" htmlFor="blackout-reason">Reason (shown to clients)</label>
                    <input id="blackout-reason" name="reason" className="field-box" placeholder="e.g. Studio closed for travel" />
                  </div>
                </div>
              </StateForm>
            </div>
          )}

          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="label">Blocked dates</p>
            {blackouts.length === 0 ? (
              <p className="border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">No blackout dates.</p>
            ) : (
              <ul className="space-y-2">
                {blackouts.map((block) => (
                  <li key={block.id} className="flex items-center justify-between gap-3 border border-white/10 px-4 py-2.5">
                    <div>
                      <p className="text-sm font-semibold text-bone">{formatDate(block.date)}</p>
                      {block.reason && <p className="mt-0.5 text-xs text-mist">{block.reason}</p>}
                    </div>
                    {isAdmin && <DeleteButton action={removeBlackoutAction} id={block.id} label="Unblock" message={`Unblock ${formatDate(block.date)}?`} />}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
