export type Kind = "fact" | "interpretation";
export type FieldKey = "status" | "cause" | "fate" | "narration" | "memory" | "limit";
export type Criterion = Exclude<FieldKey, "limit">;
export type Shot = { image: string; alt: string; label: string };
export type Artifact = {
  slug: string; name: string; image: string; ratio: number; model: string; visual: string; locator: string;
  passport: Record<FieldKey, string>; tags: Record<Criterion, string[]>; path: { before: Shot; after: Shot };
};
export type Stage = { n: number; key: Criterion; title: string; action: string; kind: Kind; question: string };
export type Source = { citation: string; url: string; topic: string };
export type DiagTask = { skill: number; text: string; key: string };
export type Diagnostics = { a: DiagTask[]; b: DiagTask[]; instructions: string; draft?: boolean };
export type Entry = { kind: string; ref: string; data: Record<string, any>; updated: number };
export type Review = { ref: string; score: number | null; comment: string };
export type Me = { mode: "guest" | "participant"; code: string | null; readOnly: boolean; entries: Entry[]; feedback: Record<string, string>; reviews: Review[] };
export type Phase = "pre" | "post";
export type Group = "control" | "experiment";
/** null = «Дерек жоқ» (ешқашан 0 емес) */
export type Scores = (number | null)[];
export type Participant = { id: number; code: string; grp: Group; key: string; pre: Scores; post: Scores; workspaceId: number | null; done: number };
export type SessionRow = { id: number; name: string; status: "draft" | "active" | "finished"; is_demo: number; created: number; started: number | null; finished: number | null; control: number; experiment: number };
