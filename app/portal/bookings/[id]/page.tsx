import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Download, FileText, Play } from "lucide-react";
import PaymentPanel, { VerifyPaymentButton } from "@/components/portal/PaymentPanel";
import { WhatsAppIcon } from "@/components/SocialIcons";
import { statusLabel, statusTone } from "@/lib/booking";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { sql, one } from "@/lib/db";
import { cn, formatDate, formatDateTime, formatMoney, whatsappLink } from "@/lib/format";
import { getPaymentSummary, paymentsConfigured, paymentPurposeLabel } from "@/lib/payments";
import { getSiteSettings, getAvailabilitySettings } from "@/lib/settings";
import type { Booking, BookingEvent, BookingFile, Payment } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ payment?: string }> };

const EVENT_LABELS: Record<string, string> = {
  submitted: "Request received",
  reviewing: "In review",
  confirmed: "Booking confirmed",
  rescheduled: "Date changed",
  rejected: "Request not approved",
  cancelled: "Booking cancelled",
  completed: "Project completed",
  note: "Studio update",
  payment_verified: "Payment verified",
  payment_failed: "Payment failed",
};

function progressIndex(status: string): number {
  switch (status) {
    case "pending":
      return 0;
    case "reviewing":
      return 1;
    case "confirmed":
      return 2;
    case "completed":
      return 3;
    default:
      return -1;
  }
}

