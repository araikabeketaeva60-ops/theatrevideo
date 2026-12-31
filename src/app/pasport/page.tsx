import type { Metadata } from "next"; import Link from "next/link"; import { artifacts } from "@/lib/content"; import { PageTitle, Pic } from "@/components/ui";
export const metadata: Metadata = { title: "Ғылыми паспорт" };
export default function Page() {
  return <div className="wrap"><PageTitle lead="Әр паспортта мәтіндік факт пен ғылыми интерпретация бөлек белгіленген.">Ғылыми паспорт</PageTitle>
    <ul className="grid gap-6 md:grid-cols-2">{artifacts().map((a) => <li key={a.slug}><Link href={`/pasport/${a.slug}`} className="paper group grid h-full grid-cols-[minmax(110px,1fr)_1.5fr] items-center gap-6 p-6 transition-transform duration-300 hover:-translate-y-1"><Pic src={a.image} alt="" className="max-h-44 w-full object-contain drop-shadow-[0_12px_10px_#0006]" /><span><span className="font-serif text-2xl font-semibold">{a.name}</span><span className="mt-2 block">{a.passport.status}</span><span className="mt-1 block text-[#6a5a45]">{a.passport.fate}</span><span className="mt-3 block font-semibold text-[#7a4a12] underline-offset-4 group-hover:underline">Паспортты ашу</span></span></Link></li>)}</ul></div>;
}
