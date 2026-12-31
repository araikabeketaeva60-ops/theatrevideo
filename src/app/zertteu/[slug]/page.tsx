import type { Metadata } from "next"; import { notFound } from "next/navigation"; import { artifact } from "@/lib/content"; import { Engine } from "./engine";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: `${artifact((await params).slug)?.name ?? ""}: көркемдік өмірбаяны` }; }
export default async function Page({ params }: P) { const a = artifact((await params).slug); if (!a) notFound(); return <Engine a={a} />; }
