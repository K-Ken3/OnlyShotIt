import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, sql } from "./db";
import type { Role, User } from "./types";

export { hashPassword, verifyPassword } from "./password";

export const SESSION_COOKIE = "on1y_session";
const SESSION_DAYS = 7;

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number): Promise<void> {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql("DELETE FROM sessions WHERE expires_at < now()");
  await sql("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [
    hashToken(token),
    userId,
    expires,
  ]);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await sql("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  store.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await one<User>(
    `SELECT u.id, u.email, u.name, u.role, u.phone
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  return row ?? null;
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(roles: Role[]): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/admin")}`);
  if (!roles.includes(user.role)) redirect(user.role === "client" ? "/portal" : "/admin");
  return user;
}

export async function requireStaff(): Promise<User> {
  return requireRole(["admin", "editor"]);
}

export async function requireAdmin(): Promise<User> {
  return requireRole(["admin"]);
}

export function isStaff(user: User | null): boolean {
  return !!user && (user.role === "admin" || user.role === "editor");
}

export async function findUserByEmail(email: string): Promise<(User & { password_hash: string }) | null> {
  return one<User & { password_hash: string }>(
    "SELECT id, email, name, role, phone, password_hash FROM users WHERE lower(email) = lower($1)",
    [email.trim()],
  );
}
