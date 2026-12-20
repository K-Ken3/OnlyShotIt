"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProjectCard from "@/components/ProjectCard";
import VideoModal from "@/components/VideoModal";
import { ArrowIcon } from "@/components/SocialIcons";
import type { Project } from "@/lib/types";

export default function FeaturedWork({ projects, kicker = "Featured work", heading = "Films that stay with you.", note = "New work is added from the studio dashboard." }: { projects: Project[]; kicker?: string; heading?: string; note?: string }) {
  const words = heading.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : "";
  const leadWords = words.join(" ");
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Project | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      try {
        const gsapModule = await import("gsap");
        const scrollTriggerModule = await import("gsap/ScrollTrigger");
        if (cancelled) return;
        const gsap = gsapModule.gsap ?? gsapModule.default;
        const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
          const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 48);
          const tween = gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
              anticipatePin: 1,
            },
          });
          return () => {
            tween.kill();
          };
        });
        cleanup = () => mm.revert();
        const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 600);
        cleanup = () => {
          window.clearTimeout(refreshTimer);
          mm.revert();
        };
      } catch {
        // If GSAP fails to load, the gallery stays as a normal horizontal scroll row.
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [projects.length]);

  if (!projects.length) return null;

  return (
    <section ref={sectionRef} className="relative overflow-hidden border-t border-white/10 bg-ink py-20 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="container-x flex flex-wrap items-end justify-between gap-6 pb-10 lg:pt-24">
        <div>
          <p className="kicker">{kicker}</p>
          <h2 className="display mt-4 text-[clamp(2.2rem,5.2vw,4.8rem)] text-bone">
            {leadWords}{" "}
            {lastWord && <span className="font-serif font-normal normal-case italic text-ember">{lastWord}</span>}
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <Link href="/work" className="btn-ghost btn-sm">
            All projects <ArrowIcon className="h-4 w-4" />
          </Link>
          {note && <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-mist">{note}</p>}
        </div>
      </div>

      <div className="no-scrollbar w-full overflow-x-auto lg:overflow-visible">
        <div ref={trackRef} className="flex w-max snap-x snap-mandatory gap-5 px-5 pb-3 sm:px-8 md:gap-7 lg:px-12">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onOpen={setActive}
              aspect="aspect-[4/5]"
              sizes="(max-width: 1024px) 80vw, 34vw"
              className="w-[78vw] max-w-[480px] shrink-0 snap-start sm:w-[400px] lg:w-[30vw] lg:min-w-[340px] lg:max-w-[440px]"
            />
          ))}
          <Link
            href="/work"
            className="group flex w-[70vw] max-w-[380px] shrink-0 snap-start flex-col justify-between border border-white/12 bg-charcoal p-7 transition-colors hover:border-ember lg:w-[24vw] lg:min-w-[300px]"
          >
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-ember">The full archive</span>
            <span className="display text-[clamp(1.8rem,3vw,2.8rem)] text-bone transition-colors group-hover:text-ember">
              See every project
            </span>
            <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-bone/70">
              Open portfolio <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </div>

      <VideoModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}
