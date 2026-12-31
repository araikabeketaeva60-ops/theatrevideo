import * as R from "react/jsx-runtime"; import { assetUrl } from "../assets";
const fix = (t: any, p: any) => (typeof t === "string" && typeof p?.src === "string" && p.src.startsWith("/img/") ? { ...p, src: assetUrl(p.src) } : p);
export const Fragment = R.Fragment;
export const jsx = (t: any, p: any, k?: any) => (R.jsx as any)(t, fix(t, p), k);
export const jsxs = (t: any, p: any, k?: any) => (R.jsxs as any)(t, fix(t, p), k);
