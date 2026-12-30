import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import edl from './edl.json';
import './fonts';
import {Bokeh, C, Dust, Grain, Leak, ramp, Sweep, Title} from './Fx';

type Item = {id: string; at: number; tin: number; tr: string; push?: number[]; end: number; still?: boolean; until?: number};
const items: Item[] = [...(edl.shots as any[]), ...(edl.stills as any[]).map((s) => ({...s, still: true}))]
  .sort((a, b) => a.at - b.at)
  .map((s, i, all) => ({...s, end: i < all.length - 1 ? all[i + 1].at + all[i + 1].tin : edl.duration}));

const Letter: React.FC = () => {            // letter.jpg 2560×1440: тік тұрған тілек парағы
  const f = useCurrentFrame();
  const p = ramp(f, [0, 80], [0, 1], Easing.inOut(Easing.cubic));
  const w = 805 - 135 * p, k = 1080 / w;     // ені: толық парақ → маңызды жолдар
  const cx = 1848, cy = 725 + 170 * p;
  return (
    <>
      <Img src={staticFile('stills/letter.jpg')} style={{position: 'absolute', width: 2560, height: 1440, maxWidth: 'none', transformOrigin: '0 0', transform: `translate(${540 - cx * k}px, ${(960 - cy * k)}px) scale(${k})`}} />
      <AbsoluteFill style={{opacity: 0.62 * p, background: 'radial-gradient(75% 17% at 50% 50%, transparent 62%, rgba(40,16,14,.55) 100%)'}} />
    </>
  );
};
/** Камера: лентаның макросынан баяу алыстау. z — ені (gift.jpg 1440 px ішінде) */
const Gift: React.FC<{from: number[]; to: number[]; len: number; blur?: [number, number, number]}> = ({from, to, len, blur}) => {
  const f = useCurrentFrame();
  const p = ramp(f, [0, len], [0, 1], Easing.inOut(Easing.sin));
  const [cx, cy, w] = from.map((v, i) => v + (to[i] - v) * p);
  const k = 1080 / w;
  const b = blur ? ramp(f, [blur[0], blur[1]], [0, blur[2]]) : 0;
  return <Img src={staticFile('stills/gift.jpg')} style={{position: 'absolute', width: 1440, height: 2560, maxWidth: 'none', transformOrigin: '0 0', filter: `saturate(.9) brightness(1.04)${b > 0.05 ? ` blur(${b}px)` : ''}`, transform: `translate(${540 - cx * k}px, ${960 - cy * k}px) scale(${k})`}} />;
};

