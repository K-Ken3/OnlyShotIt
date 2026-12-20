import Link from "next/link";
import { statusLabel, statusTone } from "@/lib/booking";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import { cn, formatDate, formatMoney } from "@/lib/format";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "reviewing", label: "Reviewing" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

type PageProps = { searchParams: Promise<{ status?: string }> };

export default async function AdminBookingsPage({ searchParams }: PageProps) {
  await requireStaff();
  const params = await searchParams;
  const status = FILTERS.some((f) => f.value && f.value === params.status) ? (params.status as string) : "";
  const bookings = status
    ? await sql<Booking>("SELECT * FROM bookings WHERE status = $1 ORDER BY created_at DESC LIMIT 200", [status])
    : await sql<Booking>("SELECT * FROM bookings ORDER BY created_at DESC LIMIT 200");

  return (
    <div>
      <p className="kicker">Bookings</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(2rem,4.4vw,3.6rem)] text-bone">BOOKING REQUESTS</h1>
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist">{bookings.length} shown</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = status === filter.value;
          return (
            <Link
              key={filter.label}
              href={filter.value ? `/admin/bookings?status=${filter.value}` : "/admin/bookings"}
              className={cn(
                "rounded-full border px-3.5 py-1.5 font-mono text-[0.56rem] uppercase tracking-[0.16em] transition-colors",
                active ? "border-ember bg-ember text-black" : "border-white/15 text-bone/65 hover:border-bone/40 hover:text-bone",
              )}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      {bookings.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">
          No bookings in this view.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto border border-white/10">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-charcoal font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">
              <tr>
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Requested</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Quote</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {bookings.map((booking) => (
                <tr key={booking.id} className="bg-ink/40 transition-colors hover:bg-charcoal">
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/bookings/${booking.id}`} className="font-mono text-[0.68rem] text-ember hover:text-bone">{booking.reference}</Link>
                    <p className="mt-0.5 text-[0.68rem] text-mist">{formatDate(booking.created_at)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-bone">{booking.full_name}</p>
                    <p className="mt-0.5 text-xs text-mist">{booking.email}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-bone/85">{booking.service_name}</p>
                    <p className="mt-0.5 text-xs text-mist">{booking.package_name}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-bone/85">{formatDate(booking.preferred_date)} · {booking.preferred_time}</p>
                    <p className="mt-0.5 text-xs text-mist">{booking.location}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={cn("border px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em]", statusTone(booking.status))}>{statusLabel(booking.status)}</span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-bone/80">
                    {booking.quoted_amount_rwf ? formatMoney(booking.quoted_amount_rwf, "RWF") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
