"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { logAudit } from "@/lib/audit";
import { hashPassword, requireAdmin, requireStaff } from "@/lib/auth";
import { isValidDateStr, slotIsFree } from "@/lib/booking";
import { one, sql, tx } from "@/lib/db";
import { formatDate, readingMinutes, slugify } from "@/lib/format";
import { csvField, errorMessage, fieldErrors, isEmail, jsonField, linesField, numOrNull, str, type ActionState } from "@/lib/forms";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/mail";
import { markPaymentVerified, paymentPurposeLabel, paymentsConfigured } from "@/lib/payments";
import { sendMessage } from "@/lib/sent";
import { defaultAvailability, mergeAvailability, mergeSite, saveSetting } from "@/lib/settings";
import type { AvailabilitySettings, Booking, BookingStatus, Credit, Payment, ServicePackage, SiteSettings, WorkingDay } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

async function uniqueSlug(table: "projects" | "services" | "posts", base: string, excludeId: number): Promise<string> {
  const root = slugify(base) || "item";
  let candidate = root;
  let counter = 2;
  for (;;) {
    const row = await one<{ id: number }>(`SELECT id FROM ${table} WHERE slug = $1 AND id <> $2`, [candidate, excludeId]);
    if (!row) return candidate;
    candidate = `${root}-${counter++}`;
  }
}

