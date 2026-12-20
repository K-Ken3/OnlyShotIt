# Production deployment guide — O N 1 Y Creatives

## 1. Before you deploy

- [ ] Add real projects, services and testimonials in the dashboard. The seed no longer inserts sample projects, articles or testimonials, and no stock photos ship with the site.
- [ ] Add your reels in **Admin → Reels**: upload each reel video and cover image. They play in cards on the homepage.
- [ ] Add real photos in **Admin → Site settings** (hero video, hero poster, about image, behind-the-scenes images) and in the project and service forms. Uploads go to Cloudinary.
- [ ] Change the admin password. The seed does not overwrite an existing password — change it with a fresh admin account from **Admin → Team** and remove the old one.
- [ ] Confirm prices, turnaround times and booking policy. Prices left empty show “Quoted per project” — do not invent prices.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final domain and `SESSION_SECRET` to a long random value.
- [ ] Add at least one real team member as `editor` if someone else will manage content.

## 2. Database (PostgreSQL)

Use a managed PostgreSQL 14+ database (Neon, Supabase, Railway, RDS, etc.).

```bash
# 1. Create the database on your provider
# 2. Run the schema and seed against production
export DATABASE_URL="postgresql://user:pass@host:5432/on1y?sslmode=require"
export ADMIN_EMAIL="you@yourdomain.com"
export ADMIN_PASSWORD="a-long-strong-password"
export ADMIN_NAME="MUGABO Chaffy"
node --import tsx scripts/migrate.ts
node --import tsx scripts/seed.ts
```

The schema is idempotent (`CREATE TABLE IF NOT EXISTS`). Re-running migrate is safe. Re-running the seed on an existing database adds new settings fields, updates the phone number placeholder, removes old sample content and stock image links, and keeps your other edits. Run it once after pulling this update so the `reels` table exists.

### Backups

- Enable automated daily backups on your database provider and keep at least 14 days.
- Before any manual migration or bulk content change, take a snapshot, or export:
  ```bash
  pg_dump "$DATABASE_URL" -Fc -f "on1y-backup-$(date +%F).dump"
  ```
- Restore test once per quarter into a staging database:
  ```bash
  pg_restore --no-owner --dbname "$STAGING_DATABASE_URL" on1y-backup-YYYY-MM-DD.dump
  ```
- Tables that change most: `bookings`, `booking_events`, `payments`, `posts`, `settings`. The `uploads`, `booking_files`, `sessions`, `email_log` and `audit_logs` tables are also included in a full dump.

## 3. Hosting on Vercel (recommended)

1. Push the repository to GitHub/GitLab.
2. Import the project in Vercel. Framework preset: Next.js. Build command `npm run build`.
3. Add environment variables in **Project → Settings → Environment Variables** (Production and Preview):
   - `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`
   - `RESEND_API_KEY`, `EMAIL_FROM` (when email is ready)
   - `SENT_API_KEY`, `SENT_TEMPLATE_BOOKING_RECEIVED`, `SENT_TEMPLATE_ADMIN_BOOKING`, `SENT_TEMPLATE_BOOKING_CONFIRMED`, `SENT_CHANNEL` (when SMS / WhatsApp alerts are wanted)
   - `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` (when payments are approved)
   - `CLOUDINARY_*` (recommended on serverless — see note below)
   - `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` (optional)
4. Deploy, then open the domain and verify:
   - Homepage hero plays, navigation and mobile menu work.
   - `/work` and `/services` load real content.
   - `/book` shows availability and a test request reaches **Admin → Bookings** as pending.
   - `/sitemap.xml` and `/robots.txt` use the production domain (requires `replace` of DB URLs — set `NEXT_PUBLIC_SITE_URL` before building).
5. Add the custom domain in Vercel and point DNS.

### If the live site shows “CUT TO BLACK”

The pages read content from PostgreSQL. On Vercel, `DATABASE_URL` from your local `.env` does not exist, and `127.0.0.1` is not reachable from the cloud. Check `https://your-domain/api/health` first:

- `"database": "not configured"` — add `DATABASE_URL` in Vercel → Project → Settings → Environment Variables (or add a database from the Vercel Storage / Marketplace tab, for example Neon Postgres, which sets it for you). Redeploy.
- `"database": "unreachable"` — the URL is wrong, the password is wrong, or the database refuses outside connections. Use the pooled connection string that ends with `?sslmode=require`.
- `"schema": "missing"` — the database exists but has no tables. Run the schema and seed against it from your computer (copy the hosted URL into `.env` as `DATABASE_URL`, or prefix the commands):
  ```bash
  node --import tsx scripts/migrate.ts
  node --import tsx scripts/seed.ts
  ```
  Set `ADMIN_PASSWORD` before seeding. Then reload `/api/health`.
- `"ok": true` — the database is ready.

