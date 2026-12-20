import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatRwf } from "@/lib/format";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireStaff();
  const services = await sql<Service>("SELECT * FROM services ORDER BY sort_order ASC, id ASC");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">Services & pricing</p>
          <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">SERVICES</h1>
        </div>
        <Link href="/admin/services/new" className="btn-primary btn-sm">+ New service</Link>
      </div>

      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        Edit descriptions, deliverables, packages, prices, turnaround times and FAQs here. Leave a price empty to show “Price on request” or “Quoted per project” on the website.
      </p>

      {services.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">
          No services yet. <Link href="/admin/services/new" className="text-ember underline">Add your first service</Link>.
        </div>
      ) : (
        <div className="mt-8 grid gap-3">
          {services.map((service) => (
            <div key={service.id} className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-charcoal p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/services/${service.id}`} className="text-sm font-bold text-bone hover:text-ember">{service.title}</Link>
                  {!service.published && <span className="border border-white/20 px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-[0.14em] text-mist">Hidden</span>}
                </div>
                <p className="mt-1 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
                  /services/{service.slug} · {service.packages.length} package{service.packages.length === 1 ? "" : "s"} · {service.starting_price_rwf ? `from ${formatRwf(service.starting_price_rwf)}` : "quoted per project"} · order {service.sort_order}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link href={`/services/${service.slug}`} target="_blank" className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-bone/55 hover:text-bone">View ↗</Link>
                <Link href={`/admin/services/${service.id}`} className="rounded-full border border-white/20 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/80 hover:border-ember hover:text-ember">Edit</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
