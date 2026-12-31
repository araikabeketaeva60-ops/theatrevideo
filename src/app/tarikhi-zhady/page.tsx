import type { Metadata } from "next"; import { artifacts } from "@/lib/content"; import { FateMap } from "./map";
export const metadata: Metadata = { title: "Тарихи жады" };
export default function Page() { return <FateMap items={artifacts()} />; }
