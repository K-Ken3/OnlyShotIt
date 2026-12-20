import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <Header
        brand={settings.brand}
        instagram={settings.instagram}
        tiktok={settings.tiktok}
        whatsapp={settings.whatsapp}
        email={settings.email}
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} />
    </div>
  );
}
