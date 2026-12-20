import { Pool } from "pg";
import { hashPassword } from "../lib/password";
import { readingMinutes, slugify } from "../lib/format";

const SAMPLE_VIDEO =
  process.env.SAMPLE_VIDEO_URL ?? "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

type SeedService = {
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  packages: { name: string; summary: string; includes: string[] }[];
  faq: { q: string; a: string }[];
  cover: string;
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
    cover: "/media/work-04.jpg",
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
    cover: "/media/work-01.jpg",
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
    faq: [
      { q: "We are not sure what our story is yet.", a: "That is normal. The discovery call is where we find it together." },
    ],
    cover: "/media/work-03.jpg",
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
    faq: [
      { q: "How many posts should we publish?", a: "It depends on your platform and audience. We advise on a realistic rhythm in the planning session." },
    ],
    cover: "/media/work-05.jpg",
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
    faq: [
      { q: "Do you bring your own camera and lights?", a: "Kit rental can be included. We confirm what is needed after reading your brief." },
    ],
    cover: "/media/work-02.jpg",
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
    faq: [
      { q: "How many images will we receive?", a: "The package sets the number of retouched images. Unedited selects can be added in your quote." },
    ],
    cover: "/media/work-06.jpg",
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
    faq: [
      { q: "Can you work with our existing production team?", a: "Yes. We can lead the creative side while your team handles production or the opposite." },
    ],
    cover: "/media/journal-03.jpg",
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
    faq: [
      { q: "How long should a package run?", a: "We recommend at least three months so we can plan, measure and improve together." },
    ],
    cover: "/media/hero-poster.jpg",
  },
];

const projects = [
  {
    title: "Sample — Ember (Commercial)",
    category: "Commercial",
    client: "Sample client (placeholder)",
    year: "2026",
    summary: "Sample commercial film created to show how a product-led story looks on the site.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA 30-second commercial concept built around a single visual idea: one light source, one subject, one message. The film moves from darkness to colour as the product appears.",
    credits: [{ role: "Director", name: "MUGABO Chaffy" }, { role: "Cinematography", name: "MUGABO Chaffy" }, { role: "Sample footage", name: "Blender Foundation — Big Buck Bunny (CC BY 3.0)" }],
    thumbnail: "/media/work-01.jpg",
    gallery: ["/media/work-01.jpg", "/media/work-04.jpg"],
    featured: true,
  },
  {
    title: "Sample — After Dark (Music Video)",
    category: "Music Video",
    client: "Sample artist (placeholder)",
    year: "2026",
    summary: "Sample music video still and cut used to demonstrate video playback and project pages.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA night-time visual treatment for an artist release. Wet streets, hard contrast and slow camera movement carry the mood of the track.",
    credits: [{ role: "Director", name: "MUGABO Chaffy" }, { role: "Colour", name: "Sample credit" }],
    thumbnail: "/media/work-02.jpg",
    gallery: ["/media/work-02.jpg", "/media/work-05.jpg"],
    featured: true,
  },
  {
    title: "Sample — Hands of the Hills (Documentary)",
    category: "Documentary",
    client: "Sample production (placeholder)",
    year: "2026",
    summary: "Sample documentary-style short that shows the studio's interview and observational work.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nAn observational portrait piece built on close-up details and natural light, made to show how a longer story can be told in under three minutes.",
    credits: [{ role: "Director", name: "MUGABO Chaffy" }, { role: "Camera", name: "MUGABO Chaffy" }],
    thumbnail: "/media/work-03.jpg",
    gallery: ["/media/work-03.jpg"],
    featured: true,
  },
  {
    title: "Sample — Velvet Season (Fashion Film)",
    category: "Fashion & Lifestyle",
    client: "Sample label (placeholder)",
    year: "2026",
    summary: "Sample fashion and lifestyle film with editorial stills.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nAn editorial lookbook film combining motion and stills from one shoot day. Designed to be cut into reels, campaign films and a photo series.",
    credits: [{ role: "Creative direction", name: "MUGABO Chaffy" }, { role: "Photography", name: "MUGABO Chaffy" }],
    thumbnail: "/media/work-04.jpg",
    gallery: ["/media/work-04.jpg", "/media/work-06.jpg"],
    featured: true,
  },
  {
    title: "Sample — Signal (Brand Campaign)",
    category: "Brand Campaign",
    client: "Sample brand (placeholder)",
    year: "2026",
    summary: "Sample brand campaign asset set for a multi-format launch.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA campaign concept designed for one shoot and many outputs: a hero film, vertical cutdowns and a photography set that share one visual language.",
    credits: [{ role: "Director", name: "MUGABO Chaffy" }, { role: "Production", name: "Sample credit" }],
    thumbnail: "/media/work-05.jpg",
    gallery: ["/media/work-05.jpg"],
    featured: true,
  },
  {
    title: "Sample — One Take (Social Reel)",
    category: "Social Reel",
    client: "Sample client (placeholder)",
    year: "2026",
    summary: "Sample vertical reel showing the short-form format.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA vertical-first reel built around a strong opening second and a clean, simple idea. Produced to be watched without sound.",
    credits: [{ role: "Direction and edit", name: "MUGABO Chaffy" }],
    thumbnail: "/media/work-06.jpg",
    gallery: [],
    featured: false,
  },
  {
    title: "Sample — On Set (Behind the Scenes)",
    category: "Behind the Scenes",
    client: "O N 1 Y Creatives (sample)",
    year: "2026",
    summary: "Sample behind-the-scenes footage showing how a production day runs.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA short look at the studio at work: camera set-up, lighting and the quiet moments between takes.",
    credits: [{ role: "Camera", name: "MUGABO Chaffy" }],
    thumbnail: "/media/hero-poster.jpg",
    gallery: ["/media/journal-03.jpg"],
    featured: false,
  },
  {
    title: "Sample — Kigali Nights (Event Film)",
    category: "Event",
    client: "Sample event (placeholder)",
    year: "2026",
    summary: "Sample event film showing the energy of a live night in Kigali.",
    description:
      "This is sample content. Replace it with a real O N 1 Y project from the dashboard.\n\nA fast, rhythmic event film that captures performances, crowd energy and the atmosphere of the room.",
    credits: [{ role: "Director and editor", name: "MUGABO Chaffy" }],
    thumbnail: "/media/journal-01.jpg",
    gallery: [],
    featured: false,
  },
];

