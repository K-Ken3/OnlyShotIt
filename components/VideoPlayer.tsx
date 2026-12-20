"use client";

import { safeUrl } from "@/lib/video";
import type { Project } from "@/lib/types";
import { parseVideo } from "@/lib/video";

type VideoPlayerProps = {
  url: string;
  poster?: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  label?: string;
};

/** Renders a video from a file URL, YouTube or Vimeo embed. Never re-hosts third-party content. */
export default function VideoPlayer({ url, poster, className, controls = true, autoPlay = false, label = "Project film" }: VideoPlayerProps) {
  const video = parseVideo(url);
  if (!video) return null;
  const frame = className ?? "absolute inset-0 h-full w-full";

  if (video.kind === "file") {
    return (
      <video
        className={frame}
        src={safeUrl(video.embedUrl)}
        poster={poster || undefined}
        controls={controls}
        autoPlay={autoPlay}
        muted={autoPlay}
        loop={autoPlay}
        playsInline
        preload="metadata"
      />
    );
  }
  if (video.kind === "external") {
    return (
      <div className={`${frame} flex items-center justify-center bg-smoke`}>
        <a href={safeUrl(video.embedUrl)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
          Watch on the original platform ↗
        </a>
      </div>
    );
  }
  return (
    <iframe
      className={frame}
      src={video.embedUrl}
      title={label}
      loading="lazy"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}

export function ProjectPlayer({ project }: { project: Project }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {parseVideo(project.video_url) ? (
        <VideoPlayer url={project.video_url} poster={project.thumbnail_url} label={project.title} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.thumbnail_url} alt={project.title} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}
