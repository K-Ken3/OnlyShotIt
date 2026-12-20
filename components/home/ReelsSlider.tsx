"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { safeUrl } from "@/lib/video";
import { cn } from "@/lib/format";
import type { Reel } from "@/lib/types";

/**
 * Video cards for the studio reels. Each card plays its own video file inline.
 * The active card sits in front, and the row slides automatically every 4 seconds.
 */
export default function ReelsSlider({ reels, note }: { reels: Reel[]; note?: string }) {
  const count = reels.length;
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
    const timer = window.setInterval(() => go(1), 4000);
    return () => window.clearInterval(timer);
  }, [count, paused, go, active]);

  if (count === 0) return null;

  return (
    <div
      className="relative mt-10 select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="Studio reels"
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
      {note && <p className="mb-6 text-center font-mono text-[0.58rem] uppercase tracking-[0.22em] text-ink/55">{note}</p>}

      <div className="relative mx-auto flex h-[480px] items-center justify-center sm:h-[520px] md:h-[560px]">
        {reels.map((reel, index) => {
          let offset = (index - active + count) % count;
          if (offset > count / 2) offset -= count;
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          const videoSrc = safeUrl(reel.video_url);
          const posterSrc = safeUrl(reel.poster_url);
          const link = safeUrl(reel.instagram_url);
          return (
            <figure
              key={reel.id}
              aria-hidden={!isActive}
              className={cn(
                "absolute left-1/2 top-1/2 w-[70vw] max-w-[260px] overflow-hidden rounded-[1.4rem] border border-ink/15 bg-ink shadow-[0_30px_70px_-24px_rgba(0,0,0,0.65)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:w-[250px] md:w-[300px] md:max-w-[300px]",
                !isActive && count > 1 && "cursor-pointer",
              )}
              style={{
                aspectRatio: "9 / 16",
                zIndex: 20 - distance,
                opacity: distance > 1 ? 0 : isActive ? 1 : 0.6,
                pointerEvents: distance > 1 ? "none" : "auto",
                transform: `translate(-50%, -50%) translateX(${offset * 58}%) scale(${isActive ? 1 : 0.84}) rotate(${offset * 7}deg)`,
                filter: isActive ? "none" : "saturate(0.65) brightness(0.7)",
              }}
              onClick={() => {
                if (!isActive) setActive(index);
              }}
            >
              {videoSrc ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  src={videoSrc}
                  poster={posterSrc || undefined}
                  controls={isActive}
                  autoPlay={isActive}
                  muted
                  loop
                  playsInline
                  preload={isActive ? "auto" : "metadata"}
                  onClick={(event) => event.stopPropagation()}
                />
              ) : posterSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={posterSrc} alt={reel.title} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 bg-[linear-gradient(160deg,#24130a_0%,#0e0e0d_46%,#070707_100%)]" aria-hidden />
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 pt-14">
                {reel.title && <p className="text-[0.78rem] font-bold uppercase tracking-[0.12em] text-bone">{reel.title}</p>}
                {reel.caption && <p className="mt-1 line-clamp-2 text-[0.72rem] leading-relaxed text-bone/75">{reel.caption}</p>}
                {isActive && link && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="pointer-events-auto mt-2 inline-block font-mono text-[0.54rem] uppercase tracking-[0.2em] text-ember underline-offset-4 hover:underline"
                  >
                    Open on Instagram ↗
                  </a>
                )}
              </div>
            </figure>
          );
        })}
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2" role="tablist" aria-label="Choose reel">
          {reels.map((reel, index) => (
            <button
              key={reel.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Reel ${index + 1} of ${count}`}
              onClick={() => setActive(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-500",
                index === active ? "w-8 bg-ember" : "w-2.5 bg-ink/25 hover:bg-ink/50",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
