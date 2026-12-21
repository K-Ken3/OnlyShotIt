"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/format";

type LogoItem = { name: string; logo: string; href: string };

async function uploadToCloudinary(file: File, folder: string): Promise<string> {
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
  const secureUrl = await new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${signData.cloudName}/auto/upload`);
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
  return secureUrl;
}

export default function ClientLogosField({
  name,
  defaultValue,
  folder = "on1y/brands",
}: {
  name: string;
  defaultValue: LogoItem[];
  folder?: string;
}) {
  const [items, setItems] = useState<LogoItem[]>(
    defaultValue.length ? defaultValue.map((i) => ({ name: i.name, logo: i.logo, href: i.href ?? "" })) : [],
  );
  const [busyIndex, setBusyIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  function update(index: number, patch: Partial<LogoItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }
  function remove(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }
  function add() {
    setItems((prev) => [...prev, { name: "", logo: "", href: "" }]);
  }

  async function handleUpload(index: number, file: File) {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file (PNG, JPG, WEBP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Logo file is larger than 10 MB. Compress it first.");
      return;
    }
    setBusyIndex(index);
    try {
      const url = await uploadToCloudinary(file, folder);
      update(index, { logo: url });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusyIndex(null);
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items.filter((i) => i.name || i.logo))} />
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="grid gap-3 border border-white/10 bg-ink/40 p-3 md:grid-cols-[88px_1fr_1fr_auto] md:items-start">
            <div className="flex h-[72px] w-[88px] items-center justify-center border border-white/10 bg-charcoal p-2">
              {item.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.logo} alt={item.name || "Logo"} className="max-h-full w-auto max-w-full object-contain" />
              ) : (
                <span className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-mist">No logo</span>
              )}
            </div>
            <div>
              <label className="label">Brand name</label>
              <input
                value={item.name}
                onChange={(e) => update(index, { name: e.target.value })}
                className="field-box"
                placeholder="e.g. IRIBA Coffee"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  ref={(el) => { fileRefs.current[index] = el; }}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void handleUpload(index, file);
                  }}
                />
                <button
                  type="button"
                  disabled={busyIndex === index}
                  onClick={() => fileRefs.current[index]?.click()}
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] transition-colors",
                    busyIndex === index ? "cursor-wait border-white/10 text-mist" : "border-ember/50 text-ember hover:bg-ember hover:text-black",
                  )}
                >
                  {busyIndex === index ? "Uploading…" : "Upload logo"}
                </button>
                {item.logo && (
                  <span className="max-w-[220px] truncate font-mono text-[0.5rem] text-mist" title={item.logo}>
                    {item.logo.startsWith("http") ? "Cloudinary" : item.logo}
                  </span>
                )}
              </div>
            </div>
            <div>
              <label className="label">Link when clicked (optional)</label>
              <input
                value={item.href}
                onChange={(e) => update(index, { href: e.target.value })}
                className="field-box"
                placeholder={`/work?q=${item.name || "BrandName"}`}
              />
              <p className="mt-2 text-[11px] leading-relaxed text-mist">Leave empty to auto-link to <span className="text-bone/70">/work?q=BrandName</span>.</p>
            </div>
            <div className="md:pt-6">
              <button
                type="button"
                onClick={() => remove(index)}
                className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/60 hover:border-red-400/50 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-xs leading-relaxed text-red-300">{error}</p>}
      <button
        type="button"
        onClick={add}
        className="mt-4 rounded-full border border-white/20 px-4 py-2 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-bone/80 hover:border-ember hover:text-ember"
      >
        + Add brand logo
      </button>
    </div>
  );
}
