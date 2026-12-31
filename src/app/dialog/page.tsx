import type { Metadata } from "next"; import { artifacts } from "@/lib/content"; import { SLUGS } from "@/lib/shared"; import { Dialogue } from "./dialogue";
export const metadata: Metadata = { title: "Заттар диалогі" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams; const ok = (s?: string) => SLUGS.find((x) => x === s);
  const a = ok(q.a) ?? (ok(q.b) === "kiiz-uy" ? "kebezhe" : "kiiz-uy"); const b = ok(q.b) && ok(q.b) !== a ? ok(q.b)! : SLUGS.find((s) => s !== a)!;
  return <Dialogue items={artifacts()} a0={a} b0={b} />;
}
