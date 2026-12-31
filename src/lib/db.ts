import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

const SCHEMA = `
PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000;
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS teacher_tokens(hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(id INTEGER PRIMARY KEY, name TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN('draft','active','finished')), is_demo INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, started INTEGER, finished INTEGER);
CREATE TABLE IF NOT EXISTS participants(id INTEGER PRIMARY KEY, session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE, code TEXT NOT NULL, grp TEXT NOT NULL CHECK(grp IN('control','experiment')), key TEXT NOT NULL UNIQUE, UNIQUE(session_id, code));
CREATE TABLE IF NOT EXISTS workspaces(id INTEGER PRIMARY KEY, participant_id INTEGER UNIQUE REFERENCES participants(id) ON DELETE CASCADE, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS visitor_tokens(hash TEXT PRIMARY KEY, workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS entries(workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE, kind TEXT NOT NULL, ref TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY(workspace_id, kind, ref));
CREATE TABLE IF NOT EXISTS grades(participant_id INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE, phase TEXT NOT NULL CHECK(phase IN('pre','post')), skill INTEGER NOT NULL CHECK(skill BETWEEN 0 AND 4), score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 2), PRIMARY KEY(participant_id, phase, skill));
CREATE TABLE IF NOT EXISTS reviews(workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE, ref TEXT NOT NULL, score INTEGER, comment TEXT NOT NULL DEFAULT '', updated INTEGER NOT NULL, PRIMARY KEY(workspace_id, ref));
CREATE TABLE IF NOT EXISTS content(key TEXT PRIMARY KEY, value TEXT NOT NULL, updated INTEGER NOT NULL);
`;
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
