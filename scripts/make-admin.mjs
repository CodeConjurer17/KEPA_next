import Database from "better-sqlite3";
import os from "os";
import path from "path";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.log('Uporaba: node scripts/make-admin.mjs "tvoja@posta.si"');
  process.exit(1);
}

const dbPath =
  process.env.DB_PATH ?? path.join(os.homedir(), "KEPA_data", "kepa.db");
const db = new Database(dbPath);

const result = db
  .prepare("UPDATE users SET role = 'admin' WHERE email = ?")
  .run(email);

console.log(
  result.changes
    ? `${email} je zdaj admin.`
    : `Uporabnik ${email} ne obstaja. Najprej se registrirajte na strani.`
);