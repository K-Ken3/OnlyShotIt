"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/format";

type NavItem = { href: string; label: string; exact?: boolean; adminOnly?: boolean };

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/availability", label: "Availability" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/reels", label: "Reels" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/team", label: "Team", adminOnly: true },
  { href: "/admin/settings", label: "Site settings", adminOnly: true },
  { href: "/admin/audit", label: "Audit log", adminOnly: true },
];

export default function AdminNav({ user }: { user: { name: string; email: string; role: string } }) {
  const pathname = usePathname();
  const isAdmin = user.role === "admin";
  const items = NAV.filter((item) => !item.adminOnly || isAdmin);

  const isActive = (item: NavItem) => (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-charcoal px-5 py-7 lg:flex">
        <Link href="/" className="px-2 text-[0.95rem] font-black uppercase tracking-[0.3em] text-bone transition-colors hover:text-ember">
          O N 1 Y™
        </Link>
        <p className="mt-1.5 px-2 font-mono text-[0.54rem] uppercase tracking-[0.24em] text-mist">Studio dashboard</p>

        <nav className="mt-8 flex-1 space-y-0.5 overflow-y-auto" aria-label="Admin">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between rounded-sm px-3 py-2.5 text-[0.8rem] font-medium transition-colors",
                isActive(item) ? "bg-ember/12 text-ember" : "text-bone/65 hover:bg-white/5 hover:text-bone",
              )}
            >
              {item.label}
              {isActive(item) && <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-hidden />}
            </Link>
          ))}
        </nav>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="truncate px-2 text-sm font-semibold text-bone">{user.name}</p>
          <p className="truncate px-2 font-mono text-[0.54rem] uppercase tracking-[0.18em] text-mist">{user.role} · {user.email}</p>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/" className="px-2 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-bone/55 hover:text-bone">← View website</Link>
            <form action={logoutAction} className="px-2">
              <button type="submit" className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-bone/55 hover:text-ember">Sign out</button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile top nav */}
      <div className="sticky top-0 z-40 border-b border-white/10 bg-charcoal/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-5 py-3">
          <Link href="/admin" className="text-[0.85rem] font-black uppercase tracking-[0.28em] text-bone">O N 1 Y™ <span className="ml-1 font-mono text-[0.5rem] font-normal tracking-[0.2em] text-mist">ADMIN</span></Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-bone/55">Site</Link>
            <form action={logoutAction}>
              <button type="submit" className="font-mono text-[0.54rem] uppercase tracking-[0.16em] text-ember">Sign out</button>
            </form>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3" aria-label="Admin mobile">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] transition-colors",
                isActive(item) ? "border-ember bg-ember text-black" : "border-white/15 text-bone/65",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
