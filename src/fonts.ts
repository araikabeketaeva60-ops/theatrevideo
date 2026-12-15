// Fonts are stored in public/fonts so rendering never depends on the
// internet (works the same locally and in GitHub Actions).
// Playfair Display & Montserrat — SIL Open Font License (see public/fonts).
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const serif = "Playfair Display";
export const sans = "Montserrat";

const RANGES = {
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  cyrillic: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
} as const;

const faces: { family: string; file: string; weight: string; style: string }[] =
  [
    { family: serif, file: "playfair-display", weight: "400", style: "normal" },
    { family: serif, file: "playfair-display", weight: "400", style: "italic" },
    { family: serif, file: "playfair-display", weight: "700", style: "normal" },
    { family: serif, file: "playfair-display", weight: "900", style: "normal" },
    { family: sans, file: "montserrat", weight: "400", style: "normal" },
    { family: sans, file: "montserrat", weight: "600", style: "normal" },
  ];

for (const face of faces) {
  for (const subset of ["latin", "cyrillic"] as const) {
    loadFont({
      family: face.family,
      url: staticFile(
        `fonts/${face.file}-${subset}-${face.weight}-${face.style}.woff2`,
      ),
      weight: face.weight,
      style: face.style,
      unicodeRange: RANGES[subset],
    });
  }
}
