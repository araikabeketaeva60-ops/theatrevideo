import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {BOOK} from '../timeline';
import {C, F, GOLD_GRADIENT} from '../theme';
import {H, W, clamp, easeInOut, easeOutExpo, tw} from '../util';
import {FilmGrain, Flash, LightSweep, Vignette} from './CinematicTransitions';
import {IllustrationPage, Ornament, PH, PW, PageLeaf, PoemPage, TextLines, TitlePage} from './PageFlipAnimation';
import {FloatingDust, SnowBurst, SnowFall} from './SnowParticles';

const THICK = 56;

/* -------------------------------------------------------------- cover artwork */
const CoverFront: React.FC<{shine: number}> = ({shine}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '4px 10px 10px 4px'}}>
    <Img src={staticFile('tex/leather.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />
    {/* spine hinge groove */}
    <div style={{position: 'absolute', left: 30, top: 0, bottom: 0, width: 6, background: 'linear-gradient(90deg, rgba(0,0,0,0.5), rgba(255,255,255,0.08), rgba(0,0,0,0.4))'}} />
    {/* gold borders */}
    <div style={{position: 'absolute', inset: '30px 28px 30px 58px', border: `3px solid ${C.gold}`, borderRadius: 6, boxShadow: '0 0 0 1px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(0,0,0,0.4)'}} />
    <div style={{position: 'absolute', inset: '42px 40px 42px 70px', border: `1px solid ${C.gold}`, borderRadius: 4, opacity: 0.8}} />
    {/* corner ornaments (stylised "қошқар мүйіз") */}
    {[
      [70, 42, 0],
      [W, 42, 90],
      [W, 0, 180],
      [70, 0, 270],
    ].map(([, , r], i) => {
      const pos: React.CSSProperties =
        i === 0 ? {left: 64, top: 36} : i === 1 ? {right: 34, top: 36} : i === 2 ? {right: 34, bottom: 36} : {left: 64, bottom: 36};
      return (
        <svg key={i} width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', ...pos, transform: `rotate(${r}deg)`}}>
          <path d="M6 6 C 40 6, 52 18, 44 32 C 38 42, 24 36, 30 26 C 34 20, 42 24, 38 28 M6 6 C 6 40, 18 52, 32 44 C 42 38, 36 24, 26 30" stroke={C.gold} strokeWidth="2.6" fill="none" />
        </svg>
      );
    })}
    {/* titles */}
    <div style={{position: 'absolute', top: 120, left: 30, right: 0, textAlign: 'center'}}>
      <div
        style={{
          fontFamily: F.serif,
          fontWeight: 700,
          fontSize: 112,
          letterSpacing: 18,
          backgroundImage: GOLD_GRADIENT,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.6)) drop-shadow(0 -1px 0 rgba(255,240,200,0.25))',
        }}
      >
        АБАЙ
      </div>
    </div>
    {/* medallion */}
    <div style={{position: 'absolute', top: 290, left: 30, right: 0, display: 'flex', justifyContent: 'center'}}>
      <svg width={230} height={230} viewBox="0 0 200 200" style={{filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.6))'}}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF1CC" />
            <stop offset="0.45" stopColor="#D6B57A" />
            <stop offset="1" stopColor="#8E6E3A" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="92" fill="none" stroke="url(#cg)" strokeWidth="3" />
        <circle cx="100" cy="100" r="82" fill="none" stroke="url(#cg)" strokeWidth="1" />
        {new Array(8).fill(0).map((_, i) => (
          <g key={i} transform={`rotate(${i * 45} 100 100)`}>
            <path d="M100 26 C 88 40, 86 58, 100 66 C 114 58, 112 40, 100 26 Z" fill="none" stroke="url(#cg)" strokeWidth="2" />
            <path d="M100 66 C 92 72, 84 70, 82 62 M100 66 C 108 72, 116 70, 118 62" fill="none" stroke="url(#cg)" strokeWidth="1.6" />
          </g>
        ))}
        {/* central snowflake */}
        <g stroke="url(#cg)" strokeWidth="2.4" strokeLinecap="round">
          {new Array(6).fill(0).map((_, i) => (
            <g key={i} transform={`rotate(${i * 60} 100 100)`}>
              <path d="M100 100 V72 M100 84 L92 77 M100 84 L108 77" />
            </g>
          ))}
        </g>
      </svg>
    </div>
    <div style={{position: 'absolute', top: 560, left: 30, right: 0, display: 'flex', justifyContent: 'center'}}>
      <Ornament width={240} color={C.gold} />
    </div>
    <div style={{position: 'absolute', top: 600, left: 30, right: 0, textAlign: 'center'}}>
      <div
        style={{
          fontFamily: F.serif,
          fontWeight: 700,
          fontSize: 50,
          letterSpacing: 12,
          backgroundImage: GOLD_GRADIENT,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.6))',
        }}
      >
        ӨЛЕҢДЕР
      </div>
    </div>
    {/* moving specular shine on leather/foil */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(115deg, rgba(255,255,255,0) ${shine * 160 - 50}%, rgba(255,236,190,0.35) ${shine * 160 - 35}%, rgba(255,255,255,0) ${shine * 160 - 20}%)`,
        mixBlendMode: 'screen',
      }}
    />
    <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 60px rgba(0,0,0,0.55)'}} />
  </div>
);

const EndPaper: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: C.navy, overflow: 'hidden', borderRadius: '10px 4px 4px 10px'}}>
    <div
      style={{
        position: 'absolute',
        inset: 18,
        borderRadius: 4,
        background: `repeating-linear-gradient(45deg, rgba(214,181,122,0.16) 0 2px, transparent 2px 26px), repeating-linear-gradient(-45deg, rgba(214,181,122,0.16) 0 2px, transparent 2px 26px), #16243c`,
      }}
    />
  </div>
);

