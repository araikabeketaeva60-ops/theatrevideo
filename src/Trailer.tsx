import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import timeline from './timeline.json';

// Palette from the brief
const BURGUNDY = '#420F1C';
const BLACK = '#0B0809';
const GOLD = '#D6B57A';
const GOLD_GRADIENT =
  'linear-gradient(100deg, #A9844A 0%, #D6B57A 22%, #F4E4BC 42%, #D6B57A 58%, #B8914F 78%, #E8D3A0 100%)';
const SERIF = '"Cormorant Garamond", serif';
const SANS = 'Montserrat, sans-serif';

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Shot = (typeof timeline.shots)[number] & {
  fadeIn?: number;
  fadeOut?: number;
  whip?: boolean;
};

const CLIMAX = timeline.sections.climax;
const FINAL_FROM = 1104;

// ------------------------------------------------------------------ fonts
const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const sample = 'ӘәҒғҚқҢңӨөҰұҮүҺһІі QARSAQBAEV…—';
    Promise.all([
      document.fonts.load(`600 80px "Cormorant Garamond"`, sample),
      document.fonts.load(`500 80px "Cormorant Garamond"`, sample),
      document.fonts.load(`italic 500 80px "Cormorant Garamond"`, sample),
      document.fonts.load(`500 40px Montserrat`, sample),
      document.fonts.load(`600 40px Montserrat`, sample),
    ]).then(() => continueRender(handle));
  }, [handle]);
};

