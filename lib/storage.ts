import "server-only";
import crypto from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const CLOUDINARY_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

/** True when Cloudinary credentials are present. On Vercel (temporary disk) Cloudinary is required for uploads. */
export function cloudinaryConfigured(): boolean {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

/** Creates a short-lived signature so the browser can upload a file directly to Cloudinary (large videos bypass the server limit). */
export function signClientUpload(folder: string): { cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string } | null {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !apiSecret) return null;
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
  return { cloudName: cloud, apiKey, timestamp, folder, signature };
}

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

export function isAllowedMime(mime: string): boolean {
  return Object.prototype.hasOwnProperty.call(MIME_EXT, mime);
}

/**
 * Stores an uploaded reference file.
 * Uses Cloudinary signed uploads when CLOUDINARY_* env vars exist, otherwise a private local `uploads/` folder.
 */
export async function storeUpload(buffer: Buffer, filename: string, mime: string): Promise<{ storedName: string }> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloud && apiKey && apiSecret) {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = "on1y/references";
      const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
      const form = new FormData();
      form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }), filename);
      form.append("api_key", apiKey);
      form.append("timestamp", String(timestamp));
      form.append("folder", folder);
      form.append("signature", signature);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/auto/upload`, { method: "POST", body: form });
      const data = (await response.json()) as { secure_url?: string };
      if (response.ok && data.secure_url) return { storedName: `cloudinary:${data.secure_url}` };
    } catch {
      // Fall back to local private storage below.
    }
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const storedName = `${crypto.randomBytes(16).toString("hex")}${MIME_EXT[mime] ?? ".bin"}`;
  await writeFile(path.join(UPLOAD_DIR, storedName), buffer);
  return { storedName };
}

export function isCloudStored(storedName: string): boolean {
  return storedName.startsWith("cloudinary:");
}

export function cloudUrl(storedName: string): string {
  return storedName.slice("cloudinary:".length);
}

export async function readUpload(storedName: string): Promise<Buffer> {
  const safe = path.basename(storedName);
  return readFile(path.join(UPLOAD_DIR, safe));
}
