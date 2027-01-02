import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, cancelRender, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import "@fontsource-variable/inter";
import { color, size } from "./tokens";
import { at, seg, total } from "./timeline";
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
  return (
    <AbsoluteFill style={{ backgroundColor: color.navy }}>
      <Clip from={0} dur={s.hook.dur} src="hook.mp4" push={1.03} />
      <Clip from={s.reveal.from} dur={s.reveal.dur} src="reveal.mp4" />
      <Clip from={s.moment.from} dur={s.moment.dur} src="moment.mp4" push={1.025} />
      <Clip from={s.oneword.from} dur={s.oneword.dur} src="oneword.mp4" />
      <Clip from={s.yet.from} dur={s.yet.dur} src="yet.mp4" push={1.03} />
      <Clip from={s.limit.from} dur={s.limit.dur} src="limit.mp4" />
      <Clip from={s.resolve.from} dur={s.resolve.dur} src="resolve.mp4" push={1.025} />
      <Clip from={s.cta.from} dur={s.cta.dur} src="cta.mp4" />
      <Shade />
      {ready && <>
        <Block>
          <Sequence layout="none" durationInFrames={s.hook.dur}>
            <Phrase from={3} to={s.hook.dur} fontSize={size.hook - 4}>Адамның өзіне айтуға<br />болмайтын</Phrase>
            <Phrase from={at("hook", 3.96)} to={s.hook.dur} fontSize={size.hook - 4}>
              <span style={{ color: color.gold, fontWeight: 700, fontSize: size.hookAccent - 2 }}>БІР СӨЙЛЕМ</span> бар.
            </Phrase>
          </Sequence>
        </Block>
        <Seq a={at("reveal", 6.86)} b={s.moment.from} fs={size.accent}>Менің қолымнан<br />келмейді.</Seq>
        <Seq a={at("moment", 9.8)} b={at("moment", 13.5)}>Кейде біз бір сәттік<br />сәтсіздіктен кейін</Seq>
        <Seq a={at("moment", 13.5)} b={s.oneword.from}>осы сөзді айтып қаламыз.</Seq>
        <Seq a={at("oneword", 16.42)} b={s.yet.from}>Енді осы сөйлемге<br />бір сөзді қосып көрейікші.</Seq>
        <Sequence layout="none" from={s.yet.from} durationInFrames={s.yet.dur}>
          <Block><YetTransform from={0} insert={at("yet", 20.94) - s.yet.from} to={s.yet.dur} /></Block>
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
        <Seq a={at("cta", 37.67)} b={at("cta", 41.36)}>Дәл қазір<br />«қолымнан келмейді» деп,</Seq>
        <Seq a={at("cta", 41.39)} b={at("cta", 43.85)}>жаңа ісін бастай алмай<br />жүрген жақыныңызға</Seq>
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
