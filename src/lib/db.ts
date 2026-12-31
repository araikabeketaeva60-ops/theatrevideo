import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { SCHEMA } from "./schema";

const g = globalThis as unknown as { __museumDb?: DatabaseSync };
export function db() {
  if (!g.__museumDb) {
    const dir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || "data");
    mkdirSync(dir, { recursive: true });
    const d = new DatabaseSync(path.join(dir, "museum.db"));
    d.exec(SCHEMA);
    // 90 күннен ескі қонақ жазбалары тазартылады
    d.prepare("DELETE FROM workspaces WHERE participant_id IS NULL AND created < ?").run(Date.now() - 90 * 864e5);
    g.__museumDb = d;
  }
  return g.__museumDb;
}
type Val = string | number | null;
export const all = <T>(sql: string, ...p: Val[]) => db().prepare(sql).all(...p) as T[];
export const one = <T>(sql: string, ...p: Val[]) => db().prepare(sql).get(...p) as T | undefined;
export const run = (sql: string, ...p: Val[]) => db().prepare(sql).run(...p);
export function tx<T>(fn: () => T): T {
  const d = db(); d.exec("BEGIN IMMEDIATE");
  try { const r = fn(); d.exec("COMMIT"); return r; } catch (e) { d.exec("ROLLBACK"); throw e; }
}
