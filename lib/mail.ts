import "server-only";
import { Resend } from "resend";
import { sql } from "./db";

type MailInput = { to: string; subject: string; html: string; replyTo?: string };

export function mailIsConfigured(): boolean {
  return !!process.env.RESEND_API_KEY;
}

/**
 * Sends transactional email through Resend when RESEND_API_KEY is set.
 * Without a key, the message is recorded in email_log so nothing is silently lost.
 */
export async function sendEmail({ to, subject, html, replyTo }: MailInput): Promise<{ ok: boolean; status: string }> {
  let status = "logged";
  let error = "";
  if (process.env.RESEND_API_KEY) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = process.env.EMAIL_FROM ?? "O N 1 Y Creatives <onboarding@resend.dev>";
      const result = await resend.emails.send({ from, to, subject, html, replyTo });
      if (result.error) {
        status = "failed";
        error = String(result.error.message ?? result.error);
      } else {
        status = "sent";
      }
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message : "Unknown email error";
    }
  }
  try {
    await sql("INSERT INTO email_log (recipient, subject, status, error) VALUES ($1, $2, $3, $4)", [
      to,
      subject,
      status,
      error.slice(0, 500),
    ]);
  } catch {
    // Email logging must never break the main flow.
  }
  return { ok: status === "sent" || status === "logged", status };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function emailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#0b0b0b;color:#f2f0ec;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:32px 24px">
    <div style="font-size:13px;letter-spacing:0.35em;font-weight:700;color:#ff4d00">O N 1 Y™</div>
    <h1 style="font-size:26px;line-height:1.2;margin:24px 0 12px;color:#f2f0ec">${escapeHtml(title)}</h1>
    <div style="font-size:15px;line-height:1.65;color:#b9b6b0">${bodyHtml}</div>
    <hr style="border:none;border-top:1px solid #262626;margin:28px 0" />
    <p style="font-size:12px;color:#77736d;line-height:1.6">O N 1 Y Creatives · Kigali, Rwanda<br/>This message was sent because you contacted O N 1 Y or requested a booking.</p>
  </div></body></html>`;
}
