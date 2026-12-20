import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { statusLabel, statusTone } from "@/lib/booking";
import { getCurrentUser } from "@/lib/auth";
import { cn, formatDate, formatMoney } from "@/lib/format";
import { getClientBookings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fportal");
  const bookings = await getClientBookings(user);

  return (
    <div className="container-x py-12 md:py-16">
      <p className="kicker">Client workspace</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <h1 className="display text-[clamp(2.2rem,5vw,4.4rem)] text-bone">
          HELLO, {user.name.split(" ")[0].toUpperCase()}.
        </h1>
        <Link href="/book" className="btn-primary btn-sm">New booking request</Link>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-bone/60">
        Follow your projects, read studio updates, open approved previews and final files, and download receipts. Bookings that use your email address ({user.email}) appear here automatically.
      </p>

      {bookings.length === 0 ? (
        <div className="mt-12 border border-white/10 bg-charcoal px-6 py-16 text-center">
          <p className="kicker">No projects yet</p>
          <h2 className="display mt-4 text-3xl text-bone md:text-4xl">YOUR FIRST PROJECT STARTS HERE.</h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-mist">
            Send a booking request with this email address. Once the studio reviews it, the project appears here with its status and updates.
          </p>
          <Link href="/book" className="btn-primary btn-sm mt-7">Book a shoot</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-5">
          {bookings.map((booking) => (
            <Link
              key={booking.id}
              href={`/portal/bookings/${booking.id}`}
              className="group grid gap-5 border border-white/10 bg-charcoal p-6 transition-colors hover:border-ember/60 md:grid-cols-12 md:items-center md:p-7"
            >
              <div className="md:col-span-5">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-mist">{booking.reference}</p>
                <h2 className="display mt-2 text-[1.6rem] leading-[0.98] text-bone transition-colors group-hover:text-ember md:text-[2rem]">
                  {booking.service_name}
                </h2>
                <p className="mt-2 text-sm text-bone/60">{booking.package_name} · {booking.category}</p>
              </div>
              <div className="md:col-span-3">
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-mist">
                  {booking.status === "confirmed" || booking.status === "completed" ? "Approved date" : "Preferred date"}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-bone">
                  {formatDate(booking.scheduled_date ?? booking.preferred_date)} at {booking.scheduled_time ?? booking.preferred_time}
                </p>
                <p className="mt-1 text-xs text-bone/50">{booking.location}</p>
              </div>
              <div className="md:col-span-2">
                {booking.quoted_amount_rwf ? (
                  <>
                    <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-mist">Quote</p>
                    <p className="mt-1.5 text-sm font-semibold text-bone">{formatMoney(booking.quoted_amount_rwf, "RWF")}</p>
                  </>
                ) : (
                  <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-mist">Request sent {formatDate(booking.created_at)}</p>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
                <span className={cn("border px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.18em]", statusTone(booking.status))}>
                  {statusLabel(booking.status)}
                </span>
                <ArrowRight size={16} className="text-bone/40 transition-all group-hover:translate-x-1 group-hover:text-ember" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
