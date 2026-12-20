import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { getCurrentUser, isStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=%2Fportal");

  return (
    <div className="flex min-h-screen flex-col bg-ink">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/90 backdrop-blur-md">
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-[0.95rem] font-black uppercase tracking-[0.3em] text-bone transition-colors hover:text-ember">
              O N 1 Y™
            </Link>
            <span className="hidden font-mono text-[0.58rem] uppercase tracking-[0.24em] text-mist sm:block">Client workspace</span>
          </div>
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link href="/portal" className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-bone/70 transition-colors hover:text-bone">Projects</Link>
            <Link href="/book" className="hidden font-mono text-[0.58rem] uppercase tracking-[0.2em] text-bone/70 transition-colors hover:text-bone sm:block">New booking</Link>
            {isStaff(user) && (
              <Link href="/admin" className="hidden font-mono text-[0.58rem] uppercase tracking-[0.2em] text-ember transition-colors hover:text-bone sm:block">Studio admin</Link>
            )}
            <span className="hidden max-w-[150px] truncate text-xs text-bone/60 md:block">{user.name}</span>
            <form action={logoutAction}>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-bone/75 transition-colors hover:border-ember hover:text-bone">
                <LogOut size={12} /> Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">{children}</main>
      <footer className="border-t border-white/10 py-6">
        <div className="container-x flex flex-wrap items-center justify-between gap-2 font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">
          <span>Private workspace · O N 1 Y Creatives</span>
          <Link href="/contact" className="hover:text-bone">Need help? Contact the studio</Link>
        </div>
      </footer>
    </div>
  );
}
