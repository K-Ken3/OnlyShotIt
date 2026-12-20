import { NextResponse } from "next/server";
import { getMonthAvailability } from "@/lib/booking";
import { clientKey, rateLimit } from "@/lib/security";
import { getAvailabilitySettings } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limit = rateLimit(clientKey(request.headers, "availability"), 90, 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many requests." }, { status: 429 });

  const url = new URL(request.url);
  const year = Number(url.searchParams.get("year"));
  const month = Number(url.searchParams.get("month"));
  const now = new Date();
  if (!Number.isInteger(year) || !Number.isInteger(month) || year < now.getFullYear() - 1 || year > now.getFullYear() + 3 || month < 1 || month > 12) {
    return NextResponse.json({ error: "Invalid month." }, { status: 400 });
  }
  try {
    const availability = await getAvailabilitySettings();
    const days = await getMonthAvailability(year, month, availability);
    return NextResponse.json({
      year,
      month,
      slotMinutes: availability.slotMinutes,
      leadTimeDays: availability.leadTimeDays,
      days,
    });
  } catch {
    return NextResponse.json({ error: "Availability is not ready." }, { status: 500 });
  }
}
