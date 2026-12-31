import { randomInt } from "node:crypto";
export const ALPHA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
/** Қатысушының кіру кілті. HTML нұсқасында offline/key.ts қолданылады. */
export const newKey = () => Array.from({ length: 6 }, () => ALPHA[randomInt(ALPHA.length)]).join("");
