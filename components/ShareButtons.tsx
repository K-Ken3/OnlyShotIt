"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/SocialIcons";

export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function nativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // The user closed the share sheet.
      }
    } else {
      await copy();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-mist">Share</span>
      <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-bone/75 transition-colors hover:border-ember hover:text-bone">
        {copied ? <Check size={13} className="text-ember" /> : <Link2 size={13} />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-bone/75 transition-colors hover:border-ember hover:text-bone"
      >
        <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
      </a>
      <button type="button" onClick={nativeShare} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-bone/75 transition-colors hover:border-ember hover:text-bone">
        <Share2 size={13} /> More
      </button>
    </div>
  );
}
