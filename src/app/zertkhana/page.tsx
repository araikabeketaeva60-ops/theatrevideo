import type { Metadata } from "next"; import { stations } from "@/lib/content"; import { Lab } from "./lab";
export const metadata: Metadata = { title: "Әдеби зертхана" };
export default function Page() { return <Lab items={stations()} />; }
