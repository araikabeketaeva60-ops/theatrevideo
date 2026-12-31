/** Браузердегі «cookie»: оқушы белгісі сақталады, мұғалім белгісі тек жадта тұрады. */
const mem = new Map<string, string>(); const P = "zhs:c:"; const keep = (n: string) => n === "zhs_visitor";
const jar = {
  get: (n: string) => { const v = keep(n) ? localStorage.getItem(P + n) : mem.get(n); return v ? { value: v } : undefined; },
  set: (n: string, v: string, _o?: unknown) => { if (keep(n)) localStorage.setItem(P + n, v); else mem.set(n, v); },
  delete: (n: string) => { if (keep(n)) localStorage.removeItem(P + n); else mem.delete(n); },
};
export const cookies = async () => jar;
export const headers = async () => new Headers();
