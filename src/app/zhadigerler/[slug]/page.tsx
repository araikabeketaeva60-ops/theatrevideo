import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation";
import { artifact, artifacts } from "@/lib/content"; import { Viewer } from "@/components/viewer"; import { KindTag, Pic, Rule } from "@/components/ui"; import { MarkVisit } from "@/components/mark-visit"; import { StudyLink } from "@/components/study-link";
import type { FieldKey } from "@/lib/types";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: artifact((await params).slug)?.name ?? "Жәдігер" }; }
export default async function Page({ params }: P) {
  const a = artifact((await params).slug); if (!a) notFound();
  const steps: [string, FieldKey][] = [["Бастапқы мәртебе", "status"], ["Өзгеріс себебі", "cause"], ["Көркемдік тағдыр", "fate"]];
  return (
    <div className="wrap pt-10 md:pt-14"><MarkVisit slug={a.slug} />
      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Viewer key={a.slug} name={a.name} image={a.image} model={a.model} ratio={a.ratio} />
        <div>
          <h1 className="text-[clamp(2.4rem,4.4vw,3.9rem)]">{a.name}</h1><Rule className="mt-5 max-w-sm" />
          <p className="mt-5 text-lg text-ivory/85">{a.visual}</p>
          <ol className="mt-8 border-l border-gold/60">
            {steps.map(([t, k]) => <li key={k} className="relative pb-7 pl-7 last:pb-0"><span className="absolute top-2 -left-[7px] size-3 rotate-45 border border-gold bg-deep" /><h2 className="flex flex-wrap items-center gap-x-3 font-serif text-xl text-gold">{t}<KindTag kind="fact" /></h2><p className="mt-1 text-lg">{a.passport[k]}</p></li>)}
          </ol>
          <p className="mt-6 text-ivory/75">{a.locator}</p>
          <div className="mt-8 flex flex-wrap gap-3"><StudyLink slug={a.slug} /><Link className="btn btn-line" href={`/pasport/${a.slug}`}>Ғылыми паспорт</Link><Link className="btn btn-line" href={`/dialog?a=${a.slug}`}>Басқа жәдігермен салыстыру</Link></div>
        </div>
      </div>
      <nav aria-label="Басқа жәдігерлер" className="mt-16 grid grid-cols-3 gap-4 border-t border-gold/30 pt-8">
        {artifacts().filter((x) => x.slug !== a.slug).map((x) => <Link key={x.slug} href={`/zhadigerler/${x.slug}`} className="group flex flex-col items-center gap-3 text-center font-serif text-lg max-sm:text-base"><Pic src={x.image} alt="" className="h-20 w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1 sm:h-28" /><span className="group-hover:text-gold">{x.name}</span></Link>)}
      </nav>
    </div>
  );
}
