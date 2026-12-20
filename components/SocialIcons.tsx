import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

export function InstagramIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <path d="M16.6 3c.35 2.02 1.6 3.36 3.6 3.5v2.63c-1.34.13-2.54-.3-3.68-1.08v5.83c0 4.2-4.2 6.72-7.76 4.8-2.3-1.24-3.4-3.9-2.64-6.36.72-2.34 2.95-3.95 5.55-3.77v2.76c-.36-.11-.74-.15-1.12-.1-1.28.18-2.15 1.25-2.08 2.5.08 1.34 1.28 2.34 2.6 2.27 1.28-.07 2.2-1.02 2.2-2.5V3h2.73z" />
    </svg>
  );
}

export function WhatsAppIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <path d="M12.04 2.5a9.4 9.4 0 0 0-8.1 14.13L2.5 21.5l5-1.4a9.4 9.4 0 1 0 4.54-17.6zm0 1.8a7.6 7.6 0 1 1-3.86 14.14l-.36-.21-2.75.77.75-2.66-.23-.38A7.6 7.6 0 0 1 12.04 4.3zm-3.2 3.55c-.2 0-.5.07-.76.35-.26.28-.98.96-.98 2.3 0 1.35.98 2.64 1.12 2.83.14.19 1.9 3.03 4.7 4.13 2.32.92 2.8.74 3.3.7.5-.05 1.63-.66 1.86-1.3.23-.65.23-1.2.16-1.31-.07-.12-.26-.19-.54-.33-.28-.14-1.63-.8-1.88-.9-.26-.09-.44-.14-.63.14-.19.28-.72.9-.88 1.08-.16.19-.33.21-.6.07-.28-.14-1.18-.43-2.24-1.38-.83-.74-1.39-1.65-1.55-1.93-.16-.28-.02-.43.12-.57.12-.12.28-.33.42-.49.14-.16.19-.28.28-.47.09-.19.05-.35-.02-.49-.07-.14-.63-1.52-.86-2.08-.23-.55-.46-.47-.63-.48h-.55z" />
    </svg>
  );
}

export function YouTubeIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden {...props}>
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
    </svg>
  );
}

export function ArrowIcon({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="square" />
    </svg>
  );
}
