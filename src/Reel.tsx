import "@fontsource-variable/onest";
import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Bell, Evening, Heart, Night, Notebooks, Share } from "./Art";
import { Caption, Line, Title } from "./Text";
import { at, life, NAVY, ramp, SANS, SERIF } from "./lib";
import edl from "./edl.json";

const KZ = "ӘәҒғҚқҢңӨөҰұҮүІіАа Aa«»…";
const wait = delayRender("fonts");
Promise.all([`600 50px ${SANS}`, `500 50px ${SERIF}`, `italic 500 50px ${SERIF}`].map((x) => document.fonts.load(x, KZ))).then(() => continueRender(wait));

const END = edl.total;
/** Камера: [кадр, масштаб]. Бірдей кадрдағы екі мән — монтаж қосылысындағы қатқыл ауысу */
const io = Easing.inOut(Easing.sin);
const CAM: [number, number, number, number][] = [ // басы, соңы, scale A, scale B
  [0, at(5.1), 1.0, 1.08],
  [at(5.53), at(9.27), 1.0, 1.025],
  [at(9.93), at(13.4), 1.025, 1.1],
  [at(14.2), at(15.6), 1.03, 1.04],
  [at(15.6), at(18.9), 1.04, 1.15],
  [at(18.9), at(19.85), 1.15, 1.15],
  [at(19.85), at(21.73), 1.15, 1.04],
  [at(22.7), at(25.67), 1.0, 1.02],
  [at(26.43), at(29.13), 1.05, 1.06],
  [at(29.97), at(33.03), 1.0, 1.015],
  [at(34.0), at(39.4), 1.04, 1.06],
  [at(40.57), at(46.27), 1.01, 1.09],
  [at(47.07), END - 1, 1.045, 1.0],
];
const camera = (f: number) => {
  let c = CAM[0];
  for (const k of CAM) if (f >= Math.round(k[0])) c = k;
  // «Алайда…» — жеңіл punch-in: алғашқы 10 кадрда тезірек
  if (c === CAM[2]) return ramp(f, c[0], 10, 1.025, 1.065) + interpolate(f, [c[0], c[1]], [0, 0.03]);
  return interpolate(f, [c[0], c[1]], [c[2], c[3]], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: io });
};

