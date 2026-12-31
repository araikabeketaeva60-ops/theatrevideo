"use client";
import { useState, type ReactNode } from "react";
import { KIND_LABEL } from "@/lib/shared";
import type { Kind } from "@/lib/types";

export function ChestLogo({ className = "" }) {
  return (
    <svg viewBox="0 0 64 44" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M4 18C4 9 8 4 14 4h36c6 0 10 5 10 14v20H4zM4 18h22m12 0h22M14 4c4 3 5 8 5 14v20M50 4c-4 3-5 8-5 14v20M4 38v4h7M60 38v4h-7" />
      <path d="M32 12l6 6v6l-6 6-6-6v-6zM32 18v5" />
    </svg>
  );
}
export function Motif({ className = "" }) {
  return (
    <svg viewBox="0 0 48 32" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M24 2l6 6-6 8-6-8zM24 30l6-6-6-8-6 8zM24 16l8-7 8 7-8 7zM24 16l-8-7-8 7 8 7zM40 16h6M8 16H2" />
    </svg>
  );
}
export function Rule({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 text-gold ${className}`} aria-hidden>
      <span className="h-px flex-1 bg-linear-to-r from-transparent to-gold/80" /><Motif className="w-10" /><span className="h-px flex-1 bg-linear-to-l from-transparent to-gold/80" />
    </div>
  );
}
export function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <header className="mx-auto max-w-3xl pt-10 pb-8 text-center md:pt-14">
      <h1 className="text-[clamp(2.4rem,5vw,4.2rem)]">{children}</h1>
      <Rule className="mx-auto mt-5 max-w-md" />
      {lead && <p className="mx-auto mt-5 max-w-[62ch] text-ivory/80">{lead}</p>}
    </header>
  );
}
export const KindTag = ({ kind }: { kind: Kind | "limit" }) => <span className={kind === "fact" ? "tag-fact" : kind === "limit" ? "tag-limit" : "tag-interpretation"}>{KIND_LABEL[kind]}</span>;
export const ReconTag = ({ children = "Көркем реконструкция", className = "" }: { children?: ReactNode; className?: string }) => <span className={`hex inline-block px-3.5 py-1 text-[.8rem] whitespace-nowrap text-ivory sm:px-5 sm:text-sm ${className}`}>{children}</span>;

/** Сурет жүктелмесе, атауы бар қалқан көрсетеді. */
export function Pic({ src, alt, className = "", eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(false);
  if (bad) return <span role="img" aria-label={alt} className={`grid min-h-28 min-w-32 place-items-center text-gold ${className}`}><span className="flex flex-col items-center gap-2 text-center text-sm"><ChestLogo className="w-14" />{alt}</span></span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={(el) => { if (el?.complete && el.naturalWidth === 0) setBad(true); }} src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} draggable={false} onError={() => setBad(true)} />;
}
export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return <span className="mb-1.5 block font-medium">{children}{hint && <span className="ml-2 font-normal text-ivory/65">{hint}</span>}</span>;
}
export function PdfLinks({ path, print = "Басып шығару", download = "PDF жүктеу", dark = true }: { path: string; print?: string; download?: string; dark?: boolean }) {
  const c = dark ? "btn btn-line" : "btn border border-antique text-[#2a211a] hover:bg-antique/15";
  return <><a className={c} href={`/api/pdf/${path}`} target="_blank" rel="noreferrer">{print}</a><a className={c} href={`/api/pdf/${path}?download=1`}>{download}</a></>;
}
