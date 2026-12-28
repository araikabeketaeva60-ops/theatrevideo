import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT} from '../theme';
import {Cups3D, CLASS} from './Cups3D';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#F1EBE1', fontFamily: FONT}}>
    <AbsoluteFill style={{top: 1290, height: 630, overflow: 'hidden'}}>
      <Cups3D h={630} bg="#F1EBE1" cam={{pos: [0, 8.2, 15.5], look: [0, 0.75, 0], fov: 18}}
        cups={CLASS.map((c, i) => ({...c, x: c.x * 1.3, up: i < 3 ? 1 : 0, warm: i < 3 ? 1 : 0.1}))} />
    </AbsoluteFill>
    <Img src={staticFile('video/cover_frame.png')} style={{position: 'absolute', top: -70, width: 1080, height: 1920, WebkitMaskImage: 'linear-gradient(#000 0, #000 1120px, transparent 1270px)', maskImage: 'linear-gradient(#000 0, #000 1120px, transparent 1270px)'}} />
    <div style={{position: 'absolute', top: 1196, width: 1080, textAlign: 'center', color: C.navy}}>
      <div style={{fontWeight: 800, fontSize: 116, letterSpacing: -4, lineHeight: 1.05}}>Сол үш оқушы…</div>
      <div style={{fontWeight: 600, fontSize: 72, letterSpacing: -1.5, marginTop: 10}}>Қалғаны ше?</div>
      <div style={{width: 120, height: 4, backgroundColor: C.gold, margin: '20px auto 0'}} />
    </div>
    <div style={{position: 'absolute', top: 440, left: 790, color: C.navy, fontWeight: 700, fontSize: 44, borderBottom: `4px solid ${C.gold}`, paddingBottom: 6}}>2-бөлім</div>
  </AbsoluteFill>
);
