import { sha256 } from "@noble/hashes/sha2.js"; import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
export const createHash = (_: string) => { let b = new Uint8Array(); const h = { update: (s: string) => { b = utf8ToBytes(s) as any; return h; }, digest: (_f: string) => bytesToHex(sha256(b)) }; return h; };
export const randomBytes = (n: number) => { const b = crypto.getRandomValues(new Uint8Array(n)); return { bytes: b, toString: () => bytesToHex(b) }; };
const no = (): never => { throw new Error("offline"); };
export const scryptSync = no, timingSafeEqual = no;
