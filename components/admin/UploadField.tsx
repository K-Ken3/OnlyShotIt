"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/format";

type UploadFieldProps = {
  id: string;
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  hint?: string;
  kind?: "image" | "video" | "any";
  folder?: string;
  className?: string;
  textarea?: boolean;
  rows?: number;
};

/**
 * URL field with an "Upload" button. Files go straight from the browser to Cloudinary (signed request),
 * so videos of any size work on serverless hosting. The Cloudinary URL is saved into the field.
 */
export default function UploadField({
  id,
  name,
  label,
  defaultValue = "",
  placeholder,
  hint,
  kind = "any",
  folder = "on1y/reels",
  className,
  textarea = false,
  rows = 3,
}: UploadFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "signing" | "uploading" | "done">("idle");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const accept = kind === "image" ? "image/jpeg,image/png,image/webp,image/gif,image/avif" : kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*,video/*";

  async function upload(file: File) {
    setError("");
    setProgress(0);
    if (kind === "image" && !file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (kind === "video" && !file.type.startsWith("video/")) {
      setError("Choose a video file.");
      return;
    }
    if (file.size > 200 * 1024 * 1024) {
      setError("The file is larger than 200 MB. Compress it first, or paste a link instead.");
      return;
    }
    setStatus("signing");
    try {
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
        setStatus("idle");
        setError(signData.error ?? "Upload is not available. Add your Cloudinary keys in the environment settings.");
        return;
      }
      setStatus("uploading");
      const form = new FormData();
      form.append("file", file);
      form.append("api_key", signData.apiKey ?? "");
      form.append("timestamp", String(signData.timestamp));
      form.append("folder", signData.folder ?? folder);
      form.append("signature", signData.signature ?? "");

      const secureUrl = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `https://api.cloudinary.com/v1_1/${signData.cloudName}/auto/upload`);
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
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
      setValue(secureUrl);
      setStatus("done");
    } catch (uploadError) {
      setStatus("idle");
      setError(uploadError instanceof Error ? uploadError.message : "The upload failed.");
    }
  }

  const busy = status === "signing" || status === "uploading";

  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea id={id} name={name} rows={rows} value={value} onChange={(event) => setValue(event.target.value)} placeholder={placeholder} className="field-box resize-y font-mono text-xs" />
      ) : (
        <input id={id} name={name} value={value} onChange={(event) => setValue(event.target.value)} placeholder={placeholder} className="field-box" />
      )}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void upload(file);
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "rounded-full border px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] transition-colors",
            busy ? "cursor-wait border-white/10 text-mist" : "border-ember/50 text-ember hover:bg-ember hover:text-black",
          )}
        >
          {status === "signing" ? "Preparing…" : status === "uploading" ? `Uploading ${progress}%` : kind === "video" ? "Upload video" : kind === "image" ? "Upload image" : "Upload file"}
        </button>
        {status === "done" && <span className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-emerald-300">Uploaded — save the form to keep it</span>}
        {value && !busy && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              setStatus("idle");
            }}
            className="font-mono text-[0.55rem] uppercase tracking-[0.16em] text-mist hover:text-bone"
          >
            Clear
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-xs leading-relaxed text-red-300">{error}</p>}
      {hint && <p className="mt-2 text-xs leading-relaxed text-mist">{hint}</p>}
      {value && kind === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-3 h-20 w-20 border border-white/10 object-cover" />
      )}
    </div>
  );
}
