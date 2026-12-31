const MIME: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", glb: "model/gltf-binary", wasm: "application/wasm" };
const urls = new Map<string, string>();
export const asset = (p: string) => document.querySelector(`script[data-a="${p}"]`)?.textContent ?? null;
export function bytes(p: string) { const s = asset(p); if (s === null) return null; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
export const blob = (p: string) => { const b = bytes(p); return b && new Blob([b], { type: MIME[p.split(".").at(-1)!] ?? "application/octet-stream" }); };
/** /img/x.webp сияқты жолды файл ішіндегі суреттің мекенжайына айналдырады. */
export function assetUrl(p: string) { let u = urls.get(p); if (!u) { const b = blob(p); if (!b) return p; u = URL.createObjectURL(b); urls.set(p, u); } return u; }
export const assetText = async (p: string) => new Response(blob(p)!.stream().pipeThrough(new DecompressionStream("gzip"))).text();
