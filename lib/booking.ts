import "server-only";
import type { PoolClient } from "pg";
import { sql } from "./db";
import { addDays, todayInKigali } from "./format";
import type { AvailabilitySettings } from "./types";

export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
export const DAY_LABELS: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export type BookingLoad = { date: string; time: string; id: number };
export type DayAvailability = {
  date: string;
  open: boolean;
  reason: string;
  times: string[];
};

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function dayKey(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return DAY_KEYS[d.getUTCDay()];
}

export function isValidDateStr(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime());
}

/** Bookings that occupy a slot: confirmed requests use their approved date/time, otherwise their preferred slot. */
export async function getBookingLoad(): Promise<BookingLoad[]> {
  const rows = await sql<{ date: string; time: string; id: number }>(
    `SELECT to_char(COALESCE(scheduled_date, preferred_date), 'YYYY-MM-DD') AS date,
            COALESCE(scheduled_time, preferred_time) AS time, id
     FROM bookings
     WHERE status = 'confirmed' AND COALESCE(scheduled_date, preferred_date) >= CURRENT_DATE`,
  );
  return rows;
}

export async function getBlackoutDates(): Promise<{ date: string; reason: string }[]> {
  return sql<{ date: string; reason: string }>(
    "SELECT to_char(date, 'YYYY-MM-DD') AS date, reason FROM availability_blocks WHERE date >= CURRENT_DATE ORDER BY date",
  );
}

export function computeDay(
  date: string,
  avail: AvailabilitySettings,
  load: BookingLoad[],
  blackouts: { date: string; reason: string }[],
): DayAvailability {
  if (!isValidDateStr(date)) return { date, open: false, reason: "Invalid date", times: [] };
  const today = todayInKigali();
  const earliest = addDays(today, Math.max(0, avail.leadTimeDays));
  const latest = addDays(today, avail.horizonDays);
  if (date < earliest) return { date, open: false, reason: `Requests need at least ${avail.leadTimeDays} day(s) of notice`, times: [] };
  if (date > latest) return { date, open: false, reason: "Date is beyond the booking window", times: [] };

  const blackout = blackouts.find((b) => b.date === date);
  if (blackout) return { date, open: false, reason: blackout.reason || "Studio unavailable", times: [] };

  const day = avail.workingHours[dayKey(date)];
  if (!day || !day.open) return { date, open: false, reason: "Closed on this day", times: [] };

  const start = timeToMinutes(day.start);
  const end = timeToMinutes(day.end);
  const step = Math.max(30, avail.slotMinutes);
  const times: string[] = [];

  for (let t = start; t + step <= end; t += step) {
    const time = minutesToTime(t);
    const taken = load.some((b) => b.date === date && timeToMinutes(b.time) === t);
    if (!taken) times.push(time);
  }

  if (!times.length) return { date, open: false, reason: "Fully booked", times: [] };
  return { date, open: true, reason: "", times };
}

/** Returns a list of days for a month (YYYY-MM) so the booking calendar can show availability. */
export async function getMonthAvailability(
  year: number,
  month: number,
  avail: AvailabilitySettings,
): Promise<DayAvailability[]> {
  const [load, blackouts] = await Promise.all([getBookingLoad(), getBlackoutDates()]);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days: DayAvailability[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    days.push(computeDay(date, avail, load, blackouts));
  }
  return days;
}

/** Transaction-safe conflict check used when an admin confirms or reschedules a booking. */
export async function slotIsFree(
  client: PoolClient,
  date: string,
  time: string,
  excludeBookingId: number,
): Promise<boolean> {
  await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`booking-slot:${date}`]);
  const block = await client.query("SELECT 1 FROM availability_blocks WHERE date = $1", [date]);
  if (block.rowCount) return false;
  const conflict = await client.query(
    `SELECT 1 FROM bookings
     WHERE id <> $1 AND status = 'confirmed'
       AND COALESCE(scheduled_date, preferred_date) = $2::date
       AND COALESCE(scheduled_time, preferred_time) = $3
     LIMIT 1`,
    [excludeBookingId, date, time],
  );
  return !conflict.rowCount;
}

export function statusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Request received";
    case "reviewing":
      return "In review";
    case "confirmed":
      return "Confirmed";
    case "rejected":
      return "Not approved";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    default:
      return status;
  }
}

export function statusTone(status: string): string {
  switch (status) {
    case "confirmed":
    case "completed":
      return "border-emerald-500/40 text-emerald-300 bg-emerald-500/10";
    case "pending":
    case "reviewing":
      return "border-amber-500/40 text-amber-200 bg-amber-500/10";
    case "rejected":
    case "cancelled":
      return "border-red-500/40 text-red-300 bg-red-500/10";
    default:
      return "border-white/20 text-white/70 bg-white/5";
  }
}
