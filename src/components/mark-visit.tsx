"use client";
import { useEffect } from "react"; import { useWorkspace } from "./workspace";
/** Жәдігер бетінде кемінде 4 секунд болса, «көрілді» деп белгілейді. */
export function MarkVisit({ slug }: { slug: string }) {
  const { ready, get, save, me } = useWorkspace(); const seen = !!get("visit", slug);
  useEffect(() => { if (!ready || seen || me.readOnly) return; const t = setTimeout(() => save("visit", slug, {}).catch(() => {}), 4000); return () => clearTimeout(t); }, [ready, seen, slug, save, me.readOnly]);
  return null;
}
