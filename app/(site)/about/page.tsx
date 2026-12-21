import type { Metadata } from "next";
import Link from "next/link";
import SmartImage from "@/components/SmartImage";
import Reveal, { ImageMask, RevealLines } from "@/components/motion/Reveal";
import Magnetic from "@/components/motion/Magnetic";
import { ArrowIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { socialHandle, whatsappLink } from "@/lib/format";
import { getPublishedServices } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "About MUGABO Chaffy — Creative Director, Kigali",
    description:
      "Meet MUGABO Chaffy (Shaffy), the Rwandan creative director and digital creator behind O N 1 Y Creatives. The philosophy, approach and production experience of the studio.",
    alternates: { canonical: "/about" },
    openGraph: { title: "About O N 1 Y Creatives — MUGABO Chaffy", description: settings.tagline, url: "/about" },
  };
}

export default async function AboutPage() {
  const [settings, services] = await Promise.all([getSiteSettings(), getPublishedServices()]);
  const bts = settings.aboutBtsImages.length ? settings.aboutBtsImages : [settings.aboutImage].filter(Boolean);
  const hasAboutImage = !!settings.aboutImage;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "MUGABO Chaffy",
    alternateName: ["Shaffy", "chaffyonly"],
    jobTitle: "Creative Director & Digital Creator",
    description: "Rwandan creative director and digital creator, founder of O N 1 Y Creatives.",
    url: `${siteUrl}/about`,
    worksFor: { "@type": "Organization", name: settings.legalName, url: siteUrl },
    sameAs: [settings.instagram, settings.tiktok, settings.youtube].filter(Boolean),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 pb-16 pt-36 md:pb-24 md:pt-48">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,77,0,0.16),transparent_42%)]" aria-hidden />
        <div className="container-x relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="kicker">About the studio · Kigali, Rwanda</p>
            </Reveal>
            <RevealLines
              className="display mt-6 text-[clamp(2.8rem,8vw,8rem)] text-bone"
              lineClassName="text-bone"
              lines={["ONE EYE.", "ONE VISION.", "ONE STORY."]}
              delay={0.1}
            />
          </div>
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="text-[1rem] leading-relaxed text-bone/70">
              O N 1 Y Creatives is the cinematic studio of Rwandan creative director and digital creator <strong className="font-semibold text-bone">MUGABO Chaffy</strong> — also known as Shaffy.
            </p>
            <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-mist">{socialHandle(settings.instagram, "@on1yshotit")} · Creative Director · Digital Creator</p>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section className="bg-ink py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
          {hasAboutImage && (
            <div className="lg:col-span-5">
              <ImageMask className="relative aspect-[4/5] w-full bg-smoke">
                <SmartImage src={settings.aboutImage} alt="O N 1 Y Creatives on set" sizes="(max-width: 1024px) 100vw, 40vw" />
              </ImageMask>
            </div>
          )}
          <div className={`flex flex-col justify-center ${hasAboutImage ? "lg:col-span-6 lg:col-start-7" : "lg:col-span-8"}`}>
            <Reveal>
              <p className="kicker">The creative journey</p>
              <h2 className="display mt-4 text-[clamp(2.1rem,4.4vw,4.2rem)] text-bone">{settings.aboutHeading}</h2>
            </Reveal>
            <div className="mt-7 space-y-5 text-[0.98rem] leading-relaxed text-bone/70 md:text-[1.04rem]">
              {(settings.aboutJourney.length ? settings.aboutJourney : settings.aboutBody).map((paragraph, index) => (
                <Reveal key={index} delay={0.05 + index * 0.05}>
                  <p>{paragraph}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <blockquote className="mt-10 border-l-2 border-ember pl-6 font-serif text-[1.6rem] italic leading-[1.3] text-bone md:text-[2rem]">
                “{settings.aboutStatement}”
              </blockquote>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="border-y border-white/10 bg-charcoal py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="kicker">Philosophy of visual storytelling</p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <p className="font-serif text-[clamp(1.8rem,3.6vw,3.2rem)] italic leading-[1.18] text-bone">
                {settings.aboutPhilosophy}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Approach */}
      <section className="bg-ink py-20 md:py-28">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="kicker">The creative approach</p>
                <h2 className="display mt-4 text-[clamp(2.1rem,4.6vw,4.4rem)] text-bone">
                  Calm process. <span className="font-serif font-normal normal-case italic text-ember">Bold</span> frames.
                </h2>
              </Reveal>
            </div>
            <Reveal className="lg:col-span-5" delay={0.08}>
              <p className="text-sm leading-relaxed text-bone/60">
                How the studio works from the first call to the final export. Each step is shaped to protect the story and the schedule.
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {settings.aboutApproach.map((step, index) => (
              <Reveal key={index} delay={index * 0.06} className="bg-ink">
                <div className="h-full p-7">
                  <span className="font-mono text-[0.62rem] tracking-[0.26em] text-ember">{String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-6 text-[1rem] leading-relaxed text-bone/80">{step}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Production experience */}
      <section className="border-t border-white/10 bg-charcoal py-20 md:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="kicker">Production experience</p>
              <h2 className="display mt-4 text-[clamp(2.1rem,4.4vw,4rem)] text-bone">
                Built for the <span className="font-serif font-normal normal-case italic text-ember">set</span>.
              </h2>
              <p className="mt-6 text-sm leading-relaxed text-bone/65">{settings.aboutExperience[0]}</p>
              {settings.aboutExperience.slice(1).map((paragraph, index) => (
                <p key={index} className="mt-4 text-sm leading-relaxed text-bone/65">{paragraph}</p>
              ))}
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic>
                  <Link href="/services" className="btn-primary">
                    Explore services <ArrowIcon className="h-4 w-4" />
                  </Link>
                </Magnetic>
                <a
                  href={whatsappLink(settings.whatsapp, "Hello Shaffy, I would like to talk about a production.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost"
                >
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <p className="label">What the studio takes on today</p>
            </Reveal>
            <div className="mt-2 border-t border-white/10">
              {services.map((service, index) => (
                <Reveal key={service.id} delay={index * 0.03} y={14}>
                  <Link href={`/services/${service.slug}`} className="group flex items-center justify-between gap-4 border-b border-white/10 py-4">
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono text-[0.6rem] tracking-[0.22em] text-ember">{String(index + 1).padStart(2, "0")}</span>
                      <span className="display text-[1.25rem] text-bone transition-colors group-hover:text-ember md:text-[1.5rem]">{service.title}</span>
                    </span>
                    <ArrowIcon className="h-4 w-4 shrink-0 -rotate-45 text-bone/50 transition-all group-hover:rotate-0 group-hover:text-ember" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Behind the scenes gallery */}
      {bts.length > 0 && (
        <section className="bg-ink py-20 md:py-28">
          <div className="container-x">
            <Reveal>
              <p className="kicker">Behind the scenes</p>
              <h2 className="display mt-4 text-[clamp(2.1rem,4.6vw,4.4rem)] text-bone">
                Between takes.
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {bts.map((image, index) => (
                <ImageMask key={`${image}-${index}`} className={`relative bg-smoke ${index === 0 ? "aspect-[4/3] sm:col-span-2 sm:aspect-[16/9]" : "aspect-[4/5] sm:aspect-[4/3]"}`} delay={index * 0.08}>
                  <SmartImage
                    src={image}
                    alt={`O N 1 Y behind the scenes ${index + 1}`}
                    sizes={index === 0 ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 1024px) 100vw, 33vw"}
                  />
                </ImageMask>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Collaborations & team */}
      <section className="border-t border-white/10 bg-charcoal py-20 md:py-28">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="kicker">Collaborations and creative team</p>
              <h2 className="display mt-4 text-[clamp(2rem,4.2vw,3.8rem)] text-bone">
                One vision, <span className="font-serif font-normal normal-case italic text-ember">many hands</span>.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-bone/65">
                O N 1 Y works with a trusted circle of collaborators — camera assistants, gaffers, stylists, sound designers, editors and colourists — assembled per project. The studio also partners with brands, artists, agencies and production houses.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.12}>
              <div className="border border-white/12 bg-ink p-8">
                <p className="kicker">Personal statement</p>
                <p className="mt-5 font-serif text-[1.5rem] italic leading-[1.35] text-bone">
                  “{settings.aboutStatement}”
                </p>
                <div className="mt-7 flex items-center gap-4 border-t border-white/10 pt-5">
                  <span className="display text-lg tracking-[0.18em] text-bone">MUGABO CHAFFY</span>
                  <span className="font-mono text-[0.56rem] uppercase tracking-[0.24em] text-mist">Shaffy — Kigali</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {settings.clientLogos.length > 0 && (
          <div className="container-x mt-14">
            <Reveal>
              <div className="flex items-end justify-between gap-6 border-b border-white/10 pb-5">
                <div>
                  <p className="kicker">Brands we’ve worked with</p>
                  <p className="mt-2 text-sm text-bone/55">Click a brand to see the work we made together.</p>
                </div>
              </div>
            </Reveal>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {settings.clientLogos.map((logo, i) => {
                const href = logo.href || `/work?q=${encodeURIComponent(logo.name)}`;
                return (
                  <Reveal key={`${logo.name}-${i}`} delay={i * 0.03}>
                    <Link
                      href={href}
                      className="group flex aspect-[4/3] items-center justify-center border border-white/10 bg-ink/60 p-5 transition-colors hover:border-ember/50 hover:bg-ink"
                      title={`View work for ${logo.name}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logo.logo}
                        alt={logo.name}
                        className="max-h-full w-auto max-w-full object-contain opacity-80 transition duration-300 group-hover:opacity-100"
                        loading="lazy"
                      />
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
