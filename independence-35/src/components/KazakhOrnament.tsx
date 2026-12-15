import React from 'react';
import {COLORS} from '../config/theme';

/**
 * Kazakh “қошқар мүйіз” (ram's horn) ornament system drawn as SVG strokes,
 * with draw-on animation (progress 0..1) via normalised path length.
 */
const spiral = (cx: number, cy: number, dir: 1 | -1, r0: number, turns: number, flipY = false) => {
  const pts: string[] = [];
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * turns * Math.PI * 2;
    const r = r0 * Math.exp(-0.2 * th);
    const phi = Math.PI - th;
    const x = cx + dir * r * Math.cos(phi);
    const y = cy - (flipY ? -1 : 1) * r * Math.sin(phi);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(' ');
};

/** One symmetric ram's-horn motif centred at (0,0), roughly 160 × 120 units. */
export const hornMotifPaths = (): string[] => [
  // stem + upper horns
  'M0,18 L0,-8 Q0,-22 -12,-30',
  'M0,-8 Q0,-22 12,-30',
  spiral(-40, -30, -1, 28, 1.45),
  spiral(40, -30, 1, 28, 1.45),
  // lower small horns
  spiral(-26, 26, -1, 16, 1.3, true),
  spiral(26, 26, 1, 16, 1.3, true),
  'M-10,26 Q0,18 10,26',
  // centre diamond
  'M0,-2 L8,10 L0,22 L-8,10 Z',
];

type DrawProps = {progress?: number; stroke?: string; strokeWidth?: number; glow?: boolean};

const Strokes: React.FC<{paths: string[]} & DrawProps> = ({paths, progress = 1, stroke = 'url(#kzGold)', strokeWidth = 3, glow = true}) => (
  <g style={{filter: glow ? 'drop-shadow(0 0 6px rgba(244,215,139,0.55))' : undefined}}>
    {paths.map((d, i) => (
      <path key={i} d={d} pathLength={1} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, progress * 1.15 - i * 0.02))} />
    ))}
  </g>
);

const GoldDefs: React.FC = () => (
  <defs>
    <linearGradient id="kzGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFF3C9" />
      <stop offset="40%" stopColor={COLORS.warmGold} />
      <stop offset="70%" stopColor={COLORS.gold} />
      <stop offset="100%" stopColor="#9C7522" />
    </linearGradient>
    <linearGradient id="kzLineL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={COLORS.gold} stopOpacity={0} />
      <stop offset="100%" stopColor={COLORS.warmGold} stopOpacity={1} />
    </linearGradient>
    <linearGradient id="kzLineR" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0%" stopColor={COLORS.gold} stopOpacity={0} />
      <stop offset="100%" stopColor={COLORS.warmGold} stopOpacity={1} />
    </linearGradient>
  </defs>
);

/** Horizontal divider: fading gold rules with the ram's-horn motif in the middle. */
export const OrnamentDivider: React.FC<{width?: number; progress?: number; scale?: number; style?: React.CSSProperties}> = ({
  width = 760, progress = 1, scale = 0.7, style,
}) => {
  const h = 120 * scale;
  const half = width / 2;
  const lineP = Math.max(0, Math.min(1, (progress - 0.2) / 0.8));
  return (
    <svg width={width} height={h} viewBox={`${-half} ${-60 * scale} ${width} ${h}`} style={{overflow: 'visible', ...style}}>
      <GoldDefs />
      <g transform={`scale(${scale})`}>
        <Strokes paths={hornMotifPaths()} progress={progress} strokeWidth={3.2} />
      </g>
      <line x1={-80 * scale} y1={0} x2={-80 * scale - (half - 80 * scale) * lineP} y2={0} stroke="url(#kzLineR)" strokeWidth={2} />
      <line x1={80 * scale} y1={0} x2={80 * scale + (half - 80 * scale) * lineP} y2={0} stroke="url(#kzLineL)" strokeWidth={2} />
      {[-1, 1].map((d) => (
        <path key={d} d={`M${d * (96 * scale)},0 l${d * 7},-7 l${d * 7},7 l${-d * 7},7 Z`} fill={COLORS.warmGold} opacity={lineP} />
      ))}
    </svg>
  );
};

/** Corner ornament (place four, rotated) for framing compositions. */
export const OrnamentCorner: React.FC<{size?: number; progress?: number; rotate?: number; style?: React.CSSProperties}> = ({
  size = 220, progress = 1, rotate = 0, style,
}) => (
  <svg width={size} height={size} viewBox="0 0 220 220" style={{overflow: 'visible', transform: `rotate(${rotate}deg)`, ...style}}>
    <GoldDefs />
    <Strokes
      progress={progress}
      strokeWidth={2.6}
      paths={[
        'M10,210 L10,60 Q10,10 60,10 L210,10',
        'M28,210 L28,72 Q28,28 72,28 L210,28',
        spiral(78, 78, 1, 34, 1.35),
        spiral(78, 78, -1, 34, 1.35, true),
      ]}
    />
  </svg>
);

/** Large 8-fold rosette for backgrounds (very low opacity). */
export const OrnamentRosette: React.FC<{size?: number; rotation?: number; opacity?: number; progress?: number; style?: React.CSSProperties}> = ({
  size = 1400, rotation = 0, opacity = 0.12, progress = 1, style,
}) => {
  const motif = hornMotifPaths();
  return (
    <svg width={size} height={size} viewBox="-300 -300 600 600" style={{opacity, overflow: 'visible', ...style}}>
      <GoldDefs />
      <g transform={`rotate(${rotation})`}>
        {Array.from({length: 8}).map((_, i) => (
          <g key={i} transform={`rotate(${i * 45}) translate(0,-170)`}>
            <Strokes paths={motif} progress={progress} strokeWidth={2.2} glow={false} />
          </g>
        ))}
        {Array.from({length: 16}).map((_, i) => (
          <g key={`s${i}`} transform={`rotate(${i * 22.5 + 11.25}) translate(0,-262) scale(0.45)`}>
            <Strokes paths={motif} progress={progress} strokeWidth={3} glow={false} />
          </g>
        ))}
        <circle r={110} fill="none" stroke="url(#kzGold)" strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
        <circle r={292} fill="none" stroke="url(#kzGold)" strokeWidth={1.2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
      </g>
    </svg>
  );
};

/** Vertical ornamental band (like a tuskiiz border) along an edge. */
export const OrnamentBand: React.FC<{height?: number; progress?: number; style?: React.CSSProperties}> = ({height = 1920, progress = 1, style}) => {
  const n = Math.ceil(height / 140);
  return (
    <svg width={90} height={height} viewBox={`-45 0 90 ${height}`} style={{overflow: 'visible', ...style}}>
      <GoldDefs />
      <line x1={-38} y1={0} x2={-38} y2={height * progress} stroke="url(#kzGold)" strokeWidth={1.5} />
      <line x1={38} y1={0} x2={38} y2={height * progress} stroke="url(#kzGold)" strokeWidth={1.5} />
      {Array.from({length: n}).map((_, i) => (
        <g key={i} transform={`translate(0, ${70 + i * 140}) rotate(${i % 2 ? 180 : 0}) scale(0.38)`}>
          <Strokes paths={hornMotifPaths()} progress={Math.max(0, Math.min(1, progress * n * 1.2 - i))} strokeWidth={5} glow={false} />
        </g>
      ))}
    </svg>
  );
};
