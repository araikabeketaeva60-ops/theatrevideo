import { sha256 } from "@noble/hashes/sha2.js"; import { utf8ToBytes } from "@noble/hashes/utils.js";
export const ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const rnd = () => { let x; do x = crypto.getRandomValues(new Uint8Array(1))[0]; while (x >= 248); return ALPHA[x % 31]; };
const sum = (s: string) => { const h = sha256(utf8ToBytes("zhs" + s)); return ALPHA[h[0] % 31] + ALPHA[h[1] % 31]; };
/** Соңғы екі таңба – бақылау қосындысы: сессия ашылмаған құрылғы да қате терілген кілтті ажыратады. */
export const newKey = () => { const s = rnd() + rnd() + rnd() + rnd(); return s + sum(s); };
export const validKey = (k: string) => k.length === 6 && k.slice(4) === sum(k.slice(0, 4));
