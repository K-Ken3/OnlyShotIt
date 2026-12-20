import { Pool } from "pg";
import { hashPassword } from "../lib/password";
import { slugify } from "../lib/format";

type SeedService = {
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  packages: { name: string; summary: string; includes: string[] }[];
  faq: { q: string; a: string }[];
};

const services: SeedService[] = [
  {
    title: "Short-form video production",
    tagline: "Vertical-first films made to stop the scroll.",
    description:
      "We plan, shoot and edit short-form videos for Instagram Reels, TikTok and YouTube Shorts. Each piece is built around a hook, a clear message and a rhythm that holds attention to the last frame.",
    deliverables: ["Creative concept and shot list", "One filming day (half or full)", "Directed filming in 4K", "Editing, colour and sound", "Vertical and square exports"],
    packages: [
      { name: "Single reel", summary: "One focused short-form video from idea to delivery.", includes: ["1 concept", "Half-day shoot", "1 finished reel + 1 cutdown"] },
      { name: "Reel series", summary: "A small batch of reels with a shared visual style.", includes: ["Up to 3 concepts", "Full-day shoot", "3 finished reels", "2 cutdowns each"] },
    ],
    faq: [
      { q: "Do you write the concept?", a: "Yes. We can develop the idea with you or work from your brief and script." },
      { q: "Can you shoot with a phone or small crew?", a: "Yes. The format and crew size are set in your quote so the production fits the idea and the budget." },
    ],
  },
  {
    title: "Commercial advertisements",
    tagline: "Campaign films that make a product and a brand unforgettable.",
    description:
      "From product launches to service campaigns, we create commercial films with a strong visual idea. We handle creative development, production, direction and post-production, and we coordinate with your team at every step.",
    deliverables: ["Creative treatment", "Pre-production and production schedule", "Directed film shoot", "Edit, colour grade, sound design and music licence support", "Master film and platform cutdowns"],
    packages: [
      { name: "Campaign film", summary: "One hero commercial with cutdowns for paid and organic channels.", includes: ["Treatment and storyboard", "1–2 shoot days", "Hero film (30–60s)", "Cutdowns for social"] },
      { name: "Product launch", summary: "A product-led film built for launch day.", includes: ["Creative concept", "Studio or location shoot", "Hero film + 3 short edits", "Still frames for social"] },
    ],
    faq: [
      { q: "Who owns the final footage?", a: "Usage rights and master files are agreed in your written quote before the shoot." },
      { q: "Do you handle casting and locations?", a: "Yes, casting, location scouting and permits can be included in your quote." },
    ],
  },
  {
    title: "Brand storytelling",
    tagline: "The film that explains who you are and why it matters.",
    description:
      "A brand story film goes deeper than a list of features. We interview your people, find the real moments and shape them into a film that shows what your brand stands for.",
    deliverables: ["Discovery call and story direction", "Interview planning and questions", "Documentary-style filming", "Edit, colour and sound", "Long film plus social cutdowns"],
    packages: [
      { name: "Story film", summary: "A documentary-style brand film with interviews and cutdowns.", includes: ["Discovery and story outline", "1 shoot day", "3–5 minute film", "2 social cutdowns"] },
      { name: "Founder portrait", summary: "An intimate profile film of a founder or creative.", includes: ["Interview direction", "Half-day shoot", "90-second film", "1 vertical cutdown"] },
    ],
    faq: [{ q: "We are not sure what our story is yet.", a: "That is normal. The discovery call is where we find it together." }],
  },
  {
    title: "Social media content production",
    tagline: "A steady stream of content that looks and sounds like you.",
    description:
      "We produce content in batches: a single shoot day gives you a month of posts. Photo and video are planned together so your feed stays consistent across formats.",
    deliverables: ["Content plan and shot list", "Batch filming day", "Edited reels, photos and stills", "Captions support", "Shared content folder"],
    packages: [
      { name: "Content day", summary: "One production day turned into a content library.", includes: ["Planning session", "Full-day shoot", "8–12 edited assets", "Organised delivery folder"] },
      { name: "Monthly content", summary: "Ongoing production for brands that publish every week.", includes: ["Monthly planning", "1 shoot day per month", "12–16 assets per month", "Priority scheduling"] },
    ],
    faq: [{ q: "How many posts should we publish?", a: "It depends on your platform and audience. We advise on a realistic rhythm in the planning session." }],
  },
  {
    title: "Cinematography",
    tagline: "Camera, light and movement for directors and productions.",
    description:
      "Hire O N 1 Y as cinematographer for your film, music video or commercial. We bring a cinematic eye, careful lighting and smooth camera movement that serves the story.",
    deliverables: ["Shot planning and camera tests", "Lighting design", "On-set cinematography", "Camera department kit coordination", "Colour guidance in post"],
    packages: [
      { name: "Half day", summary: "Up to 5 hours of on-set cinematography.", includes: ["Pre-shoot call", "On-set camera and lighting direction", "Footage handover"] },
      { name: "Full day", summary: "Up to 10 hours of on-set cinematography.", includes: ["Pre-shoot call and recce", "On-set camera and lighting direction", "Footage handover and grade notes"] },
    ],
    faq: [{ q: "Do you bring your own camera and lights?", a: "Kit rental can be included. We confirm what is needed after reading your brief." }],
  },
  {
    title: "Photography",
    tagline: "Editorial stills with the same eye as our films.",
    description:
      "Campaign photos, portraits, events and product stills. Every image is lit and graded with the same cinematic direction as our video work, so your photo and film campaigns feel like one piece.",
    deliverables: ["Shot list and moodboard", "Photography session", "Professional retouching", "High-resolution and web exports", "Print-ready selection"],
    packages: [
      { name: "Portrait session", summary: "Editorial portraits in studio or on location.", includes: ["1 hour session", "1 location", "10 retouched images"] },
      { name: "Campaign stills", summary: "A full set of stills to support your campaign.", includes: ["Creative direction", "Half-day session", "25 retouched images", "Social crops"] },
    ],
    faq: [{ q: "How many images will we receive?", a: "The package sets the number of retouched images. Unedited selects can be added in your quote." }],
  },
  {
    title: "Creative direction",
    tagline: "One clear vision across every frame and channel.",
    description:
      "For brands and artists who need a creative lead. We define the visual direction, build the treatment, direct the team and make sure the final work matches the idea from the first meeting to delivery.",
    deliverables: ["Creative strategy session", "Visual treatment and moodboard", "Shot list and storyboard", "On-set direction", "Oversight of edit and final delivery"],
    packages: [
      { name: "Campaign direction", summary: "End-to-end creative direction for one campaign.", includes: ["Concept and treatment", "Shot list and storyboard", "On-set direction", "Post-production oversight"] },
      { name: "Artist visual direction", summary: "Visual identity for a single, EP or brand world.", includes: ["Concept development", "Look and style guide", "Direction across 2 videos"] },
    ],
    faq: [{ q: "Can you work with our existing production team?", a: "Yes. We can lead the creative side while your team handles production or the opposite." }],
  },
  {
    title: "Content production packages",
    tagline: "A planned content partnership built around your calendar.",
    description:
      "Choose a package that fits your goals and budget. The studio plans, shoots and delivers content across an agreed period, so you always have something strong to publish.",
    deliverables: ["Content strategy and calendar", "Scheduled production days", "Edited video and photo assets", "Regular progress reviews", "All deliverables in one organised folder"],
    packages: [
      { name: "Starter package", summary: "For small brands starting to publish consistently.", includes: ["1 planning session", "1 shoot day", "10 finished assets"] },
      { name: "Growth package", summary: "For brands with a monthly content rhythm.", includes: ["Monthly planning", "2 shoot days per month", "24 finished assets per month", "Monthly review call"] },
    ],
    faq: [{ q: "How long should a package run?", a: "We recommend at least three months so we can plan, measure and improve together." }],
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/on1y";
  let ssl: { rejectUnauthorized: boolean } | undefined;
  if (/sslmode=(require|verify-ca|verify-full)/i.test(connectionString)) {
    ssl = { rejectUnauthorized: false };
  } else {
    try {
      const host = new URL(connectionString).hostname;
      if (!["localhost", "127.0.0.1", "::1", "host.docker.internal"].includes(host)) ssl = { rejectUnauthorized: false };
    } catch {
      // Not a URL; no SSL override.
    }
  }
  const pool = new Pool({ connectionString, ssl });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@on1ycreatives.com").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) throw new Error("ADMIN_PASSWORD must be set for seeding");
    const adminName = process.env.ADMIN_NAME ?? "MUGABO Chaffy";

    const existingAdmin = await client.query("SELECT id FROM users WHERE lower(email) = $1", [adminEmail]);
    if (existingAdmin.rowCount) {
      console.log(`Admin ${adminEmail} already exists (id ${existingAdmin.rows[0].id}). Password not changed.`);
    } else {
      await client.query("INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, 'admin')", [
        adminEmail,
        hashPassword(adminPassword),
        adminName,
      ]);
      console.log(`Created admin ${adminEmail}.`);
    }

    if (process.env.CLIENT_DEMO_EMAIL && process.env.CLIENT_DEMO_PASSWORD) {
      const clientEmail = process.env.CLIENT_DEMO_EMAIL.toLowerCase();
      const existingClient = await client.query("SELECT id FROM users WHERE lower(email) = $1", [clientEmail]);
      if (!existingClient.rowCount) {
        await client.query("INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, 'client')", [
          clientEmail,
          hashPassword(process.env.CLIENT_DEMO_PASSWORD),
          "Demo Client",
        ]);
        console.log(`Created demo client ${clientEmail}.`);
      }
    }

    const { defaultSiteSettings, defaultAvailability, mergeSite } = await import("../lib/settings");
    const siteRow = await client.query("SELECT value FROM settings WHERE key = 'site'");
    if (!siteRow.rowCount) {
      await client.query("INSERT INTO settings (key, value) VALUES ('site', $1::jsonb)", [JSON.stringify(defaultSiteSettings)]);
      console.log("Inserted default site settings.");
    } else {
      // Keep the owner's edits, add new fields, and replace the old placeholder phone number.
      const existing = siteRow.rows[0].value as Record<string, unknown>;
      const merged = mergeSite(existing);
      if (!existing.phone || existing.phone === "+250 790 000 000") merged.phone = defaultSiteSettings.phone;
      if (!existing.whatsapp || existing.whatsapp === "250790000000") merged.whatsapp = defaultSiteSettings.whatsapp;
      for (const key of ["heroVideoUrl", "heroPosterUrl", "aboutImage"] as const) {
        if (typeof existing[key] === "string" && (existing[key] as string).startsWith("/media/")) merged[key] = "";
      }
      if (Array.isArray(existing.aboutBtsImages) && (existing.aboutBtsImages as string[]).some((item) => item.startsWith("/media/"))) {
        merged.aboutBtsImages = [];
      }
      await client.query("UPDATE settings SET value = $1::jsonb, updated_at = now() WHERE key = 'site'", [JSON.stringify(merged)]);
      console.log("Updated site settings (new fields added, stock image links removed).");
    }
    const availabilityRow = await client.query("SELECT 1 FROM settings WHERE key = 'availability'");
    if (!availabilityRow.rowCount) {
      await client.query("INSERT INTO settings (key, value) VALUES ('availability', $1::jsonb)", [JSON.stringify(defaultAvailability)]);
      console.log("Inserted default availability.");
    }

    const serviceCount = await client.query("SELECT count(*)::int AS count FROM services");
    if (serviceCount.rows[0].count === 0) {
      let order = 0;
      for (const s of services) {
        await client.query(
          `INSERT INTO services (slug, title, tagline, description, deliverables, packages, starting_price_rwf, turnaround, faq, cover_image, sort_order, published)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,NULL,$7,$8::jsonb,'',$9,true)`,
          [
            slugify(s.title),
            s.title,
            s.tagline,
            s.description,
            JSON.stringify(s.deliverables),
            JSON.stringify(s.packages.map((p) => ({ ...p, priceRwf: null, priceUsd: null, turnaround: "Confirmed in your quote" }))),
            "Confirmed in your quote after the brief",
            JSON.stringify(s.faq),
            order++,
          ],
        );
      }
      console.log(`Inserted ${services.length} services.`);
    }

    // Remove old placeholder content and stock image links.
    await client.query("DELETE FROM projects WHERE title ILIKE 'Sample%' OR client ILIKE '%sample%'");
    await client.query("DELETE FROM posts WHERE title ILIKE 'Sample%'");
    await client.query("DELETE FROM testimonials WHERE client_name ILIKE '%sample%'");
    await client.query("UPDATE services SET cover_image = '' WHERE cover_image LIKE '/media/%'");
    console.log("Removed sample projects, sample articles, sample testimonials and stock image links.");

    await client.query("COMMIT");
    console.log("Seed complete.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
