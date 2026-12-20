import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import UploadField from "@/components/admin/UploadField";
import { deleteReelAction, upsertReelAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import type { Reel } from "@/lib/types";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<{ saved?: string }> };

export default async function AdminReelsPage({ searchParams }: PageProps) {
  await requireStaff();
  const { saved } = await searchParams;
  const reels = await sql<Reel>("SELECT * FROM reels ORDER BY sort_order ASC, id ASC");

  return (
    <div>
      <p className="kicker">Homepage video cards</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">REELS</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        These cards play your reels directly on the website. Upload the video (MP4) and an image for the cover, then save.
        Published cards slide automatically every 4 seconds. Videos and images are stored on Cloudinary, so they stay online on Vercel.
      </p>

      {saved && (
        <p role="status" className="mt-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">Reel saved. The homepage updates immediately.</p>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          {reels.length === 0 && (
            <p className="border border-dashed border-white/15 px-6 py-12 text-center text-sm text-mist">No reels yet. Add your first one →</p>
          )}
          {reels.map((reel) => (
            <details key={reel.id} className="group border border-white/10 bg-charcoal">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span className="flex min-w-0 items-center gap-4">
                  <span className="block h-16 w-12 shrink-0 overflow-hidden border border-white/10 bg-ink">
                    {reel.poster_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={reel.poster_url} alt="" className="h-full w-full object-cover" />
                    ) : reel.video_url ? (
                      <video src={reel.video_url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-bone">{reel.title || "Reel"}</span>
                    <span className="mt-0.5 block truncate text-xs text-mist">
                      {reel.published ? "Published" : "Hidden"} · {reel.video_url ? "Video ready" : "No video yet"}
                    </span>
                  </span>
                </span>
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember group-open:hidden">Edit</span>
                <span className="hidden font-mono text-[0.55rem] uppercase tracking-[0.16em] text-ember group-open:inline">Close</span>
              </summary>
              <div className="border-t border-white/10 px-5 py-5">
                <StateForm action={upsertReelAction} submitLabel="Update reel">
                  <input type="hidden" name="id" value={reel.id} />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor={`r-title-${reel.id}`}>Title</label>
                      <input id={`r-title-${reel.id}`} name="title" defaultValue={reel.title} className="field-box" />
                    </div>
                    <div>
                      <label className="label" htmlFor={`r-insta-${reel.id}`}>Link (optional)</label>
                      <input id={`r-insta-${reel.id}`} name="instagram_url" defaultValue={reel.instagram_url} className="field-box" placeholder="https://www.instagram.com/reel/…" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor={`r-caption-${reel.id}`}>Caption</label>
                      <textarea id={`r-caption-${reel.id}`} name="caption" rows={2} defaultValue={reel.caption} className="field-box resize-y" />
                    </div>
                    <UploadField id={`r-video-${reel.id}`} name="video_url" label="Video file" defaultValue={reel.video_url} kind="video" folder="on1y/reels" placeholder="https://res.cloudinary.com/…/reel.mp4" hint="MP4, WEBM or MOV. Plays inline on the card." />
                    <UploadField id={`r-poster-${reel.id}`} name="poster_url" label="Cover image" defaultValue={reel.poster_url} kind="image" folder="on1y/reels" placeholder="https://res.cloudinary.com/…/cover.jpg" hint="Shown before the video plays (a vertical frame works best)." />
                    <div className="flex items-center gap-6 sm:col-span-2">
                      <label className="flex items-center gap-2.5 text-sm text-bone/80">
                        <input type="checkbox" name="published" defaultChecked={reel.published} className="h-4 w-4 accent-[#ff4d00]" /> Published
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="label !mb-0" htmlFor={`r-order-${reel.id}`}>Order</label>
                        <input id={`r-order-${reel.id}`} name="sort_order" type="number" defaultValue={reel.sort_order} className="field-box !w-20" />
                      </div>
                    </div>
                  </div>
                </StateForm>
                <div className="mt-4">
                  <DeleteButton action={deleteReelAction} id={reel.id} message={`Delete the reel "${reel.title || "Reel"}"?`} />
                </div>
              </div>
            </details>
          ))}
        </div>

        <div className="xl:col-span-5">
          <div className="border border-white/10 bg-charcoal p-5 md:p-6 xl:sticky xl:top-8">
            <p className="kicker">Add a reel</p>
            <div className="mt-5">
              <StateForm action={upsertReelAction} submitLabel="Add reel">
                <input type="hidden" name="id" value={0} />
                <div className="space-y-5">
                  <div>
                    <label className="label" htmlFor="new-r-title">Title</label>
                    <input id="new-r-title" name="title" className="field-box" placeholder="Short title for this reel" />
                  </div>
                  <div>
                    <label className="label" htmlFor="new-r-caption">Caption</label>
                    <textarea id="new-r-caption" name="caption" rows={2} className="field-box resize-y" placeholder="One line under the video" />
                  </div>
                  <UploadField id="new-r-video" name="video_url" label="Video file" kind="video" folder="on1y/reels" hint="Upload the reel from Instagram (MP4). It plays in a card on the homepage." />
                  <UploadField id="new-r-poster" name="poster_url" label="Cover image" kind="image" folder="on1y/reels" hint="Optional. A clear vertical frame from the video." />
                  <div>
                    <label className="label" htmlFor="new-r-insta">Link (optional)</label>
                    <input id="new-r-insta" name="instagram_url" className="field-box" placeholder="https://www.instagram.com/reel/…" />
                  </div>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2.5 text-sm text-bone/80">
                      <input type="checkbox" name="published" defaultChecked className="h-4 w-4 accent-[#ff4d00]" /> Published
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="label !mb-0" htmlFor="new-r-order">Order</label>
                      <input id="new-r-order" name="sort_order" type="number" defaultValue={reels.length} className="field-box !w-20" />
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
