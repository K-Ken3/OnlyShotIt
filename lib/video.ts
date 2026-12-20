export type VideoEmbed =
  | { kind: "youtube"; embedUrl: string; thumbnail: string }
  | { kind: "vimeo"; embedUrl: string }
  | { kind: "file"; embedUrl: string }
  | { kind: "external"; embedUrl: string };

export function parseVideo(url: string | null | undefined): VideoEmbed | null {
  if (!url) return null;
  const clean = url.trim();
  if (!clean) return null;

  const yt = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  if (yt) {
    return {
      kind: "youtube",
      embedUrl: `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0&modestbranding=1`,
      thumbnail: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
    };
  }

  const vimeo = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) {
    return { kind: "vimeo", embedUrl: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1` };
  }

  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(clean) || clean.startsWith("/media/")) {
    return { kind: "file", embedUrl: clean };
  }

  if (/^https?:\/\//i.test(clean)) return { kind: "external", embedUrl: clean };
  return null;
}

/** Only allow http(s) or site-relative URLs in rendered links/media. */
export function safeUrl(url: string | null | undefined): string {
  if (!url) return "";
  const clean = url.trim();
  if (clean.startsWith("/") && !clean.startsWith("//")) return clean;
  if (/^https?:\/\//i.test(clean)) return clean;
  return "";
}
