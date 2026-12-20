import Link from "next/link";
import { notFound } from "next/navigation";
import BookingActions from "@/components/admin/BookingActions";
import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import {
  addBookingFileAction,
  deleteBookingFileAction,
  failPaymentAction,
  recordPaymentAction,
  verifyPaymentAction,
} from "@/lib/actions/admin";
import { statusLabel, statusTone } from "@/lib/booking";
import { requireStaff } from "@/lib/auth";
import { one, sql } from "@/lib/db";
import { cn, formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { paymentsConfigured } from "@/lib/payments";
import type { Booking, BookingEvent, BookingFile, Payment } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

const PAYMENT_METHODS = ["MTN Mobile Money", "Airtel Money", "Bank transfer", "Cash", "Card (offline terminal)", "Other"];

export default async function AdminBookingDetailPage({ params }: PageProps) {
  const user = await requireStaff();
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId)) notFound();

  const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
  if (!booking) notFound();

  const [events, files, payments, uploads] = await Promise.all([
    sql<BookingEvent>("SELECT * FROM booking_events WHERE booking_id = $1 ORDER BY created_at ASC", [bookingId]),
    sql<BookingFile>("SELECT * FROM booking_files WHERE booking_id = $1 ORDER BY created_at DESC", [bookingId]),
    sql<Payment>("SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at DESC", [bookingId]),
    sql<{ id: number; filename: string; mime: string; size: number }>("SELECT id, filename, mime, size FROM uploads WHERE booking_id = $1 ORDER BY created_at ASC", [bookingId]),
  ]);

  const isAdmin = user.role === "admin";
  const verifiedTotal = payments.filter((p) => p.status === "verified").reduce((sum, p) => sum + Number(p.amount), 0);
  const remaining = booking.quoted_amount_rwf ? Math.max(0, booking.quoted_amount_rwf - verifiedTotal) : 0;

  return (
    <div>
      <Link href="/admin/bookings" className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist hover:text-bone">← All bookings</Link>

      <header className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-white/10 pb-6">
        <div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-ember">{booking.reference}</p>
          <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">{booking.full_name}</h1>
          <p className="mt-2 text-sm text-bone/60">{booking.service_name} · {booking.package_name} · received {formatDate(booking.created_at)}</p>
        </div>
        <div className="text-right">
          <span className={cn("border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em]", statusTone(booking.status))}>{statusLabel(booking.status)}</span>
          <p className="mt-2 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">
            {booking.email} · {booking.phone}
          </p>
        </div>
      </header>

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          {/* Request details */}
          <section className="border border-white/10 bg-charcoal p-5 md:p-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Request details</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="label">Preferred date</dt>
                <dd className="text-bone">{formatDate(booking.preferred_date)} at {booking.preferred_time}</dd>
              </div>
              <div>
                <dt className="label">Alternative date</dt>
                <dd className="text-bone">{booking.alternative_date ? formatDate(booking.alternative_date) : "Not set"}</dd>
              </div>
              <div>
                <dt className="label">Approved slot</dt>
                <dd className="text-bone">{booking.scheduled_date ? `${formatDate(booking.scheduled_date)} at ${booking.scheduled_time}` : "Not set"}</dd>
              </div>
              <div>
                <dt className="label">Category</dt>
                <dd className="text-bone">{booking.category || "—"}</dd>
              </div>
              <div>
                <dt className="label">Budget range</dt>
                <dd className="text-bone">{booking.budget_range || "Not stated"}</dd>
              </div>
              <div>
                <dt className="label">Location</dt>
                <dd className="text-bone">{booking.location}</dd>
              </div>
              <div className="sm:col-span-3">
                <dt className="label">Deliverables requested</dt>
                <dd className="text-bone">{booking.deliverables || "Not stated"}</dd>
              </div>
              <div className="sm:col-span-3">
                <dt className="label">Description</dt>
                <dd className="whitespace-pre-line leading-relaxed text-bone/80">{booking.description}</dd>
              </div>
              {booking.extra_requirements && (
                <div className="sm:col-span-3">
                  <dt className="label">Additional requirements</dt>
                  <dd className="whitespace-pre-line leading-relaxed text-bone/80">{booking.extra_requirements}</dd>
                </div>
              )}
              {booking.admin_note && (
                <div className="sm:col-span-3">
                  <dt className="label">Current note (visible to client)</dt>
                  <dd className="whitespace-pre-line leading-relaxed text-bone/80">{booking.admin_note}</dd>
                </div>
              )}
            </dl>
            {uploads.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="label">Reference files</p>
                <ul className="flex flex-wrap gap-3">
                  {uploads.map((file) => (
                    <li key={file.id}>
                      <a href={`/api/files/${file.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-white/12 px-3 py-1.5 text-xs text-bone/80 hover:border-ember hover:text-bone">
                        {file.filename} <span className="text-mist">({Math.round(file.size / 1024)} KB)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Deliverables */}
          <section className="border border-white/10 bg-charcoal p-5 md:p-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Previews & deliverables</h2>
            {files.length === 0 ? (
              <p className="mt-4 text-sm text-mist">No files yet. Add a preview or final deliverable link below.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {files.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-ink/50 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-bone">{file.title}</p>
                      <p className="mt-0.5 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
                        {file.kind} · {file.approved ? "visible to client" : "internal only"} · {formatDate(file.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember hover:text-bone">Open ↗</a>
                      <DeleteButton action={deleteBookingFileAction} id={file.id} label="Remove" message={`Remove "${file.title}" from this booking?`} />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="label">Add a file or link</p>
              <StateForm action={addBookingFileAction} submitLabel="Add file" className="grid gap-4 sm:grid-cols-2">
                <input type="hidden" name="booking_id" value={booking.id} />
                <div>
                  <label className="label" htmlFor="file-title">Title</label>
                  <input id="file-title" name="title" required className="field-box" placeholder="e.g. Final film — v1" />
                </div>
                <div>
                  <label className="label" htmlFor="file-kind">Type</label>
                  <select id="file-kind" name="kind" className="field-box" defaultValue="preview">
                    <option value="preview">Preview</option>
                    <option value="final">Final deliverable</option>
                    <option value="invoice">Invoice</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="file-url">Link (https://…, /api/files/… or /media/…)</label>
                  <input id="file-url" name="url" required className="field-box" placeholder="https://drive.google.com/… or /api/files/123" />
                </div>
                <label className="flex items-center gap-2.5 text-sm text-bone/75 sm:col-span-2">
                  <input type="checkbox" name="approved" className="h-4 w-4 accent-[#ff4d00]" />
                  Visible to the client in their workspace (sends an email)
                </label>
              </StateForm>
            </div>
          </section>

          {/* Payments */}
          <section className="border border-white/10 bg-charcoal p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Payments</h2>
              <p className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
                Quote {booking.quoted_amount_rwf ? formatMoney(booking.quoted_amount_rwf, "RWF") : "not set"} · Verified {formatMoney(verifiedTotal, "RWF")} · Remaining {formatMoney(remaining, "RWF")}
              </p>
            </div>
            {payments.length === 0 ? (
              <p className="mt-4 text-sm text-mist">No payments for this booking yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-mist">
                    <tr className="border-b border-white/10">
                      <th className="py-2 pr-3 font-medium">Reference</th>
                      <th className="py-2 pr-3 font-medium">Purpose</th>
                      <th className="py-2 pr-3 font-medium">Amount</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {payments.map((payment) => (
                      <tr key={payment.id} className="align-top">
                        <td className="py-3 pr-3">
                          <p className="font-mono text-xs text-bone/85">{payment.reference}</p>
                          <p className="mt-0.5 text-[0.68rem] text-mist">{payment.provider} · {payment.method}{payment.provider_ref ? ` · ${payment.provider_ref}` : ""}</p>
                        </td>
                        <td className="py-3 pr-3 text-bone/70">{payment.purpose}</td>
                        <td className="py-3 pr-3 font-semibold text-bone">{formatMoney(payment.amount, payment.currency)}</td>
                        <td className="py-3 pr-3">
                          <span className={cn(
                            "border px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em]",
                            payment.status === "verified" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : payment.status === "failed" ? "border-red-500/40 bg-red-500/10 text-red-300" : "border-amber-500/40 bg-amber-500/10 text-amber-200",
                          )}>
                            {payment.status}
                          </span>
                          {payment.receipt_no && <p className="mt-1 font-mono text-[0.54rem] text-mist">{payment.receipt_no}</p>}
                        </td>
                        <td className="py-3">
                          {payment.status === "pending" && isAdmin && (
                            <div className="flex flex-col items-start gap-2">
                              <StateForm action={verifyPaymentAction} submitLabel="Verify manually" submitClassName="!px-3 !py-1.5 !text-[0.54rem]" className="inline-block">
                                <input type="hidden" name="payment_id" value={payment.id} />
                              </StateForm>
                              <form action={failPaymentAction}>
                                <input type="hidden" name="payment_id" value={payment.id} />
                                <button type="submit" className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-red-300 hover:text-red-200">Mark failed</button>
                              </form>
                            </div>
                          )}
                          {payment.status === "verified" && (
                            <p className="font-mono text-[0.54rem] uppercase tracking-[0.14em] text-mist">Verified {payment.verified_at ? formatDate(payment.verified_at) : ""} by {payment.verified_by ?? "—"}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!paymentsConfigured() && (
              <p className="mt-4 border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-mist">
                Online payments (Flutterwave) are not configured. Set FLUTTERWAVE_SECRET_KEY and FLUTTERWAVE_WEBHOOK_HASH to activate MTN Mobile Money, Airtel Money and card checkout for clients. Until then, record offline payments below.
              </p>
            )}
            {isAdmin && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="label">Record an offline payment (MTN MoMo, Airtel Money, bank, cash)</p>
                <StateForm action={recordPaymentAction} submitLabel="Record verified payment" className="grid gap-4 sm:grid-cols-3">
                  <input type="hidden" name="booking_id" value={booking.id} />
                  <div>
                    <label className="label" htmlFor="pay-amount">Amount</label>
                    <input id="pay-amount" name="amount" type="number" min="1" step="1" required className="field-box" placeholder="e.g. 400000" />
                  </div>
                  <div>
                    <label className="label" htmlFor="pay-purpose">Purpose</label>
                    <select id="pay-purpose" name="purpose" className="field-box" defaultValue="deposit">
                      <option value="deposit">Deposit</option>
                      <option value="balance">Remaining balance</option>
                      <option value="full">Full payment</option>
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="pay-currency">Currency</label>
                    <select id="pay-currency" name="currency" className="field-box" defaultValue="RWF">
                      <option value="RWF">RWF</option>
                      <option value="USD">USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="pay-method">Method</label>
                    <select id="pay-method" name="method" className="field-box" defaultValue={PAYMENT_METHODS[0]}>
                      {PAYMENT_METHODS.map((method) => (
                        <option key={method} value={method}>{method}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="pay-ref">Provider / transaction reference (optional)</label>
                    <input id="pay-ref" name="provider_ref" className="field-box" placeholder="e.g. MoMo transaction ID" />
                  </div>
                </StateForm>
              </div>
            )}
          </section>

          {/* History */}
          <section className="border border-white/10 bg-charcoal p-5 md:p-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Booking history</h2>
            <ol className="mt-4 space-y-0">
              {events.map((event) => (
                <li key={event.id} className="relative flex gap-4 border-l border-white/12 pb-5 pl-5 last:pb-0">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-ember" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-bone">{event.type.replace(/_/g, " ")}</p>
                    {event.note && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-bone/60">{event.note}</p>}
                    <p className="mt-1 font-mono text-[0.52rem] uppercase tracking-[0.16em] text-mist">{formatDateTime(event.created_at)} · {event.actor_email}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Actions */}
        <aside className="space-y-6 xl:col-span-4">
          <div className="border border-ember/30 bg-charcoal p-5 md:p-6 xl:sticky xl:top-8">
            <h2 className="kicker">Manage booking</h2>
            <div className="mt-5">
              <BookingActions
                booking={{
                  id: booking.id,
                  status: booking.status,
                  scheduled_date: booking.scheduled_date,
                  scheduled_time: booking.scheduled_time,
                  preferred_date: booking.preferred_date,
                  preferred_time: booking.preferred_time,
                  quoted_amount_rwf: booking.quoted_amount_rwf,
                }}
              />
            </div>
          </div>
          <div className="border border-white/10 bg-charcoal p-5 text-xs leading-relaxed text-mist">
            <p className="kicker">Quick facts</p>
            <ul className="mt-3 space-y-1.5">
              <li>Status: <span className="text-bone">{statusLabel(booking.status)}</span></li>
              <li>Confirmed slot blocks the calendar immediately.</li>
              <li>Rejected, cancelled and completed bookings free the slot.</li>
              <li>Only confirmed or completed bookings can receive payments.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
