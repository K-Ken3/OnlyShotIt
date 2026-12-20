"use client";

import { useActionState } from "react";
import { sendMessageAction } from "@/lib/actions/contact";
import { ArrowIcon } from "@/components/SocialIcons";

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(sendMessageAction, {});
  return (
    <form action={formAction} className="space-y-6" noValidate={false}>
      <div className="hidden" aria-hidden>
        <label htmlFor="contact-website">Leave this field empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="contact-name">Your name *</label>
          <input id="contact-name" name="name" type="text" required autoComplete="name" className="field" placeholder="Full name" />
        </div>
        <div>
          <label className="label" htmlFor="contact-email">Email *</label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" className="field" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="contact-phone">Phone / WhatsApp</label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" className="field" placeholder="+250 7XX XXX XXX" />
        </div>
        <div>
          <label className="label" htmlFor="contact-subject">Subject *</label>
          <input id="contact-subject" name="subject" type="text" required className="field" placeholder="Project, collaboration, question…" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="contact-message">Message *</label>
        <textarea id="contact-message" name="message" required rows={6} className="field resize-y" placeholder="Tell the studio about your idea, your timing and your budget range." />
      </div>

      {state.error && (
        <p role="alert" className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {state.success}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Sending…" : "Send message"} <ArrowIcon className="h-4 w-4" />
      </button>
      <p className="text-xs leading-relaxed text-mist">
        Your details are used only to answer your message. For a full booking request with dates and packages, use the{" "}
        <a href="/book" className="text-ember underline">booking form</a>.
      </p>
    </form>
  );
}
