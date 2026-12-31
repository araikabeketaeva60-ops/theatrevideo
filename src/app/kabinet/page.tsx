import type { Metadata } from "next"; import { artifacts, stations } from "@/lib/content"; import { Cabinet } from "./cabinet";
export const metadata: Metadata = { title: "Зерттеуші кабинеті" };
export default function Page() { return <Cabinet items={artifacts().map((a) => ({ slug: a.slug, name: a.name, image: a.image }))} stations={stations()} />; }
