import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, lerp} from '../theme';
import {Cam, project} from './Cups3D';

/** Тонкий индикатор над чашкой: координаты — проекция реальной точки сцены. */
export const CupHighlight: React.FC<{cam: Cam; x: number; z: number; at: number; n?: string}> = ({cam, x, z, at, n}) => {
  const f = useCurrentFrame();
  const p = lerp(f, [at, at + 10], [0, 1]);
  const a = project(cam, [x, 0.98, z]);
  const b = project(cam, [x, 1.42, z]);
  const y2 = a.y + (b.y - a.y) * p;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', opacity: p}}>
      <line x1={a.x} y1={a.y} x2={a.x} y2={y2} stroke={C.goldDeep} strokeWidth={3} />
      <circle cx={a.x} cy={y2 - 24} r={24} fill={C.navy} />
      {n ? <text x={a.x} y={y2 - 14} textAnchor="middle" fill={C.gold} fontFamily={FONT} fontWeight={700} fontSize={28}>{n}</text>
        : <circle cx={a.x} cy={y2 - 24} r={6} fill={C.gold} />}
    </svg>
  );
};
