import crypto from "crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { findUserById, type User } from "./users";

const COOKIE_NAME = "kepa_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short");
  }
  return secret;
}

function sign(value: string): string {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("base64url");
}

/* ───────── passwords ───────── */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// Used when an email doesn't exist, so the response time doesn't reveal it.
let dummyHash: string | null = null;
export function verifyDummy(password: string): void {
  dummyHash ??= hashPassword("dummy-password");
  verifyPassword(password, dummyHash);
}

/* ───────── session ───────── */

export async function createSession(userId: string): Promise<void> {
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  const payload = `${userId}.${expires}`;

  (await cookies()).set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

// The logged-in user (read fresh from the database), or null.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const [userId, expires, signature] = token.split(".");
  if (!userId || !expires || !signature) return null;

  const a = Buffer.from(signature);
  const b = Buffer.from(sign(`${userId}.${expires}`));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (Number(expires) <= Date.now()) return null;

  return findUserById(userId);
});

/* ───────── guards (call at the top of pages and actions) ───────── */

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/prijava");
  return user;
}

// Everyone who isn't an admin gets a normal 404, so /admin looks like it doesn't exist.
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") notFound();
  return user;
}