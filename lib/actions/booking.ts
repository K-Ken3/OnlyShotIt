"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { logAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth";
import { computeDay, getBlackoutDates, getBookingLoad, isValidDateStr } from "@/lib/booking";
import { one, sql } from "@/lib/db";
import { bookingReference, formatDate } from "@/lib/format";
import { errorMessage, fieldErrors, isEmail, isPhone, str, type ActionState } from "@/lib/forms";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/mail";
import { clientKey, isSpamTrap, rateLimit } from "@/lib/security";
import { sendMessage } from "@/lib/sent";
import { getAvailabilitySettings, getSiteSettings } from "@/lib/settings";
import type { Service } from "@/lib/types";

export async function createBookingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const headerList = await headers();
  const limit = rateLimit(clientKey(headerList, "booking"), 5, 10 * 60 * 1000);
  if (!limit.ok) return { error: `Too many requests. Try again in ${limit.retryAfterSec} seconds.` };
  if (isSpamTrap(formData.get("website"))) return { error: "Your request could not be sent." };

  const fullName = str(formData, "full_name");
  const email = str(formData, "email").toLowerCase();
  const phone = str(formData, "phone");
  const category = str(formData, "category");
  const description = str(formData, "description");
  const preferredDate = str(formData, "preferred_date");
  const preferredTime = str(formData, "preferred_time");
  const alternativeDate = str(formData, "alternative_date");
  const location = str(formData, "location");
  const budgetRange = str(formData, "budget_range");
  const deliverables = str(formData, "deliverables");
  const extraRequirements = str(formData, "extra_requirements");
  const packageName = str(formData, "package_name");
  const customQuote = str(formData, "custom_quote") === "true";
  const serviceId = Number(str(formData, "service_id")) || null;

  let referenceIds: number[] = [];
  let referenceTokens: string[] = [];
  try {
    const parsed = JSON.parse(str(formData, "reference_ids") || "[]");
    if (Array.isArray(parsed)) {
      const pairs = parsed
        .filter((item): item is { id: number; token: string } => Boolean(item) && Number.isInteger(Number(item.id)) && typeof item.token === "string")
        .slice(0, 5);
      referenceIds = pairs.map((item) => Number(item.id));
      referenceTokens = pairs.map((item) => item.token);
    }
  } catch {
    referenceIds = [];
    referenceTokens = [];
  }

  const errors: string[] = [];
  if (fullName.length < 2 || fullName.length > 120) errors.push("Enter your full name.");
  if (!isEmail(email)) errors.push("Enter a valid email address.");
  if (!isPhone(phone)) errors.push("Enter a valid phone or WhatsApp number (for example +250 7XX XXX XXX).");
  if (!category) errors.push("Select a project category.");
  if (description.length < 20) errors.push("Describe the project in at least 20 characters.");
  if (description.length > 4000) errors.push("Keep the project description under 4000 characters.");
  if (!isValidDateStr(preferredDate)) errors.push("Select a preferred date.");
  if (!/^\d{2}:\d{2}$/.test(preferredTime)) errors.push("Select a preferred time.");
  if (alternativeDate && !isValidDateStr(alternativeDate)) errors.push("The alternative date is not valid.");
  if (alternativeDate && alternativeDate === preferredDate) errors.push("Choose a different alternative date.");
  if (location.length < 2) errors.push("Add the shooting location or say that it is not decided yet.");
  if (errors.length) return fieldErrors(errors);

  const [availability, blackouts, load] = await Promise.all([
    getAvailabilitySettings(),
    getBlackoutDates(),
    getBookingLoad(),
  ]);
  const day = computeDay(preferredDate, availability, load, blackouts);
  if (!day.open || !day.times.includes(preferredTime)) {
    return fieldErrors([
      day.reason || "That date and time is no longer available. Choose another slot.",
    ]);
  }
  if (alternativeDate) {
    const today = new Date().toISOString().slice(0, 10);
    if (alternativeDate < today) return fieldErrors(["The alternative date must be in the future."]);
  }

  let service: Service | null = null;
  if (serviceId) {
    service = await one<Service>("SELECT * FROM services WHERE id = $1 AND published = true", [serviceId]);
  }
  const user = await getCurrentUser();

  try {
    const reference = bookingReference();
    const booking = await one<{ id: number; reference: string }>(
      `INSERT INTO bookings
        (reference, user_id, service_id, service_name, package_name, custom_quote, full_name, email, phone, category, description,
         preferred_date, preferred_time, alternative_date, location, budget_range, deliverables, extra_requirements, reference_files)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb)
       RETURNING id, reference`,
      [
        reference,
        user?.id ?? null,
        service?.id ?? null,
        service?.title ?? (customQuote ? "Custom project" : "General enquiry"),
        packageName || (customQuote ? "Custom quotation" : "No package selected"),
        customQuote,
        fullName,
        email,
        phone,
        category,
        description,
        preferredDate,
        preferredTime,
        alternativeDate || null,
        location,
        budgetRange,
        deliverables,
        extraRequirements,
        JSON.stringify([]),
      ],
    );
    if (!booking) return fieldErrors(["Could not save the booking request. Please try again."]);

    let attached: { id: number; name: string }[] = [];
    if (referenceIds.length) {
      attached = await sql<{ id: number; name: string }>(
        `UPDATE uploads u SET booking_id = $1
         FROM unnest($2::int[], $3::text[]) AS v(id, token)
         WHERE u.id = v.id AND u.claim_token = v.token AND u.booking_id IS NULL
         RETURNING u.id, u.filename AS name`,
        [booking.id, referenceIds, referenceTokens],
      );
      await sql("UPDATE bookings SET reference_files = $2::jsonb WHERE id = $1", [
        booking.id,
        JSON.stringify(attached.map((file) => ({ id: file.id, name: file.name }))),
      ]);
    }

    await sql("INSERT INTO booking_events (booking_id, type, note, actor_email) VALUES ($1, 'submitted', $2, $3)", [
      booking.id,
      "Booking request received. Waiting for studio approval.",
      email,
    ]);
    await logAudit(user, "booking_submitted", "booking", booking.id, { reference: booking.reference });

    const settings = await getSiteSettings();
    const summary = `
      <p><strong>Reference:</strong> ${escapeHtml(booking.reference)}<br/>
      <strong>Service:</strong> ${escapeHtml(service?.title ?? (customQuote ? "Custom project" : "General enquiry"))}<br/>
      <strong>Package:</strong> ${escapeHtml(packageName || (customQuote ? "Custom quotation requested" : "Not selected"))}<br/>
      <strong>Preferred date:</strong> ${escapeHtml(formatDate(preferredDate))} at ${escapeHtml(preferredTime)}<br/>
      ${alternativeDate ? `<strong>Alternative date:</strong> ${escapeHtml(formatDate(alternativeDate))}<br/>` : ""}
      <strong>Location:</strong> ${escapeHtml(location)}</p>`;

    await sendEmail({
      to: email,
      subject: `Booking request received — ${booking.reference}`,
      html: emailLayout(
        "Your request is in. It is not confirmed yet.",
        `<p>Hello ${escapeHtml(fullName)},</p>
         <p>Thank you for your booking request. O N 1 Y will review it and reply with availability, a package proposal and a quote.</p>
         ${summary}
         <p><strong>Important:</strong> this request is not a confirmed booking. Your shoot is confirmed only after the studio approves it and you receive a confirmation email.</p>
         <p>You can follow the status in your client workspace: <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/portal" style="color:#ff4d00">Open the client workspace</a></p>
         <p>Questions? Reply to this email or message us on WhatsApp: ${escapeHtml(settings.phone)}</p>`,
      ),
    });
    await sendEmail({
      to: settings.email,
      subject: `New booking request ${booking.reference} — ${fullName}`,
      replyTo: email,
      html: emailLayout(
        "New booking request",
        `${summary}
         <p><strong>Client:</strong> ${escapeHtml(fullName)} · ${escapeHtml(email)} · ${escapeHtml(phone)}<br/>
         <strong>Category:</strong> ${escapeHtml(category)}<br/>
         <strong>Budget range:</strong> ${escapeHtml(budgetRange || "Not stated")}<br/>
         <strong>Deliverables:</strong> ${escapeHtml(deliverables || "Not stated")}</p>
         <p><strong>Description:</strong><br/>${escapeHtml(description).replace(/\n/g, "<br/>")}</p>
         <p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/admin/bookings/${booking.id}" style="color:#ff4d00">Review in the studio dashboard</a></p>`,
      ),
    });

    // Optional SMS / WhatsApp alerts through Sent (sent.dm) — only sent when SENT_API_KEY and template IDs are set.
    const serviceLabel = service?.title ?? (customQuote ? "Custom project" : "General enquiry");
    await Promise.all([
      sendMessage({
        to: phone,
        templateId: process.env.SENT_TEMPLATE_BOOKING_RECEIVED ?? "",
        parameters: { name: fullName, reference: booking.reference, service: serviceLabel, date: formatDate(preferredDate), time: preferredTime },
      }),
      sendMessage({
        to: settings.whatsapp,
        templateId: process.env.SENT_TEMPLATE_ADMIN_BOOKING ?? "",
        parameters: { name: fullName, reference: booking.reference, service: serviceLabel, phone, date: formatDate(preferredDate), time: preferredTime },
      }),
    ]);

    redirect(`/book/success?ref=${encodeURIComponent(booking.reference)}`);
  } catch (error) {
    if (error && typeof error === "object" && "digest" in error) throw error;
    return fieldErrors([errorMessage(error)]);
  }
}
