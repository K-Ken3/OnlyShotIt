import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { WhatsAppIcon } from "@/components/SocialIcons";
import { statusLabel } from "@/lib/booking";
import { formatDate, whatsappLink } from "@/lib/format";
import { getBookingByReference } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Request received",
  robots: { index: false, follow: false },
};

type PageProps = { searchParams: Promise<{ ref?: string }> };

export default async function BookingSuccessPage({ searchParams }: PageProps) {
  const { ref } = await searchParams;
  const [settings, booking] = await Promise.all([
    getSiteSettings(),
    ref ? getBookingByReference(ref.slice(0, 40)) : Promise.resolve(null),
  ]);

  return (
    <section className="flex min-h-[80vh] items-center bg-ink pb-24 pt-36 md:pt-44">
      <div className="container-x">
        <Reveal>
          <p className="kicker">Booking request · Not confirmed yet</p>
          <h1 className="display mt-5 max-w-4xl text-[clamp(2.6rem,7vw,6.6rem)] text-bone">
            YOUR REQUEST IS <span className="block text-ember">IN REVIEW.</span>
          </h1>
        </Reveal>

        {booking ? (
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7" delay={0.08}>
              <div className="border border-white/10 bg-charcoal p-7 md:p-9">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="label">Booking reference</p>
                    <p className="font-mono text-xl font-medium tracking-[0.12em] text-bone">{booking.reference}</p>
                  </div>
                  <span className="border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-amber-200">
                    {statusLabel(booking.status)}
                  </span>
                </div>
                <dl className="mt-5 grid gap-x-8 gap-y-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="label">Service</dt>
                    <dd className="text-bone">{booking.service_name}</dd>
                  </div>
                  <div>
                    <dt className="label">Package</dt>
                    <dd className="text-bone">{booking.package_name}</dd>
                  </div>
                  <div>
                    <dt className="label">Preferred date</dt>
                    <dd className="text-bone">{formatDate(booking.preferred_date)} at {booking.preferred_time}</dd>
                  </div>
                  <div>
                    <dt className="label">Location</dt>
                    <dd className="text-bone">{booking.location}</dd>
                  </div>
                </dl>
                <p className="mt-6 border-t border-white/10 pt-5 text-sm leading-relaxed text-bone/65">
                  A copy of this request was sent to your email. The studio reviews it and replies with availability, a scope and a written quote. Your booking becomes confirmed only after the studio approves it and you receive a confirmation email.
                </p>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-5" delay={0.14}>
              <p className="kicker">What happens now</p>
              <ol className="mt-5 space-y-4">
                {[
                  ["01", "The studio reviews your brief and checks the calendar."],
                  ["02", "You receive a confirmation, a proposal for another time, or a clear answer."],
                  ["03", "After approval, a deposit of the agreed amount confirms the shoot."],
                  ["04", "Track everything in your client workspace: status, previews, files and receipts."],
                ].map(([number, text]) => (
                  <li key={number} className="flex gap-4 border-b border-white/10 pb-4 text-sm leading-relaxed text-bone/70">
                    <span className="font-mono text-[0.6rem] tracking-[0.22em] text-ember">{number}</span>
                    {text}
                  </li>
                ))}
              </ol>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/portal" className="btn-primary">Open client workspace</Link>
                <a
                  href={whatsappLink(settings.whatsapp, `Hello O N 1 Y, I just sent booking request ${booking.reference}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp the studio
                </a>
              </div>
              <p className="mt-5 text-xs leading-relaxed text-mist">
                The workspace uses the email you booked with. Sign in or create a client account with the same email to see this booking.
              </p>
            </Reveal>
          </div>
        ) : (
          <Reveal className="mt-10 max-w-xl" delay={0.08}>
            <p className="text-[1rem] leading-relaxed text-bone/70">
              We could not find a booking with that reference. If you just sent a request, check your email for the reference and confirmation. If you need help, message the studio on WhatsApp or send a message from the contact page.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary">Start a new request</Link>
              <Link href="/contact" className="btn-ghost">Contact the studio</Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
