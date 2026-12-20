import Reveal from "@/components/motion/Reveal";
import { ArrowIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { socialHandle, whatsappLink } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";

/** Real public reels from the studio Instagram (@on1yshotit), shown with official Instagram embeds. */
const INSTAGRAM_REELS = [
  { code: "DgrPm_kMq4i", label: "Reel · December 2026" },
  { code: "Der8hWCOeX9", label: "Reel · October 2026" },
  { code: "DegvoVSOKko", label: "Reel · October 2026" },
];

export default function SocialStrip({ settings }: { settings: SiteSettings }) {
  const socials = [
    { label: "Instagram", handle: socialHandle(settings.instagram, "@on1yshotit"), href: settings.instagram, Icon: InstagramIcon },
    { label: "TikTok", handle: socialHandle(settings.tiktok, "@on1yshotit"), href: settings.tiktok, Icon: TikTokIcon },
  ].filter((social) => social.href);

  const instagramHandle = socialHandle(settings.instagram, "@on1yshotit");

  return (
    <section className="relative overflow-hidden bg-bone py-20 text-ink md:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5">
          <p className="font-mono text-[0.64rem] uppercase tracking-[0.32em] text-ember">On social</p>
          <h2 className="display mt-4 text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.86] text-ink">
            Follow the frame.
          </h2>
          <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-ink/70">
            New films, reels, behind-the-scenes moments and client campaigns are published first on Instagram and TikTok. Follow along, or send a message to start a project.
          </p>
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

      {settings.instagram && (
        <div className="container-x mt-16 md:mt-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink/15 pt-8">
              <div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-ember">Latest from {instagramHandle}</p>
                <h3 className="display mt-3 text-[clamp(1.7rem,3.6vw,3rem)] text-ink">Real reels. Straight from Instagram.</h3>
              </div>
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-ink/70 underline-offset-4 transition-colors hover:text-ember hover:underline"
              >
                View the full profile <ArrowIcon className="h-4 w-4" />
              </a>
            </div>
          </Reveal>

          <div className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
            {INSTAGRAM_REELS.map((reel, index) => (
              <Reveal
                key={reel.code}
                delay={index * 0.06}
                className="w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-auto sm:max-w-none"
              >
                <div className="overflow-hidden border border-ink/12 bg-white">
                  <iframe
                    src={`https://www.instagram.com/reel/${reel.code}/embed/`}
                    title={`Instagram reel by ${instagramHandle} — ${reel.label}`}
                    loading="lazy"
                    className="h-[560px] w-full border-0"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
