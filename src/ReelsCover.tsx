import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { COLORS, IMAGES, TEXT } from "./config";
import { sans, serif } from "./fonts";
import { Beam, FilmGrain, GoldDust, GoldFace, Grade, LightPool, Curtains } from "./fx";

/** Static Instagram Reels cover (render with `npm run cover`). */
export const ReelsCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.black }}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${COLORS.velvet}, ${COLORS.burgundy} 60%, ${COLORS.black})` }} />
    <div
      style={{
        position: "absolute",
        left: -80,
        right: -80,
        top: 380,
        height: 900,
        WebkitMaskImage: "radial-gradient(ellipse 58% 56% at 50% 50%, #000 45%, transparent 100%)",
        maskImage: "radial-gradient(ellipse 58% 56% at 50% 50%, #000 45%, transparent 100%)",
      }}
    >
      <Img src={staticFile(IMAGES.motherChild)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
    <AbsoluteFill style={{ opacity: 0.9 }}>
      <Curtains open={0.82} sway={0} />
    </AbsoluteFill>
    <Beam x={50} topWidth={60} bottomWidth={900} intensity={0.5} />
    <LightPool x={50} y={40} w={40} h={22} intensity={0.25} />
    <GoldDust count={70} seed="cover" speed={0} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,8,0.6) 0%, rgba(8,8,8,0) 22%, rgba(8,8,8,0) 55%, rgba(8,8,8,0.85) 70%, rgba(8,8,8,0.6) 100%)" }} />
    <Img
      src={staticFile(IMAGES.logo)}
      style={{ position: "absolute", left: 430, top: 260, width: 220, height: 220, filter: "drop-shadow(0 0 40px rgba(212,175,55,0.5))" }}
    />
    <div style={{ position: "absolute", left: 40, right: 40, top: 1120, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: 140, lineHeight: 1 }}>
      {TEXT.title.split(" ").map((w, i) => (
        <React.Fragment key={i}>
          <GoldFace depth={8}>{w}</GoldFace>{" "}
        </React.Fragment>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: sans, fontSize: 40, fontWeight: 500, letterSpacing: 12, color: COLORS.champagne }}>
      {TEXT.project}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1410, textAlign: "center", fontFamily: serif, fontWeight: 700, fontSize: 140, letterSpacing: 8 }}>
      <GoldFace depth={8}>{TEXT.comingSoon}</GoldFace>
    </div>
    <Grade vignette={0.6} />
    <FilmGrain opacity={0.07} />
  </AbsoluteFill>
);
