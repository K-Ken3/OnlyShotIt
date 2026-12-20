import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import { deleteServiceAction, upsertServiceAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function AdminServiceEditPage({ params, searchParams }: PageProps) {
  await requireStaff();
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const serviceId = Number(id);
  if (!isNew && !Number.isInteger(serviceId)) notFound();
  const service = isNew ? null : await one<Service>("SELECT * FROM services WHERE id = $1", [serviceId]);
  if (!isNew && !service) notFound();

  const packagesJson = JSON.stringify(
    service?.packages?.length
      ? service.packages
      : [{ name: "Single project", priceRwf: null, priceUsd: null, summary: "Short description of the package.", includes: ["Item one", "Item two"], turnaround: "Confirmed in your quote" }],
    null,
    2,
  );
  const faqJson = JSON.stringify(service?.faq?.length ? service.faq : [{ q: "A common question?", a: "A clear answer." }], null, 2);

  return (
    <div>
      <Link href="/admin/services" className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist hover:text-bone">← All services</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">{isNew ? "New service" : `Editing service #${service?.id}`}</p>
          <h1 className="display mt-3 text-[clamp(1.9rem,4vw,3.2rem)] text-bone">{isNew ? "ADD A SERVICE" : service?.title.toUpperCase()}</h1>
        </div>
        {service && (
          <div className="flex items-center gap-3">
            <Link href={`/services/${service.slug}`} target="_blank" className="btn-ghost btn-sm">View live ↗</Link>
            <DeleteButton action={deleteServiceAction} id={service.id} message={`Delete service "${service.title}"?`} />
          </div>
        )}
      </div>

      {saved && (
        <p role="status" className="mt-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Service saved. The public pages update immediately.</p>
      )}

      <div className="mt-8 border border-white/10 bg-charcoal p-5 md:p-7">
        <StateForm action={upsertServiceAction} submitLabel={isNew ? "Create service" : "Save service"}>
          <input type="hidden" name="id" value={service?.id ?? 0} />
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="label" htmlFor="s-title">Title *</label>
              <input id="s-title" name="title" required defaultValue={service?.title ?? ""} className="field-box" placeholder="e.g. Short-form video production" />
            </div>
            <div>
              <label className="label" htmlFor="s-slug">URL slug (optional — generated from the title)</label>
              <input id="s-slug" name="slug" defaultValue={service?.slug ?? ""} className="field-box" placeholder="short-form-video-production" />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="s-tagline">Tagline</label>
              <input id="s-tagline" name="tagline" defaultValue={service?.tagline ?? ""} className="field-box" placeholder="One clear line about the service" />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="s-description">Description</label>
              <textarea id="s-description" name="description" rows={5} defaultValue={service?.description ?? ""} className="field-box resize-y" />
            </div>
            <div>
              <label className="label" htmlFor="s-deliverables">Deliverables (one per line)</label>
              <textarea id="s-deliverables" name="deliverables" rows={6} defaultValue={(service?.deliverables ?? []).join("\n")} className="field-box resize-y" placeholder={"Creative concept\nFilming day\nFinal edit"} />
            </div>
            <div>
              <label className="label" htmlFor="s-cover">Cover image URL</label>
              <textarea id="s-cover" name="cover_image" rows={2} defaultValue={service?.cover_image ?? ""} className="field-box resize-y font-mono text-xs" placeholder="/media/work-01.jpg or https://…" />
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="s-price">Starting price in RWF (leave empty if not confirmed)</label>
                  <input id="s-price" name="starting_price_rwf" type="number" min="0" step="1000" defaultValue={service?.starting_price_rwf ?? ""} className="field-box" placeholder="Empty = quoted per project" />
                </div>
                <div>
                  <label className="label" htmlFor="s-order">Order</label>
                  <input id="s-order" name="sort_order" type="number" defaultValue={service?.sort_order ?? 0} className="field-box" />
                </div>
              </div>
              <div className="mt-4">
                <label className="label" htmlFor="s-turnaround">Turnaround</label>
                <input id="s-turnaround" name="turnaround" defaultValue={service?.turnaround ?? ""} className="field-box" placeholder="e.g. Confirmed in your quote after the brief" />
              </div>
              <label className="mt-5 flex items-center gap-2.5 text-sm text-bone/80">
                <input type="checkbox" name="published" defaultChecked={service?.published ?? true} className="h-4 w-4 accent-[#ff4d00]" /> Published on the website
              </label>
            </div>
            <div>
              <label className="label" htmlFor="s-packages">Packages (JSON array)</label>
              <textarea id="s-packages" name="packages" rows={12} defaultValue={packagesJson} className="field-box resize-y font-mono text-xs" spellCheck={false} />
              <p className="mt-2 text-xs leading-relaxed text-mist">
                Each package: <code className="text-bone/70">{`{ "name", "priceRwf", "priceUsd", "summary", "includes": [], "turnaround" }`}</code>. Use <code className="text-bone/70">null</code> for prices that are not confirmed yet.
              </p>
            </div>
            <div>
              <label className="label" htmlFor="s-faq">FAQ (JSON array of {"{q, a}"})</label>
              <textarea id="s-faq" name="faq" rows={12} defaultValue={faqJson} className="field-box resize-y font-mono text-xs" spellCheck={false} />
              <p className="mt-2 text-xs leading-relaxed text-mist">Example: <code className="text-bone/70">{`[{ "q": "Do you travel?", "a": "Yes, across Rwanda." }]`}</code></p>
            </div>
          </div>
        </StateForm>
      </div>
    </div>
  );
}
