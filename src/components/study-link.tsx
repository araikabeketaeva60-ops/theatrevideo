"use client";
import Link from "next/link"; import { useWorkspace } from "./workspace";
export function StudyLink({ slug }: { slug: string }) { const n = useWorkspace().prog.stageCount[slug]; return <Link className="btn btn-gold" href={`/zertteu/${slug}`}>{n === 0 ? "Көркемдік өмірбаянын зерттеу" : n === 5 ? "Зерттеу есебін ашу" : `Зерттеуді жалғастыру (${n}/5)`}</Link>; }
