import "server-only";

/**
 * Sent (sent.dm) messaging — SMS / WhatsApp / RCS notifications through one API.
 * Free to start: verify email + phone for 500 real sends per day, no card required.
 * Set SENT_API_KEY and the template IDs below to activate. Without them, nothing is sent.
 * Docs: https://docs.sent.dm/start/quickstart/first-message
 */

export function sentIsConfigured(): boolean {
  return !!process.env.SENT_API_KEY;
}

/** Normalises a phone number toward E.164. Rwanda local numbers (07...) become +2507... */
export function toE164(phone: string): string {
  const raw = (phone ?? "").trim();
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  digits = digits.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 10) digits = `250${digits.slice(1)}`;
  if (digits.length === 9 && digits.startsWith("7")) digits = `250${digits}`;
  return `+${digits}`;
}

/** Template variables cannot contain newlines, tabs or long runs of spaces. */
function cleanParameters(parameters?: Record<string, string | number>): Record<string, string> | undefined {
  if (!parameters) return undefined;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(parameters)) {
    out[key] = String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  }
  return out;
}

type SentInput = {
  to: string;
  templateId: string;
  parameters?: Record<string, string | number>;
};

/**
 * Sends one templated message through Sent. Never throws and never blocks the caller's main flow.
 * Optional SENT_CHANNEL pins a channel: "sms", "whatsapp" or "rcs". Leave empty for automatic routing.
 */
export async function sendMessage(input: SentInput): Promise<{ ok: boolean; status: string }> {
  const apiKey = process.env.SENT_API_KEY;
  const to = toE164(input.to);
  if (!apiKey || !input.templateId || !to) return { ok: false, status: "skipped" };

  try {
    const parameters = cleanParameters(input.parameters);
    const channel = process.env.SENT_CHANNEL?.trim();
    const res = await fetch("https://api.sent.dm/v3/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: [to],
        template: { id: input.templateId, ...(parameters ? { parameters } : {}) },
        ...(channel ? { channel: [channel] } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[sent] message failed (${res.status}): ${body.slice(0, 300)}`);
      return { ok: false, status: "failed" };
    }
    return { ok: true, status: "queued" };
  } catch (error) {
    console.error("[sent] message error:", error instanceof Error ? error.message : error);
    return { ok: false, status: "failed" };
  }
}

/** Optional helper: lists the Sent template IDs that are currently configured. */
export function sentTemplateStatus(): { clientReceived: boolean; adminReceived: boolean; clientConfirmed: boolean } {
  return {
    clientReceived: !!process.env.SENT_TEMPLATE_BOOKING_RECEIVED,
    adminReceived: !!process.env.SENT_TEMPLATE_ADMIN_BOOKING,
    clientConfirmed: !!process.env.SENT_TEMPLATE_BOOKING_CONFIRMED,
  };
}
