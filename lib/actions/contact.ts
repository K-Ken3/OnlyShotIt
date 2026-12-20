"use server";

import { headers } from "next/headers";
import { logAudit } from "@/lib/audit";
import { sql } from "@/lib/db";
import { errorMessage, fieldErrors, isEmail, str, type ActionState } from "@/lib/forms";
import { emailLayout, escapeHtml, sendEmail } from "@/lib/mail";
import { clientKey, isSpamTrap, rateLimit } from "@/lib/security";
import { getSiteSettings } from "@/lib/settings";

export async function sendMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const headerList = await headers();
  const limit = rateLimit(clientKey(headerList, "contact"), 4, 10 * 60 * 1000);
  if (!limit.ok) return { error: `Too many messages. Try again in ${limit.retryAfterSec} seconds.` };
  if (isSpamTrap(formData.get("website"))) return { ok: true, success: "Thank you. Your message was sent." };

  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const phone = str(formData, "phone");
  const subject = str(formData, "subject");
  const message = str(formData, "message");

  const errors: string[] = [];
  if (name.length < 2) errors.push("Enter your name.");
  if (!isEmail(email)) errors.push("Enter a valid email address.");
  if (subject.length < 2) errors.push("Add a subject.");
  if (message.length < 10) errors.push("Write a message of at least 10 characters.");
  if (message.length > 4000) errors.push("Keep the message under 4000 characters.");
  if (errors.length) return fieldErrors(errors);

  try {
    const row = await sql<{ id: number }>(
      "INSERT INTO messages (name, email, phone, subject, message) VALUES ($1,$2,$3,$4,$5) RETURNING id",
      [name, email, phone, subject, message],
    );
    const settings = await getSiteSettings();
    await logAudit(null, "contact_message", "message", row[0]?.id ?? "");
    await sendEmail({
      to: settings.email,
      replyTo: email,
      subject: `Website message — ${subject}`,
      html: emailLayout(
        "New website message",
        `<p><strong>From:</strong> ${escapeHtml(name)} · ${escapeHtml(email)}${phone ? ` · ${escapeHtml(phone)}` : ""}</p>
         <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
         <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`,
      ),
    });
    return { ok: true, success: "Thank you. Your message was sent to the studio." };
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
}
