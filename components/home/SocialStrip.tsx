import Reveal from "@/components/motion/Reveal";
import ReelsSlider from "@/components/home/ReelsSlider";
import { ArrowIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { socialHandle, whatsappLink } from "@/lib/format";
import type { Reel, SiteSettings } from "@/lib/types";

export default function SocialStrip({ settings, reels }: { settings: SiteSettings; reels: Reel[] }) {
  const socials = [
    { label: "Instagram", handle: socialHandle(settings.instagram, "@on1yshotit"), href: settings.instagram, Icon: InstagramIcon },
    { label: "TikTok", handle: socialHandle(settings.tiktok, "@on1yshotit"), href: settings.tiktok, Icon: TikTokIcon },
  ].filter((social) => social.href);

  return (
    <section className="relative overflow-hidden bg-bone py-20 text-ink md:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5">
          <p className="font-mono text-[0.64rem] uppercase tracking-[0.32em] text-ember">{settings.homeReelsKicker}</p>
          <h2 className="display mt-4 text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.86] text-ink">
            {settings.homeReelsHeading}
          </h2>
          <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-ink/70">{settings.homeReelsBody}</p>
          <a
            href={whatsappLink(settings.whatsapp, "Hello O N 1 Y, I would like help booking a shoot.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dark mt-8"
          >
            <WhatsAppIcon className="h-4 w-4" /> Book with WhatsApp help
          </a>
        </Reveal>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="border-t border-ink/15">
            {socials.map(({ label, handle, href, Icon }) => (
              <Reveal key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 border-b border-ink/15 py-6 transition-colors hover:bg-ink hover:px-5 hover:text-bone md:py-8"
                >
                  <span className="flex items-center gap-5">
                    <Icon className="h-7 w-7 text-ember transition-transform duration-300 group-hover:scale-110" />
                    <span>
                      <span className="display block text-[clamp(1.7rem,3.6vw,3rem)]">{label}</span>
                      <span className="mt-1 block font-mono text-[0.6rem] uppercase tracking-[0.26em] opacity-55">{handle}</span>
                    </span>
                  </span>
                  <ArrowIcon className="h-6 w-6 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {reels.length > 0 && (
        <div className="container-x mt-16 md:mt-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink/15 pt-8">
              <div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-ember">{settings.reelsSectionKicker}</p>
                <h3 className="display mt-3 text-[clamp(1.7rem,3.6vw,3rem)] text-ink">{settings.reelsSectionHeading}</h3>
              </div>
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-ink/70 underline-offset-4 transition-colors hover:text-ember hover:underline"
                >
                  {settings.homeReelsLinkLabel || "Open Instagram"} <ArrowIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </Reveal>

          <ReelsSlider reels={reels} note={settings.reelsSectionNote} />
        </div>
      )}
    </section>
  );
}
