import StateForm from "@/components/admin/StateForm";
import DeleteButton from "@/components/admin/DeleteButton";
import { deleteTestimonialAction, upsertTestimonialAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { Testimonial } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ saved?: string }> };

export default async function AdminTestimonialsPage({ searchParams }: PageProps) {
  await requireStaff();
  const { saved } = await searchParams;
  const testimonials = await sql<Testimonial>("SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC");

  return (
    <div>
      <p className="kicker">Social proof</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">TESTIMONIALS</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        Add real client quotes after each project. Published testimonials appear on the homepage. Only publish words that a real client actually said — delete the seeded sample placeholders when you add real ones.
      </p>

      {saved && (
        <p role="status" className="mt-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Testimonial saved.</p>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          {testimonials.length === 0 && (
            <p className="border border-dashed border-white/15 px-6 py-12 text-center text-sm text-mist">No testimonials yet.</p>
          )}
          {testimonials.map((testimonial) => (
            <details key={testimonial.id} className="group border border-white/10 bg-charcoal">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-bone">{testimonial.client_name}</span>
                  <span className="mt-0.5 block truncate text-xs text-mist">{testimonial.role || "No role"} · {testimonial.published ? "Published" : "Hidden"} · {testimonial.quote}</span>
                </span>
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember group-open:hidden">Edit</span>
                <span className="hidden font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember group-open:inline">Close</span>
              </summary>
              <div className="border-t border-white/10 px-5 py-5">
                <StateForm action={upsertTestimonialAction} submitLabel="Update testimonial">
                  <input type="hidden" name="id" value={testimonial.id} />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor={`t-name-${testimonial.id}`}>Client name *</label>
                      <input id={`t-name-${testimonial.id}`} name="client_name" required defaultValue={testimonial.client_name} className="field-box" />
                    </div>
                    <div>
                      <label className="label" htmlFor={`t-role-${testimonial.id}`}>Role / company</label>
                      <input id={`t-role-${testimonial.id}`} name="role" defaultValue={testimonial.role} className="field-box" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor={`t-quote-${testimonial.id}`}>Quote *</label>
                      <textarea id={`t-quote-${testimonial.id}`} name="quote" rows={4} required defaultValue={testimonial.quote} className="field-box resize-y" />
                    </div>
                    <div className="flex items-center gap-6">
                      <label className="flex items-center gap-2.5 text-sm text-bone/80">
                        <input type="checkbox" name="published" defaultChecked={testimonial.published} className="h-4 w-4 accent-[#ff4d00]" /> Published
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="label !mb-0" htmlFor={`t-order-${testimonial.id}`}>Order</label>
                        <input id={`t-order-${testimonial.id}`} name="sort_order" type="number" defaultValue={testimonial.sort_order} className="field-box !w-20" />
                      </div>
                    </div>
                  </div>
                </StateForm>
                <div className="mt-4">
                  <DeleteButton action={deleteTestimonialAction} id={testimonial.id} message={`Delete the testimonial from "${testimonial.client_name}"?`} />
                </div>
              </div>
            </details>
          ))}
        </div>

        <div className="xl:col-span-5">
          <div className="border border-white/10 bg-charcoal p-5 md:p-6 xl:sticky xl:top-8">
            <p className="kicker">Add a testimonial</p>
            <div className="mt-5">
              <StateForm action={upsertTestimonialAction} submitLabel="Add testimonial">
                <input type="hidden" name="id" value={0} />
                <div className="space-y-5">
                  <div>
                    <label className="label" htmlFor="new-t-name">Client name *</label>
                    <input id="new-t-name" name="client_name" required className="field-box" placeholder="Real client or company name" />
                  </div>
                  <div>
                    <label className="label" htmlFor="new-t-role">Role / company</label>
                    <input id="new-t-role" name="role" className="field-box" placeholder="Founder, Brand X" />
                  </div>
                  <div>
                    <label className="label" htmlFor="new-t-quote">Quote *</label>
                    <textarea id="new-t-quote" name="quote" rows={4} required className="field-box resize-y" placeholder="What the client said, in their own words." />
                  </div>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2.5 text-sm text-bone/80">
                      <input type="checkbox" name="published" defaultChecked className="h-4 w-4 accent-[#ff4d00]" /> Published
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="label !mb-0" htmlFor="new-t-order">Order</label>
                      <input id="new-t-order" name="sort_order" type="number" defaultValue={testimonials.length} className="field-box !w-20" />
                    </div>
                  </div>
                </div>
              </StateForm>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