// ------------------------------------------------------------------ video shots
const ShotView: React.FC<{shot: Shot}> = ({shot}) => {
  const f = useCurrentFrame();
  const d = shot.dur;
  const inClimax = shot.from >= CLIMAX[0] && shot.from < CLIMAX[1];

  // smooth push-in across the shot + subtle vertical parallax
  const push = interpolate(f, [0, d], shot.push as [number, number], {...clamp, easing: easeInOut});
  // cinematic punch-in on the beat for climax cuts
  const punch = inClimax ? interpolate(f, [0, 7], [1.06, 1], {...clamp, easing: easeOut}) : 1;
  const drift = interpolate(f, [0, d], [14, -14], clamp);

  let opacity = 1;
  if (shot.fadeIn) opacity *= interpolate(f, [0, shot.fadeIn], [0, 1], {...clamp, easing: easeInOut});
  if (shot.fadeOut) opacity *= interpolate(f, [d - shot.fadeOut, d], [1, 0], {...clamp, easing: easeInOut});

  // whip-in: horizontal motion blur that resolves in a few frames
  const whipT = shot.whip ? interpolate(f, [0, 6], [1, 0], {...clamp, easing: easeOut}) : 0;
  const blurX = whipT * 46;
  const shiftX = whipT * -140;
  const filterId = `mb-${shot.id}`;

  return (
    <AbsoluteFill style={{opacity, backgroundColor: BLACK}}>
      {shot.whip ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={filterId} x="-10%" y="0" width="120%" height="100%">
            <feGaussianBlur stdDeviation={`${blurX.toFixed(2)} 0`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          transform: `translate(${shiftX}px, ${drift}px) scale(${push * punch})`,
          filter: blurX > 0.3 ? `url(#${filterId})` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/${shot.id}.mp4`)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ light & texture
const LightLeak: React.FC<{dur: number; flip?: boolean; strength?: number}> = ({dur, flip, strength = 0.42}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, dur * 0.35, dur], [0, strength, 0], {...clamp, easing: easeInOut});
  const x = interpolate(f, [0, dur], flip ? [110, -10] : [-10, 110], clamp);
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity: o,
        background: `radial-gradient(ellipse 55% 38% at ${x}% 38%, rgba(255,186,110,0.95), rgba(214,120,60,0.45) 45%, rgba(66,15,28,0) 75%)`,
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'radial-gradient(ellipse 85% 70% at 50% 44%, rgba(11,8,9,0) 52%, rgba(11,8,9,0.42) 80%, rgba(11,8,9,0.78) 100%)',
    }}
  />
);

// soft dark band under the text zone so gold type reads over bright walls
const TextBed: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(to bottom, rgba(11,8,9,0) 52%, rgba(11,8,9,0.38) 64%, rgba(11,8,9,0.45) 74%, rgba(11,8,9,0.0) 88%)',
    }}
  />
);

const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 24;
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ typography
const goldText: React.CSSProperties = {
  backgroundImage: GOLD_GRADIENT,
  backgroundSize: '220% 100%',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

const Caption: React.FC<{text: string; dur: number; style: string; y: number}> = ({text, dur, style, y}) => {
  const f = useCurrentFrame();
  const lines = text.split('\n');
  const isWord = style === 'word';
  const exit = interpolate(f, [dur - 14, dur], [0, 1], {...clamp, easing: easeInOut});
  const shine = interpolate(f, [0, dur], [100, 0], clamp);
  const rule = interpolate(f, [8, 40], [0, 1], {...clamp, easing: easeOut});

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'flex-start',
        top: y - (isWord ? 80 : 50 * lines.length),
        opacity: 1 - exit,
        filter: `blur(${exit * 8}px)`,
        transform: `translateY(${-exit * 14}px)`,
      }}
    >
      {lines.map((line, i) => {
        const p = interpolate(f - i * 7, [0, isWord ? 18 : 26], [0, 1], {...clamp, easing: easeOut});
        const tracking = isWord ? interpolate(p, [0, 1], [0.42, 0.07]) : interpolate(p, [0, 1], [0.12, 0.015]);
        return (
          <div key={i} style={{overflow: 'hidden', padding: '6px 40px 14px', maxWidth: 940}}>
            <div
              style={{
                ...goldText,
                backgroundPosition: `${shine}% 0`,
                fontFamily: SERIF,
                fontWeight: isWord ? 500 : 600,
                fontSize: isWord ? 136 : 82,
                lineHeight: 1.1,
                letterSpacing: `${tracking}em`,
                textAlign: 'center',
                whiteSpace: 'nowrap',
                opacity: p,
                transform: `translateY(${(1 - p) * 70}%)`,
                filter: `blur(${(1 - p) * 10}px) drop-shadow(0 3px 18px rgba(0,0,0,0.65))`,
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
      <div
        style={{
          marginTop: isWord ? 4 : 10,
          width: 150 * rule,
          height: 2,
          background: `linear-gradient(90deg, rgba(214,181,122,0), ${GOLD}, rgba(214,181,122,0))`,
          opacity: 0.85,
        }}
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ final card
const Dust: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {new Array(46).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const y0 = random(`y${i}`) * 1920;
        const speed = 0.25 + random(`s${i}`) * 0.7;
        const size = 1.5 + random(`r${i}`) * 3.5;
        const y = (y0 - f * speed + 1920) % 1920;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(f / (8 + random(`t${i}`) * 14) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.sin(f / 40 + i) * 12,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: '#F1DDAF',
              opacity: tw * 0.55,
              filter: `blur(${size > 3.5 ? 1.2 : 0.3}px)`,
              boxShadow: '0 0 8px rgba(241,221,175,0.8)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const FinalCard: React.FC = () => {
  const f = useCurrentFrame() - (1110 - FINAL_FROM); // 0 == frame 1110
  const bg = interpolate(f, [-6, 26], [0, 1], {...clamp, easing: easeInOut});
  const beam = interpolate(f, [0, 40], [0, 1], {...clamp, easing: easeInOut});
  const sway = Math.sin(f / 45) * 3;

  const T_TITLE = 15; // frame 1125
  const T_SUB = 28;
  const T_PREM = 50; // frame 1160
  const T_SOON = 75; // frame 1185

  const title = 'QARSAQBAEV';
  const shine = interpolate(f, [T_TITLE + 22, T_TITLE + 80], [110, -10], {...clamp, easing: easeInOut});
  const sub = interpolate(f, [T_SUB, T_SUB + 30], [0, 1], {...clamp, easing: easeOut});
  const prem = interpolate(f, [T_PREM, T_PREM + 26], [0, 1], {...clamp, easing: easeOut});
  const soon = interpolate(f, [T_SOON, T_SOON + 20], [0, 1], {...clamp, easing: easeOut});
  const bloom = interpolate(f, [T_SOON - 2, T_SOON + 6, T_SOON + 50], [0, 0.55, 0.18], clamp);
  const titleBloom = interpolate(f, [T_TITLE, T_TITLE + 8, T_TITLE + 45], [0, 0.4, 0.12], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: BLACK}}>
      {/* deep burgundy stage */}
      <AbsoluteFill
        style={{
          opacity: bg,
          background: `radial-gradient(ellipse 95% 62% at 50% 46%, ${BURGUNDY} 0%, #2A0912 48%, ${BLACK} 100%)`,
        }}
      />
      {/* curtain folds at the edges */}
      <AbsoluteFill
        style={{
          opacity: bg * 0.55,
          background:
            'repeating-linear-gradient(90deg, rgba(0,0,0,0.38) 0px, rgba(90,20,38,0.10) 34px, rgba(0,0,0,0.38) 70px)',
          maskImage: 'linear-gradient(90deg, #000 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 74%, #000 100%)',
          WebkitMaskImage: 'linear-gradient(90deg, #000 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 74%, #000 100%)',
        }}
      />
      {/* soft golden spotlight beam from above */}
      <AbsoluteFill
        style={{
          opacity: beam * 0.3,
          mixBlendMode: 'screen',
          transform: `rotate(${sway}deg)`,
          transformOrigin: '50% 0%',
          background:
            'linear-gradient(to bottom, rgba(246,222,170,0.85) 0%, rgba(214,181,122,0.35) 45%, rgba(214,181,122,0) 80%)',
          clipPath: 'polygon(44% 0, 56% 0, 86% 100%, 14% 100%)',
          filter: 'blur(38px)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: titleBloom + bloom,
          mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse 60% 22% at 50% 52%, rgba(214,181,122,0.55), rgba(214,181,122,0) 70%)',
        }}
      />
      <Dust />

      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -60}}>
        {/* QARSAQBAEV — letter-by-letter gold reveal */}
        <div style={{display: 'flex', position: 'relative'}}>
          {title.split('').map((ch, i) => {
            const p = interpolate(f, [T_TITLE + i * 2, T_TITLE + i * 2 + 22], [0, 1], {...clamp, easing: easeOut});
            return (
              <span
                key={i}
                style={{
                  ...goldText,
                  backgroundSize: `${title.length * 100}% 100%`,
                  backgroundPosition: `${(i / (title.length - 1)) * 100}% 0`,
                  fontFamily: SERIF,
                  fontWeight: 600,
                  fontSize: 124,
                  letterSpacing: '0.1em',
                  display: 'inline-block',
                  opacity: p,
                  transform: `translateY(${(1 - p) * 40}px) scale(${1 + (1 - p) * 0.15})`,
                  filter: `blur(${(1 - p) * 14}px) drop-shadow(0 4px 22px rgba(0,0,0,0.7))`,
                }}
              >
                {ch}
              </span>
            );
          })}
          {/* moving highlight across the title */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              mixBlendMode: 'screen',
              background: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 8}%, rgba(255,244,214,0.55) ${shine}%, rgba(255,255,255,0) ${shine + 8}%)`,
              WebkitMaskImage: 'linear-gradient(#000, #000)',
              pointerEvents: 'none',
              opacity: 0.8,
            }}
          />
        </div>

        {/* THEATRE with drawn gold rules */}
        <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 4, opacity: sub}}>
          <div style={{width: 120 * sub, height: 1.5, background: `linear-gradient(90deg, rgba(214,181,122,0), ${GOLD})`}} />
          <div
            style={{
              ...goldText,
              backgroundPosition: '50% 0',
              fontFamily: SANS,
              fontWeight: 500,
              fontSize: 40,
              letterSpacing: `${interpolate(sub, [0, 1], [0.95, 0.62])}em`,
              marginRight: '-0.62em',
              filter: `blur(${(1 - sub) * 6}px)`,
            }}
          >
            THEATRE
          </div>
          <div style={{width: 120 * sub, height: 1.5, background: `linear-gradient(90deg, ${GOLD}, rgba(214,181,122,0))`}} />
        </div>

        {/* Премьераға дайындық */}
        <div style={{overflow: 'hidden', marginTop: 74, padding: '4px 30px 12px'}}>
          <div
            style={{
              fontFamily: SERIF,
              fontStyle: 'italic',
              fontWeight: 500,
              fontSize: 66,
              color: '#F2E9DA',
              letterSpacing: '0.02em',
              opacity: prem,
              transform: `translateY(${(1 - prem) * 80}%)`,
              filter: `blur(${(1 - prem) * 8}px) drop-shadow(0 2px 14px rgba(0,0,0,0.6))`,
            }}
          >
            Премьераға дайындық
          </div>
        </div>

        {/* ЖУЫРДА */}
        <div
          style={{
            marginTop: 92,
            padding: '22px 0 22px 0.55em',
            borderTop: `1px solid rgba(214,181,122,${0.7 * soon})`,
            borderBottom: `1px solid rgba(214,181,122,${0.7 * soon})`,
            width: interpolate(soon, [0, 1], [180, 470]),
            textAlign: 'center',
          }}
        >
          <span
            style={{
              ...goldText,
              backgroundPosition: '40% 0',
              display: 'inline-block',
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: 50,
              letterSpacing: '0.55em',
              opacity: soon,
              transform: `scale(${1 + (1 - soon) * 0.22})`,
              filter: `blur(${(1 - soon) * 10}px) drop-shadow(0 0 18px rgba(214,181,122,${0.35 * soon}))`,
            }}
          >
            ЖУЫРДА
          </span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ main
export const Trailer: React.FC = () => {
  useFonts();
  const shots = timeline.shots as Shot[];
  return (
    <AbsoluteFill style={{backgroundColor: BLACK}}>
      {shots.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <ShotView shot={s} />
        </Sequence>
      ))}

      {/* light leaks at section turns */}
      <Sequence from={228} durationInFrames={34}><LightLeak dur={34} /></Sequence>
      <Sequence from={440} durationInFrames={36}><LightLeak dur={36} flip strength={0.36} /></Sequence>
      <Sequence from={680} durationInFrames={26}><LightLeak dur={26} strength={0.3} /></Sequence>

      <Sequence from={0} durationInFrames={FINAL_FROM}>
        <TextBed />
        <Vignette />
      </Sequence>

      {timeline.texts.map((t, i) => (
        <Sequence key={i} from={t.from} durationInFrames={t.dur} name={`txt-${i}`}>
          <Caption text={t.text} dur={t.dur} style={t.style} y={t.y} />
        </Sequence>
      ))}

      <Sequence from={FINAL_FROM} durationInFrames={timeline.durationInFrames - FINAL_FROM} name="final">
        <FinalCard />
        <Vignette />
      </Sequence>

      <Grain />
      <Audio src={staticFile('audio/master.wav')} />
    </AbsoluteFill>
  );
};