Also set `NEXT_PUBLIC_SITE_URL=https://your-domain` so canonical links, emails and sitemap use the live domain. Public pages do not crash when the database is down: they show their static content instead.

### Serverless storage note

Vercel's filesystem is temporary. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in Vercel → Settings → Environment Variables before deploying. Every reel video, image and reference file is then stored on Cloudinary and stays online after each deployment. Admin upload buttons send files from the browser directly to Cloudinary with a signed request, so large videos work on Vercel.

On a VPS or Docker host you can instead mount a persistent disk and keep local `uploads/` storage.

Final deliverables added from the admin are links (Drive, WeTransfer, Vimeo, Cloudinary, etc.), so they do not depend on server storage.

### Long-running server (VPS / Docker)

- Run `npm run build` then `npm start` behind Nginx or Caddy with TLS.
- Keep the `uploads/` folder on a persistent volume and include it in backups.
- Use a process manager (systemd, PM2, Docker restart policy).
- Put the app behind a reverse proxy that sets `X-Forwarded-For` so rate limiting sees real client IPs.

## 4. Email (Resend)

1. Add and verify the sending domain (SPF, DKIM, DMARC records).
2. Set `RESEND_API_KEY`, `EMAIL_FROM` (for example `O N 1 Y Creatives <bookings@on1ycreatives.com>`).
3. Send a test booking request and confirm the client and studio emails arrive. All sends are also recorded in `email_log` with status `sent`, `logged` or `failed`.

## 5. Payments (Flutterwave)

1. Finish Flutterwave merchant verification for the studio and get live keys.
2. Set `FLUTTERWAVE_SECRET_KEY` and `FLUTTERWAVE_WEBHOOK_HASH`.
3. Add the webhook URL `https://your-domain/api/payments/webhook` in Flutterwave with the same hash.
4. Set a quote on a confirmed booking in the admin, then pay a small real deposit from the client workspace to verify end to end. Confirm:
   - Flutterwave checkout opens with MTN Mobile Money, Airtel Money and card options.
   - After payment, the payment shows as **verified** in **Admin → Payments**, revenue increases, and a receipt appears in the client workspace.
   - The webhook responds `200` (check the Flutterwave dashboard delivery log).
5. Never send payment "verified" status from the browser. The server always verifies with Flutterwave (`/v3/transactions/verify_by_reference`) and checks amount, currency and `tx_ref` before marking a payment verified.

If the merchant account is not ready, leave the keys empty. Clients see a clear “online payments are not active” message, and the studio records offline payments (MTN MoMo, Airtel Money, bank, cash) from the booking page.

## 6. Security checklist

- HTTPS only (Vercel provides this; on a VPS terminate TLS at the proxy). HSTS is sent in production.
- Security headers (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy, nosniff) are set in `next.config.ts`.
- Sessions: random 256-bit tokens, stored hashed, httpOnly + SameSite=Lax + Secure in production, 7-day expiry, deleted on sign-out.
- Passwords: scrypt with per-user salt. Team passwords require 10+ characters.
- Rate limits: login (10 / 10 min), registration (5 / hour), booking (5 / 10 min), contact (4 / 10 min), uploads (12 / 10 min), availability (90 / min). Limits are in-memory per server instance; for multi-instance deployments move `lib/security.ts` buckets to Redis/Upstash.
- CSRF: server actions are protected by Next.js origin checks; route handlers that change state (`/api/uploads`) call `assertSameOrigin`. Cookies are SameSite=Lax.
- Uploads: JPG/PNG/WEBP/GIF/PDF only, max 10 MB, stored outside `public/`, random stored filenames, served through `/api/files/<id>` only to staff or the owning client with `X-Content-Type-Options: nosniff`.
- Admin/portal routes check the session and role on the server for every page and every action.
- Rate-limit and spam protection on public forms (honeypot field + IP limits).
- Audit log: login attempts, booking decisions, payments, settings, availability, team changes, content changes (`Admin → Audit log`).
- Rotate `FLUTTERWAVE_SECRET_KEY`, `RESEND_API_KEY` and database passwords if a device is lost or a team member leaves. Remove team members in **Admin → Team** (their access ends immediately; existing sessions for removed users are invalidated by the cascade on `sessions`).
- Privacy: only privacy-friendly Plausible analytics is supported (no cookies, no personal data). No card data is stored.

## 7. Post-launch operations

Weekly:
- Review **Admin → Overview**: pending bookings, upcoming shoots, unread messages.
- Record offline payments when received; verify pending Flutterwave payments.
- Clear sample placeholders as real work is added.

Monthly:
- Export a database backup and keep it off-site.
- Check `email_log` for failed sends (bounce or API key issues).

Before shoots:
- Add blackout dates for travel/editing days in **Admin → Availability**.
- Confirm bookings with the approved date and time; the slot is locked as soon as you confirm.
