import initSqlJs from "sql.js/dist/sql-wasm-browser.js"; import { SCHEMA } from "../src/lib/schema";
type Val = string | number | null; let D: any;
export async function openDb(wasmBinary: Uint8Array) { const SQL = await (initSqlJs as any)({ wasmBinary }); D = new SQL.Database(); D.exec(SCHEMA); }
export const db = () => D;
export function all<T>(sql: string, ...p: Val[]): T[] { const s = D.prepare(sql); try { s.bind(p); const r: T[] = []; while (s.step()) r.push(s.getAsObject()); return r; } finally { s.free(); } }
export const one = <T>(sql: string, ...p: Val[]): T | undefined => all<T>(sql, ...p)[0];
export const run = (sql: string, ...p: Val[]) => { D.run(sql, p); return { lastInsertRowid: one<{ r: number }>("SELECT last_insert_rowid() r")!.r, changes: D.getRowsModified() }; };
export function tx<T>(fn: () => T): T { D.exec("BEGIN"); try { const r = fn(); D.exec("COMMIT"); return r; } catch (e) { D.exec("ROLLBACK"); throw e; } }
