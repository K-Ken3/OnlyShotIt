import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import Magnetic from "@/components/motion/Magnetic";
import { ArrowIcon } from "@/components/SocialIcons";
import type { SiteSettings } from "@/lib/types";

const STEPS = [
  ["01", "Tell us the idea", "Choose a service, a package or a custom quote."],
  ["02", "Get a clear quote", "The studio reviews availability and replies with a plan."],
  ["03", "Approve and confirm", "Nothing is confirmed until you and the studio agree."],
  ["04", "We shoot. You publish.", "Production, edit, colour and delivery in one flow."],
];

export default function BookingCta({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-ink py-24 md:py-36">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(255,77,0,0.2),transparent_46%)]"
        aria-hidden
      />
      <div className="container-x relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="kicker">{settings.homeCtaKicker}</p>
            <h2 className="display mt-5 text-[clamp(2.6rem,6.4vw,6.4rem)] text-bone">
              {settings.bookingCtaHeading.split(" ").slice(0, 3).join(" ")}{" "}
              <span className="block text-ember">{settings.bookingCtaHeading.split(" ").slice(3).join(" ")}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="mt-7 max-w-xl text-[1rem] leading-relaxed text-bone/70">{settings.bookingCtaBody}</p>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link href="/book" className="btn-primary px-9 py-4 text-[0.74rem]">
                  Book a shoot <ArrowIcon className="h-4 w-4" />
                </Link>
              </Magnetic>
              <Link href="/services" className="btn-ghost">
                See services first
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <div className="border-t border-white/10">
            {STEPS.map(([number, title, body], index) => (
              <Reveal key={number} delay={0.05 + index * 0.06} y={18}>
                <div className="flex gap-5 border-b border-white/10 py-5">
                  <span className="font-mono text-[0.62rem] tracking-[0.24em] text-ember">{number}</span>
                  <div>
                    <p className="text-[0.95rem] font-bold uppercase tracking-[0.06em] text-bone">{title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-bone/55">{body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
