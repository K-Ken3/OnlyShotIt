import Link from "next/link";
import type { ClientLogo } from "@/lib/types";

type Props =
  | { items: string[]; logos?: never }
  | { logos: ClientLogo[]; items?: never };

export default function Marquee(props: Props) {
  if ("logos" in props && props.logos) {
    const logos = props.logos.filter((l) => l.logo);
    if (logos.length === 0) return null;
    const row = [...logos, ...logos];
    return (
      <div className="overflow-hidden border-y border-white/10 bg-charcoal py-5">
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
          {row.map((logo, index) => {
            const href = logo.href || `/work?q=${encodeURIComponent(logo.name)}`;
            return (
              <Link
                key={`${logo.name}-${index}`}
                href={href}
                className="group flex items-center gap-10"
                title={`View work for ${logo.name}`}
                aria-label={`View work for ${logo.name}`}
              >
                <span className="flex h-12 items-center justify-center rounded-sm bg-white/90 px-3 py-2 md:h-14">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo.logo}
                    alt={logo.name}
                    className="h-8 w-auto max-w-[140px] object-contain transition duration-300 group-hover:scale-[1.03] md:h-9"
                    loading="lazy"
                  />
                </span>
                <span className="text-ember/70" aria-hidden>✦</span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  const items = props.items ?? [];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-white/10 bg-charcoal py-4" aria-hidden>
      <div className="marquee-track flex w-max items-center gap-9 whitespace-nowrap">
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-9 font-mono text-[0.64rem] uppercase tracking-[0.3em] text-bone/55">
            {item}
            <span className="text-ember">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
