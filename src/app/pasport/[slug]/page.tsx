import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation"; import { BookOpen } from "lucide-react";
import { artifact, artifacts } from "@/lib/content"; import { FIELDS, project } from "@/lib/shared"; import { Viewer } from "@/components/viewer"; import { KindTag, PdfLinks, Rule } from "@/components/ui"; import { MarkVisit } from "@/components/mark-visit";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: `${artifact((await params).slug)?.name ?? ""}: ғылыми паспорт` }; }
export default async function Page({ params }: P) {
  const a = artifact((await params).slug); if (!a) notFound();
  return <div className="wrap pt-8"><MarkVisit slug={a.slug} />
    <nav aria-label="Паспорттар" className="no-bar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4">{artifacts().map((x) => <Link key={x.slug} href={`/pasport/${x.slug}`} aria-current={x.slug === a.slug ? "page" : undefined} className="btn btn-line shrink-0 aria-[current]:border-gold aria-[current]:bg-gold/20">{x.name}</Link>)}</nav>
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.12fr] lg:gap-14">
      <div className="lg:sticky lg:top-24"><p className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-tight">Ғылыми паспорт</p><Rule className="mt-3 mb-6" /><Viewer key={a.slug} name={a.name} image={a.image} model={a.model} ratio={a.ratio} /></div>
      <article className="paper overflow-hidden">
        <div className="p-6 md:p-9"><h1 className="text-[clamp(2rem,3.4vw,3rem)]">{a.name}</h1>
          <p className="mt-3 flex items-start gap-2 text-[#5a4c3a]"><BookOpen size={20} className="mt-1 shrink-0" />{a.locator}</p>
          <dl className="mt-5">{FIELDS.map((f) => <div key={f.key} className={`grid gap-1 border-t border-antique/45 py-4 sm:grid-cols-[190px_1fr] sm:gap-6 ${f.kind === "interpretation" ? "-mx-3 bg-[#c98a5a1f] px-3" : ""}`}><dt className="font-serif text-lg font-semibold">{f.title}</dt><dd><p className="text-lg">{a.passport[f.key]}</p><span className="mt-1.5 block"><KindTag kind={f.kind} /></span></dd></div>)}</dl>
          <p className="border-t border-antique/45 pt-4 text-[#5a4c3a]">Мәтіндік факт – шығармада баяндалған оқиға. Ғылыми интерпретация – зерттеушінің сол оқиға туралы дәлелді әдеби тұжырымы.</p></div>
        <div className="flex flex-wrap items-center gap-3 bg-walnut px-6 py-5 text-ivory md:px-9"><span className="mr-auto font-serif text-lg">{project.primary.pages}</span><Link className="btn btn-line" href="/derekqor?bolim=matin">Дереккөз</Link><Link className="btn btn-line" href={`/dialog?a=${a.slug}`}>Салыстыру</Link><PdfLinks path={`passport/${a.slug}`} /></div>
      </article>
    </div></div>;
}
