import Link from "next/link";
import { ArrowUpRight, CalendarClock, CircleDollarSign, Clock, MessageSquare, PencilRuler, Users } from "lucide-react";
import { statusLabel, statusTone } from "@/lib/booking";
import { requireStaff } from "@/lib/auth";
import { one, sql } from "@/lib/db";
import { cn, formatDate, formatMoney } from "@/lib/format";
import type { Booking, Message } from "@/lib/types";

export const dynamic = "force-dynamic";

type Counts = {
  total: number;
  pending: number;
  reviewing: number;
  confirmed: number;
  completed: number;
  revenue: number;
  pendingRevenue: number;
  messages: number;
  unread: number;
  projects: number;
  posts: number;
};

export default async function AdminOverviewPage() {
  const user = await requireStaff();
  const [counts, upcoming, recentBookings, recentMessages] = await Promise.all([
    one<Counts>(`
      SELECT
        (SELECT count(*)::int FROM bookings) AS total,
        (SELECT count(*)::int FROM bookings WHERE status = 'pending') AS pending,
        (SELECT count(*)::int FROM bookings WHERE status = 'reviewing') AS reviewing,
        (SELECT count(*)::int FROM bookings WHERE status = 'confirmed') AS confirmed,
        (SELECT count(*)::int FROM bookings WHERE status = 'completed') AS completed,
        (SELECT COALESCE(SUM(amount), 0)::float FROM payments WHERE status = 'verified') AS revenue,
        (SELECT COALESCE(SUM(amount), 0)::float FROM payments WHERE status = 'pending') AS "pendingRevenue",
        (SELECT count(*)::int FROM messages) AS messages,
        (SELECT count(*)::int FROM messages WHERE read = false) AS unread,
        (SELECT count(*)::int FROM projects) AS projects,
        (SELECT count(*)::int FROM posts WHERE status IN ('published','scheduled')) AS posts
    `),
    sql<Booking>(
      `SELECT * FROM bookings WHERE status = 'confirmed' AND COALESCE(scheduled_date, preferred_date) >= CURRENT_DATE
       ORDER BY COALESCE(scheduled_date, preferred_date) ASC LIMIT 5`,
    ),
    sql<Booking>("SELECT * FROM bookings ORDER BY created_at DESC LIMIT 6"),
    sql<Message>("SELECT * FROM messages ORDER BY created_at DESC LIMIT 4"),
  ]);

  const c: Counts = counts ?? { total: 0, pending: 0, reviewing: 0, confirmed: 0, completed: 0, revenue: 0, pendingRevenue: 0, messages: 0, unread: 0, projects: 0, posts: 0 };

  const cards = [
    { label: "Total booking requests", value: String(c.total), icon: CalendarClock, href: "/admin/bookings", tone: "text-bone" },
    { label: "Pending review", value: String(c.pending + c.reviewing), icon: Clock, href: "/admin/bookings?status=pending", tone: "text-amber-200" },
    { label: "Confirmed shoots", value: String(c.confirmed), icon: Users, href: "/admin/bookings?status=confirmed", tone: "text-emerald-300" },
    { label: "Completed projects", value: String(c.completed), icon: PencilRuler, href: "/admin/bookings?status=completed", tone: "text-bone" },
    { label: "Verified revenue", value: formatMoney(c.revenue, "RWF"), icon: CircleDollarSign, href: "/admin/payments", tone: "text-ember", hint: c.pendingRevenue > 0 ? `${formatMoney(c.pendingRevenue, "RWF")} awaiting verification` : undefined },
    { label: "Unread messages", value: `${c.unread} / ${c.messages}`, icon: MessageSquare, href: "/admin/messages", tone: "text-bone" },
  ];

  return (
    <div>
      <p className="kicker">Studio dashboard</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(2.2rem,4.6vw,3.8rem)] text-bone">OVERVIEW</h1>
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist">
          {user.name} · {user.role === "admin" ? "Full access" : "Content and bookings"}
        </p>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, href, tone, hint }) => (
          <Link key={label} href={href} className="group border border-white/10 bg-charcoal p-5 transition-colors hover:border-ember/50">
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">{label}</p>
              <Icon size={16} className="text-ember" />
            </div>
            <p className={cn("mt-4 text-2xl font-black tracking-tight md:text-3xl", tone)}>{value}</p>
            {hint && <p className="mt-1.5 text-xs text-mist">{hint}</p>}
            <p className="mt-3 inline-flex items-center gap-1 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-bone/45 transition-colors group-hover:text-ember">
              Open <ArrowUpRight size={11} />
            </p>
          </Link>
        ))}
      </div>

      {/* Content summary */}
      <div className="mt-4 flex flex-wrap gap-3 border border-white/10 bg-charcoal px-5 py-4 text-sm">
        <span className="text-bone/60">Content:</span>
        <Link href="/admin/projects" className="text-bone underline-offset-4 hover:text-ember hover:underline">{c.projects} projects</Link>
        <span className="text-bone/25">·</span>
        <Link href="/admin/services" className="text-bone underline-offset-4 hover:text-ember hover:underline">Services & pricing</Link>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        {/* Upcoming shoots */}
        <section className="border border-white/10 bg-charcoal p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Upcoming shoots</h2>
            <Link href="/admin/bookings?status=confirmed" className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-ember hover:text-bone">All confirmed</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mt-5 border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">No confirmed shoots in the calendar yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {upcoming.map((booking) => (
                <li key={booking.id}>
                  <Link href={`/admin/bookings/${booking.id}`} className="group flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div>
                      <p className="text-sm font-semibold text-bone group-hover:text-ember">{booking.full_name} — {booking.service_name}</p>
                      <p className="mt-0.5 text-xs text-bone/50">{booking.location}</p>
                    </div>
                    <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-bone/75">
                      {formatDate(booking.scheduled_date ?? booking.preferred_date)} · {booking.scheduled_time ?? booking.preferred_time}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent inquiries */}
        <section className="border border-white/10 bg-charcoal p-5 md:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Recent inquiries</h2>
            <Link href="/admin/bookings" className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-ember hover:text-bone">All bookings</Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="mt-5 border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">No booking requests yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {recentBookings.map((booking) => (
                <li key={booking.id}>
                  <Link href={`/admin/bookings/${booking.id}`} className="group flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-bone group-hover:text-ember">{booking.full_name} · <span className="font-mono text-[0.62rem] font-normal text-mist">{booking.reference}</span></p>
                      <p className="mt-0.5 truncate text-xs text-bone/50">{booking.service_name} · {formatDate(booking.created_at)}</p>
                    </div>
                    <span className={cn("border px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em]", statusTone(booking.status))}>{statusLabel(booking.status)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Messages */}
      <section className="mt-6 border border-white/10 bg-charcoal p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Latest messages</h2>
          <Link href="/admin/messages" className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-ember hover:text-bone">Inbox</Link>
        </div>
        {recentMessages.length === 0 ? (
          <p className="mt-5 border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">No contact messages yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {recentMessages.map((message) => (
              <li key={message.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-bone">
                    {!message.read && <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-ember" aria-label="Unread" />}
                    {message.subject}
                  </p>
                  <p className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">{message.name} · {formatDate(message.created_at)}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-bone/55">{message.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
