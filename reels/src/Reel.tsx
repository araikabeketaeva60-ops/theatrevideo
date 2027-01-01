import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {at, cut, cuts, Cut, FPS, SPEECH_END, TOTAL} from './timeline';
export {TOTAL};

const C = {navy: '#101C30', gold: '#D6B57A', ivory: '#F7F3EC', beige: '#E7DED2', white: '#FFFFFF'};
const FONT = 'Outfit Qazaq';
if (typeof document !== 'undefined') {
  const h = delayRender('font');
  Promise.all(
    ([['Regular', 400], ['Medium', 500], ['Bold', 700], ['Black', 900]] as const).map(async ([n, w]) => {
      const f = new FontFace(FONT, `url(${staticFile(`fonts/OutfitQazaq-${n}.woff2`)})`, {weight: String(w)});
      (document.fonts as any).add(await f.load());
    }),
  ).then(() => continueRender(h));
}
const out = Easing.bezier(0.22, 0.8, 0.24, 1);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (f: number, a: number, d: number) => interpolate(f, [a, a + d], [0, 1], {...cl, easing: out});

/* ---------- picture ---------- */
// crop windows in the 720x1280 source: A = medium, B = close
const FRAMES = {A: {x: 20, y: 248, w: 574}, B: {x: 52, y: 322, w: 505}};
const Author: React.FC<{c: Cut; push?: [number, number]}> = ({c, push = [1, 1.025]}) => {
  const f = useCurrentFrame();
  const {x, y, w} = FRAMES[c.frame];
  const k = 1080 / w;
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: `scale(${interpolate(f, [0, c.dur], push)})`, transformOrigin: '50% 40%'}}>
      <OffthreadVideo muted src={staticFile('author.mp4')} startFrom={Math.round(c.in * FPS)}
        style={{position: 'absolute', width: 720 * k, height: 1280 * k, left: -x * k, top: -y * k, maxWidth: 'none'}} />
    </AbsoluteFill>
  );
};
const Broll: React.FC<{src: string; dur: number; push?: [number, number]; fadeOut?: number; shade?: number}> = ({src, dur, push = [1, 1.05], fadeOut = 0, shade = 0}) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 7], [0, 1], cl), fadeOut ? interpolate(f, [dur - fadeOut, dur], [1, 0], cl) : 1);
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden', background: C.navy}}>
      <OffthreadVideo muted src={staticFile(src)} style={{width: 1080, height: 1920, transform: `scale(${interpolate(f, [0, dur], push)})`}} />
      <AbsoluteFill style={{background: C.navy, opacity: shade * interpolate(f, [0, 20], [0.4, 1], cl)}} />
    </AbsoluteFill>
  );
};
const Grade: React.FC = () => (
  <AbsoluteFill style={{background:
    'linear-gradient(180deg, rgba(16,28,48,.34) 0%, rgba(16,28,48,0) 17%, rgba(16,28,48,0) 54%, rgba(16,28,48,.62) 69%, rgba(16,28,48,.72) 82%, rgba(16,28,48,.74) 100%)'}} />
);

/* ---------- type ---------- */
const shadow = '0 2px 22px rgba(16,28,48,.45)';
const Mask: React.FC<{start: number; end?: number; size: number; weight?: number; color?: string; children: React.ReactNode; ls?: number}> = ({start, end, size, weight = 700, color = C.ivory, children, ls = -0.005}) => {
  const f = useCurrentFrame();
  const a = ramp(f, start, 13);
  const b = end === undefined ? 0 : interpolate(f, [end, end + 9], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
  return (
    <div style={{overflow: 'hidden', padding: '0.05em 0.1em 0.24em', marginBottom: '-0.2em'}}>
      <div style={{fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.06, letterSpacing: `${ls}em`, color, whiteSpace: 'nowrap', textShadow: shadow,
        opacity: a * (1 - b), transform: `translateY(${(1 - a) * 105 - b * 105}%)`}}>{children}</div>
    </div>
  );
};
const Block: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>{children}</div>
);
const Hair: React.FC<{start: number; end?: number; w?: number}> = ({start, end, w = 150}) => {
  const f = useCurrentFrame();
  return <div style={{height: 3, width: w * ramp(f, start, 16), background: C.gold, margin: '26px 0 22px', opacity: end === undefined ? 1 : interpolate(f, [end, end + 8], [1, 0], cl)}} />;
};
const Gold: React.FC<{children: React.ReactNode}> = ({children}) => <span style={{color: C.gold}}>{children}</span>;

