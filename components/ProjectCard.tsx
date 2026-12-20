"use client";

import Link from "next/link";
import { useState } from "react";
import { Play } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { cn } from "@/lib/format";
import { parseVideo } from "@/lib/video";
import type { Project } from "@/lib/types";

type ProjectCardProps = {
  project: Project;
  onOpen?: (project: Project) => void;
  aspect?: string;
  index?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

export default function ProjectCard({ project, onOpen, aspect = "aspect-[16/10]", index, sizes, className, priority }: ProjectCardProps) {
  const [hover, setHover] = useState(false);
  const video = parseVideo(project.video_url);
  const fileVideo = video?.kind === "file" ? video.embedUrl : "";
  const canPreview = hover && !!fileVideo;

  const media = (
    <div className={cn("relative overflow-hidden bg-smoke", aspect)}>
      <SmartImage
        src={project.thumbnail_url}
        alt={project.title}
        sizes={sizes ?? "(max-width: 768px) 100vw, 50vw"}
        imgClassName={cn("transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]", hover && !canPreview && "scale-[1.05]")}
        priority={priority}
      />
      {canPreview && (
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={fileVideo}
          muted
          loop
          autoPlay
          playsInline
          preload="none"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/20 opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <span className="bg-black/60 px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-bone backdrop-blur-sm">
          {project.category}
        </span>
      </div>
      <div
        className={cn(
          "absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-ember text-black transition-all duration-500",
          hover ? "scale-100 opacity-100" : "scale-75 opacity-0",
        )}
        aria-hidden
      >
        <Play size={16} fill="currentColor" />
      </div>
      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
        <div>
          {index !== undefined && (
            <span className="font-mono text-[0.6rem] tracking-[0.25em] text-ember">{String(index + 1).padStart(2, "0")}</span>
          )}
          <h3 className="display mt-1 text-[clamp(1.3rem,2.2vw,2rem)] text-bone">{project.title}</h3>
          {(project.client || project.year) && (
            <p className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-bone/60">
              {project.client}{project.client && project.year ? " · " : ""}{project.year}
            </p>
          )}
        </div>
        <span className="hidden shrink-0 pb-1 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-bone/70 sm:block">
          {video ? "Play film ↗" : "View project ↗"}
        </span>
      </div>
    </div>
  );

  if (onOpen) {
    return (
      <article
        className={cn("group block", className)}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        <button type="button" onClick={() => onOpen(project)} className="block w-full text-left" aria-label={`Open ${project.title}`}>
          {media}
        </button>
      </article>
    );
  }

  return (
    <article
      className={cn("group block", className)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={`/work/${project.slug}`} className="block" aria-label={`View ${project.title}`}>
        {media}
      </Link>
    </article>
  );
}
