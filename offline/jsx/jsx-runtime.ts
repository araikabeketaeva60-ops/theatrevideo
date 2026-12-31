import * as R from "react/jsx-runtime"; import { assetUrl } from "../assets";
const fix = (t: any, p: any) => (typeof t === "string" && typeof p?.src === "string" && p.src.startsWith("/img/") ? { ...p, src: assetUrl(p.src) } : p);
/** Статикалық сайтта /api/… мекенжайы жоқ, сондықтан құжат сілтемелері мекенжайсыз батырмаға айналады. Басылғанын api.ts өңдейді. */
const make = (f: any) => (t: any, p: any, k?: any) => {
  if (t === "a" && typeof p?.href === "string" && p.href.startsWith("/api/")) { const { href, target, rel: _, ...rest } = p; return f("button", { type: "button", ...rest, "data-api": href, "data-open": target === "_blank" ? "tab" : undefined }, k); }
  return f(t, fix(t, p), k);
};
export const Fragment = R.Fragment;
export const jsx = make(R.jsx), jsxs = make(R.jsxs);
