import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/motion/Reveal";
import { InstagramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from "@/components/SocialIcons";
import { socialHandle, telLink, whatsappLink } from "@/lib/format";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Contact — Book a Videographer in Kigali, Rwanda",
    description: `Contact O N 1 Y Creatives in Kigali, Rwanda. Email ${settings.email}, call ${settings.phone} or message on WhatsApp to book video production, cinematography or photography.`,
    alternates: { canonical: "/contact" },
    openGraph: { title: "Contact — O N 1 Y Creatives", description: "Start a video production or photography project in Kigali, Rwanda.", url: "/contact" },
  };
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const socials = [
    { label: "Instagram", href: settings.instagram, handle: socialHandle(settings.instagram, "@on1yshotit"), Icon: InstagramIcon },
    { label: "TikTok", href: settings.tiktok, handle: socialHandle(settings.tiktok, "@on1yshotit"), Icon: TikTokIcon },
    { label: "YouTube", href: settings.youtube, handle: socialHandle(settings.youtube, "O N 1 Y"), Icon: YouTubeIcon },
  ].filter((item) => item.href);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact O N 1 Y Creatives",
    mainEntity: {
      "@type": "ProfessionalService",
      name: settings.legalName,
      email: settings.email,
      telephone: settings.phone,
      address: { "@type": "PostalAddress", addressLocality: "Kigali", addressCountry: "RW" },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="bg-ink pb-24 pt-36 md:pt-48">
        <div className="container-x">
          <Reveal>
            <p className="kicker">Contact · Kigali, Rwanda</p>
            <h1 className="display mt-5 max-w-5xl text-[clamp(2.8rem,8vw,8rem)] text-bone">
              TELL US WHAT <span className="block text-ember">YOU WANT TO SAY.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-bone/70">
              For quotes with dates, packages and references, use the booking form. For everything else — collaborations, press, questions — send a message here or reach the studio directly.
            </p>
          </Reveal>

          <div className="mt-16 grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="kicker">Direct lines</p>
                <div className="mt-6 border-t border-white/10">
                  <div className="border-b border-white/10 py-5">
                    <p className="label">Email</p>
                    <a href={`mailto:${settings.email}`} className="link-line text-lg font-semibold text-bone break-all">{settings.email}</a>
                  </div>
                  <div className="border-b border-white/10 py-5">
                    <p className="label">Phone</p>
                    <a href={telLink(settings.phone)} className="link-line text-lg font-semibold text-bone">{settings.phone}</a>
                  </div>
                  <div className="border-b border-white/10 py-5">
                    <p className="label">WhatsApp booking help</p>
                    <a
                      href={whatsappLink(settings.whatsapp, "Hello O N 1 Y, I need help with a booking.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 text-lg font-semibold text-bone transition-colors hover:text-ember"
                    >
                      <WhatsAppIcon className="h-5 w-5 text-ember" /> Chat on WhatsApp
                    </a>
                  </div>
                  <div className="border-b border-white/10 py-5">
                    <p className="label">Studio</p>
                    <p className="text-sm leading-relaxed text-bone/70">{settings.location}</p>
                  </div>
                </div>
              </Reveal>

              {socials.length > 0 && (
                <Reveal delay={0.08}>
                  <p className="label mt-10">Follow the work</p>
                  <div className="flex flex-wrap gap-3">
                    {socials.map(({ label, href, handle, Icon }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-3 border border-white/15 px-4 py-3 transition-colors hover:border-ember"
                      >
                        <Icon className="h-4 w-4 text-ember" />
                        <span className="text-sm font-semibold text-bone">{label}</span>
                        <span className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mist group-hover:text-bone">{handle}</span>
                      </a>
                    ))}
                  </div>
                </Reveal>
              )}

              <Reveal delay={0.12}>
                <div className="mt-10 border border-ember/30 bg-ember/[0.06] p-6">
                  <p className="kicker">Ready to book?</p>
                  <p className="mt-3 text-sm leading-relaxed text-bone/70">
                    The booking form walks through service, package, date, time and location step by step — and you can follow every update in your client workspace.
                  </p>
                  <Link href="/book" className="btn-primary btn-sm mt-5">Open the booking form</Link>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <Reveal delay={0.05}>
                <div className="border border-white/10 bg-charcoal p-7 md:p-10">
                  <p className="kicker">Send a message</p>
                  <h2 className="display mt-3 text-3xl text-bone md:text-4xl">Start a conversation.</h2>
                  <div className="mt-8">
                    <ContactForm />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
