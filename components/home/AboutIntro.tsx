import Link from "next/link";
import SmartImage from "@/components/SmartImage";
import Reveal, { ImageMask } from "@/components/motion/Reveal";
import { ArrowIcon } from "@/components/SocialIcons";
import type { SiteSettings } from "@/lib/types";

export default function AboutIntro({ settings }: { settings: SiteSettings }) {
  return (
    <section className="relative bg-ink py-24 md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <ImageMask className="relative aspect-[4/5] w-full bg-smoke">
            <SmartImage
              src={settings.aboutImage}
              alt="Behind the scenes of an O N 1 Y production in Kigali (sample image)"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </ImageMask>
          <p className="mt-3 font-mono text-[0.56rem] uppercase tracking-[0.24em] text-mist">
            Sample image — replace with a real portrait of Shaffy in the dashboard
          </p>
        </div>

        <div className="flex flex-col justify-center lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="kicker">The studio</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="display mt-5 text-[clamp(2.2rem,4.8vw,4.6rem)] text-bone">
              {settings.aboutHeading}
            </h2>
          </Reveal>
          <div className="mt-8 space-y-5 text-[0.98rem] leading-relaxed text-bone/70 md:text-[1.04rem]">
            {settings.aboutBody.map((paragraph, index) => (
              <Reveal key={index} delay={0.08 + index * 0.06}>
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.18}>
            <blockquote className="mt-10 border-l-2 border-ember pl-6 font-serif text-[1.55rem] italic leading-[1.3] text-bone md:text-[1.9rem]">
              “{settings.aboutStatement}”
            </blockquote>
          </Reveal>

          <Reveal delay={0.22}>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link href="/about" className="btn-ghost">
                Meet Shaffy <ArrowIcon className="h-4 w-4" />
              </Link>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.26em] text-mist">
                Director · Cinematographer · Creative Director
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