const posts = [
  {
    title: "Sample — Why every film starts with a feeling",
    subtitle: "A note on the first question we ask before a shoot.",
    slug: "why-every-film-starts-with-a-feeling",
    categories: ["Creative Direction", "Filmmaking"],
    tags: ["storytelling", "directing", "process"],
    cover: "/media/journal-02.jpg",
    excerpt: "Before the shot list and the camera settings, one question decides the film: what should the viewer feel?",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## The first question

Before we talk about cameras, lenses or locations, we ask one thing: **what should the viewer feel?** The answer shapes every decision that follows.

> A story is not what happens in front of the camera. It is what stays with the person who watched.

## Feeling decides the frame

If the feeling is tension, the frame gets tighter and the cuts get slower. If the feeling is freedom, the camera moves and the light opens up.

- Choose the emotion first
- Choose the visual language second
- Choose the gear last

## What this looks like on set

On set, the idea becomes a simple filter. Every setup gets one test: does this serve the feeling? If it does not, we cut it.

## Next step

If you have a project in mind, tell us how you want people to feel when they watch it. Start from the booking page.`,
  },
  {
    title: "Sample — What a strong brief gives you",
    subtitle: "Five details that make a quote faster and more accurate.",
    slug: "what-a-strong-brief-gives-you",
    categories: ["Brand Storytelling", "Creative Industry Insights"],
    tags: ["brief", "clients", "production"],
    cover: "/media/work-01.jpg",
    excerpt: "A clear brief does not need to be long. It needs to answer a few simple questions.",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## Why the brief matters

A good brief saves time and money. It tells the studio what success looks like before anyone picks up a camera.

## Five details to include

1. The goal — what should the film do for your brand?
2. The audience — who should see it?
3. The platforms — where will it be published?
4. The budget range — even a rough range helps us design the right production.
5. The date — when do you need the final work?

## Keep it simple

Write in your own words. The booking form asks these questions step by step, so you can answer them without a template.

[Book a shoot](/book)`,
  },
  {
    title: "Sample — Light is the cheapest production value",
    subtitle: "How one light source changes the whole image.",
    slug: "light-is-the-cheapest-production-value",
    categories: ["Cinematography", "Filmmaking"],
    tags: ["lighting", "cinematography", "craft"],
    cover: "/media/work-02.jpg",
    excerpt: "You do not need a truck full of gear to make a cinematic frame. You need control of light.",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## Start with one source

One well-placed light creates shape, depth and mood. Add more only when the story needs it.

## Hard or soft

- Hard light creates contrast and tension.
- Soft light creates calm and intimacy.

## Colour is a choice

Warm light on a dark background can make a simple frame feel like a film still. The colour should come from the story, not from a preset.

## Practice

Pick one object. Light it three ways. Notice how the feeling changes before you change anything else.`,
  },
  {
    title: "Sample — Editing is where the story is written again",
    subtitle: "A short look at rhythm, pauses and the cut.",
    slug: "editing-is-where-the-story-is-written-again",
    categories: ["Editing and Post-production"],
    tags: ["editing", "post-production", "rhythm"],
    cover: "/media/journal-03.jpg",
    excerpt: "The edit decides what the audience notices, what they feel and what they remember.",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## The cut is a decision

Every cut tells the viewer where to look. Good editing makes those decisions feel natural.

## Rhythm and silence

Sometimes the most powerful moment is a pause. Hold the shot one second longer and the scene changes.

## Colour and sound finish the sentence

Colour sets the mood. Sound gives the frame weight. Together they make the image feel complete.

## Build your own process

Review the rough cut the next morning. If a shot does not move the story, it can go.`,
  },
  {
    title: "Sample — Shooting a brand story on a small crew",
    subtitle: "How preparation replaces equipment.",
    slug: "shooting-a-brand-story-on-a-small-crew",
    categories: ["Behind the Scenes", "Brand Storytelling"],
    tags: ["production", "small crew", "planning"],
    cover: "/media/work-03.jpg",
    excerpt: "A small crew can make a big film when the plan is strong.",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## Preparation is the extra crew member

A clear shot list, a scouted location and a simple schedule do more for the final film than extra gear.

## A sample day

- Morning: interviews and natural light
- Afternoon: details and b-roll
- Evening: pickups and atmosphere

## Keep the team close

With a small team, everyone knows the story. That speed and focus shows on screen.`,
  },
  {
    title: "Sample — A portrait session in Kigali (Photography)",
    subtitle: "Notes from an editorial portrait shoot.",
    slug: "a-portrait-session-in-kigali-photography",
    categories: ["Photography", "Personal Experiences"],
    tags: ["photography", "Kigali", "portraits"],
    cover: "/media/work-06.jpg",
    excerpt: "What we look for when making portraits with a cinematic eye.",
    content: `This is a sample article. Replace it with your own writing from the dashboard.

## Finding the light

Kigali gives us beautiful late-afternoon light. A doorway or a shaded wall can be enough for a strong portrait.

## Direction, not posing

Give people something to do. Movement, a look away from the lens, a small pause. Real expression beats a pose.

## One lens, one idea

Limit the choices so the session stays focused. The best frame is often the one where the person forgets the camera is there.`,
  },
];

async function main() {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/on1y";
  const pool = new Pool({ connectionString });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@on1ycreatives.com").toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) throw new Error("ADMIN_PASSWORD must be set for seeding");
    const adminName = process.env.ADMIN_NAME ?? "MUGABO Chaffy";

    const existingAdmin = await client.query("SELECT id FROM users WHERE lower(email) = $1", [adminEmail]);
    let adminId: number;
    if (existingAdmin.rowCount) {
      adminId = existingAdmin.rows[0].id;
      console.log(`Admin ${adminEmail} already exists (id ${adminId}). Password not changed.`);
    } else {
      const inserted = await client.query(
        "INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, 'admin') RETURNING id",
        [adminEmail, hashPassword(adminPassword), adminName],
      );
      adminId = inserted.rows[0].id;
      console.log(`Created admin ${adminEmail}.`);
    }

    if (process.env.CLIENT_DEMO_EMAIL && process.env.CLIENT_DEMO_PASSWORD) {
      const clientEmail = process.env.CLIENT_DEMO_EMAIL.toLowerCase();
      const existingClient = await client.query("SELECT id FROM users WHERE lower(email) = $1", [clientEmail]);
      if (!existingClient.rowCount) {
        await client.query("INSERT INTO users (email, password_hash, name, role) VALUES ($1, $2, $3, 'client')", [
          clientEmail,
          hashPassword(process.env.CLIENT_DEMO_PASSWORD),
          "Sample Client",
        ]);
        console.log(`Created demo client ${clientEmail}.`);
      }
    }

    const settingsCount = await client.query("SELECT count(*)::int AS count FROM settings");
    if (settingsCount.rows[0].count === 0) {
      const { defaultSiteSettings, defaultAvailability } = await import("../lib/settings");
      await client.query("INSERT INTO settings (key, value) VALUES ('site', $1::jsonb), ('availability', $2::jsonb)", [
        JSON.stringify(defaultSiteSettings),
        JSON.stringify(defaultAvailability),
      ]);
      console.log("Inserted default settings.");
    }

    const serviceCount = await client.query("SELECT count(*)::int AS count FROM services");
    if (serviceCount.rows[0].count === 0) {
      let order = 0;
      for (const s of services) {
        await client.query(
          `INSERT INTO services (slug, title, tagline, description, deliverables, packages, starting_price_rwf, turnaround, faq, cover_image, sort_order, published)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,NULL,$7,$8::jsonb,$9,$10,true)`,
          [
            slugify(s.title),
            s.title,
            s.tagline,
            s.description,
            JSON.stringify(s.deliverables),
            JSON.stringify(s.packages.map((p) => ({ ...p, priceRwf: null, priceUsd: null, turnaround: "Confirmed in your quote" }))),
            "Confirmed in your quote after the brief",
            JSON.stringify(s.faq),
            s.cover,
            order++,
          ],
        );
      }
      console.log(`Inserted ${services.length} services.`);
    }

    const projectCount = await client.query("SELECT count(*)::int AS count FROM projects");
    if (projectCount.rows[0].count === 0) {
      let order = 0;
      for (const p of projects) {
        await client.query(
          `INSERT INTO projects (slug, title, category, client, year, summary, description, credits, video_url, thumbnail_url, gallery, featured, published, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11::jsonb,$12,true,$13)`,
          [
            slugify(p.title),
            p.title,
            p.category,
            p.client,
            p.year,
            p.summary,
            p.description,
            JSON.stringify(p.credits),
            SAMPLE_VIDEO,
            p.thumbnail,
            JSON.stringify(p.gallery),
            p.featured,
            order++,
          ],
        );
      }
      console.log(`Inserted ${projects.length} sample projects.`);
    }

    const postCount = await client.query("SELECT count(*)::int AS count FROM posts");
    if (postCount.rows[0].count === 0) {
      let daysAgo = 4;
      for (const p of posts) {
        const publishedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
        daysAgo += 9;
        await client.query(
          `INSERT INTO posts (slug, title, subtitle, cover_image, excerpt, content, status, published_at, author_id, author_name, reading_minutes, categories, tags, seo_title, seo_description)
           VALUES ($1,$2,$3,$4,$5,$6,'published',$7,$8,$9,$10,$11,$12,$13,$14)`,
          [
            p.slug,
            p.title,
            p.subtitle,
            p.cover,
            p.excerpt,
            p.content,
            publishedAt,
            adminId,
            adminName,
            readingMinutes(p.content),
            p.categories,
            p.tags,
            p.title,
            p.excerpt,
          ],
        );
      }
      const scheduled = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
      await client.query(
        `INSERT INTO posts (slug, title, subtitle, cover_image, excerpt, content, status, published_at, author_id, author_name, reading_minutes, categories, tags, seo_title, seo_description)
         VALUES ($1,$2,$3,$4,$5,$6,'scheduled',$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          "sample-scheduled-behind-the-scenes",
          "Sample — What goes into a shoot day (scheduled draft)",
          "A scheduled sample article that publishes automatically on its date.",
          "/media/work-05.jpg",
          "This sample article is scheduled for the future to show how scheduling works.",
          "This is a scheduled sample article. It stays hidden until its publication date, then appears in the journal automatically.\n\n## Why schedule\n\nScheduling lets the studio prepare stories in advance and keep a steady publishing rhythm.",
          scheduled,
          adminId,
          adminName,
          readingMinutes("This is a scheduled sample article. It stays hidden until its publication date, then appears in the journal automatically. Why schedule. Scheduling lets the studio prepare stories in advance and keep a steady publishing rhythm."),
          ["Behind the Scenes"],
          ["scheduling", "sample"],
          "Sample — What goes into a shoot day",
          "A scheduled sample article.",
        ],
      );
      console.log(`Inserted ${posts.length} sample articles + 1 scheduled sample.`);
    }

    const testimonialCount = await client.query("SELECT count(*)::int AS count FROM testimonials");
    if (testimonialCount.rows[0].count === 0) {
      const samples = [
        ["Sample client (placeholder)", "Founder, sample brand", "Sample testimonial — replace this text with a real client's words after your first projects. The layout shows how a short quote reads."],
        ["Sample artist (placeholder)", "Musician", "Sample testimonial — this space is ready for real feedback about the production process, the communication and the final film."],
        ["Sample production partner", "Producer", "Sample testimonial — use the dashboard to add real testimonials with the client's name, role and quote."],
      ];
      let order = 0;
      for (const [name, role, quote] of samples) {
        await client.query("INSERT INTO testimonials (client_name, role, quote, published, sort_order) VALUES ($1,$2,$3,true,$4)", [name, role, quote, order++]);
      }
      console.log("Inserted 3 sample testimonials.");
    }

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
