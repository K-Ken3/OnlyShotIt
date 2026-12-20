import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import AuthForms from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "client" ? "/portal" : "/admin");
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "";

  return (
    <main className="grid min-h-screen bg-ink lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-charcoal lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,77,0,0.22),transparent_50%),linear-gradient(160deg,#24130a_0%,#0e0e0d_50%,#070707_100%)]" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/60" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="text-[1rem] font-black uppercase tracking-[0.32em] text-bone">
            O N 1 Y™
          </Link>
          <div>
            <p className="kicker">Studio access</p>
            <p className="mt-4 max-w-sm font-serif text-4xl italic leading-tight text-bone">
              Every project, file and receipt in one private place.
            </p>
            <p className="mt-5 font-mono text-[0.58rem] uppercase tracking-[0.24em] text-bone/50">Kigali · Rwanda</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-mist transition-colors hover:text-bone">
            ← Back to the website
          </Link>
          <AuthForms next={next} />
        </div>
      </div>
    </main>
  );
}
