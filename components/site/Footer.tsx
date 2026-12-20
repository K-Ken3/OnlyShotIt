import Link from "next/link";
import { InstagramIcon, TikTokIcon, WhatsAppIcon, YouTubeIcon } from "@/components/SocialIcons";
import { whatsappLink } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";

export default function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.tiktok, label: "TikTok", Icon: TikTokIcon },
    { href: settings.youtube, label: "YouTube", Icon: YouTubeIcon },
  ].filter((s) => s.href);

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-charcoal">
      <div className="container-x pb-10 pt-20 md:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker">Let&apos;s make something that moves</p>
            <p className="mt-5 max-w-md font-serif text-[1.7rem] italic leading-[1.25] text-bone md:text-[2rem]">
              {settings.bookingCtaHeading}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn-primary">
                Book a shoot
              </Link>
              <a
                href={whatsappLink(settings.whatsapp, "Hello O N 1 Y, I would like to talk about a project.")}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="label">Explore</p>
              <ul className="space-y-3 text-sm text-bone/75">
                <li><Link className="link-line hover:text-bone" href="/work">Work</Link></li>
                <li><Link className="link-line hover:text-bone" href="/services">Services</Link></li>
                <li><Link className="link-line hover:text-bone" href="/about">About Shaffy</Link></li>
                <li><Link className="link-line hover:text-bone" href="/book">Booking</Link></li>
              </ul>
            </div>
            <div>
              <p className="label">Contact</p>
              <ul className="space-y-3 text-sm text-bone/75">
                <li><a className="link-line hover:text-bone" href={`mailto:${settings.email}`}>{settings.email}</a></li>
                <li><a className="link-line hover:text-bone" href={`tel:${settings.phone.replace(/\s+/g, "")}`}>{settings.phone}</a></li>
                <li className="text-mist">{settings.location}</li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="label">Follow</p>
              <ul className="space-y-3 text-sm text-bone/75">
                {socials.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-bone">
                      <Icon className="h-4 w-4 text-ember" /> {label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist">
                <Link href="/login" className="block hover:text-bone">Client workspace</Link>
                <Link href="/admin" className="block hover:text-bone">Studio admin</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 select-none overflow-hidden" aria-hidden>
          <p className="display whitespace-nowrap text-[clamp(4.5rem,17.5vw,17rem)] leading-[0.8] text-transparent" style={{ WebkitTextStroke: "1px rgba(243,240,234,0.16)" }}>
            O N 1 Y™
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mist md:flex-row md:items-center md:justify-between">
          <p>© {year} {settings.legalName}. All rights reserved.</p>
          <p>Directed in Kigali, Rwanda · Available worldwide</p>
        </div>
      </div>
    </footer>
  );
}