export default async function PortalBookingPage({ params, searchParams }: PageProps) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fportal");
  const { id } = await params;
  const bookingId = Number(id);
  if (!Number.isInteger(bookingId)) notFound();

  const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
  if (!booking) notFound();
  const owns = booking.user_id === user.id || booking.email.toLowerCase() === user.email.toLowerCase();
  if (!owns && !isStaff(user)) notFound();

  const [events, files, payments, uploads, availability, settings, query] = await Promise.all([
    sql<BookingEvent>("SELECT * FROM booking_events WHERE booking_id = $1 AND type <> 'file_added' ORDER BY created_at ASC", [bookingId]),
    sql<BookingFile>("SELECT * FROM booking_files WHERE booking_id = $1 AND approved = true ORDER BY created_at DESC", [bookingId]),
    sql<Payment>("SELECT * FROM payments WHERE booking_id = $1 ORDER BY created_at DESC", [bookingId]),
    sql<{ id: number; filename: string; mime: string; size: number }>("SELECT id, filename, mime, size FROM uploads WHERE booking_id = $1 ORDER BY created_at ASC", [bookingId]),
    getAvailabilitySettings(),
    getSiteSettings(),
    searchParams,
  ]);
  const summary = await getPaymentSummary(booking, availability.depositPercent);
  const pendingPayments = payments.filter((payment) => payment.status === "pending");
  const step = progressIndex(booking.status);
  const steps = ["Request received", "In review", "Confirmed", "Completed"];

  return (
    <div className="container-x py-10 md:py-14">
      <Link href="/portal" className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-mist transition-colors hover:text-bone">
        <ArrowLeft size={13} /> All projects
      </Link>

      <header className="mt-6 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.24em] text-ember">{booking.reference}</p>
          <h1 className="display mt-3 text-[clamp(2rem,5vw,4.2rem)] text-bone">{booking.service_name}</h1>
          <p className="mt-2 text-sm text-bone/60">{booking.package_name} · {booking.category}</p>
        </div>
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <span className={cn("border px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em]", statusTone(booking.status))}>
            {statusLabel(booking.status)}
          </span>
          <a
            href={whatsappLink(settings.whatsapp, `Hello O N 1 Y, I have a question about booking ${booking.reference}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-bone/65 hover:text-ember"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" /> Ask about this project
          </a>
        </div>
      </header>

      {/* Progress */}
      {step >= 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((label, index) => (
            <div key={label} className={cn("border p-4", index <= step ? "border-ember/50 bg-ember/[0.07]" : "border-white/10 bg-charcoal")}>
              <p className={cn("font-mono text-[0.56rem] uppercase tracking-[0.2em]", index <= step ? "text-ember" : "text-mist")}>Step {index + 1}</p>
              <p className={cn("mt-2 text-sm font-semibold", index <= step ? "text-bone" : "text-bone/40")}>{label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 border border-white/10 bg-charcoal p-5 text-sm text-bone/70">
          This booking is <strong className="text-bone">{statusLabel(booking.status).toLowerCase()}</strong>. Contact the studio if you would like to plan a new date.
        </div>
      )}

      {booking.admin_note && (
        <div className="mt-6 border-l-2 border-ember bg-charcoal px-5 py-4">
          <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-ember">Note from the studio</p>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-bone/80">{booking.admin_note}</p>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Booking details */}
          <section className="border border-white/10 bg-charcoal p-6 md:p-7">
            <h2 className="kicker">Booking details</h2>
            <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="label">Approved date</dt>
                <dd className="text-bone">
                  {booking.scheduled_date
                    ? `${formatDate(booking.scheduled_date)} at ${booking.scheduled_time ?? ""}`
                    : booking.status === "confirmed"
                      ? "To be confirmed"
                      : "Not confirmed yet"}
                </dd>
              </div>
              <div>
                <dt className="label">Preferred date</dt>
                <dd className="text-bone">{formatDate(booking.preferred_date)} at {booking.preferred_time}</dd>
              </div>
              <div>
                <dt className="label">Alternative date</dt>
                <dd className="text-bone">{booking.alternative_date ? formatDate(booking.alternative_date) : "Not set"}</dd>
              </div>
              <div>
                <dt className="label">Location</dt>
                <dd className="text-bone">{booking.location}</dd>
              </div>
              <div>
                <dt className="label">Budget range</dt>
                <dd className="text-bone">{booking.budget_range || "Not stated"}</dd>
              </div>
              <div>
                <dt className="label">Deliverables requested</dt>
                <dd className="text-bone">{booking.deliverables || "Not stated"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="label">Project description</dt>
                <dd className="whitespace-pre-line leading-relaxed text-bone/80">{booking.description}</dd>
              </div>
              {booking.extra_requirements && (
                <div className="sm:col-span-2">
                  <dt className="label">Additional requirements</dt>
                  <dd className="whitespace-pre-line leading-relaxed text-bone/80">{booking.extra_requirements}</dd>
                </div>
              )}
            </dl>
            {uploads.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="label">Your reference files</p>
                <ul className="space-y-2">
                  {uploads.map((file) => (
                    <li key={file.id}>
                      <a href={`/api/files/${file.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-bone/80 hover:text-ember">
                        <FileText size={14} className="text-ember" /> {file.filename}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Deliverables */}
          <section className="border border-white/10 bg-charcoal p-6 md:p-7">
            <h2 className="kicker">Previews & final deliverables</h2>
            {files.length === 0 ? (
              <div className="mt-5 border border-dashed border-white/15 px-5 py-10 text-center">
                <p className="text-sm text-bone/60">Nothing here yet.</p>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-mist">
                  Approved previews, final films and invoices appear here as the studio releases them. You will get an email when something new is ready.
                </p>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {files.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-ink/60 px-4 py-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ember/15 text-ember">
                        {file.kind === "final" ? <Download size={15} /> : file.kind === "preview" ? <Play size={15} /> : <FileText size={15} />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-bone">{file.title}</p>
                        <p className="mt-0.5 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">
                          {file.kind === "final" ? "Final deliverable" : file.kind === "preview" ? "Preview" : file.kind} · {formatDate(file.created_at)}
                        </p>
                      </div>
                    </div>
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">
                      {file.kind === "final" ? "Open / download" : "Open"}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Updates */}
          <section className="border border-white/10 bg-charcoal p-6 md:p-7">
            <h2 className="kicker">Production updates</h2>
            <ol className="mt-5 space-y-0">
              {events.map((event) => (
                <li key={event.id} className="relative flex gap-4 border-l border-white/12 pb-6 pl-5 last:pb-0">
                  <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-ember" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-bone">{EVENT_LABELS[event.type] ?? event.type}</p>
                    {event.note && <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-bone/60">{event.note}</p>}
                    <p className="mt-1.5 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">{formatDateTime(event.created_at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Payments */}
          <section className="border border-white/10 bg-charcoal p-6 md:p-7">
            <h2 className="kicker">Payments & receipts</h2>
            {payments.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-bone/60">
                No payments recorded yet. Once the studio confirms your booking and adds your quote, payment options appear in the summary card.
              </p>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">
                      <th className="py-2 pr-3 font-medium">Reference</th>
                      <th className="py-2 pr-3 font-medium">Purpose</th>
                      <th className="py-2 pr-3 font-medium">Amount</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 font-medium">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.filter((payment) => payment.status !== "failed").map((payment) => (
                      <tr key={payment.id} className="border-b border-white/5 align-top">
                        <td className="py-3 pr-3 font-mono text-xs text-bone/80">{payment.reference}</td>
                        <td className="py-3 pr-3 text-bone/70">{paymentPurposeLabel(payment.purpose)}</td>
                        <td className="py-3 pr-3 font-semibold text-bone">{formatMoney(payment.amount, payment.currency)}</td>
                        <td className="py-3 pr-3">
                          <span className={cn(
                            "border px-2 py-0.5 font-mono text-[0.54rem] uppercase tracking-[0.16em]",
                            payment.status === "verified" ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-200",
                          )}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="py-3">
                          {payment.status === "verified" ? (
                            <Link href={`/portal/bookings/${booking.id}/receipt?payment=${payment.id}`} className="inline-flex items-center gap-1.5 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-ember hover:text-bone">
                              <FileText size={12} /> {payment.receipt_no || "View receipt"}
                            </Link>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              <span className="font-mono text-[0.56rem] uppercase tracking-[0.16em] text-mist">Awaiting verification</span>
                              {paymentsConfigured() && <VerifyPaymentButton bookingId={booking.id} reference={payment.reference} />}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {query.payment === "return" && pendingPayments.length > 0 && (
              <p className="mt-4 border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
                You returned from the checkout. If you completed the payment, it will verify automatically. You can also press “Check payment status” next to the pending payment.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-white/10 bg-charcoal p-6">
            <p className="kicker">Your quote & payments</p>
            <PaymentPanel
              bookingId={booking.id}
              configured={paymentsConfigured()}
              status={booking.status}
              summary={summary}
              depositPercent={availability.depositPercent}
            />
          </div>
          <div className="border border-white/10 bg-charcoal p-6 text-xs leading-relaxed text-mist">
            <p className="kicker">Need help?</p>
            <p className="mt-3">
              Email <a href={`mailto:${settings.email}`} className="text-bone underline">{settings.email}</a> or message the studio on WhatsApp. Always include your reference <span className="font-mono text-bone">{booking.reference}</span>.
            </p>
            <a
              href={whatsappLink(settings.whatsapp, `Hello O N 1 Y, I need help with booking ${booking.reference}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost btn-sm mt-4 w-full"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp the studio
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
