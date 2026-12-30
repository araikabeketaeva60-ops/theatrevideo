import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Picture } from "./Picture";
import { Sound } from "./Sound";
import { Text } from "./Text";

// Local fonts (OFL). cyrillic-ext carries Ә Ң Ғ Ү Ұ Қ Ө Һ; І lives in cyrillic.
const RANGES = {
  "cyrillic-ext": "U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F",
  cyrillic: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116",
  latin: "U+0000-00FF, U+2000-206F, U+2212",
};
if (typeof document !== "undefined") {
  const handle = delayRender("fonts");
  Promise.all(
    [["Onest", "onest"], ["Lora", "lora"]].flatMap(([family, file]) =>
      Object.entries(RANGES).map(async ([subset, unicodeRange]) => {
        const face = new FontFace(family, `url(${staticFile(`${file}-${subset}-wght-normal.woff2`)}) format("woff2")`, { weight: family === "Lora" ? "400 700" : "100 900", unicodeRange });
        await face.load();
        document.fonts.add(face);
      })
    )
  ).then(() => continueRender(handle));
}

export const Reel: React.FC = () => (
  <AbsoluteFill>
    <Picture />
    <Text />
    <Sound />
  </AbsoluteFill>
);
