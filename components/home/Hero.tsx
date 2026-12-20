"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Magnetic from "@/components/motion/Magnetic";
import { ArrowIcon } from "@/components/SocialIcons";
import { parseVideo, safeUrl } from "@/lib/video";

type HeroProps = {
  kicker: string;
  lines: string[];
  intro: string;
  videoUrl: string;
  posterUrl: string;
  location: string;
  instagram: string;
  tiktok: string;
};

export default function Hero({ kicker, lines, intro, videoUrl, posterUrl, location, instagram, tiktok }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "16%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-10%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0.15]);

  const video = parseVideo(videoUrl);
  const fileVideo = video?.kind === "file" ? safeUrl(video.embedUrl) : "";
  const embedVideo =
    video && (video.kind === "youtube" || video.kind === "vimeo")
      ? `${video.embedUrl}${video.embedUrl.includes("?") ? "&" : "?"}${video.kind === "youtube" ? "mute=1&loop=1&playlist=" + (video.embedUrl.match(/embed\/([^?]+)/)?.[1] ?? "") : "background=1&muted=1"}`
      : "";

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink pt-28">
      <motion.div
        className="absolute inset-0"
        style={{ y }}
        initial={reduce ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {fileVideo ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video className="absolute inset-0 h-full w-full object-cover" src={fileVideo} poster={posterUrl || undefined} autoPlay muted loop playsInline preload="auto" />
        ) : embedVideo ? (
          <iframe
            className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
            src={embedVideo}
            title="Studio showreel background"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            aria-hidden
          />
        ) : posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={posterUrl} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/55" aria-hidden />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(7,7,7,0.72)_100%)]" aria-hidden />

      <motion.div style={{ opacity, y: contentY }} className="container-x relative z-10 pb-24 md:pb-28">
        <motion.p
          className="kicker flex items-center gap-3"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          <span className="inline-block h-px w-10 bg-ember" aria-hidden />
          {kicker}
        </motion.p>

        <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.7rem,8.6vw,8.4rem)] text-bone">
          {lines.map((line, index) => {
            const isLast = index === lines.length - 1 && lines.length > 1;
            return (
              <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.045em]">
                <motion.span
                  className={`block ${isLast ? "text-ember" : "text-bone"}`}
                  initial={reduce ? false : { y: "112%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: 0.25 + index * 0.13 }}
                >
                  {line}
                </motion.span>
              </span>
            );
          })}
        </h1>

        <motion.div
          className="mt-8 flex max-w-3xl flex-col gap-8 md:flex-row md:items-end md:justify-between"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="max-w-xl text-[0.98rem] leading-relaxed text-bone/75 md:text-[1.05rem]">{intro}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <Link href="/work" className="btn-primary">
                Explore work <ArrowIcon className="h-4 w-4" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/book" className="btn-ghost">
                Book a shoot
              </Link>
            </Magnetic>
          </div>
        </motion.div>
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
        <div className="container-x flex items-end justify-between pb-7">
          <div className="flex items-center gap-3 font-mono text-[0.58rem] uppercase tracking-[0.32em] text-bone/55">
            <span className="scroll-line block h-10 w-px bg-ember" aria-hidden />
            Scroll to explore
          </div>
          <div className="hidden font-mono text-[0.58rem] uppercase tracking-[0.3em] text-bone/55 md:block">{location.split("·")[0]}</div>
        </div>
      </div>

      {(instagram || tiktok) && (
        <div className="absolute bottom-28 right-4 z-10 hidden flex-col items-end gap-4 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-bone/55 xl:flex">
          {instagram && (
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="pointer-events-auto hover:text-ember">
              Instagram ↗
            </a>
          )}
          {tiktok && (
            <a href={tiktok} target="_blank" rel="noopener noreferrer" className="pointer-events-auto hover:text-ember">
              TikTok ↗
            </a>
          )}
        </div>
      )}
    </section>
  );
}
