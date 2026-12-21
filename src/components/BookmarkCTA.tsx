import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F} from '../theme';
import {W, clamp, tw} from '../util';
import {FilmGrain, Flash, LightSweep, Vignette} from './CinematicTransitions';
import {StudioEnv} from './GoldenQuestionMark';
import {SnowBurst, SnowFall} from './SnowParticles';
import {GlassPill, Text3D} from './Typography';

export const CTA = {text1: 6, mark: 26, text2: 44, press: 62, out: 124};

const BookmarkMesh: React.FC<{fill: number; press: number; appear: number; t: number}> = ({fill, press, appear, t}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const w = 0.62;
    const h = 0.95;
    const r = 0.12;
    s.moveTo(-w, -h);
    s.lineTo(-w, h - r);
    s.quadraticCurveTo(-w, h, -w + r, h);
    s.lineTo(w - r, h);
    s.quadraticCurveTo(w, h, w, h - r);
    s.lineTo(w, -h);
    s.lineTo(0, -h + 0.42);
    s.lineTo(-w, -h);
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 6, curveSegments: 16});
    g.center();
    return g;
  }, []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 30), [geo]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({metalness: 0.7, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1}), []);
  const navy = new THREE.Color('#1B2C4A');
  const gold = new THREE.Color('#D6B57A');
  mat.color.copy(navy).lerp(gold, fill);
  mat.metalness = 0.6 + 0.4 * fill;
  mat.roughness = 0.3 - 0.1 * fill;
  mat.emissive.copy(new THREE.Color('#8E6E3A')).multiplyScalar(0.35 * fill);
  const squash = 1 - 0.14 * press;
  const yaw = (1 - appear) * Math.PI * 1.5 + Math.sin(t * 0.05) * 0.35;
  return (
    <group scale={[appear * (1 + 0.06 * press), appear * squash, appear]} rotation={[0.08, yaw, 0]}>
      <mesh geometry={geo} material={mat} />
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={'#F1DDAE'} transparent opacity={1 - fill * 0.7} />
      </lineSegments>
    </group>
  );
};

export const BookmarkCTA: React.FC = () => {
  const q = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = tw(q, CTA.out, 150, 0, 1);
  const s1 = spring({frame: q - CTA.text1, fps, config: {damping: 13, stiffness: 140}});
  const s2 = spring({frame: q - CTA.text2, fps, config: {damping: 12, stiffness: 160}});
  const appear = spring({frame: q - CTA.mark, fps, config: {damping: 12, stiffness: 90}});
  const pressT = q - CTA.press;
  const press = pressT >= 0 && pressT < 10 ? Math.sin((pressT / 10) * Math.PI) : 0;
  const fill = tw(q, CTA.press + 2, CTA.press + 14, 0, 1);
  // background: same still as the hook's first frame, so the loop closes seamlessly
  const bgScale = tw(q, 0, 150, 1.12, 1.24, (t) => t);
  const bgBlur = 16 * (1 - out) + 10 * out;
  const overlay = 1 - out;
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden', opacity: tw(q, 0, 5, 0, 1)}}>
      <AbsoluteFill style={{transform: `translateY(-40px) scale(${bgScale})`, transformOrigin: '50% 34%', filter: `blur(${bgBlur}px) saturate(1.08) contrast(1.06)`}}>
        <Img src={staticFile('veo_face.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(16,28,48,0.88) 0%, rgba(16,28,48,0.55) 40%, rgba(16,28,48,0.6) 65%, rgba(8,16,30,0.92) 100%)`,
          opacity: overlay,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(214,181,122,0.32), rgba(214,181,122,0) 45%)', mixBlendMode: 'screen', opacity: (0.6 + 0.4 * fill) * overlay}} />
      <SnowFall count={120} seed={21} speed={1.1} wind={1.2} offset={60} />

      {/* text 1 */}
      <AbsoluteFill style={{top: 250, height: 300, alignItems: 'center', opacity: clamp(s1 * 2) * (1 - out)}}>
        <div style={{transform: `perspective(900px) rotateX(${(1 - s1) * -70}deg) translateY(${(1 - s1) * 50}px)`, textAlign: 'center'}}>
          <Text3D segs={[{t: 'Промпт —'}]} size={92} weight={900} depth={9} glow={6} />
          <br />
          <Text3D segs={[{t: 'сипаттамада', gold: true}]} size={100} weight={900} depth={10} glow={12} />
        </div>
      </AbsoluteFill>

      {/* 3D bookmark (Three.js) */}
      <div style={{position: 'absolute', left: W / 2 - 300, top: 640, width: 600, height: 600, opacity: 1 - out, filter: `drop-shadow(0 30px 50px rgba(0,0,0,0.5)) drop-shadow(0 0 ${40 * fill}px rgba(214,181,122,0.7))`}}>
        {q >= CTA.mark - 1 && (
          <ThreeCanvas width={600} height={600} camera={{position: [0, 0, 3.4], fov: 40}} gl={{antialias: true, alpha: true}}>
            <StudioEnv />
            <ambientLight intensity={0.5} />
            <directionalLight position={[2, 3, 4]} intensity={2.5} color="#FFF1D6" />
            <pointLight position={[-2, -1, 2]} intensity={20} color="#DCECF8" />
            <BookmarkMesh fill={fill} press={press} appear={appear} t={q} />
          </ThreeCanvas>
        )}
      </div>
      {/* tap ripple */}
      {pressT >= -2 && pressT < 18 && (
        <div
          style={{
            position: 'absolute',
            left: W / 2 - 120,
            top: 940 - 120,
            width: 240,
            height: 240,
            borderRadius: 120,
            border: `4px solid ${C.goldLight}`,
            boxShadow: `0 0 30px ${C.gold}`,
            transform: `scale(${0.3 + (Math.max(0, pressT) / 18) * 1.6})`,
            opacity: 1 - Math.max(0, pressT) / 18,
          }}
        />
      )}
      <SnowBurst start={CTA.press} duration={34} count={110} seed={44} color={C.goldLight} cx={W / 2} cy={940} power={0.7} spread={0.5} size={0.5} streak={0.3} glow />

      {/* text 2 */}
      <AbsoluteFill style={{top: 1290, height: 200, alignItems: 'center', opacity: clamp(s2 * 2) * (1 - out)}}>
        <div style={{transform: `scale(${0.5 + 0.5 * s2})`}}>
          <GlassPill style={{padding: '26px 48px'}}>
            <span style={{fontSize: 70, lineHeight: 1}}>🔖</span>
            <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 70, color: '#fff', letterSpacing: -0.5}}>
              Сақтап <span style={{color: C.gold}}>алыңыз</span>
            </span>
          </GlassPill>
        </div>
      </AbsoluteFill>

      <LightSweep at={CTA.press + 4} dur={24} opacity={0.6} />
      <Flash at={CTA.press} dur={14} color={C.gold} peak={0.45} y="49%" />
      <Vignette strength={0.5 * (1 - out)} />
      <FilmGrain opacity={0.06} />
    </AbsoluteFill>
  );
};