/* -------------------------------------------------------------- page block edges */
const GILT = `repeating-linear-gradient(0deg, #f3dca6 0 1px, #b88f4f 1px 2px, #e8c98a 2px 3px), ${GOLD_GRADIENT}`;

const Block: React.FC<{x: number; w: number; z0: number; z1: number; showLeftEdge?: boolean; opacity?: number}> = ({x, w, z0, z1, showLeftEdge, opacity = 1}) => {
  const h = z1 - z0;
  return (
    <>
      {/* bottom edge (towards camera) */}
      <div style={{position: 'absolute', left: x, top: PH / 2 - h, width: w, height: h, opacity, background: GILT, transformOrigin: '50% 100%', transform: `translateZ(${z0}px) rotateX(-90deg)`}} />
      {/* outer side edge */}
      <div
        style={{
          position: 'absolute',
          left: showLeftEdge ? x : x + w - h,
          top: -PH / 2,
          width: h,
          height: PH,
          opacity,
          background: `repeating-linear-gradient(90deg, #f3dca6 0 1px, #b88f4f 1px 2px), ${GOLD_GRADIENT}`,
          transformOrigin: showLeftEdge ? '0 50%' : '100% 50%',
          transform: `translateZ(${z0}px) rotateY(${showLeftEdge ? 90 : -90}deg)`,
        }}
      />
    </>
  );
};

