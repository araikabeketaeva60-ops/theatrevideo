import { asset, assetText } from "../assets";
let P: any = null;
async function load() {
  if (P) return P; const src = await assetText("/lib/pdfmake.js"); const m: any = { exports: {} };
  new Function("module", "exports", src)(m, m.exports); P = m.exports.default ?? m.exports;
  const vfs: Record<string, string> = {}; for (const n of ["NotoSerif-400", "NotoSerif-700", "NotoSans-400", "NotoSans-700"]) vfs[n + ".ttf"] = asset(`/fonts/${n}.ttf`)!;
  P.addVirtualFileSystem(vfs); return P;
}
let fonts: any; const base = (p: string) => p.split("/").at(-1)!;
/** Құжат сипаттамасындағы сурет жолдарын файл ішіндегі деректерге ауыстырады. */
const inline = (n: any): any => { if (Array.isArray(n)) return n.map(inline); if (n && typeof n === "object") return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, k === "image" && typeof v === "string" ? "data:image/jpeg;base64," + asset(`/img/pdf/${base(v)}`) : inline(v)])); return n; };
export default {
  setFonts: (f: any) => { fonts = Object.fromEntries(Object.entries<any>(f).map(([k, v]) => [k, Object.fromEntries(Object.entries<any>(v).map(([a, p]) => [a, base(p)]))])); },
  setUrlAccessPolicy() {}, setLocalAccessPolicy() {},
  createPdf: (d: any) => ({ getBuffer: async () => { const p = await load(); p.setFonts(fonts); return p.createPdf({ ...d, content: inline(d.content) }).getBuffer(); } }),
};
