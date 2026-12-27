import crypto from "crypto";
import { db } from "./db";

export type Role = "customer" | "admin";

export interface User {
  id: string;
  email: string;
  role: Role;
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: Role;
}

export function findUserById(id: string): User | null {
  const row = db
    .prepare("SELECT id, email, role FROM users WHERE id = ?")
    .get(id) as User | undefined;
  return row ?? null;
}

// Includes the password hash, only use it for logging in.
export function findUserForLogin(
  email: string
): (User & { passwordHash: string }) | null {
  const row = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;
  return row
    ? { id: row.id, email: row.email, role: row.role, passwordHash: row.password_hash }
    : null;
}

export function emailExists(email: string): boolean {
  return !!db.prepare("SELECT 1 FROM users WHERE email = ?").get(email);
}

// New accounts are always customers. Admins are made with scripts/make-admin.mjs.
export function createUser(email: string, passwordHash: string): User {
  const id = crypto.randomUUID();
  db.prepare(
    "INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, 'customer')"
  ).run(id, email, passwordHash);
  return { id, email, role: "customer" };
}