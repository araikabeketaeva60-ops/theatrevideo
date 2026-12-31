import type { Metadata } from "next"; import { notFound, redirect } from "next/navigation"; import { isTeacher } from "@/lib/auth"; import { Panel } from "../panel"; import { TABS } from "../tabs";
export const metadata: Metadata = { title: "Мұғалім кабинеті", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ bolim: string }> }) { if (!(await isTeacher())) redirect("/mugalim"); const { bolim } = await params; const t = TABS.find((x) => x.key === bolim); if (!t) notFound(); return <Panel tab={t.key} />; }
