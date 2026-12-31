import type { Metadata, Viewport } from "next";
import "@fontsource-variable/noto-serif-display";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/golos-text";
import "./globals.css";
import { Shell, type Hit } from "@/components/shell";
import { artifacts, sources, stations } from "@/lib/content";
import { FIELDS, project, SECTIONS } from "@/lib/shared";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Жады сандығы · интерактивті әдеби мұражай", template: "%s · Жады сандығы" }, description: project.slogan + ". " + project.topic };
export const viewport: Viewport = { themeColor: "#07131f" };
export default function Root({ children }: { children: React.ReactNode }) {
  const index: Hit[] = [
    ...SECTIONS.map((s) => ({ title: s.title, sub: "Бөлім", href: s.href })), { title: "Ғылыми жоба туралы", sub: project.topic, href: "/zhoba" },
    ...artifacts().flatMap((a) => [{ title: a.name, sub: a.visual, href: `/zhadigerler/${a.slug}` }, { title: `${a.name}: ғылыми паспорт`, sub: FIELDS.map((f) => a.passport[f.key]).join(" · "), href: `/pasport/${a.slug}` }, { title: `${a.name}: көркемдік өмірбаяны`, sub: "Бес кезеңдік зерттеу", href: `/zertteu/${a.slug}` }]),
    ...stations().map((s) => ({ title: s.title, sub: s.task, href: `/zertkhana/${s.slug}` })),
    ...sources().map((s) => ({ title: s.citation, sub: `Дереккөз ${s.topic}`, href: "/derekqor?bolim=derekkoz" })),
  ];
  return <html lang="kk"><body><Shell index={index}>{children}</Shell></body></html>;
}
