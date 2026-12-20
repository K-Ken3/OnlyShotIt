import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import { deleteProjectAction, upsertProjectAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

const CATEGORY_SUGGESTIONS = ["Commercial", "Brand Campaign", "Music Video", "Social Reel", "Fashion & Lifestyle", "Documentary", "Event", "Behind the Scenes", "Photography"];

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function AdminProjectEditPage({ params, searchParams }: PageProps) {
  await requireStaff();
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const projectId = Number(id);
  if (!isNew && !Number.isInteger(projectId)) notFound();
  const project = isNew ? null : await one<Project>("SELECT * FROM projects WHERE id = $1", [projectId]);
  if (!isNew && !project) notFound();

  const creditsJson = JSON.stringify(
    project?.credits?.length ? project.credits : [{ role: "Director", name: "MUGABO Chaffy" }, { role: "Cinematography", name: "MUGABO Chaffy" }],
    null,
    2,
  );

  return (
    <div>
      <Link href="/admin/projects" className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist hover:text-bone">← All projects</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">{isNew ? "New project" : `Editing project #${project?.id}`}</p>
          <h1 className="display mt-3 text-[clamp(1.9rem,4vw,3.2rem)] text-bone">{isNew ? "ADD A PROJECT" : project?.title.toUpperCase()}</h1>
        </div>
        {project && (
          <div className="flex items-center gap-3">
            <Link href={`/work/${project.slug}`} target="_blank" className="btn-ghost btn-sm">View live ↗</Link>
            <DeleteButton action={deleteProjectAction} id={project.id} message={`Delete project "${project.title}"?`} />
          </div>
        )}
      </div>

      {saved && (
        <p role="status" className="mt-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Project saved. The public portfolio updates immediately.</p>
      )}

      <div className="mt-8 border border-white/10 bg-charcoal p-5 md:p-7">
        <StateForm action={upsertProjectAction} submitLabel={isNew ? "Create project" : "Save project"}>
          <input type="hidden" name="id" value={project?.id ?? 0} />
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-title">Title *</label>
              <input id="p-title" name="title" required defaultValue={project?.title ?? ""} className="field-box" placeholder="Project title" />
            </div>
            <div>
              <label className="label" htmlFor="p-slug">URL slug (optional — generated from the title)</label>
              <input id="p-slug" name="slug" defaultValue={project?.slug ?? ""} className="field-box" placeholder="my-project" />
            </div>
            <div>
              <label className="label" htmlFor="p-category">Category *</label>
              <input id="p-category" name="category" required list="category-list" defaultValue={project?.category ?? ""} className="field-box" placeholder="Commercial" />
              <datalist id="category-list">
                {CATEGORY_SUGGESTIONS.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="p-client">Client</label>
                <input id="p-client" name="client" defaultValue={project?.client ?? ""} className="field-box" placeholder="Client or “Self-initiated”" />
              </div>
              <div>
                <label className="label" htmlFor="p-year">Year</label>
                <input id="p-year" name="year" defaultValue={project?.year ?? ""} className="field-box" placeholder="2026" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="p-summary">Short summary (shown on cards and in search results)</label>
              <textarea id="p-summary" name="summary" rows={2} defaultValue={project?.summary ?? ""} className="field-box resize-y" />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="p-description">Description (blank line between paragraphs)</label>
              <textarea id="p-description" name="description" rows={7} defaultValue={project?.description ?? ""} className="field-box resize-y" />
            </div>
            <div>
              <label className="label" htmlFor="p-video">Video URL (YouTube, Vimeo or direct .mp4)</label>
              <input id="p-video" name="video_url" defaultValue={project?.video_url ?? ""} className="field-box" placeholder="https://www.youtube.com/watch?v=… or https://…/film.mp4" />
              <p className="mt-2 text-xs text-mist">Videos stream from their original host. Do not upload other people&apos;s content unless you own it or have permission.</p>
            </div>
            <div>
              <label className="label" htmlFor="p-thumb">Thumbnail image URL</label>
              <input id="p-thumb" name="thumbnail_url" defaultValue={project?.thumbnail_url ?? ""} className="field-box" placeholder="/media/work-01.jpg or https://res.cloudinary.com/…" />
            </div>
            <div>
              <label className="label" htmlFor="p-gallery">Gallery image URLs (one per line)</label>
              <textarea id="p-gallery" name="gallery" rows={4} defaultValue={(project?.gallery ?? []).join("\n")} className="field-box resize-y font-mono text-xs" placeholder={"/media/still-1.jpg\n/media/still-2.jpg"} />
            </div>
            <div>
              <label className="label" htmlFor="p-credits">Credits (JSON list of {"{role, name}"})</label>
              <textarea id="p-credits" name="credits" rows={4} defaultValue={creditsJson} className="field-box resize-y font-mono text-xs" spellCheck={false} />
            </div>
            <div className="flex flex-wrap items-center gap-6 md:col-span-2">
              <label className="flex items-center gap-2.5 text-sm text-bone/80">
                <input type="checkbox" name="featured" defaultChecked={project?.featured ?? false} className="h-4 w-4 accent-[#ff4d00]" /> Featured on the homepage
              </label>
              <label className="flex items-center gap-2.5 text-sm text-bone/80">
                <input type="checkbox" name="published" defaultChecked={project?.published ?? true} className="h-4 w-4 accent-[#ff4d00]" /> Published on the website
              </label>
              <div className="flex items-center gap-3">
                <label className="label !mb-0" htmlFor="p-order">Order</label>
                <input id="p-order" name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} className="field-box !w-24" />
              </div>
            </div>
          </div>
        </StateForm>
      </div>
    </div>
  );
}
