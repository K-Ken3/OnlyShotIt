# O N 1 Y™ — Cinematic Creative Studio Website

The business platform for **O N 1 Y Creatives**, the studio of Rwandan creative director and digital creator **MUGABO Chaffy**. Instagram and TikTok: **@on1yshotit**. Contact: **chaffyonly@gmail.com** · **+250 789 668 339**.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, Motion (Framer Motion), GSAP, and PostgreSQL.

---

## What is included

| Area | Details |
| --- | --- |
| Homepage | Full-screen cinematic hero (video + poster), GSAP horizontal featured-work gallery with hover video previews, about, numbered services grid, fanned card-slider testimonials (auto-slides every 4s), social strip with reels that play as video cards on the page (auto-slides every 4s), booking CTA, footer |
| About | Editable journey, philosophy, approach, production experience, behind-the-scenes gallery, personal statement, collaborations text |
| Portfolio | Category filters, search, editorial + masonry layouts, hover previews, video modal, project detail pages, credits, gallery, related projects, share buttons, structured data |
| Services | List + detail pages with deliverables, packages, optional starting prices, turnaround, FAQ, booking links |
| Booking | 8-step wizard: service → package/custom quote → project → date/time (live availability) → location → contact → optional reference uploads → review. Requests stay **pending** until an admin approves them |
| Admin dashboard | Overview stats, booking approval / rejection / reschedule / cancel / complete, quotes, deliverables, payments, availability + blackout dates, projects, services, reels (video cards), testimonials, messages, team roles, site settings (all page text, images and video), audit log |
| Client workspace | Secure login, project status, studio updates, approved previews and final files, payment history, online checkout (when enabled), receipts with print/PDF |
| Payments | Flutterwave-ready (MTN Mobile Money, Airtel Money, card) for deposits and balances, plus manual offline payment records. Disabled until credentials are configured. Card data never touches this server |
| Email | Resend-ready transactional email. Without a key, every email is logged in the `email_log` table |
| Messaging | Sent (sent.dm) ready: optional SMS / WhatsApp alerts to the client and studio on booking requests and confirmations. Free trial (500 sends/day, no card). Disabled until `SENT_API_KEY` and template IDs are set |
| Security | Hashed passwords (scrypt), DB-backed sessions in httpOnly cookies, role-based access (admin / editor / client), rate limiting, CSRF origin checks, honeypots, upload validation, private file access, security headers, audit log |
| SEO | Dynamic metadata, Open Graph/Twitter previews, sitemap, robots.txt, JSON-LD (ProfessionalService, Person, Service, VideoObject), Rwanda-focused keywords |

### Content and media

The site ships without stock photos or sample projects. All content comes from the dashboard:

- **Admin → Reels**: upload your real reels (MP4 or MOV) and cover images. They play in cards on the homepage and slide automatically every 4 seconds.
- **Admin → Projects**, **Services**, **Testimonials**: the portfolio, services and client quotes.
- **Admin → Site settings**: every homepage section label, heading and paragraph, hero video/poster, about image, contact details and social links.

Uploads go directly from the browser to Cloudinary with a signed request, so large videos work on Vercel. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` before uploading.

---

## Quick start (local)

Requirements: Node.js 20.9+ (tested on 24), PostgreSQL 14+ (tested on 18).

```bash
npm install
cp .env.example .env        # then edit values (see below)
npm run db:setup            # creates tables and seeds sample content
npm run dev                 # http://127.0.0.1:3000
```

`db:setup` runs `scripts/migrate.ts` then `scripts/seed.ts`. The seed reads `.env` automatically when run through `node --env-file=.env`, or export the variables in your shell first. If you run the npm scripts directly, use:

```bash
node --env-file=.env --import tsx scripts/migrate.ts
node --env-file=.env --import tsx scripts/seed.ts
```

### First login

The seed creates the admin account from `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` in `.env`. Sign in at `/login` and you land on `/admin`.

Optional: set `CLIENT_DEMO_EMAIL` and `CLIENT_DEMO_PASSWORD` before seeding to create a demo client account for the workspace.

> Change the seeded `ADMIN_PASSWORD` before deploying. The seed never overwrites an existing admin password.

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`POSTGRES_URL` is also accepted). On Vercel this must point to a hosted database, not `127.0.0.1` |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Public URL used in emails, sitemap, canonical links, payment redirects |
| `SESSION_SECRET` | Reserved | Extra secret for deployments that sign cookies at the edge |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Seed only | First admin account |
| `CLIENT_DEMO_EMAIL`, `CLIENT_DEMO_PASSWORD` | No | Demo client account (testing) |
| `RESEND_API_KEY`, `EMAIL_FROM` | No | Enables real transactional email. Without a key, emails are only logged |
| `SENT_API_KEY`, `SENT_TEMPLATE_*`, `SENT_CHANNEL` | No | Enables SMS / WhatsApp booking alerts through Sent (sent.dm). Without the key and template IDs, nothing is sent |
| `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` | No | Activates online checkout and webhook verification |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Yes in production | Stores reel videos, uploaded images and reference files. Required on Vercel; locally files fall back to `uploads/` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Fallback used before the dashboard saves a number |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | No | Privacy-friendly analytics (Plausible) |

Never commit `.env`. Only `NEXT_PUBLIC_*` values reach the browser.

---

## Deploying on Vercel

Vercel needs a hosted PostgreSQL database. A local address such as `127.0.0.1` cannot work there.

1. In Vercel, open the project → **Storage / Marketplace** and add **Neon** (Postgres). It sets `DATABASE_URL` for you, or copy the connection string into **Settings → Environment Variables** yourself.
2. Add `NEXT_PUBLIC_SITE_URL` (for example `https://onlyshotit.vercel.app`).
3. Run the schema and seed against that database from your computer:
   ```bash
   set DATABASE_URL=postgresql://...   # the hosted URL, with ?sslmode=require
   node --import tsx scripts/migrate.ts
   node --import tsx scripts/seed.ts
   ```
