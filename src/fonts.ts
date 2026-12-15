// Fonts are stored in public/fonts so rendering never depends on the
// internet. Cormorant Garamond + Montserrat (SIL Open Font License) both
// cover Kazakh Cyrillic: Ә Ғ Қ Ң Ө Ұ Ү І Һ.
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { FONTS } from "./config";

const RANGES = {
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  cyrillic: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
  "cyrillic-ext":
    "U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F",
} as const;

const faces = [
  { family: FONTS.serif, file: "cormorant-garamond", weight: "500", style: "normal" },
  { family: FONTS.serif, file: "cormorant-garamond", weight: "600", style: "normal" },
  { family: FONTS.serif, file: "cormorant-garamond", weight: "700", style: "normal" },
  { family: FONTS.sans, file: "montserrat", weight: "400", style: "normal" },
  { family: FONTS.sans, file: "montserrat", weight: "500", style: "normal" },
  { family: FONTS.sans, file: "montserrat", weight: "600", style: "normal" },
];

for (const face of faces) {
  for (const subset of Object.keys(RANGES) as (keyof typeof RANGES)[]) {
    loadFont({
      family: face.family,
      url: staticFile(`fonts/${face.file}-${subset}-${face.weight}-${face.style}.woff2`),
      weight: face.weight,
      style: face.style,
      unicodeRange: RANGES[subset],
    });
  }
}

export const serif = `"${FONTS.serif}", serif`;
export const sans = `"${FONTS.sans}", sans-serif`;
