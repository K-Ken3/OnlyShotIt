import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <div className="min-h-screen bg-ink">
      <AdminNav user={{ name: user.name, email: user.email, role: user.role }} />
      <div className="lg:pl-64">
        <main id="main" className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-8 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
