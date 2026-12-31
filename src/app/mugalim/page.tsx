import type { Metadata } from "next"; import { redirect } from "next/navigation"; import { isTeacher, teacherConfigured } from "@/lib/auth"; import { Login } from "./login";
export const metadata: Metadata = { title: "Мұғалім кабинеті", robots: { index: false } };
export default async function Page() { if (await isTeacher()) redirect("/mugalim/tazhiribe"); return <Login configured={teacherConfigured()} />; }
