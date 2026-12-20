"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, ImagePlus, Loader2, MapPin, Paperclip, Trash2, User } from "lucide-react";
import { createBookingAction } from "@/lib/actions/booking";
import { WhatsAppIcon } from "@/components/SocialIcons";
import { cn, whatsappLink } from "@/lib/format";

type WizardPackage = { name: string; summary: string; priceRwf: number | null; includes: string[]; turnaround: string };
export type WizardService = {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  starting_price_rwf: number | null;
  packages: WizardPackage[];
};

type WizardProps = {
  services: WizardService[];
  initialServiceSlug?: string;
  initialPackage?: string;
  initialCustom?: boolean;
  policies: string;
  whatsapp: string;
  depositPercent: number;
};

type DayInfo = { date: string; open: boolean; reason: string; times: string[] };

const STEPS = [
  { n: 1, label: "Service" },
  { n: 2, label: "Package" },
  { n: 3, label: "Project" },
  { n: 4, label: "Date & time" },
  { n: 5, label: "Location" },
  { n: 6, label: "Contact" },
  { n: 7, label: "References" },
  { n: 8, label: "Review" },
];

const CATEGORIES = [
  "Commercial / Advertisement",
  "Music Video",
  "Brand Campaign",
  "Social Media Reel",
  "Fashion & Lifestyle",
  "Event",
  "Documentary",
  "Photography",
  "Other",
];

const BUDGETS = [
  "Not sure yet — advise me",
  "Under RWF 500,000",
  "RWF 500,000 – 1,500,000",
  "RWF 1,500,000 – 3,000,000",
  "RWF 3,000,000 – 7,000,000",
  "Above RWF 7,000,000",
  "International budget (USD / other)",
];