type Cap = {a: number; b: number; t: React.ReactNode};
const caps: Cap[] = [
  {a: at('day', 10.64), b: at('day', 12.14), t: <>Күннің бәрін<br />бір тапсырмаға</>},
  {a: at('day', 12.16), b: cut('ai').from - 1, t: <>жұмсағым келмейді.</>},
  {a: at('ai', 15.84), b: at('ai', 17.6), t: <>маған <Gold>алғашқы нұсқаны</Gold></>},
  {a: at('ai', 17.7), b: at('ai', 19.0), t: <>жылдам дайындауға</>},
  {a: at('ai', 19.05), b: cut('decide').from - 1, t: <>көмектеседі.</>},
  {a: at('meaning', 23.88), b: at('meaning', 25.5), t: <>Технологияның мәні —</>},
  {a: at('meaning', 25.58), b: cut('time').from, t: <>менің орныма<br />өмір сүру емес,</>},
  {a: at('share', 30.75), b: at('share', 31.9), t: <>Биыл осыны</>},
  {a: at('share', 31.93), b: cut('ask').from - 1, t: <>сіздермен бөлісемін.</>},
  {a: at('ask', 34.45), b: at('ask', 35.84), t: <>Ал сіз қай жұмысты</>},
  {a: at('ask', 35.86), b: cut('cta1').from - 1, t: <><Gold>жеңілдеткіңіз</Gold> келеді?</>},
  {a: at('cta1', 37.84), b: cut('cta2').from, t: <><Gold>Парақшаға жазылып,</Gold></>},
  {a: at('cta2', 39.54), b: at('cta2', 40.98), t: <>пікірге өз ойыңызды</>},
  {a: at('cta2', 41.0), b: SPEECH_END, t: <>қалдырып кетіңіз.</>},
];
const Caption: React.FC<Cap> = ({a, b, t}) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const i = ramp(f, a, 8);
  const o = Math.min(i, interpolate(f, [b - 4, b], [1, 0], cl));
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 1385, transform: `translateY(calc(-50% + ${(1 - i) * 14}px))`, opacity: o, textAlign: 'center',
      fontFamily: FONT, fontWeight: 500, fontSize: 58, lineHeight: 1.22, color: C.ivory, textShadow: shadow}}>{t}</div>
  );
};

