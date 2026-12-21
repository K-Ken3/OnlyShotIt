"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Rows3, Search, X } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import VideoModal from "@/components/VideoModal";
import { cn } from "@/lib/format";
import type { Project } from "@/lib/types";

const MASONRY_ASPECTS = ["aspect-[4/3]", "aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[16/11]", "aspect-[5/6]", "aspect-[4/5]", "aspect-[3/2]"];

function editorialClass(index: number): string {
  switch (index % 5) {
    case 0:
      return "md:col-span-7 aspect-[16/10]";
    case 1:
      return "md:col-span-5 md:mt-16 aspect-[4/5]";
    case 2:
      return "md:col-span-4 aspect-[3/4]";
    case 3:
      return "md:col-span-4 md:mt-10 aspect-[4/5]";
    default:
      return "md:col-span-4 md:mt-20 aspect-square";
  }
}

export default function WorkExplorer({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState<"editorial" | "masonry">("editorial");
  const [active, setActive] = useState<Project | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get("category");
    const q = params.get("q") || params.get("client");
    if (c) setCategory(c);
    if (q) setQuery(q);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/work?${qs}` : "/work");
  }, [category, query]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== "All" && project.category !== category) return false;
      if (!q) return true;
      const haystack = [project.title, project.client, project.category, project.summary, project.description, project.year, project.credits.map((c) => `${c.role} ${c.name}`).join(" ")]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, category, query]);

  const reset = () => {
    setCategory("All");
    setQuery("");
  };

  return (
    <section className="bg-ink pb-24">
      <div className="container-x">
        {/* Controls */}
        <div className="sticky top-[72px] z-30 -mx-5 border-y border-white/10 bg-ink/90 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 md:top-20 lg:-mx-12 lg:px-12">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  aria-pressed={category === item}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] transition-colors",
                    category === item
                      ? "border-ember bg-ember text-black"
                      : "border-white/15 text-bone/65 hover:border-bone/50 hover:text-bone",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <label className="relative flex-1 lg:w-64 lg:flex-none">
                <span className="sr-only">Search projects</span>
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-bone/40" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search work, client, credit…"
                  className="w-full rounded-full border border-white/15 bg-white/[0.03] py-2 pl-9 pr-8 text-sm text-bone outline-none transition-colors placeholder:text-bone/35 focus:border-ember"
                />
                {query && (
                  <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-bone/50 hover:text-bone">
                    <X size={14} />
                  </button>
                )}
              </label>
              <div className="flex shrink-0 items-center rounded-full border border-white/15 p-1" role="group" aria-label="Layout">
                <button
                  type="button"
                  onClick={() => setLayout("editorial")}
                  aria-pressed={layout === "editorial"}
                  aria-label="Editorial layout"
                  className={cn("flex h-8 w-9 items-center justify-center rounded-full transition-colors", layout === "editorial" ? "bg-bone text-black" : "text-bone/55 hover:text-bone")}
                >
                  <Rows3 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("masonry")}
                  aria-pressed={layout === "masonry"}
                  aria-label="Masonry layout"
                  className={cn("flex h-8 w-9 items-center justify-center rounded-full transition-colors", layout === "masonry" ? "bg-bone text-black" : "text-bone/55 hover:text-bone")}
                >
                  <LayoutGrid size={15} />
                </button>
              </div>
            </div>
          </div>
          <p className="mt-3 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist" aria-live="polite">
            Showing {filtered.length} of {projects.length} projects
          </p>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="mt-20 border border-white/10 bg-charcoal px-6 py-20 text-center">
            <p className="kicker">No results</p>
            <h2 className="display mt-4 text-3xl text-bone md:text-5xl">NOTHING IN THIS CUT.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-mist">
              No project matches this filter and search. Try another category or clear the search.
            </p>
            <button type="button" onClick={reset} className="btn-ghost btn-sm mt-7">
              Clear filters
            </button>
          </div>
        ) : layout === "editorial" ? (
          <div className="mt-12 grid grid-cols-1 gap-x-5 gap-y-12 md:grid-cols-12">
            {filtered.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onOpen={setActive}
                aspect={editorialClass(index)}
                sizes="(max-width: 768px) 100vw, 60vw"
                className="min-w-0"
              />
            ))}
          </div>
        ) : (
          <div className="mt-12 columns-1 gap-5 sm:columns-2 lg:columns-3">
            {filtered.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onOpen={setActive}
                aspect={MASONRY_ASPECTS[index % MASONRY_ASPECTS.length]}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="mb-5 break-inside-avoid"
              />
            ))}
          </div>
        )}
      </div>

      <VideoModal project={active} onClose={() => setActive(null)} />
    </section>
  );
}
