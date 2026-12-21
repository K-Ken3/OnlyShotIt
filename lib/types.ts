export type Role = "admin" | "editor" | "client";

export type User = {
  id: number;
  email: string;
  name: string;
  role: Role;
  phone: string | null;
};

export type ServicePackage = {
  name: string;
  priceRwf: number | null;
  priceUsd: number | null;
  summary: string;
  includes: string[];
  turnaround: string;
};

export type Service = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  packages: ServicePackage[];
  starting_price_rwf: number | null;
  turnaround: string;
  faq: { q: string; a: string }[];
  cover_image: string;
  sort_order: number;
  published: boolean;
};

export type Credit = { role: string; name: string };

export type Project = {
  id: number;
  slug: string;
  title: string;
  category: string;
  client: string;
  year: string;
  summary: string;
  description: string;
  credits: Credit[];
  video_url: string;
  thumbnail_url: string;
  gallery: string[];
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at?: string;
};

export type Post = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  cover_image: string;
  excerpt: string;
  content: string;
  status: "draft" | "published" | "scheduled";
  published_at: string | null;
  author_id: number | null;
  author_name: string;
  reading_minutes: number;
  categories: string[];
  tags: string[];
  seo_title: string;
  seo_description: string;
  created_at?: string;
  updated_at?: string;
};

export type Testimonial = {
  id: number;
  client_name: string;
  role: string;
  quote: string;
  published: boolean;
  sort_order: number;
};

export type Reel = {
  id: number;
  title: string;
  caption: string;
  video_url: string;
  poster_url: string;
  instagram_url: string;
  published: boolean;
  sort_order: number;
};

export type BookingStatus =
  | "pending"
  | "reviewing"
  | "confirmed"
  | "rejected"
  | "cancelled"
  | "completed";

export type Booking = {
  id: number;
  reference: string;
  user_id: number | null;
  service_id: number | null;
  service_name: string;
  package_name: string;
  custom_quote: boolean;
  full_name: string;
  email: string;
  phone: string;
  category: string;
  description: string;
  preferred_date: string;
  preferred_time: string;
  alternative_date: string | null;
  location: string;
  budget_range: string;
  deliverables: string;
  extra_requirements: string;
  reference_files: { id: number; name: string }[];
  status: BookingStatus;
  admin_note: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  quoted_amount_rwf: number | null;
  created_at: string;
  updated_at: string;
};

export type BookingEvent = {
  id: number;
  booking_id: number;
  type: string;
  note: string;
  actor_email: string;
  created_at: string;
};

export type Payment = {
  id: number;
  booking_id: number;
  reference: string;
  provider: string;
  method: string;
  amount: string;
  currency: string;
  purpose: "deposit" | "balance" | "full";
  status: "pending" | "verified" | "failed";
  provider_ref: string;
  receipt_no: string;
  created_at: string;
  verified_at: string | null;
  verified_by: string | null;
};

export type BookingFile = {
  id: number;
  booking_id: number;
  title: string;
  kind: "preview" | "final" | "invoice" | "other";
  url: string;
  approved: boolean;
  created_at: string;
};

export type Message = {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
};

export type WorkingDay = { open: boolean; start: string; end: string };

export type AvailabilitySettings = {
  timezone: string;
  slotMinutes: number;
  leadTimeDays: number;
  horizonDays: number;
  workingHours: Record<string, WorkingDay>;
  policies: string;
  depositPercent: number;
  currency: string;
  usdRate: number;
};

export type ClientLogo = {
  name: string;
  logo: string;
  href?: string;
};

export type SiteSettings = {
  brand: string;
  legalName: string;
  tagline: string;
  description: string;
  heroKicker: string;
  heroLines: string[];
  heroIntro: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  aboutHeading: string;
  aboutBody: string[];
  aboutImage: string;
  aboutStatement: string;
  aboutJourney: string[];
  aboutPhilosophy: string;
  aboutApproach: string[];
  aboutExperience: string[];
  aboutBtsImages: string[];
  clientLogos: ClientLogo[];
  bookingCtaHeading: string;
  bookingCtaBody: string;
  email: string;
  phone: string;
  whatsapp: string;
  location: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  homeFeaturedKicker: string;
  homeFeaturedHeading: string;
  homeFeaturedNote: string;
  homeAboutKicker: string;
  homeServicesKicker: string;
  homeServicesHeading: string;
  homeServicesBody: string;
  homeTestimonialsKicker: string;
  homeTestimonialsHeading: string;
  homeReelsKicker: string;
  homeReelsHeading: string;
  homeReelsBody: string;
  homeReelsLinkLabel: string;
  homeCtaKicker: string;
  reelsSectionKicker: string;
  reelsSectionHeading: string;
  reelsSectionNote: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
};