const LOCATION_HINTS = ["Kigali, Rwanda", "Outside Kigali, Rwanda", "Outside Rwanda (international)", "Studio or location not decided yet"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{7,19}$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export default function BookingWizard({ services, initialServiceSlug, initialPackage, initialCustom, policies, whatsapp, depositPercent }: WizardProps) {
  const reduce = useReducedMotion();
  const initialService = services.find((s) => s.slug === initialServiceSlug) ?? null;
  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState("");

  const [serviceId, setServiceId] = useState<number | null>(initialService?.id ?? null);
  const [customService, setCustomService] = useState<boolean>(!initialService && (!!initialCustom || !initialServiceSlug));
  const [packageName, setPackageName] = useState(initialPackage && initialService?.packages.some((p) => p.name === initialPackage) ? initialPackage : "");
  const [customQuote, setCustomQuote] = useState<boolean>(!!initialCustom);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [budget, setBudget] = useState("");
  const [extra, setExtra] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [alternativeDate, setAlternativeDate] = useState("");
  const [location, setLocation] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [uploads, setUploads] = useState<{ id: number; name: string; token: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [agree, setAgree] = useState(false);

  const [state, formAction, pending] = useActionState(createBookingAction, {});
  const topRef = useRef<HTMLDivElement>(null);

  const service = useMemo(() => services.find((s) => s.id === serviceId) ?? null, [services, serviceId]);
  const selectedPackage = service?.packages.find((p) => p.name === packageName) ?? null;
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const goTo = (next: number) => {
    setStepError("");
    setStep(Math.max(1, Math.min(8, next)));
    window.setTimeout(() => {
      const el = topRef.current;
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
      }
    }, 30);
  };

  function validateStep(current: number): string {
    switch (current) {
      case 1:
        if (!serviceId && !customService) return "Choose a service, or pick “Something else” for a custom project.";
        return "";
      case 2:
        if (!packageName) return "Choose a package or request a custom quotation.";
        return "";
      case 3:
        if (!category) return "Select a project category.";
        if (description.trim().length < 20) return "Describe the project in at least 20 characters.";
        return "";
      case 4:
        if (!preferredDate) return "Select a date on the calendar.";
        if (!preferredTime) return "Select an available time.";
        if (alternativeDate && alternativeDate === preferredDate) return "Choose a different alternative date.";
        if (alternativeDate && alternativeDate < today) return "The alternative date must be in the future.";
        return "";
      case 5:
        if (location.trim().length < 2) return "Add the shooting location, or say that it is not decided yet.";
        return "";
      case 6:
        if (fullName.trim().length < 2) return "Enter your full name.";
        if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address.";
        if (!PHONE_RE.test(phone.trim())) return "Enter a valid phone or WhatsApp number (for example +250 7XX XXX XXX).";
        return "";
      case 7:
        return "";
      case 8:
        if (!agree) return "Please agree to the booking policy before you submit.";
        return "";
      default:
        return "";
    }
  }

  function next() {
    const error = validateStep(step);
    if (error) {
      setStepError(error);
      return;
    }
    goTo(step + 1);
  }

  function prev() {
    goTo(step - 1);
  }

  function chooseService(nextService: WizardService | null) {
    setStepError("");
    if (nextService) {
      setServiceId(nextService.id);
      setCustomService(false);
      setPackageName("");
      setCustomQuote(false);
    } else {
      setServiceId(null);
      setCustomService(true);
      setPackageName("Custom quotation");
      setCustomQuote(true);
    }
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || !fileList.length) return;
    setUploadError("");
    setUploading(true);
    const current = [...uploads];
    const slots = Math.max(0, 5 - current.length);
    const files = Array.from(fileList).slice(0, slots);
    if (fileList.length > slots) setUploadError("You can attach up to 5 reference files.");
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        setUploadError(`${file.name} is larger than 10 MB.`);
        continue;
      }
      try {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/uploads", { method: "POST", body });
        const data = (await response.json()) as { id?: number; name?: string; token?: string; error?: string };
        if (!response.ok || !data.id || !data.token) {
          setUploadError(data.error ?? "The upload failed.");
          continue;
        }
        current.push({ id: data.id, name: data.name ?? file.name, token: data.token });
      } catch {
        setUploadError("The upload failed. Check your connection and try again.");
      }
    }
    setUploads(current);
    setUploading(false);
  }

  const serviceName = service?.title ?? "Custom project";
  const serviceLabel = service?.title ?? (customService ? "Something else / custom project" : "—");

  return (
    <div ref={topRef} className="grid gap-10 lg:grid-cols-12">
      {/* Sidebar */}
      <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
        <div className="border border-white/10 bg-charcoal p-6 md:p-7">
          <p className="kicker">Your booking</p>
          <ol className="mt-5 space-y-1.5">
            {STEPS.map((item) => {
              const done = item.n < step;
              const active = item.n === step;
              return (
                <li key={item.n}>
                  <button
                    type="button"
                    onClick={() => (item.n < step ? goTo(item.n) : undefined)}
                    disabled={item.n >= step}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left font-mono text-[0.62rem] uppercase tracking-[0.2em] transition-colors",
                      active ? "bg-ember/10 text-ember" : done ? "text-bone/70 hover:bg-white/5 hover:text-bone" : "text-bone/30",
                    )}
                  >
                    <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[0.55rem]", active ? "border-ember text-ember" : done ? "border-ember/60 bg-ember/20 text-ember" : "border-white/15")}>
                      {done ? <Check size={11} /> : item.n}
                    </span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ol>

          <dl className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Service</dt>
              <dd className="text-right font-semibold text-bone">{serviceLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Package</dt>
              <dd className="text-right font-semibold text-bone">{packageName || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">Date</dt>
              <dd className="text-right font-semibold text-bone">{preferredDate ? `${preferredDate}${preferredTime ? ` · ${preferredTime}` : ""}` : "—"}</dd>
            </div>
          </dl>

          <p className="mt-5 border-t border-white/10 pt-5 text-xs leading-relaxed text-mist">
            A request is <strong className="text-bone">not confirmed</strong> when you submit it. The studio reviews it first and confirms only after approval. A deposit of {depositPercent}% applies after confirmation.
          </p>
          <a
            href={whatsappLink(whatsapp, "Hello O N 1 Y, I need help with a booking.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-ember hover:text-bone"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" /> Need help? WhatsApp
          </a>
        </div>
      </aside>

      {/* Steps */}
      <div className="lg:col-span-8">
        <form action={formAction} noValidate>
          <input type="hidden" name="website" value="" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
          <input type="hidden" name="service_id" value={serviceId ?? ""} />
          <input type="hidden" name="package_name" value={packageName} />
          <input type="hidden" name="custom_quote" value={customQuote || customService ? "true" : "false"} />
          <input type="hidden" name="category" value={category} />
          <input type="hidden" name="description" value={description} />
          <input type="hidden" name="budget_range" value={budget} />
          <input type="hidden" name="deliverables" value={deliverables} />
          <input type="hidden" name="extra_requirements" value={extra} />
          <input type="hidden" name="preferred_date" value={preferredDate} />
          <input type="hidden" name="preferred_time" value={preferredTime} />
          <input type="hidden" name="alternative_date" value={alternativeDate} />
          <input type="hidden" name="location" value={location} />
          <input type="hidden" name="full_name" value={fullName} />
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="phone" value={phone} />
          <input type="hidden" name="reference_ids" value={JSON.stringify(uploads.map((file) => ({ id: file.id, token: file.token })))} />

          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.26em] text-ember">
              Step {pad(step)} / 08
            </p>
            <div className="h-px flex-1 bg-white/10">
              <div className="h-px bg-ember transition-all duration-500" style={{ width: `${(step / 8) * 100}%` }} />
            </div>
          </div>

          <div className="mt-6 min-h-[420px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduce ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -24 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === 1 && (
                  <StepShell title="WHAT DO YOU NEED?" hint="Select the service that fits your project. You can ask for a custom quote at any time.">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {services.map((item) => {
                        const selected = serviceId === item.id && !customService;
                        return (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => chooseService(item)}
                            aria-pressed={selected}
                            className={cn(
                              "group flex h-full flex-col justify-between border p-5 text-left transition-all",
                              selected ? "border-ember bg-ember/[0.08]" : "border-white/12 bg-charcoal hover:border-white/35",
                            )}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="display text-[1.35rem] leading-[0.95] text-bone">{item.title}</h3>
                                <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", selected ? "border-ember bg-ember text-black" : "border-white/25")}>
                                  {selected && <Check size={12} />}
                                </span>
                              </div>
                              <p className="mt-2.5 text-sm leading-relaxed text-bone/60">{item.tagline}</p>
                            </div>
                            <p className="mt-4 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-mist">
                              {item.packages.length} package{item.packages.length === 1 ? "" : "s"} · {item.starting_price_rwf ? "starting price listed" : "quoted per project"}
                            </p>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => chooseService(null)}
                        aria-pressed={customService}
                        className={cn(
                          "group flex h-full flex-col justify-between border border-dashed p-5 text-left transition-all",
                          customService ? "border-ember bg-ember/[0.08]" : "border-white/25 bg-transparent hover:border-white/50",
                        )}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="display text-[1.35rem] leading-[0.95] text-bone">Something else</h3>
                            <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", customService ? "border-ember bg-ember text-black" : "border-white/25")}>
                              {customService && <Check size={12} />}
                            </span>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-bone/60">Not sure yet, or your project does not fit a listed service. Request a custom quotation.</p>
                        </div>
                        <p className="mt-4 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-mist">Custom quote</p>
                      </button>
                    </div>
                  </StepShell>
                )}

                {step === 2 && (
                  <StepShell title="CHOOSE A PACKAGE." hint={service ? `Packages for ${service.title}. Prices are confirmed in your written quote.` : "Tell us you need a custom quotation and the studio will reply with a scope and price."}>
                    <div className="space-y-3">
                      {service?.packages.map((pkg) => {
                        const selected = packageName === pkg.name && !customQuote;
                        return (
                          <button
                            type="button"
                            key={pkg.name}
                            onClick={() => {
                              setPackageName(pkg.name);
                              setCustomQuote(false);
                            }}
                            aria-pressed={selected}
                            className={cn(
                              "flex w-full items-start gap-4 border p-5 text-left transition-all",
                              selected ? "border-ember bg-ember/[0.08]" : "border-white/12 bg-charcoal hover:border-white/35",
                            )}
                          >
                            <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", selected ? "border-ember bg-ember text-black" : "border-white/25")}>
                              {selected && <Check size={12} />}
                            </span>
                            <span className="flex-1">
                              <span className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="display text-[1.35rem] text-bone">{pkg.name}</span>
                                <span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-bone/70">
                                  {pkg.priceRwf ? `RWF ${pkg.priceRwf.toLocaleString("en-US")}` : "Price on request"}
                                </span>
                              </span>
                              <span className="mt-2 block text-sm leading-relaxed text-bone/65">{pkg.summary}</span>
                              {pkg.includes.length > 0 && (
                                <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                                  {pkg.includes.map((line) => (
                                    <span key={line} className="inline-flex items-center gap-1.5 text-xs text-bone/60">
                                      <span className="h-1 w-1 bg-ember" aria-hidden /> {line}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          setPackageName("Custom quotation");
                          setCustomQuote(true);
                        }}
                        aria-pressed={customQuote}
                        className={cn(
                          "flex w-full items-start gap-4 border border-dashed p-5 text-left transition-all",
                          customQuote ? "border-ember bg-ember/[0.08]" : "border-white/25 hover:border-white/50",
                        )}
                      >
                        <span className={cn("mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", customQuote ? "border-ember bg-ember text-black" : "border-white/25")}>
                          {customQuote && <Check size={12} />}
                        </span>
                        <span>
                          <span className="display block text-[1.35rem] text-bone">Request a custom quotation</span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-bone/65">Describe what you need and the studio will build a scope and price around it.</span>
                        </span>
                      </button>
                    </div>
                  </StepShell>
                )}

                {step === 3 && (
                  <StepShell title="DESCRIBE THE PROJECT." hint="The more the studio knows, the more accurate your quote will be.">
                    <div className="space-y-7">
                      <div>
                        <label className="label" htmlFor="bk-category">Project category *</label>
                        <select id="bk-category" value={category} onChange={(event) => setCategory(event.target.value)} className="field-box">
                          <option value="">Select a category…</option>
                          {CATEGORIES.map((item) => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label" htmlFor="bk-description">Project description * <span className="normal-case tracking-normal text-bone/40">({description.length}/4000)</span></label>
                        <textarea
                          id="bk-description"
                          rows={6}
                          maxLength={4000}
                          value={description}
                          onChange={(event) => setDescription(event.target.value)}
                          className="field-box resize-y"
                          placeholder="What is the film or shoot for? What is the message or feeling? Who is the audience? Share any references, style or ideas."
                        />
                      </div>
                      <div className="grid gap-6 sm:grid-cols-2">
                        <div>
                          <label className="label" htmlFor="bk-budget">Budget range</label>
                          <select id="bk-budget" value={budget} onChange={(event) => setBudget(event.target.value)} className="field-box">
                            <option value="">Select a range (optional)…</option>
                            {BUDGETS.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="label" htmlFor="bk-deliverables">Deliverables needed</label>
                          <input id="bk-deliverables" value={deliverables} onChange={(event) => setDeliverables(event.target.value)} className="field-box" placeholder="e.g. 1 hero film + 3 reels + 10 photos" />
                        </div>
                      </div>
                      <div>
                        <label className="label" htmlFor="bk-extra">Additional requirements</label>
                        <textarea id="bk-extra" rows={3} value={extra} onChange={(event) => setExtra(event.target.value)} className="field-box resize-y" placeholder="Crew, casting, equipment, music, deadlines, usage rights — anything else the studio should know." />
                      </div>
                    </div>
                  </StepShell>
                )}

                {step === 4 && (
                  <StepShell title="PICK A DATE AND TIME." hint="Only open slots are shown. A confirmed booking is needed to reserve a slot — your request is checked again when the studio confirms it.">
                    <AvailabilityPicker
                      value={{ date: preferredDate, time: preferredTime }}
                      onChange={(nextDate, nextTime) => {
                        setPreferredDate(nextDate);
                        setPreferredTime(nextTime);
                      }}
                    />
                    <div className="mt-8 grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="bk-alt">Alternative date (optional)</label>
                        <input id="bk-alt" type="date" min={today} value={alternativeDate} onChange={(event) => setAlternativeDate(event.target.value)} className="field-box" />
                        <p className="mt-2 text-xs text-mist">A second date helps the studio offer options if your first choice is busy.</p>
                      </div>
                      <div className="border border-white/10 bg-charcoal p-5">
                        <p className="label">Selected slot</p>
                        <p className="flex items-center gap-2 text-sm font-semibold text-bone">
                          <CalendarDays size={15} className="text-ember" />
                          {preferredDate || "No date selected"}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-bone">
                          <Clock size={15} className="text-ember" />
                          {preferredTime || "No time selected"}
                        </p>
                      </div>
                    </div>
                  </StepShell>
                )}

                {step === 5 && (
                  <StepShell title="WHERE ARE WE SHOOTING?" hint="A city is enough for now. The exact address can be confirmed later.">
                    <label className="label" htmlFor="bk-location">Shooting location *</label>
                    <input id="bk-location" value={location} onChange={(event) => setLocation(event.target.value)} className="field-box" placeholder="e.g. Kigali, Nyarugenge — rooftop studio" />
                    <div className="mt-4 flex flex-wrap gap-2">
                      {LOCATION_HINTS.map((hint) => (
                        <button
                          key={hint}
                          type="button"
                          onClick={() => setLocation(hint)}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] transition-colors",
                            location === hint ? "border-ember bg-ember text-black" : "border-white/15 text-bone/65 hover:border-bone/50 hover:text-bone",
                          )}
                        >
                          <MapPin size={12} /> {hint}
                        </button>
                      ))}
                    </div>
                    <p className="mt-6 text-xs leading-relaxed text-mist">Travel outside Kigali may add transport costs to your quote. The studio will confirm this before you approve anything.</p>
                  </StepShell>
                )}

                {step === 6 && (
                  <StepShell title="HOW DO WE REACH YOU?" hint="The studio uses these details for the quote, confirmation and updates.">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="label" htmlFor="bk-name">Full name *</label>
                        <input id="bk-name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="field-box" autoComplete="name" placeholder="Your full name" />
                      </div>
                      <div>
                        <label className="label" htmlFor="bk-email">Email *</label>
                        <input id="bk-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="field-box" autoComplete="email" placeholder="you@example.com" />
                      </div>
                      <div>
                        <label className="label" htmlFor="bk-phone">Phone / WhatsApp *</label>
                        <input id="bk-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="field-box" autoComplete="tel" placeholder="+250 7XX XXX XXX" />
                      </div>
                    </div>
                    <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-mist">
                      <User size={13} className="mt-0.5 shrink-0 text-ember" />
                      Already have a client account? Sign in with this same email to see the booking in your workspace after the studio reviews it.
                    </p>
                  </StepShell>
                )}

                {step === 7 && (
                  <StepShell title="ADD REFERENCES." hint="Optional. Share a moodboard, a treatment, a location photo or an example film.">
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-white/25 bg-charcoal px-6 py-12 text-center transition-colors hover:border-ember">
                      <ImagePlus size={26} className="text-ember" />
                      <span className="text-sm font-semibold text-bone">{uploading ? "Uploading…" : "Click to choose files"}</span>
                      <span className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mist">JPG, PNG, WEBP, GIF or PDF · max 10 MB each · up to 5 files</span>
                      <input type="file" className="sr-only" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf" disabled={uploading || uploads.length >= 5} onChange={(event) => { void handleFiles(event.target.files); event.target.value = ""; }} />
                    </label>
                    {uploadError && <p role="alert" className="mt-4 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{uploadError}</p>}
                    {uploads.length > 0 && (
                      <ul className="mt-5 space-y-2">
                        {uploads.map((file) => (
                          <li key={file.id} className="flex items-center justify-between gap-4 border border-white/10 bg-charcoal px-4 py-3">
                            <span className="flex min-w-0 items-center gap-3 text-sm text-bone">
                              <Paperclip size={14} className="shrink-0 text-ember" />
                              <span className="truncate">{file.name}</span>
                            </span>
                            <button type="button" onClick={() => setUploads(uploads.filter((item) => item.id !== file.id))} aria-label={`Remove ${file.name}`} className="text-bone/50 transition-colors hover:text-red-300">
                              <Trash2 size={15} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-6 text-xs leading-relaxed text-mist">Files are stored privately. The studio is the only one who can open them until your booking is linked to your client account.</p>
                  </StepShell>
                )}

                {step === 8 && (
                  <StepShell title="REVIEW AND SEND." hint="Check the details below. You can go back and change anything before sending.">
                    <dl className="border-t border-white/10 text-sm">
                      {[
                        ["Service", serviceLabel],
                        ["Package", packageName],
                        ["Category", category],
                        ["Preferred date", preferredDate ? `${preferredDate} at ${preferredTime}` : "—"],
                        ["Alternative date", alternativeDate || "Not set"],
                        ["Location", location],
                        ["Budget range", budget || "Not stated"],
                        ["Deliverables", deliverables || "Not stated"],
                        ["Description", description],
                        ["Additional requirements", extra || "None"],
                        ["Name", fullName],
                        ["Email", email],
                        ["Phone / WhatsApp", phone],
                        ["References", uploads.length ? uploads.map((file) => file.name).join(", ") : "None"],
                      ].map(([label, value]) => (
                        <div key={label} className="grid gap-1 border-b border-white/10 py-3 sm:grid-cols-3 sm:gap-4">
                          <dt className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-mist">{label}</dt>
                          <dd className="whitespace-pre-line text-bone sm:col-span-2">{value}</dd>
                        </div>
                      ))}
                    </dl>

                    <label className="mt-7 flex cursor-pointer items-start gap-3 border border-white/12 bg-charcoal p-4">
                      <input type="checkbox" checked={agree} onChange={(event) => setAgree(event.target.checked)} className="mt-1 h-4 w-4 accent-[#ff4d00]" />
                      <span className="text-xs leading-relaxed text-bone/70">
                        I understand that this is a <strong className="text-bone">booking request</strong>, not a confirmed booking. O N 1 Y will review it and confirm only after approval. {policies}
                      </span>
                    </label>

                    {state.error && (
                      <div role="alert" className="mt-6 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        <p>{state.error}</p>
                        {/slot|available|date|time/i.test(state.error) && (
                          <button type="button" onClick={() => goTo(4)} className="mt-2 underline hover:text-white">
                            Choose another date or time
                          </button>
                        )}
                      </div>
                    )}
                  </StepShell>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {stepError && (
            <p role="alert" className="mb-4 border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {stepError}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            {step > 1 ? (
              <button type="button" onClick={prev} className="btn-ghost btn-sm">
                <ArrowLeft size={15} /> Back
              </button>
            ) : (
              <Link href="/services" className="btn-ghost btn-sm">View service details</Link>
            )}

            {step < 8 ? (
              <button type="button" onClick={next} className="btn-primary">
                Continue <ArrowRight size={15} />
              </button>
            ) : (
              <button type="submit" disabled={pending || uploading} className="btn-primary px-9">
                {pending ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Sending request…
                  </>
                ) : (
                  <>
                    Submit booking request <ArrowRight size={15} />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function StepShell({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="display text-[clamp(2rem,4.4vw,3.4rem)] text-bone">{title}</h2>
      <p className="mb-8 mt-3 max-w-2xl text-sm leading-relaxed text-bone/60">{hint}</p>
      {children}
    </div>
  );
}

function AvailabilityPicker({
  value,
  onChange,
}: {
  value: { date: string; time: string };
  onChange: (date: string, time: string) => void;
}) {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() + 1 });
  const [days, setDays] = useState<DayInfo[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(`/api/availability?year=${cursor.year}&month=${cursor.month}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("load");
        return (await response.json()) as { days: DayInfo[] };
      })
      .then((data) => {
        if (cancelled) return;
        setDays(data.days);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setDays(null);
        setError("Could not load availability. Check your connection and try again.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cursor, reloadKey]);

  const monthLabel = new Date(Date.UTC(cursor.year, cursor.month - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const firstWeekday = new Date(Date.UTC(cursor.year, cursor.month - 1, 1)).getUTCDay();
  const offset = (firstWeekday + 6) % 7;
  const dim = new Date(Date.UTC(cursor.year, cursor.month, 0)).getUTCDate();
  const currentMonthIndex = now.getFullYear() * 12 + now.getMonth();
  const cursorIndex = cursor.year * 12 + (cursor.month - 1);
  const selectedInfo = days?.find((day) => day.date === value.date) ?? null;

  const shift = (delta: number) => {
    const next = new Date(Date.UTC(cursor.year, cursor.month - 1 + delta, 1));
    setCursor({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
      <div className="border border-white/10 bg-charcoal p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => shift(-1)} disabled={cursorIndex <= currentMonthIndex} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-bone transition-colors hover:border-ember disabled:opacity-30" aria-label="Previous month">
            ←
          </button>
          <p className="font-mono text-[0.66rem] uppercase tracking-[0.24em] text-bone">{monthLabel}</p>
          <button type="button" onClick={() => shift(1)} disabled={cursorIndex >= currentMonthIndex + 6} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-bone transition-colors hover:border-ember disabled:opacity-30" aria-label="Next month">
            →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-7 gap-1 text-center font-mono text-[0.55rem] uppercase tracking-[0.16em] text-mist">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((label) => (
            <span key={label} className="py-1">{label}</span>
          ))}
        </div>

        {loading ? (
          <div className="flex h-56 items-center justify-center gap-2 text-sm text-mist" role="status">
            <Loader2 size={16} className="animate-spin text-ember" /> Checking the studio calendar…
          </div>
        ) : error ? (
          <div className="flex h-56 flex-col items-center justify-center gap-3 px-4 text-center" role="alert">
            <p className="text-sm text-red-200">{error}</p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className="btn-ghost btn-sm">Try again</button>
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-7 gap-1">
            {Array.from({ length: offset }).map((_, index) => (
              <span key={`blank-${index}`} aria-hidden />
            ))}
            {Array.from({ length: dim }, (_, index) => {
              const day = index + 1;
              const date = `${cursor.year}-${pad(cursor.month)}-${pad(day)}`;
              const info = days?.find((item) => item.date === date);
              const open = !!info?.open;
              const selected = value.date === date;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={!open}
                  title={open ? "Available" : info?.reason || "Unavailable"}
                  aria-label={`${date}${open ? " available" : ` — ${info?.reason || "unavailable"}`}`}
                  aria-pressed={selected}
                  onClick={() => {
                    const times = info?.times ?? [];
                    onChange(date, value.date === date && times.includes(value.time) ? value.time : "");
                  }}
                  className={cn(
                    "relative flex h-11 items-center justify-center rounded-sm text-sm font-semibold transition-all",
                    selected
                      ? "bg-ember text-black"
                      : open
                        ? "bg-white/[0.04] text-bone hover:bg-white/15"
                        : "cursor-not-allowed text-bone/20 line-through decoration-bone/20",
                  )}
                >
                  {day}
                  {open && !selected && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-ember" aria-hidden />}
                </button>
              );
            })}
          </div>
        )}

        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-ember" /> Available</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-white/20" /> Unavailable</span>
        </p>
      </div>

      <div className="border border-white/10 bg-charcoal p-4 sm:p-5">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.24em] text-bone">
          {value.date ? `Times on ${value.date}` : "Pick a date first"}
        </p>
        {!value.date ? (
          <p className="mt-4 text-sm leading-relaxed text-mist">Available start times for the chosen day will appear here. Each slot is a {""}studio session block.</p>
        ) : !selectedInfo || !selectedInfo.open ? (
          <p className="mt-4 text-sm leading-relaxed text-mist">{selectedInfo?.reason || "That day is not available. Choose another date."}</p>
        ) : (
          <>
            {selectedInfo.reason && <p className="mt-2 text-xs text-mist">{selectedInfo.reason}</p>}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {selectedInfo.times.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => onChange(value.date, time)}
                  aria-pressed={value.time === time}
                  className={cn(
                    "border px-3 py-3 font-mono text-[0.68rem] tracking-[0.14em] transition-colors",
                    value.time === time ? "border-ember bg-ember text-black" : "border-white/15 text-bone/80 hover:border-bone/50 hover:text-bone",
                  )}
                >
                  {time}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-mist">Times are in Kigali time (CAT, UTC+2).</p>
          </>
        )}
      </div>
    </div>
  );
}