4. Redeploy, then open `https://your-domain/api/health`. `"ok": true` means the database is connected and seeded.

Public pages do not crash when the database is down — they fall back to their static content. Admin and client pages need the database.

## Enabling email (Resend)

1. Create a Resend account and verify your sending domain.
2. Set `RESEND_API_KEY` and `EMAIL_FROM` (for example `O N 1 Y Creatives <bookings@on1ycreatives.com>`).
3. Restart the app. Booking confirmations, status changes, receipts and contact notifications send automatically.

Without a key, nothing is lost: the admin can open **Admin → Overview** and check the `email_log` table in the database.

## Enabling messaging (Sent / sent.dm)

Sent sends SMS, WhatsApp and RCS through one API. Its free starting tier gives 500 real sends per day after you verify your email and phone — no card is needed.

1. Create an account at https://app.sent.dm/sign-up, verify your email and phone, then copy your API key from the dashboard.
2. In Sent, create (or pick the pre-built) message templates. Template variables are written in double braces, for example `Hi {{name}}, we received booking {{reference}} for {{date}} at {{time}}.`
3. Set these variables in `.env`:
   - `SENT_API_KEY` — your Sent API key
   - `SENT_TEMPLATE_BOOKING_RECEIVED` — template ID sent to the client when a request is submitted
   - `SENT_TEMPLATE_ADMIN_BOOKING` — template ID sent to the studio WhatsApp number for each new request
   - `SENT_TEMPLATE_BOOKING_CONFIRMED` — template ID sent to the client when the studio confirms or reschedules a booking
   - `SENT_CHANNEL` — optional: `sms`, `whatsapp` or `rcs`. Leave empty to let Sent pick the best channel.
4. Available template variables: `name`, `reference`, `service`, `date`, `time` (and `phone` for the studio template).
5. Restart the app. Sent failures never block a booking; errors are written to the server log.

The free tier is a trial (500 sends/day, limited templates). For heavy use, add billing in Sent.

## Enabling payments (Flutterwave)

1. Complete Flutterwave merchant onboarding for your business in Rwanda and obtain live API keys.
2. Set `FLUTTERWAVE_SECRET_KEY` and `FLUTTERWAVE_WEBHOOK_HASH`.
3. In the Flutterwave dashboard, set the webhook URL to `https://your-domain/api/payments/webhook` with the same secret hash.
4. Add a quote to a confirmed booking in **Admin → Bookings → (booking) → Quote in RWF**. The client can then pay a deposit, the remaining balance or the full amount from the client workspace.

Payments use the Flutterwave Standard checkout (`mobilemoneyrwanda` and `card`). Each payment is stored as `pending`, then verified with Flutterwave's API (webhook + manual "Check payment status"). Only verified payments count as revenue and produce a receipt. If no keys are set, clients see a clear message that online payments are not active, and admins can record offline MTN MoMo / Airtel Money / bank payments manually.

## Enabling Cloudinary (required for uploads in production)

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env` and in Vercel → Settings → Environment Variables. Create a free Cloudinary account, copy the three values from the Cloudinary console dashboard, and redeploy.

- **Admin → Reels / Projects / Services / Site settings**: the upload buttons send each file straight from the browser to Cloudinary with a signed request (this avoids Vercel's small request limit for videos). The Cloudinary link is saved in the field.
- **Booking reference files**: uploaded through `/api/uploads` and stored on Cloudinary, then served privately through `/api/files/<id>`.
- Without Cloudinary keys the upload buttons show a clear message, and reference files fall back to local `uploads/` (which is temporary on Vercel).

---

## Project structure

```
app/
  (site)/            Public website (home, about, work, services, book, contact)
  admin/             Studio dashboard (role-protected)
  portal/            Client workspace (login-protected)
  api/               Uploads, private files, availability, payment webhook
  login/             Auth page
components/          UI, motion, home sections, booking wizard, admin + portal widgets
lib/                 DB, auth, actions (server actions), payments, email, markdown, settings
db/schema.sql        PostgreSQL schema (idempotent)
scripts/             migrate.ts, seed.ts
docs/DEPLOYMENT.md   Production checklist and operations guide
public/media/        Static files only (no stock images ship with the site)
uploads/             Private reference uploads (git-ignored, created at runtime)
```

## Key workflows

**Booking:** the wizard validates each step, checks slot availability against `/api/availability`, uploads references privately, and submits through the `createBookingAction` server action. The server re-checks the slot, saves the booking as `pending`, emails the client and the studio, and shows a success page with the reference. Admin approval runs inside a PostgreSQL transaction with an advisory lock, so two confirmed bookings cannot share a slot.

**Deliverables:** an admin adds a preview, final file or invoice link to a booking and marks it visible to the client. Approved files appear in the client workspace and trigger an email.

**Roles:** `admin` (everything), `editor` (bookings, projects, services, testimonials, messages), `client` (own bookings and files only). The file endpoint, portal pages and admin actions all enforce this on the server.

## Checks

```bash
npm run typecheck
npm run build
```

## Media credits

All project films, reels, photos and covers are O N 1 Y originals. The site ships with no stock photos or sample videos. Reels and images are uploaded by the studio from the dashboard and stored on Cloudinary.
