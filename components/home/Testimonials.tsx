"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { cn } from "@/lib/format";
import type { Testimonial } from "@/lib/types";

/**
 * Card-slider for client testimonials: the active quote sits in front as a poster card,
 * and the previous / next cards fan out behind it on both sides.
 */
export default function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const count = testimonials.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (direction: number) => {
      if (count === 0) return;
      setActive((current) => (current + direction + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => go(1), 6500);
    return () => window.clearInterval(timer);
  }, [count, paused, go]);

  if (count === 0) return null;

  return (
    <section className="overflow-hidden border-t border-white/10 bg-ink py-20 md:py-32">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker">Client voices</p>
            <h2 className="display mt-4 max-w-3xl text-[clamp(2.1rem,5vw,4.6rem)] text-bone">
              Words from the people we <span className="font-serif font-normal normal-case italic text-ember">build</span> with.
            </h2>
          </div>
          <p className="max-w-xs font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.22em] text-mist">
            Sample placeholders — real testimonials are added by the studio in the dashboard
          </p>
        </div>

        <Reveal>
          <div
            className="relative mt-12 select-none"
            role="region"
            aria-roledescription="carousel"
            aria-label="Client testimonials"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            onTouchStart={(event) => {
              touchX.current = event.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (touchX.current === null) return;
              const delta = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
              touchX.current = null;
              if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
            }}
          >
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[78%] w-[92%] max-w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,77,0,0.20),rgba(255,77,0,0.04)_55%,transparent)] blur-2xl" aria-hidden />

            <div className="relative mx-auto flex h-[430px] items-center justify-center sm:h-[470px] md:h-[500px]">
              {testimonials.map((testimonial, index) => {
                let offset = (index - active + count) % count;
                if (offset > count / 2) offset -= count;
                const distance = Math.abs(offset);
                const isActive = offset === 0;
                const isSample = testimonial.client_name.toLowerCase().includes("sample");
                return (
                  <figure
                    key={testimonial.id}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute left-1/2 top-1/2 w-[64vw] max-w-[280px] overflow-hidden rounded-[1.4rem] border border-white/10 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-[280px] md:w-[330px] md:max-w-[330px]",
                      isActive ? "cursor-grab" : "cursor-pointer",
                    )}
                    style={{
                      aspectRatio: "3 / 4",
                      zIndex: 20 - distance,
                      opacity: distance > 1 ? 0 : isActive ? 1 : 0.62,
                      pointerEvents: distance > 1 ? "none" : "auto",
                      transform: `translate(-50%, -50%) translateX(${offset * 62}%) scale(${isActive ? 1 : 0.84}) rotate(${offset * 9}deg)`,
                      filter: isActive ? "none" : "saturate(0.65) brightness(0.72)",
                    }}
                    onClick={() => {
                      if (!isActive) setActive(index);
                    }}
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(160deg,#24130a_0%,#0e0e0d_46%,#070707_100%)]" aria-hidden />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,77,0,0.42),transparent_58%)]" aria-hidden />
                    <span className="display pointer-events-none absolute inset-x-0 top-6 text-center text-[5.2rem] leading-none text-bone/[0.07] sm:text-[6.2rem]" aria-hidden>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="relative flex h-full flex-col justify-between p-6 md:p-7">
                      <span className="font-serif text-[3.6rem] leading-[0.55] text-ember" aria-hidden>
                        “
                      </span>
                      <blockquote className="font-serif text-[1.2rem] italic leading-[1.36] text-bone md:text-[1.34rem]">
                        {testimonial.quote}
                      </blockquote>
                      <figcaption className="border-t border-white/15 pt-4">
                        <p className="text-[0.8rem] font-bold uppercase tracking-[0.1em] text-bone">{testimonial.client_name}</p>
                        {testimonial.role && (
                          <p className="mt-1 font-mono text-[0.56rem] uppercase tracking-[0.22em] text-mist">{testimonial.role}</p>
                        )}
                        {isSample && (
                          <span className="mt-3 inline-block border border-ember/40 bg-ember/10 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.2em] text-ember">
                            Sample placeholder
                          </span>
                        )}
                      </figcaption>
                    </div>
                  </figure>
                );
              })}
            </div>

            {count > 1 && (
              <div className="relative z-30 mt-6 flex items-center justify-center gap-5">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-bone transition-colors hover:border-ember hover:bg-ember hover:text-black"
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
                  {testimonials.map((testimonial, index) => (
                    <button
                      key={testimonial.id}
                      type="button"
                      role="tab"
                      aria-selected={index === active}
                      aria-label={`Testimonial ${index + 1} of ${count}`}
                      onClick={() => setActive(index)}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-500",
                        index === active ? "w-8 bg-ember" : "w-2.5 bg-white/25 hover:bg-white/50",
                      )}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next testimonial"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-bone transition-colors hover:border-ember hover:bg-ember hover:text-black"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
