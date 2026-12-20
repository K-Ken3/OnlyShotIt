export type ActionState = { error?: string; success?: string; ok?: boolean; link?: string; ref?: string };

export function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function numOrNull(formData: FormData, key: string): number | null {
  const raw = str(formData, key).replace(/[,\s]/g, "");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function boolField(formData: FormData, key: string): boolean {
  const raw = formData.get(key);
  return raw === "on" || raw === "true" || raw === "1";
}

export function jsonField<T>(formData: FormData, key: string, fallback: T): T {
  try {
    const raw = str(formData, key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function linesField(formData: FormData, key: string): string[] {
  return str(formData, key)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function csvField(formData: FormData, key: string): string[] {
  return str(formData, key)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-()]{7,19}$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim()) && value.length <= 200;
}

/** Accepts Rwandan numbers (07x..., 2507x..., +2507x...) and international numbers. */
export function isPhone(value: string): boolean {
  return PHONE_RE.test(value.trim());
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export function fieldErrors(errors: string[]): ActionState {
  return { error: errors[0] ?? "Please check the form." };
}