function paragraphsField(formData: FormData, key: string): string[] {
  return str(formData, key)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function parseKigaliDateTime(value: string): Date | null {
  if (!value) return null;
  const iso = `${value.length === 16 ? `${value}:00` : value}+02:00`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePackages(formData: FormData): ServicePackage[] {
  const raw = jsonField<unknown>(formData, "packages", []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item) => ({
      name: String(item.name ?? "").trim(),
      priceRwf: typeof item.priceRwf === "number" && item.priceRwf > 0 ? Math.round(item.priceRwf) : null,
      priceUsd: typeof item.priceUsd === "number" && item.priceUsd > 0 ? Math.round(item.priceUsd) : null,
      summary: String(item.summary ?? "").trim(),
      includes: Array.isArray(item.includes) ? item.includes.map((entry) => String(entry).trim()).filter(Boolean) : [],
      turnaround: String(item.turnaround ?? "").trim(),
    }))
    .filter((pkg) => pkg.name);
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export async function saveSiteSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  try {
    const current = mergeSite(null);
    const heroLines = linesField(formData, "heroLines").slice(0, 5);
    const aboutBody = str(formData, "aboutBody")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const rawLogos = str(formData, "clientLogos");
    let clientLogos: { name: string; logo: string; href?: string }[] = [];
    if (rawLogos.startsWith("[")) {
      try {
        const parsed = JSON.parse(rawLogos) as Array<{ name?: unknown; logo?: unknown; href?: unknown }>;
        clientLogos = parsed
          .map((item) => ({ name: String(item.name ?? "").trim(), logo: String(item.logo ?? "").trim(), href: String(item.href ?? "").trim() }))
          .filter((item) => item.name && item.logo);
      } catch {
        clientLogos = [];
      }
    } else {
      clientLogos = rawLogos
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, logo, href] = line.split("|").map((s) => s.trim());
          return { name: name || "", logo: logo || "", href: href || "" };
        })
        .filter((item) => item.name && item.logo);
    }

    const next: SiteSettings = {
      ...current,
      brand: str(formData, "brand") || current.brand,
      legalName: str(formData, "legalName") || current.legalName,
      tagline: str(formData, "tagline"),
      description: str(formData, "description"),
      heroKicker: str(formData, "heroKicker"),
      heroLines: heroLines.length ? heroLines : current.heroLines,
      heroIntro: str(formData, "heroIntro"),
      heroVideoUrl: str(formData, "heroVideoUrl"),
      heroPosterUrl: str(formData, "heroPosterUrl"),
      aboutHeading: str(formData, "aboutHeading"),
      aboutBody: aboutBody.length ? aboutBody : current.aboutBody,
      aboutImage: str(formData, "aboutImage"),
      aboutStatement: str(formData, "aboutStatement"),
      aboutJourney: paragraphsField(formData, "aboutJourney"),
      aboutPhilosophy: str(formData, "aboutPhilosophy"),
      aboutApproach: linesField(formData, "aboutApproach"),
      aboutExperience: paragraphsField(formData, "aboutExperience"),
      aboutBtsImages: linesField(formData, "aboutBtsImages"),
      clientLogos,
      bookingCtaHeading: str(formData, "bookingCtaHeading"),
      bookingCtaBody: str(formData, "bookingCtaBody"),
      email: str(formData, "email"),
      phone: str(formData, "phone"),
      whatsapp: str(formData, "whatsapp").replace(/[^\d]/g, ""),
      location: str(formData, "location"),
      instagram: str(formData, "instagram"),
      tiktok: str(formData, "tiktok"),
      youtube: str(formData, "youtube"),
      homeFeaturedKicker: str(formData, "homeFeaturedKicker"),
      homeFeaturedHeading: str(formData, "homeFeaturedHeading"),
      homeFeaturedNote: str(formData, "homeFeaturedNote"),
      homeAboutKicker: str(formData, "homeAboutKicker"),
      homeServicesKicker: str(formData, "homeServicesKicker"),
      homeServicesHeading: str(formData, "homeServicesHeading"),
      homeServicesBody: str(formData, "homeServicesBody"),
      homeTestimonialsKicker: str(formData, "homeTestimonialsKicker"),
      homeTestimonialsHeading: str(formData, "homeTestimonialsHeading"),
      homeReelsKicker: str(formData, "homeReelsKicker"),
      homeReelsHeading: str(formData, "homeReelsHeading"),
      homeReelsBody: str(formData, "homeReelsBody"),
      homeReelsLinkLabel: str(formData, "homeReelsLinkLabel"),
      homeCtaKicker: str(formData, "homeCtaKicker"),
      reelsSectionKicker: str(formData, "reelsSectionKicker"),
      reelsSectionHeading: str(formData, "reelsSectionHeading"),
      reelsSectionNote: str(formData, "reelsSectionNote"),
      seoTitle: str(formData, "seoTitle"),
      seoDescription: str(formData, "seoDescription"),
      seoKeywords: csvField(formData, "seoKeywords"),
    };
    if (!isEmail(next.email)) return fieldErrors(["Enter a valid studio email address."]);
    await saveSetting("site", next);
    await logAudit(user, "settings_updated", "settings", "site");
    revalidatePath("/", "layout");
    return { ok: true, success: "Website settings saved." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function saveAvailabilityAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  try {
    const base = mergeAvailability(null);
    const workingHours: Record<string, WorkingDay> = { ...defaultAvailability.workingHours };
    for (const day of Object.keys(defaultAvailability.workingHours)) {
      const open = formData.get(`hours_${day}_open`) === "on";
      const start = /^\d{2}:\d{2}$/.test(str(formData, `hours_${day}_start`)) ? str(formData, `hours_${day}_start`) : base.workingHours[day].start;
      const end = /^\d{2}:\d{2}$/.test(str(formData, `hours_${day}_end`)) ? str(formData, `hours_${day}_end`) : base.workingHours[day].end;
      if (open && start >= end) return fieldErrors([`${day.toUpperCase()}: closing time must be after opening time.`]);
      workingHours[day] = { open, start, end };
    }
    const next: AvailabilitySettings = {
      timezone: "Africa/Kigali",
      slotMinutes: Math.min(480, Math.max(30, numOrNull(formData, "slotMinutes") ?? base.slotMinutes)),
      leadTimeDays: Math.min(60, Math.max(0, numOrNull(formData, "leadTimeDays") ?? base.leadTimeDays)),
      horizonDays: Math.min(730, Math.max(7, numOrNull(formData, "horizonDays") ?? base.horizonDays)),
      workingHours,
      policies: str(formData, "policies"),
      depositPercent: Math.min(100, Math.max(0, numOrNull(formData, "depositPercent") ?? base.depositPercent)),
      currency: str(formData, "currency") === "USD" ? "USD" : "RWF",
      usdRate: Math.max(1, numOrNull(formData, "usdRate") ?? base.usdRate),
    };
    await saveSetting("availability", next);
    await logAudit(user, "availability_updated", "settings", "availability");
    revalidatePath("/book");
    return { ok: true, success: "Availability saved. The booking calendar uses it immediately." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function addBlackoutAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const date = str(formData, "date");
  const reason = str(formData, "reason").slice(0, 200);
  if (!isValidDateStr(date)) return fieldErrors(["Choose a valid date."]);
  try {
    await sql("INSERT INTO availability_blocks (date, reason) VALUES ($1, $2) ON CONFLICT (date) DO UPDATE SET reason = EXCLUDED.reason", [date, reason]);
    await logAudit(user, "blackout_added", "availability", date, { reason });
    revalidatePath("/book");
    revalidatePath("/admin/availability");
    return { ok: true, success: `${formatDate(date)} is now blocked.` };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function removeBlackoutAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM availability_blocks WHERE id = $1", [id]);
    await logAudit(user, "blackout_removed", "availability", id);
  }
  revalidatePath("/admin/availability");
  revalidatePath("/book");
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export async function upsertServiceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const title = str(formData, "title");
  if (title.length < 2) return fieldErrors(["Give the service a title."]);
  const slug = await uniqueSlug("services", str(formData, "slug") || title, id);
  const packages = parsePackages(formData);
  const faqRaw = jsonField<unknown>(formData, "faq", []);
  const faq = Array.isArray(faqRaw)
    ? faqRaw
        .filter((f): f is Record<string, unknown> => !!f && typeof f === "object")
        .map((f) => ({ q: String(f.q ?? "").trim(), a: String(f.a ?? "").trim() }))
        .filter((f) => f.q && f.a)
    : [];
  const values = [
    slug,
    title,
    str(formData, "tagline"),
    str(formData, "description"),
    JSON.stringify(linesField(formData, "deliverables")),
    JSON.stringify(packages),
    numOrNull(formData, "starting_price_rwf"),
    str(formData, "turnaround"),
    JSON.stringify(faq),
    str(formData, "cover_image"),
    numOrNull(formData, "sort_order") ?? 0,
    formData.get("published") === "on",
  ];
  try {
    let serviceId = id;
    if (id) {
      await sql(
        `UPDATE services SET slug=$1, title=$2, tagline=$3, description=$4, deliverables=$5::jsonb, packages=$6::jsonb,
         starting_price_rwf=$7, turnaround=$8, faq=$9::jsonb, cover_image=$10, sort_order=$11, published=$12, updated_at=now() WHERE id = $13`,
        [...values, id],
      );
    } else {
      const row = await one<{ id: number }>(
        `INSERT INTO services (slug, title, tagline, description, deliverables, packages, starting_price_rwf, turnaround, faq, cover_image, sort_order, published)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9::jsonb,$10,$11,$12) RETURNING id`,
        values,
      );
      serviceId = row?.id ?? 0;
    }
    await logAudit(user, id ? "service_updated" : "service_created", "service", serviceId, { title });
    revalidatePath("/services");
    revalidatePath("/");
    redirect(`/admin/services/${serviceId}?saved=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM services WHERE id = $1", [id]);
    await logAudit(user, "service_deleted", "service", id);
  }
  revalidatePath("/services");
  redirect("/admin/services");
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export async function upsertProjectAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const title = str(formData, "title");
  if (title.length < 2) return fieldErrors(["Give the project a title."]);
  const slug = await uniqueSlug("projects", str(formData, "slug") || title, id);
  const creditsRaw = jsonField<unknown>(formData, "credits", []);
  const credits: Credit[] = Array.isArray(creditsRaw)
    ? creditsRaw
        .filter((c): c is Record<string, unknown> => !!c && typeof c === "object")
        .map((c) => ({ role: String(c.role ?? "").trim(), name: String(c.name ?? "").trim() }))
        .filter((c) => c.role && c.name)
    : [];
  const values = [
    slug,
    title,
    str(formData, "category") || "Uncategorised",
    str(formData, "client"),
    str(formData, "year"),
    str(formData, "summary"),
    str(formData, "description"),
    JSON.stringify(credits),
    str(formData, "video_url"),
    str(formData, "thumbnail_url"),
    JSON.stringify(linesField(formData, "gallery")),
    formData.get("featured") === "on",
    formData.get("published") === "on",
    numOrNull(formData, "sort_order") ?? 0,
  ];
  try {
    let projectId = id;
    if (id) {
      await sql(
        `UPDATE projects SET slug=$1, title=$2, category=$3, client=$4, year=$5, summary=$6, description=$7, credits=$8::jsonb,
         video_url=$9, thumbnail_url=$10, gallery=$11::jsonb, featured=$12, published=$13, sort_order=$14, updated_at=now() WHERE id = $15`,
        [...values, id],
      );
    } else {
      const row = await one<{ id: number }>(
        `INSERT INTO projects (slug, title, category, client, year, summary, description, credits, video_url, thumbnail_url, gallery, featured, published, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11::jsonb,$12,$13,$14) RETURNING id`,
        values,
      );
      projectId = row?.id ?? 0;
    }
    await logAudit(user, id ? "project_updated" : "project_created", "project", projectId, { title });
    revalidatePath("/work");
    revalidatePath("/");
    redirect(`/admin/projects/${projectId}?saved=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM projects WHERE id = $1", [id]);
    await logAudit(user, "project_deleted", "project", id);
  }
  revalidatePath("/work");
  redirect("/admin/projects");
}

/* ------------------------------------------------------------------ */
/* Journal                                                             */
/* ------------------------------------------------------------------ */

export async function upsertPostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const title = str(formData, "title");
  if (title.length < 2) return fieldErrors(["Give the article a title."]);
  const content = str(formData, "content");
  const rawStatus = str(formData, "status");
  let status: "draft" | "published" | "scheduled" = rawStatus === "published" || rawStatus === "scheduled" ? rawStatus : "draft";
  let publishedAt = parseKigaliDateTime(str(formData, "published_at"));
  if (status === "published" && !publishedAt) publishedAt = new Date();
  if (status === "scheduled") {
    if (!publishedAt) return fieldErrors(["Choose a future publication date for scheduling."]);
    if (publishedAt.getTime() <= Date.now()) {
      status = "published";
    }
  }
  const slug = await uniqueSlug("posts", str(formData, "slug") || title, id);
  const values = [
    slug,
    title,
    str(formData, "subtitle"),
    str(formData, "cover_image"),
    str(formData, "excerpt"),
    content,
    status,
    publishedAt,
    user.id,
    user.name,
    readingMinutes(content),
    csvField(formData, "categories"),
    csvField(formData, "tags"),
    str(formData, "seo_title") || title,
    str(formData, "seo_description") || str(formData, "excerpt").slice(0, 160),
  ];
  try {
    let postId = id;
    if (id) {
      await sql(
        `UPDATE posts SET slug=$1, title=$2, subtitle=$3, cover_image=$4, excerpt=$5, content=$6, status=$7, published_at=$8,
         author_id=$9, author_name=$10, reading_minutes=$11, categories=$12, tags=$13, seo_title=$14, seo_description=$15, updated_at=now() WHERE id = $16`,
        [...values, id],
      );
    } else {
      const row = await one<{ id: number }>(
        `INSERT INTO posts (slug, title, subtitle, cover_image, excerpt, content, status, published_at, author_id, author_name, reading_minutes, categories, tags, seo_title, seo_description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`,
        values,
      );
      postId = row?.id ?? 0;
    }
    await logAudit(user, id ? "post_updated" : "post_created", "post", postId, { title, status });
    revalidatePath("/journal");
    redirect(`/admin/journal/${postId}?saved=1`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deletePostAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM posts WHERE id = $1", [id]);
    await logAudit(user, "post_deleted", "post", id);
  }
  revalidatePath("/journal");
  redirect("/admin/journal");
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export async function upsertTestimonialAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const clientName = str(formData, "client_name");
  const quote = str(formData, "quote");
  if (clientName.length < 2) return fieldErrors(["Add the client name (or mark it as a sample)."]);
  if (quote.length < 10) return fieldErrors(["The quote is too short."]);
  const values = [clientName, str(formData, "role"), quote, formData.get("published") === "on", numOrNull(formData, "sort_order") ?? 0];
  try {
    if (id) {
      await sql("UPDATE testimonials SET client_name=$1, role=$2, quote=$3, published=$4, sort_order=$5 WHERE id=$6", [...values, id]);
    } else {
      await sql("INSERT INTO testimonials (client_name, role, quote, published, sort_order) VALUES ($1,$2,$3,$4,$5)", values);
    }
    await logAudit(user, id ? "testimonial_updated" : "testimonial_created", "testimonial", id, { clientName });
    revalidatePath("/");
    redirect("/admin/testimonials?saved=1");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deleteTestimonialAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM testimonials WHERE id = $1", [id]);
    await logAudit(user, "testimonial_deleted", "testimonial", id);
  }
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}

/* ------------------------------------------------------------------ */
/* Reels (video cards on the homepage)                                 */
/* ------------------------------------------------------------------ */

export async function upsertReelAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const videoUrl = str(formData, "video_url");
  const title = str(formData, "title") || "Reel";
  if (!videoUrl && !str(formData, "poster_url")) {
    return fieldErrors(["Upload a video or an image for this card."]);
  }
  const values = [
    title,
    str(formData, "caption"),
    videoUrl,
    str(formData, "poster_url"),
    str(formData, "instagram_url"),
    formData.get("published") === "on",
    numOrNull(formData, "sort_order") ?? 0,
  ];
  try {
    if (id) {
      await sql(
        "UPDATE reels SET title=$1, caption=$2, video_url=$3, poster_url=$4, instagram_url=$5, published=$6, sort_order=$7, updated_at=now() WHERE id=$8",
        [...values, id],
      );
    } else {
      await sql("INSERT INTO reels (title, caption, video_url, poster_url, instagram_url, published, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7)", values);
    }
    await logAudit(user, id ? "reel_updated" : "reel_created", "reel", id, { title });
    revalidatePath("/");
    redirect("/admin/reels?saved=1");
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deleteReelAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM reels WHERE id = $1", [id]);
    await logAudit(user, "reel_deleted", "reel", id);
  }
  revalidatePath("/admin/reels");
  revalidatePath("/");
}

/* ------------------------------------------------------------------ */
/* Bookings                                                            */
/* ------------------------------------------------------------------ */

const BOOKING_ACTIONS = ["review", "confirm", "reschedule", "reject", "cancel", "complete", "note"] as const;
type BookingAction = (typeof BOOKING_ACTIONS)[number];

function canTransition(from: BookingStatus, action: BookingAction): boolean {
  switch (action) {
    case "review":
      return from === "pending" || from === "reviewing";
    case "confirm":
      return from === "pending" || from === "reviewing";
    case "reschedule":
      return from === "confirmed";
    case "reject":
      return from === "pending" || from === "reviewing";
    case "cancel":
      return from === "pending" || from === "reviewing" || from === "confirmed";
    case "complete":
      return from === "confirmed";
    case "note":
      return true;
    default:
      return false;
  }
}

export async function updateBookingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const id = Number(str(formData, "id")) || 0;
  const action = str(formData, "action") as BookingAction;
  const note = str(formData, "note").slice(0, 2000);
  const date = str(formData, "scheduled_date");
  const time = str(formData, "scheduled_time");

  if (!id || !BOOKING_ACTIONS.includes(action)) return fieldErrors(["Unknown booking action."]);
  if ((action === "confirm" || action === "reschedule") && (!isValidDateStr(date) || !/^\d{2}:\d{2}$/.test(time))) {
    return fieldErrors(["Choose the approved date and time before confirming."]);
  }

  try {
    const result = await tx(async (client) => {
      const rows = await client.query("SELECT * FROM bookings WHERE id = $1 FOR UPDATE", [id]);
      const booking = rows.rows[0] as Booking | undefined;
      if (!booking) return { error: "Booking not found." };
      if (!canTransition(booking.status, action)) {
        return { error: `This action is not possible while the booking is "${booking.status}".` };
      }

      if (action === "confirm" || action === "reschedule") {
        const free = await slotIsFree(client, date, time, id);
        if (!free) return { error: "That date and time is already taken by another confirmed booking or is blocked." };
        const nextStatus = action === "confirm" ? "confirmed" : booking.status;
        await client.query(
          "UPDATE bookings SET status = $2, scheduled_date = $3, scheduled_time = $4, admin_note = CASE WHEN $5 <> '' THEN $5 ELSE admin_note END, updated_at = now() WHERE id = $1",
          [id, nextStatus, date, time, note],
        );
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, $2, $3, $4)", [
          id,
          action === "confirm" ? "confirmed" : "rescheduled",
          action === "confirm"
            ? `Booking confirmed for ${formatDate(date)} at ${time}.${note ? ` Note: ${note}` : ""}`
            : `Rescheduled to ${formatDate(date)} at ${time}.${note ? ` Note: ${note}` : ""}`,
          user.email,
        ]);
      } else if (action === "review") {
        await client.query("UPDATE bookings SET status = 'reviewing', admin_note = CASE WHEN $2 <> '' THEN $2 ELSE admin_note END, updated_at = now() WHERE id = $1", [id, note]);
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'reviewing', $2, $3)", [id, note || "Marked as in review.", user.email]);
      } else if (action === "reject") {
        await client.query("UPDATE bookings SET status = 'rejected', admin_note = CASE WHEN $2 <> '' THEN $2 ELSE admin_note END, updated_at = now() WHERE id = $1", [id, note]);
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'rejected', $2, $3)", [id, note || "Request not approved.", user.email]);
      } else if (action === "cancel") {
        await client.query("UPDATE bookings SET status = 'cancelled', admin_note = CASE WHEN $2 <> '' THEN $2 ELSE admin_note END, updated_at = now() WHERE id = $1", [id, note]);
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'cancelled', $2, $3)", [id, note || "Booking cancelled.", user.email]);
      } else if (action === "complete") {
        await client.query("UPDATE bookings SET status = 'completed', admin_note = CASE WHEN $2 <> '' THEN $2 ELSE admin_note END, updated_at = now() WHERE id = $1", [id, note]);
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'completed', $2, $3)", [id, note || "Project completed.", user.email]);
      } else {
        await client.query("UPDATE bookings SET admin_note = $2, updated_at = now() WHERE id = $1", [id, note]);
        await client.query("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'note', $2, $3)", [id, note || "Note updated.", user.email]);
      }

      const quoteRaw = str(formData, "quoted_amount_rwf").replace(/[,\s]/g, "");
      if (quoteRaw) {
        const quote = Number(quoteRaw);
        if (Number.isFinite(quote) && quote >= 0) {
          await client.query("UPDATE bookings SET quoted_amount_rwf = $2, updated_at = now() WHERE id = $1", [id, Math.round(quote)]);
        }
      }
      const updated = (await client.query("SELECT * FROM bookings WHERE id = $1", [id])).rows[0] as Booking;
      return { ok: true as const, booking: booking, updated };
    });

    if ("error" in result && result.error) return { error: result.error };
    const { booking, updated } = result as { ok: true; booking: Booking; updated: Booking };
    await logAudit(user, `booking_${action}`, "booking", id, { reference: booking.reference, date, time });

    if (action === "confirm" || action === "reschedule") {
      await sendEmail({
        to: booking.email,
        subject: action === "confirm" ? `Booking confirmed — ${booking.reference}` : `Booking rescheduled — ${booking.reference}`,
        html: emailLayout(
          action === "confirm" ? "Your shoot is confirmed." : "Your shoot has a new date.",
          `<p>Hello ${escapeHtml(booking.full_name)},</p>
           <p>${action === "confirm" ? "O N 1 Y has approved your booking request." : "O N 1 Y has moved your confirmed booking."}</p>
           <p><strong>Reference:</strong> ${escapeHtml(booking.reference)}<br/>
           <strong>Service:</strong> ${escapeHtml(booking.service_name)}<br/>
           <strong>Approved date:</strong> ${escapeHtml(formatDate(updated.scheduled_date))} at ${escapeHtml(updated.scheduled_time ?? "")}<br/>
           <strong>Location:</strong> ${escapeHtml(booking.location)}</p>
           ${updated.admin_note ? `<p><strong>Note from the studio:</strong> ${escapeHtml(updated.admin_note)}</p>` : ""}
           <p>You can view the booking, pay a deposit if required and follow updates in your client workspace.</p>`,
        ),
      });
      await sendMessage({
        to: booking.phone,
        templateId: process.env.SENT_TEMPLATE_BOOKING_CONFIRMED ?? "",
        parameters: {
          name: booking.full_name,
          reference: booking.reference,
          service: booking.service_name,
          date: formatDate(updated.scheduled_date),
          time: updated.scheduled_time ?? "",
        },
      });
    } else if (action === "reject" || action === "cancel") {
      await sendEmail({
        to: booking.email,
        subject: `Booking ${action === "reject" ? "not approved" : "cancelled"} — ${booking.reference}`,
        html: emailLayout(
          action === "reject" ? "We cannot take this booking." : "Your booking is cancelled.",
          `<p>Hello ${escapeHtml(booking.full_name)},</p>
           <p>${action === "reject" ? "Thank you for your request. The studio cannot confirm it for the selected date and time." : "Your booking has been cancelled."}</p>
           ${updated.admin_note ? `<p><strong>Note from the studio:</strong> ${escapeHtml(updated.admin_note)}</p>` : ""}
           <p>Reply to this email or message the studio on WhatsApp if you would like to find another date.</p>`,
        ),
      });
    }

    revalidatePath(`/admin/bookings/${id}`);
    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    return { ok: true, success: "Booking updated." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function addBookingFileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireStaff();
  const bookingId = Number(str(formData, "booking_id")) || 0;
  const title = str(formData, "title");
  const kind = ["preview", "final", "invoice", "other"].includes(str(formData, "kind")) ? str(formData, "kind") : "preview";
  const url = str(formData, "url");
  const approved = formData.get("approved") === "on";
  if (!bookingId) return fieldErrors(["Missing booking."]);
  if (title.length < 2) return fieldErrors(["Give the file a title."]);
  if (!/^(https?:\/\/|\/)/i.test(url) || url.startsWith("//")) return fieldErrors(["Enter a valid https:// link or an internal /api/files/ path."]);
  try {
    const row = await one<{ id: number }>(
      "INSERT INTO booking_files (booking_id, title, kind, url, approved) VALUES ($1,$2,$3,$4,$5) RETURNING id",
      [bookingId, title, kind, url, approved],
    );
    await sql("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'file_added', $2, $3)", [
      bookingId,
      `${kind === "final" ? "Final deliverable" : kind === "preview" ? "Preview" : "File"} added: ${title}${approved ? " (visible to client)" : " (internal)"}.`,
      user.email,
    ]);
    await logAudit(user, "booking_file_added", "booking", bookingId, { title, kind, approved });
    if (approved) {
      const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
      if (booking) {
        await sendEmail({
          to: booking.email,
          subject: `New ${kind === "final" ? "deliverable" : "preview"} available — ${booking.reference}`,
          html: emailLayout(
            "New material is ready in your workspace.",
            `<p>Hello ${escapeHtml(booking.full_name)},</p><p>${escapeHtml(title)} is now available for booking <strong>${escapeHtml(booking.reference)}</strong>.</p><p>Sign in to your client workspace to view it.</p>`,
          ),
        });
      }
    }
    revalidatePath(`/admin/bookings/${bookingId}`);
    return { ok: true, success: "File added." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function deleteBookingFileAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    const file = await one<{ booking_id: number }>("DELETE FROM booking_files WHERE id = $1 RETURNING booking_id", [id]);
    if (file) {
      const bookingId = file.booking_id;
      await logAudit(user, "booking_file_deleted", "booking", bookingId, { fileId: id });
      revalidatePath(`/admin/bookings/${bookingId}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Payments (admin only)                                               */
/* ------------------------------------------------------------------ */

export async function recordPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const bookingId = Number(str(formData, "booking_id")) || 0;
  const amount = numOrNull(formData, "amount");
  const currency = str(formData, "currency") === "USD" ? "USD" : "RWF";
  const purpose = ["deposit", "balance", "full"].includes(str(formData, "purpose")) ? (str(formData, "purpose") as Payment["purpose"]) : "deposit";
  const method = str(formData, "method").slice(0, 60) || "manual";
  const providerRef = str(formData, "provider_ref").slice(0, 120);
  if (!bookingId) return fieldErrors(["Missing booking."]);
  if (!amount || amount <= 0) return fieldErrors(["Enter an amount greater than zero."]);
  try {
    const booking = await one<Booking>("SELECT * FROM bookings WHERE id = $1", [bookingId]);
    if (!booking) return fieldErrors(["Booking not found."]);
    const reference = `MAN-${booking.reference}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const payment = await one<Payment>(
      `INSERT INTO payments (booking_id, reference, provider, method, amount, currency, purpose, status, provider_ref)
       VALUES ($1,$2,'manual',$3,$4,$5,$6,'verified',$7) RETURNING *`,
      [bookingId, reference, method, amount, currency, purpose, providerRef],
    );
    if (payment) {
      await markPaymentVerified(payment.id, providerRef || "manual", user.email);
      await logAudit(user, "payment_recorded", "payment", payment.id, { bookingId, amount, currency, purpose, method });
    }
    revalidatePath(`/admin/bookings/${bookingId}`);
    revalidatePath("/admin/payments");
    return { ok: true, success: "Payment recorded and verified." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function verifyPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const paymentId = Number(str(formData, "payment_id")) || 0;
  if (!paymentId) return fieldErrors(["Missing payment."]);
  const payment = await one<Payment>("SELECT * FROM payments WHERE id = $1", [paymentId]);
  if (!payment) return fieldErrors(["Payment not found."]);
  if (payment.status === "verified") return { ok: true, success: "Payment is already verified." };
  try {
    await markPaymentVerified(paymentId, str(formData, "provider_ref") || payment.provider_ref || "admin-verified", user.email);
    await logAudit(user, "payment_verified", "payment", paymentId, { amount: payment.amount, currency: payment.currency });
    revalidatePath("/admin/payments");
    revalidatePath(`/admin/bookings/${payment.booking_id}`);
    return { ok: true, success: "Payment verified. Receipt generated." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function failPaymentAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const paymentId = Number(str(formData, "payment_id")) || 0;
  if (Number.isInteger(paymentId)) {
    const payment = await one<Payment>("UPDATE payments SET status = 'failed' WHERE id = $1 AND status = 'pending' RETURNING *", [paymentId]);
    if (payment) {
      await sql("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'payment_failed', $2, $3)", [
        payment.booking_id,
        `Payment ${payment.reference} marked as failed.`,
        user.email,
      ]);
      await logAudit(user, "payment_failed", "payment", paymentId);
    }
  }
  revalidatePath("/admin/payments");
}

export async function paymentStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Used to refresh provider verification for a pending Flutterwave payment.
  const user = await requireAdmin();
  const paymentId = Number(str(formData, "payment_id")) || 0;
  const payment = await one<Payment>("SELECT * FROM payments WHERE id = $1", [paymentId]);
  if (!payment) return fieldErrors(["Payment not found."]);
  if (!paymentsConfigured()) return fieldErrors(["Flutterwave is not configured. Verify manually or record the payment."]);
  const { verifyFlutterwaveByReference } = await import("@/lib/payments");
  const result = await verifyFlutterwaveByReference(payment.reference);
  await logAudit(user, "payment_verify_attempt", "payment", paymentId, { ok: result.ok });
  revalidatePath("/admin/payments");
  return result.ok ? { ok: true, success: result.message } : { error: result.message };
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export async function toggleMessageReadAction(formData: FormData): Promise<void> {
  await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("UPDATE messages SET read = NOT read WHERE id = $1", [id]);
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
  }
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const id = Number(str(formData, "id"));
  if (Number.isInteger(id)) {
    await sql("DELETE FROM messages WHERE id = $1", [id]);
    await logAudit(user, "message_deleted", "message", id);
    revalidatePath("/admin/messages");
  }
}

/* ------------------------------------------------------------------ */
/* Team (admin only)                                                   */
/* ------------------------------------------------------------------ */

export async function addTeamMemberAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const role = str(formData, "role") === "admin" ? "admin" : "editor";
  const password = String(formData.get("password") ?? "");
  if (name.length < 2) return fieldErrors(["Enter the team member's name."]);
  if (!isEmail(email)) return fieldErrors(["Enter a valid email address."]);
  if (password.length < 10) return fieldErrors(["Use at least 10 characters for team passwords."]);
  try {
    const existing = await one<{ id: number }>("SELECT id FROM users WHERE lower(email) = lower($1)", [email]);
    if (existing) return fieldErrors(["A user with this email already exists."]);
    const created = await one<{ id: number }>(
      "INSERT INTO users (email, password_hash, name, role) VALUES ($1,$2,$3,$4) RETURNING id",
      [email, hashPassword(password), name, role],
    );
    await logAudit(user, "team_member_added", "user", created?.id ?? "", { email, role });
    return { ok: true, success: `${name} can now sign in as ${role}.` };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}

export async function removeTeamMemberAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(str(formData, "id"));
  if (!Number.isInteger(id) || id === user.id) return;
  const target = await one<{ id: number; role: string }>("SELECT id, role FROM users WHERE id = $1", [id]);
  if (!target || target.role === "client") return;
  if (target.role === "admin") {
    const admins = await one<{ count: string }>("SELECT count(*)::text AS count FROM users WHERE role = 'admin'");
    if (Number(admins?.count ?? 0) <= 1) return;
  }
  await sql("DELETE FROM users WHERE id = $1", [id]);
  await logAudit(user, "team_member_removed", "user", id);
  revalidatePath("/admin/team");
}
