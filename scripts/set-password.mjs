// Мұғалім паролін орнату: npm run teacher:password
import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createInterface } from "node:readline/promises";
const rl = createInterface({ input: process.stdin, output: process.stdout });
const p = (process.env.NEW_PASSWORD ?? (await rl.question("Жаңа пароль (кемі 10 таңба): "))).trim(); rl.close();
if (p.length < 10) { console.error("Пароль тым қысқа. Кемі 10 таңба қажет."); process.exit(1); }
const dir = path.resolve(process.env.DATA_DIR || "data"); mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(path.join(dir, "museum.db"));
db.exec("CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS teacher_tokens(hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)");
const salt = randomBytes(16).toString("hex");
db.prepare("INSERT INTO settings VALUES('teacher_hash',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(`${salt}:${scryptSync(p, salt, 64).toString("hex")}`);
db.exec("DELETE FROM teacher_tokens");
console.log("Дайын. Енді /mugalim бетінен кіруге болады. Бұрынғы кірулер жабылды.");