export const Reel = ({ question }: { question: string }) => {
  const f = useCurrentFrame();
  // Мәтін мен графика тұрған кезде үстіңгі аймақты ғана күңгірттеу
  const spans: [number, number, number][] = [[1.13, 5.1, .8], [5.53, 6.95, .6], [9.93, 11.6, .7], [16.6, 19.75, 1], [20, 39.4, .92], [43.95, 46.27, .8], [47.1, 52.6, .8]];
  const veil = Math.max(...spans.map(([a, b, k]) => k * (a === 1.13 ? ramp(f, at(b) - 12, 12, 1, 0) : life(f, at(a) - 2, at(b), 12, 12))));
  const mood = life(f, at(9.93), at(19.9), 14, 24); // «Бірақ…»: жарық сәл бәсеңдейді
  const subs = Math.max(life(f, at(7.4), at(9.27)), life(f, at(11.5), at(16.1)), life(f, at(19.95), at(21.73)), life(f, at(26.4), at(43.95), 8, 10), life(f, at(45), END - 4));
  const brand = life(f, at(47.7), END - 1, 16, 9);
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      <AbsoluteFill style={{ transform: `scale(${camera(f)})`, transformOrigin: "620px 1000px" }}>
        <OffthreadVideo src={staticFile("video.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: mood * 0.5, background: "radial-gradient(ellipse 620px 760px at 620px 1010px, transparent 45%, rgba(10,17,31,.85) 130%)" }} />
      <AbsoluteFill style={{ opacity: veil, background: "linear-gradient(180deg, rgba(16,28,48,.80) 0, rgba(16,28,48,.72) 480px, rgba(16,28,48,0) 860px)" }} />
      <AbsoluteFill style={{ opacity: subs * 0.7, background: "linear-gradient(180deg, transparent 1250px, rgba(16,28,48,.62) 1480px, rgba(16,28,48,.45) 1920px)" }} />

      {/* 1. HOOK */}
      <Title from={1.13} to={5.0} top={320} out={11}>
        <Line t={-10} size={72} weight={600}>Мұғалімге айтуға<br />болмайтын</Line>
        <Line t={2.88} dur={14} size={98} gold weight={800} upper style={{ marginTop: 18 }}>БІР СӨЙЛЕМ <span style={{ color: "#F8F7F4" }}>БАР</span></Line>
      </Title>
      {/* 2. ИНТРИГА */}
      <Title from={5.6} to={7.0} top={450} out={8}><Line t={5.6} size={82} serif italic>Жай ғана сөз сияқты…</Line></Title>
      <Caption from={7.42} to={9.27} lines={[["Айтқан адам да"], ["жаман ойламайды"]]} />
      <Title from={9.93} to={11.62} top={450}><Line t={9.95} size={84} serif italic>Бірақ мұғалім үшін…</Line></Title>
      <Caption from={11.55} to={13.38} lines={[["іштей бір"], [["күрсініп алады", 12.3]]]} />
      {/* 3. КУЛЬМИНАЦИЯ */}
      <Caption from={14.25} to={16.1} lines={[["Ол сөйлем мынадай:"]]} />
      <Title from={16.6} to={19.85} top={290} out={12}>
        <Line t={16.6} dur={14} size={76} serif italic>«Сен түске дейін ғана…</Line>
        <Line t={17.72} dur={12} size={98} weight={800} upper style={{ marginTop: 22 }}>ЖҰМЫС ІСТЕЙСІҢ</Line>
        <Line t={18.4} dur={14} size={132} gold weight={800} upper style={{ marginTop: -4 }}>ҒОЙ<span style={{ fontFamily: SERIF, fontWeight: 500 }}>»</span></Line>
      </Title>
      {/* 4. МҰҒАЛІМНІҢ ШЫНАЙЫ ӨМІРІ */}
      <Bell />
      <Caption from={19.95} to={21.75} lines={[["Иә, қоңырау соғылады"]]} />
      <Title from={22.75} to={25.7} top={370}>
        <Line t={22.75} size={66} weight={600}>Бірақ жұмыс онымен</Line>
        <Line t={24.52} dur={12} size={136} gold weight={800} upper style={{ marginTop: 10 }}>БІТПЕЙДІ</Line>
      </Title>
      <Notebooks />
      <Caption from={26.45} to={29.15} lines={[["Сенімен бірге үйге"], ["келетін", ["дәптерлер", 28.2]]]} />
      <Evening />
      <Caption from={30.0} to={33.05} lines={[["Кешкі астан соң"], ["дайындалатын", ["ертеңгі сабақ", 31.78]]]} />
      <Night />
      <Caption from={34.05} to={35.22} lines={[["Түнгі", ["он бір", 34.3], "болсын,"]]} />
      <Caption from={35.25} to={36.38} lines={[[["он екі", 35.25], "болсын"]]} />
      <Caption from={36.4} to={39.4} lines={[["келіп жататын"], [["тоқтаусыз", 37.2], "хабарламалар"]]} />
      {/* 5. ЭМОЦИЯЛЫҚ БҰРЫЛЫС */}
      <Caption from={40.6} to={42.6} lines={[["Егер жақыныңыз"], ["мұғалім болса,"]]} />
      <Caption from={42.98} to={43.98} lines={[["арасында жай ғана"]]} />
      <Title from={43.95} to={46.4} top={360} out={12}><Line t={43.95} dur={26} size={112} serif italic gold blur={10}>«{question.split(" ")[0]}<br />{question.split(" ").slice(1).join(" ")}»</Line></Title>
      <Caption from={45.0} to={46.3} lines={[["деп сұрап қойыңыз"]]} />
      {/* 6. CTA */}
      <Title from={47.1} to={52.62} top={290} out={10}>
        <Share />
        <Line t={47.72} dur={14} size={70} weight={600} style={{ marginTop: 14 }}>Осы видеоны</Line>
        <Line t={48.83} dur={14} size={70} weight={600}><span style={{ whiteSpace: "nowrap" }}>бір мұғалімге жіберіңіз<Heart /></span></Line>
      </Title>
      <Caption from={50.93} to={52.62} lines={[["парақшаға", ["жазылып", 51.4], "кетіңіз"]]} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1566, textAlign: "center", opacity: brand, fontFamily: SANS, fontSize: 34, letterSpacing: ".03em", color: "#F8F7F4", textShadow: "0 2px 14px rgba(8,14,26,.8)" }}>
        <span style={{ fontWeight: 600 }}>Арай Манасқызы</span><span style={{ color: "#D6B57A", margin: "0 16px" }}>|</span><span style={{ fontWeight: 400 }}>ЖИ педагог</span>
      </div>
      <Audio src={staticFile("mix.wav")} />
    </AbsoluteFill>
  );
};
