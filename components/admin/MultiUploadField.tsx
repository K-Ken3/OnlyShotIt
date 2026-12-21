"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/format";

type Kind = "image" | "video" | "any";

async function uploadToCloudinary(file: File, folder: string, onProgress?: (pct: number) => void): Promise<string> {
  const signResponse = await fetch("/api/admin/media/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  });
  const signData = (await signResponse.json()) as {
    cloudName?: string;
    apiKey?: string;
    timestamp?: number;
    folder?: string;
    signature?: string;
    error?: string;
  };
  if (!signResponse.ok || !signData.cloudName) {
    throw new Error(signData.error ?? "Upload is not available. Add Cloudinary keys in environment settings.");
  }
  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signData.apiKey ?? "");
  form.append("timestamp", String(signData.timestamp));
  form.append("folder", signData.folder ?? folder);
  form.append("signature", signData.signature ?? "");

  return await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${signData.cloudName}/auto/upload`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText) as { secure_url?: string; error?: { message?: string } };
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve(data.secure_url);
        else reject(new Error(data.error?.message ?? "Cloudinary refused the upload."));
      } catch {
        reject(new Error("Unexpected reply from Cloudinary."));
      }
    };
    xhr.onerror = () => reject(new Error("Network error while uploading."));
    xhr.send(form);
  });
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i.test(url) || url.includes("/video/upload/");
}

export default function MultiUploadField({
  id,
  name,
  label,
  defaultValue = [],
  hint,
  kind = "image",
  folder = "on1y/projects",
}: {
  id: string;
  name: string;
  label: string;
  defaultValue?: string[];
  hint?: string;
  kind?: Kind;
  folder?: string;
}) {
  const [items, setItems] = useState<string[]>(defaultValue.filter(Boolean));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const accept =
    kind === "image"
      ? "image/jpeg,image/png,image/webp,image/gif,image/avif"
      : kind === "video"
        ? "video/mp4,video/webm,video/quicktime,video/x-m4v"
        : "image/*,video/*";

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError("");
    setBusy(true);
    const selected = Array.from(files);
    const uploaded: string[] = [];
    try {
      for (let i = 0; i < selected.length; i++) {
        const file = selected[i];
        if (kind === "image" && !file.type.startsWith("image/")) throw new Error(`"${file.name}" is not an image.`);
        if (kind === "video" && !file.type.startsWith("video/")) throw new Error(`"${file.name}" is not a video.`);
        if (file.size > 200 * 1024 * 1024) throw new Error(`"${file.name}" is larger than 200 MB.`);
        setStatus(`Uploading ${i + 1}/${selected.length}${selected.length > 1 ? ` (${file.name})` : ""}…`);
        const url = await uploadToCloudinary(file, folder, (pct) => {
          setStatus(`Uploading ${i + 1}/${selected.length} — ${pct}%`);
        });
        uploaded.push(url);
      }
      setItems((prev) => [...prev, ...uploaded]);
      setStatus(uploaded.length > 1 ? `${uploaded.length} files uploaded` : "Uploaded");
    } catch (e) {
      if (uploaded.length) setItems((prev) => [...prev, ...uploaded]);
      setError(e instanceof Error ? e.message : "Upload failed.");
      setStatus("");
    } finally {
      setBusy(false);
      window.setTimeout(() => setStatus(""), 2000);
    }
  }

  function remove(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function move(index: number, dir: -1 | 1) {
    setItems((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {/* Value submitted to the server action (one URL per line) */}
      <textarea id={id} name={name} value={items.join("\n")} readOnly className="sr-only" aria-hidden tabIndex={-1} />

      <div className="border border-white/10 bg-ink/30 p-3">
        {items.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((url, index) => {
              const video = kind === "video" || (kind === "any" && isVideoUrl(url));
              return (
                <div key={`${url}-${index}`} className="group border border-white/10 bg-charcoal">
                  <div className="relative aspect-[4/3] overflow-hidden bg-black/30">
                    {video ? (
                      <video src={url} className="h-full w-full object-cover" muted playsInline preload="metadata" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
                    )}
                    <span className="absolute left-2 top-2 bg-black/70 px-1.5 py-0.5 font-mono text-[0.48rem] uppercase tracking-[0.14em] text-bone/80">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 border-t border-white/10 px-2 py-1.5">
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="px-1 text-xs text-bone/50 hover:text-bone disabled:opacity-30" aria-label="Move left">←</button>
                      <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} className="px-1 text-xs text-bone/50 hover:text-bone disabled:opacity-30" aria-label="Move right">→</button>
                    </div>
                    <button type="button" onClick={() => remove(index)} className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-red-300/80 hover:text-red-300">Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="px-2 py-6 text-center text-xs text-mist">No media uploaded yet.</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple
            className="hidden"
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "rounded-full border px-4 py-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] transition-colors",
              busy ? "cursor-wait border-white/10 text-mist" : "border-ember/50 text-ember hover:bg-ember hover:text-black",
            )}
          >
            {busy ? status || "Uploading…" : kind === "video" ? "Upload videos" : kind === "image" ? "Upload images" : "Upload media"}
          </button>
          {status && !busy && <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-emerald-300">{status}</span>}
          {items.length > 0 && <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-mist">{items.length} item{items.length === 1 ? "" : "s"}</span>}
        </div>
        {error && <p role="alert" className="mt-2 text-xs leading-relaxed text-red-300">{error}</p>}
      </div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-mist">{hint}</p>}
    </div>
  );
}
