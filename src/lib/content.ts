import "server-only";
import artifactsJson from "@content/artifacts.json";
import labJson from "@content/lab.json";
import sourcesJson from "@content/sources.json";
import diagJson from "@content/diagnostics.json";
import { one, run } from "./db";
import { STATIONS, type StationId } from "./shared";
import type { Artifact, Diagnostics, FieldKey, Source } from "./types";

/** Мұғалім кабинетінде енгізілген мәтін content/*.json файлындағыдан басым. */
function override<T>(key: string): T | null {
  const r = one<{ value: string }>("SELECT value FROM content WHERE key=?", key);
  return r ? (JSON.parse(r.value) as T) : null;
}
export const setContent = (key: string, value: unknown) =>
  run("INSERT INTO content VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated=excluded.updated", key, JSON.stringify(value), Date.now());

export type PassportOverride = Record<string, { locator: string; passport: Record<FieldKey, string> }>;
export function artifacts(): Artifact[] {
  const o = override<PassportOverride>("passports");
  return (artifactsJson as Artifact[]).map((a) => (o?.[a.slug] ? { ...a, locator: o[a.slug].locator, passport: { ...a.passport, ...o[a.slug].passport } } : a));
}
export const artifact = (slug: string) => artifacts().find((a) => a.slug === slug);
export const sources = () => override<Source[]>("sources") ?? (sourcesJson as Source[]);
/** Мұғалім тізімді өзі енгізбеген болса, бастапқы ұсынылған тізім көрсетіледі. */
export const sourcesProposed = () => !override<Source[]>("sources");
export const diagnostics = () => override<Diagnostics>("diagnostics") ?? (diagJson as Diagnostics);

export type Station = { id: StationId; slug: string; title: string; image: string; task: string; cards?: { id: string; text: string }[] };
/** Кілт пен түсіндірме алынып тасталған нұсқа: тек осы клиентке беріледі. */
export const stations = (): Station[] =>
  STATIONS.map((id) => {
    const s = labJson[id] as any;
    return { id, slug: s.slug, title: s.title, image: s.image, task: s.task, ...(s.cards ? { cards: s.cards.map((c: any) => ({ id: c.id, text: c.text })) } : {}) };
  });
export const feedbackFor = (id: StationId) => labJson[id].feedback;
export const factKeys = () => Object.fromEntries(labJson.III.cards.map((c) => [c.id, c.key])) as Record<string, string>;
