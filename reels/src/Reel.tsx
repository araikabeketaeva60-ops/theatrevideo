import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import "@fontsource-variable/inter";
import { color, size } from "./tokens";
import { at, seg, total, writeFrom } from "./timeline";
import { Block, Brand, Phrase, YetTransform } from "./Caption";

const Push: React.FC<{ dur: number; to: number; origin?: string; x?: number; children: React.ReactNode }> = ({ dur, to, origin = "50% 38%", x = 0, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.35, 0.1, 0.65, 0.95) });
  return <AbsoluteFill style={{ transform: `translateX(${x * p}px) scale(${1 + (to - 1) * p})`, transformOrigin: origin }}>{children}</AbsoluteFill>;
};
const fill: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
const Clip: React.FC<{ from: number; dur: number; src: string; push?: number }> = ({ from, dur, src, push = 1.015 }) => (
  <Sequence from={from} durationInFrames={dur}>
    <Push dur={dur} to={push}><OffthreadVideo muted src={staticFile(src)} style={fill} /></Push>
  </Sequence>
);
const Still: React.FC<{ from: number; dur: number; src: string; x: number; origin: string }> = ({ from, dur, src, x, origin }) => (
  <Sequence from={from} durationInFrames={dur}>
    <Push dur={dur} to={1.06} x={x} origin={origin}><Img src={staticFile(src)} style={fill} /></Push>
  </Sequence>
);
const n = "16,28,48"; // Deep Navy
const Shade: React.FC = () => (
  <AbsoluteFill style={{
    background: `linear-gradient(to bottom, rgba(${n},.20) 0%, rgba(${n},0) 16%, rgba(${n},0) 57%, rgba(${n},.26) 65%, rgba(${n},.54) 73%, rgba(${n},.62) 84%, rgba(${n},.66) 100%)`,
  }} />
);

export const Reel: React.FC = () => {
  const [h] = useState(() => delayRender("Inter"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all(["500", "600", "700"].map((w) => document.fonts.load(`${w} 60px "Inter Variable"`, "ӘҒҚҢӨҰҮІҺ әғқңөұүіһ ARAI «—»")))
      .then((r) => { if (r.some((x) => x.length === 0)) throw new Error("Inter not loaded"); setReady(true); continueRender(h); })
      .catch(cancelRender);
  }, [h]);
  const s = seg;
  const writeDur = s.limit.from - writeFrom;
  return (
    <AbsoluteFill style={{ backgroundColor: color.navy }}>
      <Clip from={0} dur={s.hook.dur} src="hook.mp4" push={1.03} />
      <Clip from={s.reveal.from} dur={s.reveal.dur} src="reveal.mp4" />
      <Still from={s.broll1.from} dur={s.broll1.dur} src="list.png" x={-10} origin="40% 30%" />
      <Still from={s.broll2.from} dur={s.broll2.dur} src="pen.png" x={12} origin="45% 48%" />
      <Clip from={s.oneword.from} dur={writeFrom - s.oneword.from} src="oneword.mp4" />
      <Clip from={writeFrom} dur={writeDur} src="write.mp4" push={1.02} />
      <Clip from={s.limit.from} dur={s.limit.dur} src="limit.mp4" />
      <Clip from={s.resolve.from} dur={s.resolve.dur} src="resolve.mp4" push={1.025} />
      <Clip from={s.cta.from} dur={s.cta.dur} src="cta.mp4" />
      <Shade />
      <Sequence from={writeFrom} durationInFrames={writeDur}>{/* ivory paper needs more depth under the key line */}
        <AbsoluteFill style={{ background: `linear-gradient(to bottom, rgba(${n},0) 50%, rgba(${n},.42) 68%, rgba(${n},.5) 100%)` }} />
      </Sequence>
      {ready && <>
        <Block>
          <Sequence layout="none" durationInFrames={s.hook.dur}>
            <Phrase from={3} to={s.hook.dur} fontSize={size.hook - 4}>Адамның өзіне айтуға<br />болмайтын</Phrase>
            <Phrase from={at("hook", 3.96)} to={s.hook.dur} fontSize={size.hook - 4}>
              <span style={{ color: color.gold, fontWeight: 700, fontSize: size.hookAccent - 2 }}>БІР СӨЙЛЕМ</span> бар.
            </Phrase>
          </Sequence>
        </Block>
        <Seq a={at("reveal", 6.86)} b={s.broll1.from} fs={size.accent}>Менің қолымнан<br />келмейді.</Seq>
        <Seq a={at("broll1", 9.8)} b={s.broll2.from}>Кейде біз бір сәттік<br />сәтсіздіктен кейін</Seq>
        <Seq a={s.broll2.from + 4} b={s.oneword.from}>осы сөзді айтып қаламыз.</Seq>
        <Seq a={at("oneword", 16.42)} b={at("oneword", 18.75)}>Енді осы сөйлемге<br />бір сөзді қосып көрейікші.</Seq>
        <Sequence layout="none" from={at("oneword", 18.78)} durationInFrames={s.limit.from - at("oneword", 18.78)}>
          <Block><YetTransform from={0} insert={at("yet", 20.94) - at("oneword", 18.78)} to={s.limit.from - at("oneword", 18.78)} /></Block>
        </Sequence>
        <Seq a={at("limit", 24.56)} b={at("limit", 25.78)}>Қателікті өзіңіздің</Seq>
        <Seq a={at("limit", 25.78)} b={s.resolve.from}>мүмкіндіктеріңіздің шегі<br />ретінде қабылдамаңыз.</Seq>
        <Sequence layout="none" from={s.resolve.from} durationInFrames={s.resolve.dur}>
          <Block>
            <Phrase from={8} to={s.resolve.dur} fontSize={60}>Бір сәтсіздік —</Phrase>
            <Phrase from={at("resolve", 32.85) - s.resolve.from} to={s.resolve.dur} fontSize={60}>бүкіл мүмкіндігіңіздің</Phrase>
            <Phrase from={at("resolve", 33.95) - s.resolve.from} to={s.resolve.dur} fontSize={size.accent} gold weight={700}>өлшемі емес.</Phrase>
          </Block>
        </Sequence>
        <Seq a={at("cta", 41.39)} b={at("cta", 43.85)}>Жаңа ісін бастай алмай<br />жүрген жақыныңызға</Seq>
        <Sequence layout="none" from={at("cta", 43.9)}>
          <Block lift={74}><Phrase from={0}>Осы ойды естуі керек<br />адамға жіберіңіз.</Phrase></Block>
          <Brand from={at("cta", 45.5) - at("cta", 43.9)} />
        </Sequence>
      </>}
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
const Seq: React.FC<{ a: number; b: number; fs?: number; children: React.ReactNode }> = ({ a, b, fs, children }) => (
  <Sequence layout="none" from={a} durationInFrames={Math.max(1, Math.min(b, total) - a)}>
    <Block><Phrase from={0} to={b - a} fontSize={fs}>{children}</Phrase></Block>
  </Sequence>
);
