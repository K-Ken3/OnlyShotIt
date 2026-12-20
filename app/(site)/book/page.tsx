import type { Metadata } from "next";
import Link from "next/link";
import BookingWizard, { type WizardService } from "@/components/BookingWizard";
import { getPublishedServices } from "@/lib/queries";
import { getAvailabilitySettings, getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Shoot — Video Production Booking in Kigali",
  description:
    "Request a video production, cinematography, photography or content shoot with O N 1 Y Creatives in Kigali, Rwanda. Choose a service, pick a date and get a clear quote. Requests are confirmed by the studio.",
  alternates: { canonical: "/book" },
  openGraph: { title: "Book a Shoot — O N 1 Y Creatives", description: "Choose a service, pick a date and get a clear quote from the studio in Kigali.", url: "/book" },
};

type PageProps = { searchParams: Promise<{ service?: string; package?: string; custom?: string }> };

export default async function BookPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const [services, availability, settings] = await Promise.all([
    getPublishedServices(),
    getAvailabilitySettings(),
    getSiteSettings(),
  ]);

  const wizardServices: WizardService[] = services.map((service) => ({
    id: service.id,
    slug: service.slug,
    title: service.title,
    tagline: service.tagline,
    starting_price_rwf: service.starting_price_rwf,
    packages: service.packages.map((pkg) => ({
      name: pkg.name,
      summary: pkg.summary,
      priceRwf: pkg.priceRwf,
      includes: pkg.includes,
      turnaround: pkg.turnaround,
    })),
  }));

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/10 bg-ink pb-12 pt-36 md:pb-16 md:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_0%,rgba(255,77,0,0.18),transparent_44%)]" aria-hidden />
        <div className="container-x relative grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="kicker">Booking · Kigali and beyond</p>
            <h1 className="display mt-5 text-[clamp(2.6rem,7vw,6.6rem)] text-bone">
              BOOK A <span className="text-ember">SHOOT.</span>
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-bone/65 lg:col-span-4">
            Eight short steps: service, package, project, date, location, contact, references and review. The studio replies with availability, a scope and a written quote.
          </p>
        </div>
      </section>

      <section className="bg-ink py-12 md:py-16">
        <div className="container-x">
          <BookingWizard
            services={wizardServices}
            initialServiceSlug={params.service}
            initialPackage={params.package}
            initialCustom={params.custom === "1" || params.custom === "true"}
            policies={availability.policies}
            whatsapp={settings.whatsapp}
            depositPercent={availability.depositPercent}
          />

          <div className="mt-16 grid gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
            <div>
              <p className="kicker">Before you send</p>
              <p className="mt-3 text-sm leading-relaxed text-bone/65">
                A request does not reserve the slot by itself. The studio checks the calendar, then approves or proposes another time.
              </p>
            </div>
            <div>
              <p className="kicker">What happens next</p>
              <p className="mt-3 text-sm leading-relaxed text-bone/65">
                You receive an email copy of your request. When the studio decides, you receive a confirmation or a note with alternatives.
              </p>
            </div>
            <div>
              <p className="kicker">Booking policy</p>
              <p className="mt-3 text-sm leading-relaxed text-bone/65">{availability.policies}</p>
            </div>
          </div>

          <p className="mt-10 text-sm text-mist">
            Prefer to talk first? <Link href="/contact" className="text-ember underline">Contact the studio</Link> or{" "}
            <Link href="/services" className="text-ember underline">review the services</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
