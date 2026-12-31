import type { AnchorHTMLAttributes, MouseEvent } from "react"; import { go } from "./router";
type P = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; scroll?: boolean; replace?: boolean; prefetch?: boolean };
export default function Link({ href, scroll, replace, prefetch: _, onClick, ...p }: P) {
  return <a {...p} href={"#" + href} onClick={(e: MouseEvent<HTMLAnchorElement>) => { onClick?.(e); if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); go(href, replace, scroll === false); }} />;
}
