import StateForm from "@/components/admin/StateForm";
import { saveSiteSettingsAction } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { getAvailabilitySettings, getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

function Field({
  id,
  name,
  label,
  defaultValue,
  hint,
  type = "text",
  placeholder,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: string;
  hint?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className="field-box" />
      {hint && <p className="mt-2 text-xs leading-relaxed text-mist">{hint}</p>}
    </div>
  );
}

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [settings, availability] = await Promise.all([getSiteSettings(), getAvailabilitySettings()]);

  return (
    <div>
      <p className="kicker">Website content</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">SITE SETTINGS</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        Edit the public website without touching code: brand, hero, about page, booking call-to-action, contact details, social links and SEO. Changes go live immediately after saving.
      </p>

      <div className="mt-8 border border-white/10 bg-charcoal p-5 md:p-8">
        <StateForm action={saveSiteSettingsAction} submitLabel="Save website settings">
          <div className="space-y-12">
            <fieldset>
              <legend className="kicker">1 · Brand & identity</legend>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <Field id="set-brand" name="brand" label="Brand wordmark" defaultValue={settings.brand} hint="Shown in the header, footer and emails. Replace with the logo when ready." />
                <Field id="set-legal" name="legalName" label="Legal / studio name" defaultValue={settings.legalName} />
                <Field id="set-tagline" name="tagline" label="Tagline" defaultValue={settings.tagline} />
                <Field id="set-location" name="location" label="Location line" defaultValue={settings.location} />
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-description">Short studio description</label>
                  <textarea id="set-description" name="description" rows={3} defaultValue={settings.description} className="field-box resize-y" />
                </div>
              </div>
            </fieldset>

            <fieldset className="border-t border-white/10 pt-10">
              <legend className="kicker">2 · Homepage hero</legend>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <Field id="set-hero-kicker" name="heroKicker" label="Hero kicker" defaultValue={settings.heroKicker} />
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-hero-lines">Headline lines (one per line — the last line is shown in the accent colour)</label>
                  <textarea id="set-hero-lines" name="heroLines" rows={4} defaultValue={settings.heroLines.join("\n")} className="field-box resize-y font-mono text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-hero-intro">Hero introduction</label>
                  <textarea id="set-hero-intro" name="heroIntro" rows={3} defaultValue={settings.heroIntro} className="field-box resize-y" />
                </div>
                <Field id="set-hero-video" name="heroVideoUrl" label="Hero background video URL" defaultValue={settings.heroVideoUrl} hint="Direct .mp4/.webm file, YouTube or Vimeo link. Leave empty to show the poster image only." placeholder="/media/hero.mp4" />
                <Field id="set-hero-poster" name="heroPosterUrl" label="Hero poster image URL" defaultValue={settings.heroPosterUrl} placeholder="/media/hero-poster.jpg" />
              </div>
            </fieldset>

            <fieldset className="border-t border-white/10 pt-10">
              <legend className="kicker">3 · About page & homepage about section</legend>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <Field id="set-about-heading" name="aboutHeading" label="About heading" defaultValue={settings.aboutHeading} />
                <Field id="set-about-image" name="aboutImage" label="About portrait / main image URL" defaultValue={settings.aboutImage} hint="Replace the sample image with a real portrait of Shaffy or a production photo." />
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-body">Homepage about paragraphs (blank line between paragraphs)</label>
                  <textarea id="set-about-body" name="aboutBody" rows={5} defaultValue={settings.aboutBody.join("\n\n")} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-journey">About page — creative journey (blank line between paragraphs)</label>
                  <textarea id="set-about-journey" name="aboutJourney" rows={5} defaultValue={settings.aboutJourney.join("\n\n")} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-philosophy">Philosophy statement</label>
                  <textarea id="set-about-philosophy" name="aboutPhilosophy" rows={3} defaultValue={settings.aboutPhilosophy} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-approach">Creative approach (one step per line, shown as numbered cards)</label>
                  <textarea id="set-about-approach" name="aboutApproach" rows={5} defaultValue={settings.aboutApproach.join("\n")} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-experience">Production experience paragraphs (blank line between paragraphs)</label>
                  <textarea id="set-about-experience" name="aboutExperience" rows={4} defaultValue={settings.aboutExperience.join("\n\n")} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-statement">Personal statement (shown as a quote)</label>
                  <textarea id="set-about-statement" name="aboutStatement" rows={2} defaultValue={settings.aboutStatement} className="field-box resize-y" />
                </div>
                <div className="md:col-span-2">
                  <label className="label" htmlFor="set-about-bts">Behind-the-scenes image URLs (one per line)</label>
                  <textarea id="set-about-bts" name="aboutBtsImages" rows={3} defaultValue={settings.aboutBtsImages.join("\n")} className="field-box resize-y font-mono text-xs" />
                </div>
              </div>
            </fieldset>

            <fieldset className="border-t border-white/10 pt-10">
              <legend className="kicker">4 · Booking call-to-action</legend>
              <div className="mt-5 grid gap-6">
                <Field id="set-cta-heading" name="bookingCtaHeading" label="Booking CTA heading" defaultValue={settings.bookingCtaHeading} />
                <div>
                  <label className="label" htmlFor="set-cta-body">Booking CTA body</label>
                  <textarea id="set-cta-body" name="bookingCtaBody" rows={3} defaultValue={settings.bookingCtaBody} className="field-box resize-y" />
                  <p className="mt-2 text-xs text-mist">Deposit percentage, working hours and booking policy are edited in <a href="/admin/availability" className="text-ember underline">Availability</a>.</p>
                </div>
              </div>
            </fieldset>

            <fieldset className="border-t border-white/10 pt-10">
              <legend className="kicker">5 · Contact & social links</legend>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <Field id="set-email" name="email" label="Studio email" defaultValue={settings.email} type="email" />
                <Field id="set-phone" name="phone" label="Phone (display format)" defaultValue={settings.phone} placeholder="+250 7XX XXX XXX" />
                <Field id="set-whatsapp" name="whatsapp" label="WhatsApp number (digits only, with country code)" defaultValue={settings.whatsapp} hint="Example: 250790000000. Used for WhatsApp booking help links." />
                <Field id="set-instagram" name="instagram" label="Instagram URL" defaultValue={settings.instagram} placeholder="https://www.instagram.com/on1yshotit/" />
                <Field id="set-tiktok" name="tiktok" label="TikTok URL" defaultValue={settings.tiktok} placeholder="https://www.tiktok.com/@on1yshotit" />
                <Field id="set-youtube" name="youtube" label="YouTube URL (optional)" defaultValue={settings.youtube} />
              </div>
            </fieldset>

            <fieldset className="border-t border-white/10 pt-10">
              <legend className="kicker">6 · SEO</legend>
              <div className="mt-5 grid gap-6">
                <Field id="set-seo-title" name="seoTitle" label="Homepage SEO title" defaultValue={settings.seoTitle} />
                <div>
                  <label className="label" htmlFor="set-seo-desc">Homepage SEO description</label>
                  <textarea id="set-seo-desc" name="seoDescription" rows={3} defaultValue={settings.seoDescription} className="field-box resize-y" />
                </div>
                <div>
                  <label className="label" htmlFor="set-seo-keywords">SEO keywords (comma separated)</label>
                  <textarea id="set-seo-keywords" name="seoKeywords" rows={3} defaultValue={settings.seoKeywords.join(", ")} className="field-box resize-y" />
                  <p className="mt-2 text-xs text-mist">Suggested focus: videographer in Kigali · video production Rwanda · cinematography Rwanda · creative content production Kigali · commercial video production Rwanda.</p>
                </div>
              </div>
            </fieldset>
          </div>
        </StateForm>
      </div>

      <p className="mt-6 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
        Deposit: {availability.depositPercent}% · Currency: {availability.currency} · Slot length: {availability.slotMinutes} min
      </p>
    </div>
  );
}