/* -------------------------------------------------------------- scene */
export const AbaiBook3D: React.FC = () => {
  const f = useCurrentFrame();

  const coverAngle = tw(f, BOOK.coverOpen[0], BOOK.coverOpen[1], 0, 180, easeInOut);
  const flip = (i: number) => tw(f, BOOK.flips[i], BOOK.flips[i] + BOOK.flipDur, 0, 180, easeInOut);
  const write = tw(f, BOOK.write[0], BOOK.write[1], 0, 1, (t) => t);
  const hl = tw(f, BOOK.highlight, BOOK.highlight + 14, 0, 1);
  const dissolve = tw(f, BOOK.dissolve[0], BOOK.dissolve[1], 0, 1);

  // camera
  const zoomIn = tw(f, BOOK.zoom[0], BOOK.zoom[1], 0, 1, easeInOut);
  const descend = tw(f, 0, 18, 1.35, 1.0, easeOutExpo);
  const zoom = interpolate(zoomIn, [0, 1], [tw(f, 14, 40, 1.0, 0.9, easeInOut), 1.85]) * descend + tw(f, BOOK.dissolve[0], BOOK.dissolve[1], 0, 0.5, (t) => t * t);
  const cx = interpolate(zoomIn, [0, 1], [tw(f, 12, 42, PW / 2, 0, easeInOut), 245]);
  const cy = interpolate(zoomIn, [0, 1], [30, -78]);
  const tilt = interpolate(zoomIn, [0, 1], [tw(f, 0, 40, 34, 24), 12]);
  const roll = interpolate(zoomIn, [0, 1], [tw(f, 0, 40, -7, -2), 0]);
  const anchorY = interpolate(zoomIn, [0, 1], [1090, 1060]);
  const blur = tw(f, 0, 6, 12, 0) + dissolve * 10;

  const leftBlockOpacity = clamp((coverAngle - 120) / 40);

  return (
    <AbsoluteFill style={{background: '#1a0f08', overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: 2000, perspectiveOrigin: `50% ${anchorY}px`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transformStyle: 'preserve-3d',
            transformOrigin: '0 0',
            transform: `translate(${W / 2}px, ${anchorY}px) scale(${zoom}) rotateX(${tilt}deg) rotateZ(${roll}deg) translate(${-cx}px, ${-cy}px)`,
          }}
        >
          {/* table */}
          <div style={{position: 'absolute', left: -1500, top: -1700, width: 3000, height: 3400, overflow: 'hidden'}}>
            <Img src={staticFile('tex/wood.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.9) brightness(0.9)'}} />
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 35% 30% at 42% 46%, rgba(255,196,120,0.45), rgba(0,0,0,0) 70%), radial-gradient(ellipse 60% 55% at 50% 50%, rgba(0,0,0,0) 40%, rgba(8,4,2,0.82) 100%)'}} />
          </div>
          {/* fountain pen */}
          <div style={{position: 'absolute', left: 640, top: -120, width: 26, height: 430, transform: 'translateZ(8px) rotate(24deg)', transformStyle: 'preserve-3d'}}>
            <div style={{position: 'absolute', left: 6, top: 20, width: 26, height: 430, borderRadius: 13, background: 'rgba(0,0,0,0.55)', filter: 'blur(8px)', transform: 'translateZ(-7px)'}} />
            <div style={{position: 'absolute', inset: 0, borderRadius: 13, background: 'linear-gradient(90deg, #0b1424, #2c4266 45%, #0b1424)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 18, background: GOLD_GRADIENT}} />
            <div style={{position: 'absolute', left: 4, right: 4, top: -54, height: 60, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', background: GOLD_GRADIENT}} />
          </div>
          {/* book shadow */}
          <div
            style={{
              position: 'absolute',
              left: interpolate(coverAngle, [0, 180], [0, -PW]) - 10,
              top: -PH / 2 + 20,
              width: interpolate(coverAngle, [0, 180], [PW, PW * 2]) + 50,
              height: PH + 30,
              background: 'rgba(0,0,0,0.7)',
              filter: 'blur(28px)',
              transform: 'translateZ(1px)',
            }}
          />
          {/* back cover */}
          <div style={{position: 'absolute', left: -4, top: -PH / 2 - 8, width: PW + 14, height: PH + 16, transform: 'translateZ(2px)', borderRadius: 10, overflow: 'hidden'}}>
            <Img src={staticFile('tex/leather.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
          {/* left back cover (when open) */}
          <div
            style={{
              position: 'absolute',
              left: -PW - 10,
              top: -PH / 2 - 8,
              width: PW + 14,
              height: PH + 16,
              transform: 'translateZ(2px)',
              borderRadius: 10,
              overflow: 'hidden',
              opacity: leftBlockOpacity,
            }}
          >
            <Img src={staticFile('tex/leather.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
          {/* page blocks */}
          <Block x={0} w={PW} z0={4} z1={THICK - 6} />
          {leftBlockOpacity > 0 && <Block x={-PW} w={PW} z0={4} z1={THICK - 12} showLeftEdge opacity={leftBlockOpacity} />}
          {/* right top page: the poem */}
          <div style={{position: 'absolute', left: 0, top: -PH / 2, width: PW, height: PH, transform: `translateZ(${THICK - 6}px)`}}>
            <PoemPage write={write} hl={hl} fade={dissolve} />
            {/* warm reading light pool */}
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 40% at 45% 45%, rgba(255,214,150,0.18), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
          </div>
          {/* turning pages (last one ends up showing the illustration on the left) */}
          <PageLeaf angle={flip(2)} z={THICK - 5 + (flip(2) / 180) * 4} front={<TextLines seed={5} side="right" />} back={<IllustrationPage />} />
          <PageLeaf angle={flip(1)} z={THICK - 4 + (flip(1) / 180) * 1} front={<TextLines seed={3} side="right" />} back={<TextLines seed={4} side="left" />} />
          <PageLeaf angle={flip(0)} z={THICK - 3 - (flip(0) / 180) * 2} front={<TitlePage />} back={<TextLines seed={1} side="left" />} />
          {/* front cover */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: -PH / 2 - 8,
              width: PW + 14,
              height: PH + 16,
              transformStyle: 'preserve-3d',
              transformOrigin: '0 50%',
              transform: `translateZ(${THICK - 1 - (coverAngle / 180) * 10 + Math.sin((coverAngle * Math.PI) / 180) * 4}px) rotateY(${-coverAngle}deg)`,
            }}
          >
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
              <CoverFront shine={tw(f, 0, 30, 0, 1)} />
            </div>
            <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}>
              <EndPaper />
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* volumetric light beams from a window, top-left */}
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.55}}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: -300 + i * 210 + Math.sin(f * 0.02 + i) * 20,
              top: -400,
              width: 120 + i * 50,
              height: 2600,
              transform: 'rotate(-28deg)',
              transformOrigin: '0 0',
              background: 'linear-gradient(180deg, rgba(255,226,170,0.55), rgba(255,226,170,0.05) 70%, rgba(255,226,170,0))',
              filter: 'blur(30px)',
              opacity: 0.6 + 0.4 * Math.sin(f * 0.05 + i * 2),
            }}
          />
        ))}
      </AbsoluteFill>
      <FloatingDust count={45} seed={3} area={[0, 0, W, H]} />
      <SnowFall count={40} seed={8} speed={0.45} wind={0.4} size={0.8} opacity={0.45} offset={100} />
      <Vignette strength={0.6} color="10,5,2" />

      {/* big caption */}
      <AbsoluteFill style={{top: 240, height: 330, alignItems: 'center', justifyContent: 'flex-start'}}>
        {[
          {t: '«Ақ киімді, денелі,', at: 88},
          {t: 'ақ сақалды…»', at: 94},
        ].map((l, i) => {
          const p = tw(f, l.at, l.at + 14, 0, 1, easeOutExpo);
          const out = tw(f, BOOK.dissolve[0] + 2, BOOK.dissolve[1], 0, 1);
          return (
            <div
              key={i}
              style={{
                fontFamily: F.serif,
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 86,
                lineHeight: 1.08,
                color: C.snow,
                textShadow: '0 4px 24px rgba(0,0,0,0.75), 0 0 30px rgba(214,181,122,0.35)',
                opacity: p * (1 - out),
                transform: `translateY(${(1 - p) * 40 - out * 60}px)`,
                filter: `blur(${(1 - p) * 10 + out * 8}px)`,
                letterSpacing: (1 - p) * 8,
              }}
            >
              {i === 1 ? (
                <>
                  ақ <span style={{color: C.gold}}>сақалды</span>…»
                </>
              ) : (
                l.t
              )}
            </div>
          );
        })}
      </AbsoluteFill>

      {/* letters dissolve into golden particles */}
      <SnowBurst start={BOOK.dissolve[0]} duration={30} count={170} seed={21} color={C.goldLight} cx={W / 2} cy={1060} spread={0.35} power={0.9} size={0.6} streak={0.25} glow />
      <LightSweep at={2} dur={26} />
      <Flash at={0} dur={10} color={C.gold} peak={0.7} />
      <Flash at={BOOK.highlight} dur={16} color={C.gold} peak={0.25} y="55%" />
      <Flash at={BOOK.dissolve[1] - 4} dur={10} color={C.goldLight} peak={0.6} />
      <FilmGrain opacity={0.08} />
    </AbsoluteFill>
  );
};
