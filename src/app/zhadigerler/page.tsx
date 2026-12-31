import type { Metadata } from "next"; import { artifacts } from "@/lib/content"; import { Hall } from "./hall";
export const metadata: Metadata = { title: "Жәдігерлер залы" };
export default function Page() { return <Hall items={artifacts()} />; }