const Shot: React.FC<{s: Item}> = ({s}) => {
  const f = useCurrentFrame();
  const len = s.end - s.at;
  const t = s.tin ? ramp(f, [0, s.tin], [0, 1]) : 1;
  const nx = items[items.indexOf(s) + 1];
  const outW = nx?.tr === 'whip' ? ramp(f, [len - nx.tin, len], [0, 1], Easing.in(Easing.cubic)) : 0;
  const inW = s.tr === 'whip' ? 1 - ramp(f, [0, s.tin], [0, 1], Easing.out(Easing.cubic)) : 0;
  const push = s.push ?? [1, 1];
  const z = ramp(f, [0, len], push, Easing.linear);
  const focus = s.tr === 'soft' || s.tr === 'fade' ? (1 - t) * 14 : 0;   // soft-focus dissolve
  const hook = s.id === 'h1' ? ramp(f, [0, 34], [26, 0], Easing.out(Easing.cubic)) : 0;
  const blur = Math.max(focus, hook);
  const w = inW > 0.01 || outW > 0.01;
  return (
    <AbsoluteFill style={{opacity: s.tr === 'whip' ? ramp(f, [0, s.tin * 0.55], [0, 1]) : t, filter: w ? 'url(#whip)' : blur > 0.1 ? `blur(${blur}px)` : undefined,
      transform: `translateX(${(inW * 34 - outW * 34)}%) scale(${z + blur * 0.0035 + (w ? 0.0 : 0)})`}}>
      {s.id === 'letter' ? <Letter /> : s.id === 'gift' ? <Gift from={[430, 800, 560]} to={[600, 850, 830]} len={len} />
        : s.id === 'gift2' ? <Gift from={[560, 830, 800]} to={[720, 1175, 1300]} len={300} blur={[100, 165, 3.2]} />
        : <OffthreadVideo muted src={staticFile(`shots/${s.id}.mp4`)} style={{width: 1080, height: 1920, filter: 'saturate(.9) brightness(1.05)'}} />}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  // қалыпты күндізгі жарықтан кешкі, шам жарығындағы көңіл күйге: төменгі градиент + винетка
  const calm = ramp(f, [1190, 1260], [0, 1]);
  const finale = ramp(f, [1470, 1530], [0, 1]);
  const low = 0.8 + 0.12 * calm;
  const bokeh = Math.max(ramp(f, [4, 30, 84, 118], [1, 0.85, 0.5, 0]) , ramp(f, [1195, 1260], [0, 1]) * ramp(f, [1288, 1312, 1405, 1430], [1, 0.35, 0.35, 1]));
  const dust = Math.max(ramp(f, [364, 420, 690, 720], [0, 0.6, 0.6, 0]), ramp(f, [1200, 1280], [0, 0.9]), ramp(f, [0, 30, 100, 120], [0, 0.5, 0.5, 0]));
  const black = ramp(f, [0, 26], [1, 0]) + ramp(f, [1752, 1796], [0, 1]);
  const breath = 0.5 + 0.5 * Math.sin(f / 38);
  return (
    <AbsoluteFill style={{backgroundColor: '#0d0706'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}><filter id="whip" x="-20%" width="140%"><feGaussianBlur stdDeviation="46 0" /></filter></svg>
      {items.map((s) => (
        <Sequence key={s.id} from={s.at} durationInFrames={s.end - s.at} name={s.id}><Shot s={s} /></Sequence>
      ))}
      {/* жарық пен көлеңке */}
      <AbsoluteFill style={{mixBlendMode: 'multiply', background: 'radial-gradient(95% 72% at 50% 38%, #fff 46%, #dccbbd 80%, #83655a 114%)', opacity: 0.72}} />
      <AbsoluteFill style={{opacity: low, background: 'linear-gradient(180deg, rgba(34,14,12,.30) 0%, transparent 14%, transparent 50%, rgba(34,14,12,.40) 64%, rgba(30,12,11,.72) 78%, rgba(20,8,8,.94) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.42 * calm, mixBlendMode: 'multiply', background: 'radial-gradient(80% 48% at 46% 32%, #fff 25%, #a8745a 75%, #5a2a2a 115%)'}} />
      <AbsoluteFill style={{opacity: 0.5 * finale, background: 'linear-gradient(180deg, transparent 42%, rgba(26,10,10,.75) 66%, rgba(20,8,8,.9) 100%)'}} />
      <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.1 + 0.07 * breath + 0.14 * calm, background: `radial-gradient(70% 45% at ${22 + 10 * breath}% 12%, ${C.amber}, transparent 100%)`}} />
      <Bokeh opacity={bokeh} seed="tree" count={calm > 0 ? 44 : 30} full={f < 130} />
      <Dust opacity={dust} />
      <Leak p={ramp(f, [104, 150], [0, 1], Easing.linear)} strength={0.6} />
      <Leak p={ramp(f, [346, 392], [0, 1], Easing.linear)} strength={0.6} />
      <Leak p={ramp(f, [706, 748], [0, 1], Easing.linear)} strength={0.5} />
      <Leak p={ramp(f, [1184, 1240], [0, 1], Easing.linear)} strength={0.8} />
      <Sweep p={ramp(f, [492, 562], [0, 1], Easing.linear)} />
      <Sweep p={ramp(f, [1078, 1112], [0, 1], Easing.linear)} strength={0.45} />
      <Sweep p={ramp(f, [1425, 1490], [0, 1], Easing.linear)} strength={0.4} />

      <Title from={24} to={122} y={1415} lines={[{t: 'Биыл оған жай ғана'}, {t: 'сыйлық дайындағым келмеді…'}]} size={76} step={5} />
      <Title from={214} to={304} y={1345} lines={[{t: '«Сенің арманыңа'}, {t: 'сенемін…»'}]} size={92} step={7} color="#F3DDB3" />
      <Title from={606} to={722} y={1400} lines={[{t: 'Үлкен армандар кейде'}, {t: 'кішкентай қойындәптерден'}, {t: 'басталады…'}]} size={76} step={6} />
      <Title from={906} to={1052} y={1395} lines={[{t: 'Сенің армандарың —'}, {t: 'мен үшін де қымбат'}]} size={82} step={7} />
      <Title from={1492} to={1664} y={1370} lines={[{t: 'Әлем сенің жетістігіңді әлі көрер.'}, {t: 'Ал мен сенің сол жетістікке'}, {t: 'жететініңе бүгіннен сенемін…'}]} size={65} step={6} />
      <Title from={1668} to={1830} y={1300} lines={[{t: 'Жаңа жылыңмен, күнім!'}]} size={94} step={8} color="#F3DDB3" />
      {f > 1692 && (
        <div style={{position: 'absolute', top: 1395, width: 1080, textAlign: 'center', opacity: ramp(f, [1696, 1722], [0, 1])}}>
          <div style={{width: ramp(f, [1696, 1736], [0, 120]), height: 1, background: C.gold, margin: '0 auto 30px'}} />
          <div style={{fontFamily: 'Montserrat', fontWeight: 300, fontSize: 36, letterSpacing: '0.34em', paddingLeft: '0.34em', color: C.ivory}}>31.12.2026</div>
        </div>
      )}
      <Grain />
      <AbsoluteFill style={{backgroundColor: '#0a0504', opacity: Math.min(1, black)}} />
      <Audio src={staticFile('audio/film.wav')} />
    </AbsoluteFill>
  );
};
