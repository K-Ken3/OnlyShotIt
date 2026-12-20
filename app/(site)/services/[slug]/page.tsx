import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SmartImage from "@/components/SmartImage";
import Reveal from "@/components/motion/Reveal";
import { ArrowIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { formatRwf, whatsappLink } from "@/lib/format";
import { getPublishedServices, getServiceBySlug } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: `${service.title} — ${service.tagline}`,
    description: service.description.slice(0, 158),
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${service.title} — O N 1 Y Creatives`,
      description: service.tagline,
      url: `/services/${service.slug}`,
      images: service.cover_image ? [{ url: service.cover_image, alt: service.title }] : undefined,
    },
    twitter: { card: "summary_large_image", title: service.title, description: service.tagline },
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const [service, allServices, settings] = await Promise.all([getServiceBySlug(slug), getPublishedServices(), getSiteSettings()]);
  if (!service) notFound();
  const others = allServices.filter((item) => item.id !== service.id).slice(0, 4);
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    serviceType: service.title,
    provider: { "@type": "Organization", name: settings.legalName, url: siteUrl },
    areaServed: "Rwanda and international",
    url: `${siteUrl}/services/${service.slug}`,
    offers: service.starting_price_rwf
      ? { "@type": "Offer", priceCurrency: "RWF", price: service.starting_price_rwf, description: "Starting price. Final quote depends on the brief." }
      : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className="bg-ink pt-32 md:pt-40">
        <div className="container-x">
          <Link href="/services" className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-mist transition-colors hover:text-bone">
            ← All services
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="kicker">Service · O N 1 Y Creatives</p>
              <h1 className="display mt-4 text-[clamp(2.4rem,6vw,5.8rem)] text-bone">{service.title}</h1>
              <p className="mt-5 max-w-2xl font-serif text-[1.4rem] italic leading-snug text-bone/80 md:text-[1.7rem]">{service.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link href={`/book?service=${service.slug}`} className="btn-primary">
                Book this service <ArrowIcon className="h-4 w-4" />
              </Link>
              <a
                href={whatsappLink(settings.whatsapp, `Hello O N 1 Y, I am interested in: ${service.title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>

          {service.cover_image && (
            <Reveal className="relative mt-12 aspect-[16/8] overflow-hidden bg-smoke" y={20}>
              <SmartImage src={service.cover_image} alt={`${service.title} — O N 1 Y Creatives`} sizes="100vw" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
            </Reveal>
          )}

          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="kicker">The service</p>
              <p className="mt-5 text-[1.05rem] leading-relaxed text-bone/75 md:text-[1.12rem]">{service.description}</p>

              <div className="mt-10 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-[0.56rem] uppercase tracking-[0.22em] text-mist">Starting price</p>
                  <p className="mt-2 text-lg font-bold text-bone">{service.starting_price_rwf ? formatRwf(service.starting_price_rwf) : "Quoted per project"}</p>
                </div>
                <div>
                  <p className="font-mono text-[0.56rem] uppercase tracking-[0.22em] text-mist">Turnaround</p>
                  <p className="mt-2 text-lg font-bold text-bone">{service.turnaround || "Confirmed in your quote"}</p>
                </div>
                <div>
                  <p className="font-mono text-[0.56rem] uppercase tracking-[0.22em] text-mist">Deposit</p>
                  <p className="mt-2 text-lg font-bold text-bone">Agreed in writing before the shoot</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="border border-white/10 bg-charcoal p-7 md:p-8">
                <p className="kicker">What you receive</p>
                <ul className="mt-5 space-y-3.5">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex gap-3 text-[0.95rem] leading-relaxed text-bone/80">
                      <span className="mt-2 block h-1.5 w-1.5 shrink-0 bg-ember" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Packages */}
          {service.packages.length > 0 && (
            <section className="mt-20 border-t border-white/10 pt-12">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="kicker">Packages</p>
                  <h2 className="display mt-3 text-[clamp(1.9rem,4vw,3.4rem)] text-bone">Ways to work together</h2>
                </div>
                <p className="max-w-sm font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.2em] text-mist">
                  Package prices are confirmed in your quote. Ask for a custom quotation if none fits.
                </p>
              </div>
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                {service.packages.map((pkg, index) => (
                  <Reveal key={pkg.name} delay={index * 0.06}>
                    <div className="flex h-full flex-col justify-between border border-white/12 bg-charcoal p-7 transition-colors hover:border-ember/50 md:p-8">
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <h3 className="display text-[1.6rem] text-bone md:text-[2rem]">{pkg.name}</h3>
                          <span className="border border-white/15 px-3 py-1 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-bone/75">
                            {pkg.priceRwf ? formatRwf(pkg.priceRwf) : pkg.priceUsd ? `USD ${pkg.priceUsd}` : "Price on request"}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-bone/65">{pkg.summary}</p>
                        {pkg.includes.length > 0 && (
                          <ul className="mt-6 space-y-2.5">
                            {pkg.includes.map((item) => (
                              <li key={item} className="flex gap-3 text-sm leading-relaxed text-bone/75">
                                <span className="mt-1.5 block h-1 w-3 shrink-0 bg-ember" aria-hidden />
                                {item}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                        <span className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">{pkg.turnaround || service.turnaround || "Turnaround in quote"}</span>
                        <Link href={`/book?service=${service.slug}&package=${encodeURIComponent(pkg.name)}`} className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-ember transition-colors hover:text-bone">
                          Request this package <ArrowIcon className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
              <div className="mt-6 border border-dashed border-white/20 p-6 md:flex md:items-center md:justify-between md:gap-6">
                <p className="text-sm leading-relaxed text-bone/70">
                  Need something different? Send your brief and the studio will reply with a custom scope and quotation.
                </p>
                <Link href={`/book?service=${service.slug}&custom=1`} className="btn-ghost btn-sm mt-4 shrink-0 md:mt-0">
                  Request a custom quote
                </Link>
              </div>
            </section>
          )}

          {/* FAQ */}
          {service.faq.length > 0 && (
            <section className="mt-20 border-t border-white/10 pt-12">
              <p className="kicker">Frequently asked questions</p>
              <h2 className="display mt-3 text-[clamp(1.9rem,4vw,3.4rem)] text-bone">Good to know</h2>
              <div className="mt-8 border-t border-white/10">
                {service.faq.map((item) => (
                  <details key={item.q} className="group border-b border-white/10 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[1rem] font-semibold text-bone marker:hidden">
                      {item.q}
                      <span className="text-ember transition-transform duration-300 group-open:rotate-45" aria-hidden>＋</span>
                    </summary>
                    <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/65">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Other services */}
          {others.length > 0 && (
            <section className="mt-20 border-t border-white/10 py-16">
              <p className="kicker">Other services</p>
              <div className="mt-6 grid gap-px bg-white/10 sm:grid-cols-2">
                {others.map((item) => (
                  <Link key={item.id} href={`/services/${item.slug}`} className="group flex items-center justify-between gap-4 bg-ink px-5 py-6 transition-colors hover:bg-charcoal">
                    <span>
                      <span className="display block text-[1.35rem] text-bone transition-colors group-hover:text-ember md:text-[1.7rem]">{item.title}</span>
                      <span className="mt-1 block text-sm text-bone/55">{item.tagline}</span>
                    </span>
                    <ArrowIcon className="h-5 w-5 shrink-0 -rotate-45 text-bone/50 transition-all group-hover:rotate-0 group-hover:text-ember" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
