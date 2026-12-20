import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { ArrowIcon } from "@/components/SocialIcons";
import { formatRwf } from "@/lib/format";
import type { Service } from "@/lib/types";

export default function ServicesPreview({
  services,
  kicker = "What the studio does",
  heading = "From the first idea to the final frame.",
  body = "Every project is scoped around your goal, your audience and your budget. These are the ways we usually work with brands, artists and organisations.",
}: {
  services: Service[];
  kicker?: string;
  heading?: string;
  body?: string;
}) {
  if (!services.length) return null;
  const words = heading.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : "";
  const leadWords = words.join(" ");
  return (
    <section className="border-t border-white/10 bg-charcoal py-24 md:py-32">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="kicker">{kicker}</p>
              <h2 className="display mt-4 text-[clamp(2.2rem,5vw,4.8rem)] text-bone">
                {leadWords}{" "}
                {lastWord && <span className="font-serif font-normal normal-case italic text-ember">{lastWord}</span>}
              </h2>
            </Reveal>
          </div>
          <Reveal className="lg:col-span-5" delay={0.08}>
            <p className="text-sm leading-relaxed text-bone/65 md:text-[0.98rem]">{body}</p>
            <Link href="/services" className="mt-5 inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.26em] text-ember hover:text-bone">
              All services and packages <ArrowIcon className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        {/* Mobile / small screens: two cards per row. From md up: the numbered editorial list. */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:mt-14 md:block md:border-t md:border-white/10">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={(index % 2) * 0.05 + Math.floor(index / 2) * 0.03} y={18} className="h-full">
              <Link
                href={`/services/${service.slug}`}
                className="group flex h-full flex-col justify-between gap-4 border border-white/10 bg-ink/60 p-4 transition-colors hover:border-ember/50 hover:bg-white/[0.04] md:grid md:grid-cols-12 md:items-center md:gap-4 md:border-0 md:border-b md:border-white/10 md:bg-transparent md:p-0 md:py-7 md:hover:border-b-white/10 md:hover:bg-white/[0.03]"
              >
                <span className="flex items-center justify-between md:col-span-1 md:block">
                  <span className="font-mono text-[0.62rem] tracking-[0.24em] text-ember">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-bone transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-black md:hidden">
                    <ArrowIcon className="h-3.5 w-3.5 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                  </span>
                </span>

                <div className="md:col-span-5">
                  <h3 className="display text-[1.02rem] leading-[0.98] text-bone transition-colors group-hover:text-ember sm:text-[1.3rem] md:text-[clamp(1.35rem,2.4vw,2.2rem)]">
                    {service.title}
                  </h3>
                </div>

                <p className="hidden text-sm leading-relaxed text-bone/55 md:col-span-4 md:block">
                  {service.tagline}
                </p>

                <div className="mt-auto flex items-end justify-between gap-2 md:col-span-2 md:items-center md:justify-end md:gap-4">
                  <span className="font-mono text-[0.52rem] uppercase leading-relaxed tracking-[0.14em] text-mist sm:text-[0.58rem] sm:tracking-[0.2em]">
                    {service.starting_price_rwf ? `From ${formatRwf(service.starting_price_rwf)}` : "Quoted per project"}
                  </span>
                  <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-bone transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-black md:flex">
                    <ArrowIcon className="h-4 w-4 -rotate-45 transition-transform duration-300 group-hover:rotate-0" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
