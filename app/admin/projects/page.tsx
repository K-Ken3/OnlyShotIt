import Link from "next/link";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteProjectAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDate } from "@/lib/format";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireStaff();
  const projects = await sql<Project>("SELECT * FROM projects ORDER BY sort_order ASC, id DESC");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Portfolio</p>
          <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">PROJECTS</h1>
        </div>
        <Link href="/admin/projects/new" className="btn-primary btn-sm">+ New project</Link>
      </div>

      {projects.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">
          No projects yet. <Link href="/admin/projects/new" className="text-ember underline">Add your first project</Link>.
        </div>
      ) : (
        <div className="mt-8 grid gap-3">
          {projects.map((project) => (
            <div key={project.id} className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-charcoal p-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="relative hidden h-16 w-24 shrink-0 overflow-hidden bg-smoke sm:block">
                  {project.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.thumbnail_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/admin/projects/${project.id}`} className="truncate text-sm font-bold text-bone hover:text-ember">{project.title}</Link>
                    {project.featured && <span className="border border-ember/40 bg-ember/10 px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ember">Featured</span>}
                    {!project.published && <span className="border border-white/20 px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-mist">Draft</span>}
                  </div>
                  <p className="mt-1 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
                    {project.category} · {project.year || "No year"} · /work/{project.slug} · order {project.sort_order}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link href={`/work/${project.slug}`} target="_blank" className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-bone/55 hover:text-bone">View ↗</Link>
                <Link href={`/admin/projects/${project.id}`} className="rounded-full border border-white/20 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/80 hover:border-ember hover:text-ember">Edit</Link>
                <DeleteButton action={deleteProjectAction} id={project.id} message={`Delete project "${project.title}"?`} />
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">Last updated {formatDate(new Date())}</p>
    </div>
  );
}
