import type { Metadata } from "next";
import Link from "next/link";
import SmartImage from "@/components/SmartImage";
import Reveal, { RevealLines } from "@/components/motion/Reveal";
import { ArrowIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { formatRwf, whatsappLink } from "@/lib/format";
import { getPublishedServices } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services — Video Production, Cinematography & Content in Kigali",
  description:
    "Short-form video, commercial advertisements, brand storytelling, social media content, cinematography, photography, creative direction and content packages from O N 1 Y Creatives in Kigali, Rwanda.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services — O N 1 Y Creatives",
    description: "Video production, cinematography, photography and creative direction. Quoted per project.",
    url: "/services",
    images: ["/media/work-02.jpg"],
  },
};

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getPublishedServices(), getSiteSettings()]);
  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10 bg-ink pb-14 pt-36 md:pb-20 md:pt-48">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,rgba(255,77,0,0.16),transparent_44%)]" aria-hidden />
        <div className="container-x relative grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="kicker">Services · Kigali and beyond</p>
            </Reveal>
            <RevealLines
              className="display mt-6 text-[clamp(2.8rem,8vw,8rem)] text-bone"
              lineClassName="text-bone"
              lines={["IDEAS, DIRECTED.", "STORIES, DELIVERED."]}
              delay={0.1}
            />
          </div>
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="text-[0.98rem] leading-relaxed text-bone/70">
              Choose a service to see what is included, the packages available, and the questions clients ask most.
            </p>
            <p className="mt-4 border-l-2 border-ember pl-3 font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.2em] text-mist">
              Prices are confirmed in writing after the brief. Nothing is charged until you approve your quote.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink py-16 md:py-24">
        <div className="container-x">
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-2">
            {services.map((service, index) => (
              <Reveal key={service.id} delay={(index % 2) * 0.06}>
                <Link href={`/services/${service.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-smoke">
                    <SmartImage
                      src={service.cover_image}
                      alt={`${service.title} — O N 1 Y Creatives`}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      imgClassName="transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute left-5 top-5 font-mono text-[0.62rem] tracking-[0.26em] text-ember">{String(index + 1).padStart(2, "0")}</span>
                    <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                      <h2 className="display text-[clamp(1.7rem,3.2vw,2.8rem)] text-bone transition-colors group-hover:text-ember">{service.title}</h2>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-bone transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-black">
                        <ArrowIcon className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                      </span>
                    </div>
                  </div>
                  <p className="mt-5 text-[0.98rem] leading-relaxed text-bone/70">{service.tagline}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist">
                    <span>{service.deliverables.length} deliverables</span>
                    <span className="h-1 w-1 rounded-full bg-ember" aria-hidden />
                    <span>{service.packages.length} package{service.packages.length === 1 ? "" : "s"}</span>
                    <span className="h-1 w-1 rounded-full bg-ember" aria-hidden />
                    <span>{service.starting_price_rwf ? `From ${formatRwf(service.starting_price_rwf)}` : "Quoted per project"}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-charcoal py-16 md:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="kicker">Not sure which one fits?</p>
            <h2 className="display mt-4 text-[clamp(2rem,4.4vw,4rem)] text-bone">
              Tell us the goal. We will shape the <span className="font-serif font-normal normal-case italic text-ember">package</span>.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link href="/book" className="btn-primary">Book a shoot</Link>
            <a
              href={whatsappLink(settings.whatsapp, "Hello O N 1 Y, I need help choosing a service.")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost"
            >
              <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
