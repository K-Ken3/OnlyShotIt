import { one, sql } from "./db";
import type { AvailabilitySettings, SiteSettings } from "./types";

export const defaultSiteSettings: SiteSettings = {
  brand: "O N 1 Y™",
  legalName: "ON1Y Creatives",
  tagline: "Cinematic creative studio — Kigali, Rwanda",
  description:
    "O N 1 Y Creatives is the cinematic creative studio of Rwandan director and digital creator MUGABO Chaffy. Video production, brand storytelling and photography in Kigali and beyond.",
  heroKicker: "Cinematic creative studio · Kigali, Rwanda",
  heroLines: ["WE DON'T", "JUST SHOOT.", "WE TELL STORIES."],
  heroIntro:
    "O N 1 Y is the creative studio of Rwandan director MUGABO Chaffy. We direct films, campaigns and social stories for brands, artists and people with something to say.",
  heroVideoUrl: "",
  heroPosterUrl: "",
  aboutHeading: "Built in Kigali. Directed with intention.",
  aboutBody: [
    "O N 1 Y Creatives is led by MUGABO Chaffy, also known as Shaffy. He is a Rwandan creative director and digital creator who builds films frame by frame — from the first idea to the final colour grade.",
    "The studio works where cinema meets culture: commercial films, artist visuals, brand campaigns and social-first stories. Every project starts with a question — what should the viewer feel? — and every shot answers it.",
  ],
  aboutImage: "",
  aboutStatement:
    "A story is not what happens in front of the camera. It is what stays with the person who watched.",
  aboutJourney: [
    "Shaffy is a Rwandan creative director and digital creator. His work starts with a camera and a curiosity about people — how they move, what they hide, and what makes them light up in front of a lens.",
    "That practice lives inside O N 1 Y Creatives: a studio that directs, shoots and edits films for brands, artists and organisations. The name says the rest — one eye, one vision, one story told properly.",
  ],
  aboutPhilosophy:
    "Visual storytelling is the craft of turning a feeling into images. A strong film is felt before it is understood — in the light, the rhythm, the frame, and the silence between cuts.",
  aboutApproach: [
    "Every project starts with a conversation about feeling, audience and message. We decide what the viewer should feel before we decide where the camera goes.",
    "We plan before the camera comes out: references, shot lists and a schedule that protects the creative work on set.",
    "On set we keep the team small and the process calm. Small crews move fast and stay close to the story.",
    "In post we shape rhythm, colour and sound until the film feels finished — not just done.",
  ],
  aboutExperience: [
    "O N 1 Y works across commercial films, artist visuals, brand campaigns, social-first content and photography. Every production is scoped around the brief, so the team and the gear match the story.",
    "The studio is based in Kigali and available for productions across Rwanda, East Africa and internationally. Add real production credits, clients and team details here from the dashboard as the studio grows.",
  ],
  aboutBtsImages: [],
  clientLogos: [
    { name: "IRIBA Coffee", logo: "/brands/iriba.png", href: "/work?q=IRIBA" },
    { name: "Kigali Fit", logo: "/brands/kigali-fit.png", href: "/work?q=Kigali Fit" },
    { name: "MINEGA", logo: "/brands/minega.png", href: "/work?q=MINEGA" },
    { name: "Mzee Foundation", logo: "/brands/mzee-foundation.png", href: "/work?q=Mzee Foundation" },
    { name: "Umudozi w'Umugeni", logo: "/brands/umudozi-wumugene.png", href: "/work?q=Umudozi" },
  ],
  bookingCtaHeading: "Have a story to tell? Let's make it move.",
  bookingCtaBody:
    "Tell us about your project. We will check availability, propose a package and send a clear quote. No payment is taken until you approve it.",
  email: "chaffyonly@gmail.com",
  phone: "+250 789 668 339",
  whatsapp: "250789668339",
  location: "Kigali, Rwanda · Available across East Africa and internationally",
  instagram: "https://www.instagram.com/on1yshotit/",
  tiktok: "https://www.tiktok.com/@on1yshotit",
  youtube: "",
  homeFeaturedKicker: "Featured work",
  homeFeaturedHeading: "Films that stay with you.",
  homeFeaturedNote: "New work is added from the studio dashboard.",
  homeAboutKicker: "The studio",
  homeServicesKicker: "What the studio does",
  homeServicesHeading: "From the first idea to the final frame.",
  homeServicesBody:
    "Every project is scoped around your goal, your audience and your budget. These are the ways we usually work with brands, artists and organisations.",
  homeTestimonialsKicker: "Client voices",
  homeTestimonialsHeading: "Words from the people we build with.",
  homeReelsKicker: "On social",
  homeReelsHeading: "Follow the frame.",
  homeReelsBody:
    "New films, reels, behind-the-scenes moments and client campaigns are published first on Instagram and TikTok. Follow along, or send a message to start a project.",
  homeReelsLinkLabel: "Open Instagram",
  homeCtaKicker: "Start a project",
  reelsSectionKicker: "Latest from the studio",
  reelsSectionHeading: "Real reels. Played right here.",
  reelsSectionNote: "Videos play on this page. Open a card to watch with sound.",
  seoTitle: "O N 1 Y Creatives — Videographer & Video Production in Kigali, Rwanda",
  seoDescription:
    "Cinematic video production, cinematography, brand storytelling and creative content production in Kigali, Rwanda. Directed by MUGABO Chaffy.",
  seoKeywords: [
    "videographer in Kigali",
    "video production Rwanda",
    "cinematography Rwanda",
    "creative content production Kigali",
    "commercial video production Rwanda",
  ],
};

export const defaultAvailability: AvailabilitySettings = {
  timezone: "Africa/Kigali",
  slotMinutes: 120,
  leadTimeDays: 2,
  horizonDays: 90,
  workingHours: {
    mon: { open: true, start: "09:00", end: "17:00" },
    tue: { open: true, start: "09:00", end: "17:00" },
    wed: { open: true, start: "09:00", end: "17:00" },
    thu: { open: true, start: "09:00", end: "17:00" },
    fri: { open: true, start: "09:00", end: "17:00" },
    sat: { open: true, start: "10:00", end: "15:00" },
    sun: { open: false, start: "10:00", end: "14:00" },
  },
  policies:
    "A booking request is not confirmed until O N 1 Y approves it. Shoots are confirmed after the deposit is received. Rescheduling is free up to 7 days before the shoot; later changes depend on availability.",
  depositPercent: 50,
  currency: "RWF",
  usdRate: 1400,
};

export function mergeSite(raw: Partial<SiteSettings> | null | undefined): SiteSettings {
  return { ...defaultSiteSettings, ...(raw ?? {}) };
}

export function mergeAvailability(raw: Partial<AvailabilitySettings> | null | undefined): AvailabilitySettings {
  const base = defaultAvailability;
  return {
    ...base,
    ...(raw ?? {}),
    workingHours: { ...base.workingHours, ...(raw?.workingHours ?? {}) },
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const row = await one<{ value: Partial<SiteSettings> }>("SELECT value FROM settings WHERE key = 'site'");
    return mergeSite(row?.value);
  } catch {
    return mergeSite(null);
  }
}

export async function getAvailabilitySettings(): Promise<AvailabilitySettings> {
  try {
    const row = await one<{ value: Partial<AvailabilitySettings> }>(
      "SELECT value FROM settings WHERE key = 'availability'",
    );
    return mergeAvailability(row?.value);
  } catch {
    return mergeAvailability(null);
  }
}

export async function saveSetting(key: string, value: unknown): Promise<void> {
  await sql(
    `INSERT INTO settings (key, value, updated_at) VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
}
