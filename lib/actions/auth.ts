"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, destroySession, findUserByEmail, hashPassword, verifyPassword } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { one } from "@/lib/db";
import { errorMessage, fieldErrors, isEmail, isPhone, str, type ActionState } from "@/lib/forms";
import { clientKey, rateLimit } from "@/lib/security";

function destinationFor(role: string, next: string): string {
  if (role === "client") return "/portal";
  if (next.startsWith("/admin") && !next.startsWith("//")) return next;
  return "/admin";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const headerList = await headers();
  const limit = rateLimit(clientKey(headerList, "login"), 10, 10 * 60 * 1000);
  if (!limit.ok) return { error: `Too many attempts. Try again in ${limit.retryAfterSec} seconds.` };

  const email = str(formData, "email");
  const password = String(formData.get("password") ?? "");
  const next = str(formData, "next");
  if (!email || !password) return fieldErrors(["Enter your email and password."]);

  const user = await findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    await logAudit(null, "login_failed", "user", email);
    return fieldErrors(["Email or password is not correct."]);
  }
  await createSession(user.id);
  await logAudit(user, "login", "user", user.id);
  redirect(destinationFor(user.role, next));
}

export async function registerClientAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const headerList = await headers();
  const limit = rateLimit(clientKey(headerList, "register"), 5, 60 * 60 * 1000);
  if (!limit.ok) return { error: "Too many sign-up attempts. Try again later." };

  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const phone = str(formData, "phone");
  const password = String(formData.get("password") ?? "");

  const errors: string[] = [];
  if (name.length < 2 || name.length > 120) errors.push("Enter your full name.");
  if (!isEmail(email)) errors.push("Enter a valid email address.");
  if (phone && !isPhone(phone)) errors.push("Enter a valid phone number.");
  if (password.length < 8) errors.push("Use at least 8 characters for your password.");
  if (errors.length) return fieldErrors(errors);

  try {
    const existing = await one<{ id: number }>("SELECT id FROM users WHERE lower(email) = lower($1)", [email]);
    if (existing) return fieldErrors(["An account already exists for this email. Sign in instead."]);
    const created = await one<{ id: number }>(
      "INSERT INTO users (email, password_hash, name, role, phone) VALUES ($1, $2, $3, 'client', $4) RETURNING id",
      [email, hashPassword(password), name, phone || null],
    );
    if (!created) return fieldErrors(["Could not create the account."]);
    await createSession(created.id);
    await logAudit({ id: created.id, email }, "register", "user", created.id);
  } catch (error) {
    return fieldErrors([errorMessage(error)]);
  }
  redirect("/portal");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
