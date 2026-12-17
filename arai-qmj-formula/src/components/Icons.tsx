import React from 'react';
import {C} from '../BrandTheme';

type P = {size?: number; color?: string; progress?: number; stroke?: number};
const dash = (len: number, p = 1) => ({strokeDasharray: len, strokeDashoffset: len * (1 - Math.max(0, Math.min(1, p)))});

export const CheckIcon: React.FC<P> = ({size = 48, color = C.gold, progress = 1, stroke = 4}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx={24} cy={24} r={21} fill="none" stroke={color} strokeWidth={stroke * 0.6} style={dash(132, progress * 1.6)} />
    <path d="M14 25 L21 32 L34 17" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={dash(32, (progress - 0.35) * 1.6)} />
  </svg>
);

export const ErrorIcon: React.FC<P> = ({size = 120, color = C.burgundy}) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <circle cx={60} cy={60} r={56} fill={color} />
    <circle cx={60} cy={60} r={56} fill="none" stroke={C.ivory} strokeOpacity={0.35} strokeWidth={2} />
    <path d="M42 42 L78 78 M78 42 L42 78" stroke={C.ivory} strokeWidth={9} strokeLinecap="round" />
  </svg>
);

export const TableIcon: React.FC<P> = ({size = 54, color = C.gold}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinejoin="round">
    <rect x={6} y={9} width={36} height={30} rx={4} />
    <path d="M6 18 H42 M6 28 H42 M19 9 V39" />
  </svg>
);

export const CriteriaIcon: React.FC<P> = ({size = 54, color = C.gold}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round">
    <circle cx={24} cy={24} r={17} />
    <circle cx={24} cy={24} r={9} />
    <circle cx={24} cy={24} r={2.2} fill={color} />
    <path d="M24 3 V9 M24 39 V45 M3 24 H9 M39 24 H45" />
  </svg>
);

export const DescriptorIcon: React.FC<P> = ({size = 54, color = C.gold}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 13 L11 16 L16 10 M8 25 L11 28 L16 22 M8 37 L11 40 L16 34" />
    <path d="M22 13 H41 M22 25 H41 M22 37 H35" />
  </svg>
);

export const BookmarkIcon: React.FC<P & {fill?: number}> = ({size = 200, color = C.gold, fill = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M28 12 H72 a5 5 0 0 1 5 5 V88 L50 70 L23 88 V17 a5 5 0 0 1 5 -5 Z" fill={color} fillOpacity={fill} stroke={color} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

export const ClockIcon: React.FC<P & {t: number}> = ({size = 260, color = C.gold, t, progress = 1}) => {
  // t: 0..1 hand sweep
  const a = t * Math.PI * 2 * 0.75 - Math.PI / 2;
  const b = t * Math.PI * 2 * 0.08 - Math.PI / 2 + 1.2;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx={100} cy={100} r={88} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={3} />
      <circle cx={100} cy={100} r={88} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" transform="rotate(-90 100 100)" style={dash(553, progress)} />
      {Array.from({length: 12}).map((_, i) => {
        const r = (i / 12) * Math.PI * 2;
        return <line key={i} x1={100 + Math.cos(r) * 74} y1={100 + Math.sin(r) * 74} x2={100 + Math.cos(r) * (i % 3 === 0 ? 62 : 68)} y2={100 + Math.sin(r) * (i % 3 === 0 ? 62 : 68)} stroke={color} strokeWidth={i % 3 === 0 ? 4 : 2} strokeLinecap="round" />;
      })}
      <line x1={100} y1={100} x2={100 + Math.cos(a) * 58} y2={100 + Math.sin(a) * 58} stroke={color} strokeWidth={4} strokeLinecap="round" />
      <line x1={100} y1={100} x2={100 + Math.cos(b) * 40} y2={100 + Math.sin(b) * 40} stroke={C.ivory} strokeWidth={5} strokeLinecap="round" />
      <circle cx={100} cy={100} r={6} fill={color} />
    </svg>
  );
};