const Hook: React.FC = () => {
  const end = cut('turn').from - 5;
  return (
    <Block y={1350}>
      <Mask start={-7} end={end} size={92} weight={900}>2027 ЖЫЛЫ</Mask>
      <Mask start={at('hook2', 4.08)} size={114} weight={900} color={C.gold} end={end}>КӨП ЖҰМЫС</Mask>
      <Mask start={at('hook2', 4.9)} size={90} weight={900} end={end}>ІСТЕГІМ КЕЛМЕЙДІ.</Mask>
    </Block>
  );
};
/** КӨП → НӘТИЖЕЛІ: first word rolls over, ЖҰМЫС stays put */
const Turn: React.FC = () => {
  const s = cut('turn').from + 3, sw = at('turn', 7.72), end = cut('day').from - 9;
  const f = useCurrentFrame();
  return (
    <Block y={1370}>
      <div style={{display: 'grid', justifyItems: 'center'}}>
        <div style={{gridArea: '1/1'}}><Mask start={s} end={sw} size={104} weight={700}>КӨП</Mask></div>
        <div style={{gridArea: '1/1'}}><Mask start={sw + 6} end={end} size={104} weight={700} color={C.gold}>НӘТИЖЕЛІ</Mask></div>
      </div>
      <Mask start={s + 2} end={end} size={104} weight={700}>ЖҰМЫС</Mask>
      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.ivory, marginTop: 20, textShadow: shadow,
        opacity: ramp(f, at('turn', 8.68), 9) * interpolate(f, [end, end + 7], [1, 0], cl)}}>істегім келеді.</div>
    </Block>
  );
};
const AiTitle: React.FC = () => {
  const s = at('ai', 14.5), e = at('ai', 15.6);
  return <Block y={1375}><Mask start={s} end={e} size={88}>ЖАСАНДЫ</Mask><Mask start={s + 4} end={e} size={88}>ИНТЕЛЛЕКТ</Mask></Block>;
};
const Decide: React.FC = () => {
  const e = cut('meaning').from - 8;
  return (
    <Block y={1375}>
      <Mask start={at('decide', 20.48)} end={e} size={92} color={C.gold}>СОҢҒЫ ШЕШІМ —</Mask>
      <Hair start={at('decide', 21.0)} end={e} />
      <Mask start={at('decide', 21.5)} end={e} size={92}>ӨЗІМДЕ.</Mask>
    </Block>
  );
};
const Payoff: React.FC = () => {
  const e = cut('share').from - 6;
  return (
    <Block y={880}>
      <Mask start={at('time', 27.84)} end={e} size={104} weight={700} ls={0.02}>ӨМІРІМЕ</Mask>
      <Hair start={at('time', 28.3)} end={e} w={210} />
      <Mask start={at('time', 28.76)} end={e} size={146} weight={900} color={C.gold}>КӨБІРЕК</Mask>
      <Mask start={at('time', 29.1)} end={e} size={146} weight={900} color={C.gold}>УАҚЫТ.</Mask>
    </Block>
  );
};

/* ---------- document cards ---------- */
const cards = [
  {t: 'Сабақ жоспары', x: 110, y: 270, r: -2.2, z: 1, k: 'rows'},
  {t: 'Жұмыс парағы', x: 560, y: 350, r: 1.8, z: 1.25, k: 'grid'},
  {t: 'Презентация', x: 130, y: 760, r: 1.4, z: 1.4, k: 'slide'},
  {t: 'Жаңа идеялар', x: 550, y: 850, r: -1.6, z: 1.1, k: 'dots'},
];
const bar = (w: string, o = 0.16, h = 9) => <div style={{width: w, height: h, borderRadius: 5, background: C.navy, opacity: o, marginTop: 20}} />;
const Body: React.FC<{k: string}> = ({k}) => {
  if (k === 'rows') return <>{bar('92%')}{bar('78%')}{bar('86%')}{bar('52%')}</>;
  if (k === 'grid') return <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 24}}>{Array.from({length: 6}, (_, i) => <div key={i} style={{height: 54, border: '2px solid rgba(16,28,48,.18)', borderRadius: 6}} />)}</div>;
  if (k === 'slide') return <div style={{height: 128, marginTop: 24, borderRadius: 6, background: C.beige, display: 'flex', alignItems: 'flex-end', padding: 18, boxSizing: 'border-box'}}><div style={{width: '46%', height: 9, borderRadius: 5, background: C.navy, opacity: 0.3}} /></div>;
  return <>{['74%', '60%', '80%'].map((w, i) => <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}><div style={{width: 16, height: 16, borderRadius: 9, border: `3px solid ${C.gold}`, boxSizing: 'border-box'}} /><div style={{width: w, height: 9, borderRadius: 5, background: C.navy, opacity: 0.16}} /></div>)}</>;
};
const Cards: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return <>{cards.map((c, i) => {
    const a = ramp(f, 8 + i * 15, 17);
    const o = a * interpolate(f, [dur - 8, dur - 1], [1, 0], cl);
    return (
      <div key={c.t} style={{position: 'absolute', left: c.x, top: c.y, width: 400, height: 300, padding: '34px 34px', boxSizing: 'border-box', borderRadius: 10, overflow: 'hidden',
        background: C.ivory, boxShadow: '0 30px 60px rgba(16,28,48,.34), 0 4px 12px rgba(16,28,48,.18)', opacity: o,
        transform: `translateY(${(1 - a) * 46 - f * 0.16 * c.z}px) rotate(${c.r}deg)`}}>
        <Img src={staticFile('grain.png')} style={{position: 'absolute', inset: 0, width: 480, opacity: 0.07, mixBlendMode: 'multiply', maxWidth: 'none'}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.navy, whiteSpace: 'nowrap'}}>{c.t}</div>
        <Body k={c.k} />
      </div>
    );
  })}</>;
};

