import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Marquee from "@/components/home/Marquee";
import FeaturedWork from "@/components/home/FeaturedWork";
import AboutIntro from "@/components/home/AboutIntro";
import ServicesPreview from "@/components/home/ServicesPreview";
import Testimonials from "@/components/home/Testimonials";
import SocialStrip from "@/components/home/SocialStrip";
import BookingCta from "@/components/home/BookingCta";
import { getPublishedProjects, getPublishedReels, getPublishedServices, getPublishedTestimonials } from "@/lib/queries";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: { absolute: settings.seoTitle },
    description: settings.seoDescription,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [settings, allProjects, services, testimonials, reels] = await Promise.all([
    getSiteSettings(),
    getPublishedProjects(),
    getPublishedServices(),
    getPublishedTestimonials(),
    getPublishedReels(),
  ]);
  const featured = allProjects.filter((project) => project.featured).slice(0, 5);
  const projects = featured.length ? featured : allProjects.slice(0, 5);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: settings.legalName,
    alternateName: settings.brand,
    description: settings.seoDescription,
    url: siteUrl,
    image: settings.heroPosterUrl ? (settings.heroPosterUrl.startsWith("http") ? settings.heroPosterUrl : `${siteUrl}${settings.heroPosterUrl}`) : undefined,
    email: settings.email,
    telephone: settings.phone,
    priceRange: "Quote per project",
    address: { "@type": "PostalAddress", addressLocality: "Kigali", addressCountry: "RW" },
    areaServed: ["Rwanda", "East Africa", "International"],
    founder: { "@type": "Person", name: "MUGABO Chaffy", alternateName: "Shaffy", url: settings.instagram || undefined },
    sameAs: [settings.instagram, settings.tiktok, settings.youtube].filter(Boolean),
    knowsAbout: ["Video production", "Cinematography", "Commercial video", "Photography", "Creative direction", "Brand storytelling"],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero
        kicker={settings.heroKicker}
        lines={settings.heroLines}
        intro={settings.heroIntro}
        videoUrl={settings.heroVideoUrl}
        posterUrl={settings.heroPosterUrl}
        location={settings.location}
        instagram={settings.instagram}
        tiktok={settings.tiktok}
      />
      <Marquee
        items={[
          "Commercial films",
          "Music videos",
          "Brand storytelling",
          "Social content",
          "Cinematography",
          "Photography",
          "Creative direction",
          "Kigali · Rwanda",
        ]}
      />
      <FeaturedWork projects={projects} kicker={settings.homeFeaturedKicker} heading={settings.homeFeaturedHeading} note={settings.homeFeaturedNote} />
      <AboutIntro settings={settings} />
      <ServicesPreview services={services} kicker={settings.homeServicesKicker} heading={settings.homeServicesHeading} body={settings.homeServicesBody} />
      <Testimonials testimonials={testimonials} kicker={settings.homeTestimonialsKicker} heading={settings.homeTestimonialsHeading} />
      <SocialStrip settings={settings} reels={reels} />
      <BookingCta settings={settings} />
    </>
  );
}
