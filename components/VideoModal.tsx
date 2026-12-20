"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";
import { parseVideo } from "@/lib/video";
import type { Project } from "@/lib/types";

type VideoModalProps = {
  project: Project | null;
  onClose: () => void;
};

export default function VideoModal({ project, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} — video player`}
        >
          <motion.div
            className="relative w-full max-w-6xl"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-6">
              <div>
                <p className="kicker">{project.category}{project.year ? ` · ${project.year}` : ""}</p>
                <h2 className="display mt-2 text-2xl text-bone md:text-4xl">{project.title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                autoFocus
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 text-bone transition-colors hover:border-ember hover:text-ember"
                aria-label="Close video"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative aspect-video w-full overflow-hidden bg-black shadow-2xl">
              {parseVideo(project.video_url) ? (
                <VideoPlayer url={project.video_url} poster={project.thumbnail_url} label={project.title} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={project.thumbnail_url} alt={project.title} className="h-full w-full object-cover" />
              )}
            </div>

            <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-mist">{project.summary}</p>
              <Link href={`/work/${project.slug}`} className="btn-ghost btn-sm shrink-0" onClick={onClose}>
                View full project
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