/* ---------- end card ---------- */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const small = (s: number): React.CSSProperties => ({fontFamily: FONT, opacity: ramp(f, s, 14), transform: `translateY(${(1 - ramp(f, s, 14)) * 12}px)`});
  return (
    <AbsoluteFill style={{background: C.navy, opacity: interpolate(f, [0, 12], [0, 1], cl)}}>
      <Img src={staticFile('grain.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', opacity: 0.045, mixBlendMode: 'screen'}} />
      <Block y={800}>
        <Mask start={6} size={84}>Өзіңізге <Gold>көбірек</Gold></Mask>
        <Mask start={10} size={84}><Gold>уақыт</Gold> қалдырыңыз.</Mask>
        <Hair start={18} w={180} />
        <div style={{...small(20), fontWeight: 500, fontSize: 56, color: C.ivory, marginTop: 14}}>Парақшаға жазылып кетіңіз.</div>
        <div style={{...small(27), fontWeight: 500, fontSize: 40, color: C.beige, marginTop: 84}}>Арай Манасқызы <span style={{color: C.gold, padding: '0 10px'}}>|</span> ЖИ педагог</div>
      </Block>
      <div style={{...small(36), position: 'absolute', top: 1400, width: '100%', textAlign: 'center', fontWeight: 400, fontSize: 38, color: C.beige}}>Сіз қай жұмысты жеңілдеткіңіз келеді?</div>
    </AbsoluteFill>
  );
};

/* ---------- assembly ---------- */
const openDur = at('day', 12.45) - cut('day').from;
const typeFrom = at('ai', 15.7), typeDur = at('ai', 18.98) - typeFrom;
export const Reel: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    {cuts.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.id === 'cta2' ? c.dur + 14 : c.dur}>
        <Author c={c} push={c.id === 'hook1' ? [1, 1.02] : c.id === 'hook2' ? [1, 1.04] : undefined} />
      </Sequence>
    ))}
    <Sequence from={cut('day').from} durationInFrames={openDur}><Broll src="open.mp4" dur={openDur} /></Sequence>
    <Sequence from={typeFrom} durationInFrames={typeDur}><Broll src="typing.mp4" dur={typeDur} push={[1.06, 1]} shade={0.12} /></Sequence>
    <Sequence from={cut('time').from - 6} durationInFrames={cut('time').dur + 6}><Broll src="close.mp4" dur={cut('time').dur + 6} push={[1, 1.06]} shade={0.42} /></Sequence>
    <Grade />
    <Sequence from={typeFrom} durationInFrames={typeDur}><Cards dur={typeDur} /></Sequence>
    <Hook /><Turn /><AiTitle /><Decide /><Payoff />
    {caps.map((c, i) => <Caption key={i} {...c} />)}
    <Sequence from={SPEECH_END}><EndCard /></Sequence>
    <Audio src={staticFile('mix.wav')} />
  </AbsoluteFill>
);
