"use server";

import { redirect } from "next/navigation";
import {
  hashPassword,
  verifyPassword,
  verifyDummy,
  createSession,
  destroySession,
} from "@/lib/auth";
import { createUser, emailExists, findUserForLogin } from "@/lib/users";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 10;

// Simple brute-force protection: 5 failures per email, blocked for 15 minutes.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map();

function isBlocked(email) {
  const now = Date.now();
  const recent = (failures.get(email) ?? []).filter((t) => now - t < WINDOW_MS);
  failures.set(email, recent);
  return recent.length >= MAX_FAILURES;
}

function addFailure(email) {
  failures.set(email, [...(failures.get(email) ?? []), Date.now()]);
}

function readEmail(formData) {
  return String(formData.get("email") ?? "").trim().toLowerCase();
}

export async function login(prevState, formData) {
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");

  if (isBlocked(email)) {
    return { error: "Preveč neuspelih poskusov. Poskusite znova čez 15 minut." };
  }

  const user = findUserForLogin(email);
  const ok = user ? verifyPassword(password, user.passwordHash) : (verifyDummy(password), false);

  if (!user || !ok) {
    addFailure(email);
    return { error: "Napačna e-pošta ali geslo." };
  }

  failures.delete(email);
  await createSession(user.id);
  redirect(user.role === "admin" ? "/admin" : "/shop");
}

export async function register(prevState, formData) {
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email) || email.length > 200) {
    return { error: "Vnesite veljaven e-poštni naslov." };
  }
  if (password.length < MIN_PASSWORD) {
    return { error: `Geslo mora imeti vsaj ${MIN_PASSWORD} znakov.` };
  }
  if (emailExists(email)) {
    return { error: "S tem e-poštnim naslovom je račun že ustvarjen." };
  }

  let user;
  try {
    user = createUser(email, hashPassword(password));
  } catch {
    return { error: "Registracija ni uspela. Poskusite znova." };
  }

  await createSession(user.id);
  redirect("/shop");
}

export async function logout() {
  await destroySession();
  redirect("/");
}