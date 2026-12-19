import type { TeamId } from '../data/types';
import { teamById } from '../data/meta';

/** Команда белгісінің иконкалары (SVG, алтын түсті) */
export function TeamIcon({ team, size = 40 }: { team: TeamId; size?: number }) {
  const grad = `ti-${team}`;
  const fill = `url(#${grad})`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="team-icon">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".45" stopColor="#e9c56f" />
          <stop offset="1" stopColor="#a8752c" />
        </linearGradient>
      </defs>
      {team === 'talap' && (
        <g fill={fill} stroke="#6b4512" strokeWidth="1">
          <path d="M32 18c-6-5-15-6-24-5v32c9-1 18 0 24 5z" />
          <path d="M32 18c6-5 15-6 24-5v32c-9-1-18 0-24 5z" />
          <path d="M14 20c5 0 9 1 13 3M14 26c5 0 9 1 13 3M14 32c5 0 9 1 13 3M37 23c4-2 8-3 13-3M37 29c4-2 8-3 13-3M37 35c4-2 8-3 13-3" stroke="#8a5b1c" fill="none" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M6 48c4 6 10 9 16 8M58 48c-4 6-10 9-16 8" fill="none" stroke={fill} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {team === 'enbek' && (
        <g fill={fill} stroke="#6b4512" strokeWidth="1">
          <path d={gearPath(30, 34, 17, 12, 9)} />
          <circle cx="30" cy="34" r="5.5" fill="#123" stroke="#6b4512" />
          <path d={gearPath(48, 16, 9, 6.4, 7)} />
          <circle cx="48" cy="16" r="3" fill="#123" />
        </g>
      )}
      {team === 'terenoi' && (
        <g fill="none" stroke={fill} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 16c-3-4-11-4-13 1-5 0-8 5-6 9-4 3-3 10 2 11 0 5 6 8 10 5 2 3 5 3 7 1z" />
          <path d="M32 16c3-4 11-4 13 1 5 0 8 5 6 9 4 3 3 10-2 11 0 5-6 8-10 5-2 3-5 3-7 1z" />
          <path d="M32 16v27M22 25c3 0 5 2 5 5M42 25c-3 0-5 2-5 5M20 36c3-1 6 0 7 2M44 36c-3-1-6 0-7 2" strokeWidth="2.4" />
          <path d="M32 5v4M14 10l3 3M50 10l-3 3M6 24h4M58 24h-4" strokeWidth="2.6" />
        </g>
      )}
      {team === 'kanagat' && (
        <g fill={fill} stroke="#6b4512" strokeWidth="1">
          <path d="M32 52V28" stroke={fill} strokeWidth="3.4" fill="none" />
          <path d="M32 30c-2-9 3-17 10-20 2 9-2 17-10 20z" />
          <path d="M32 30c2-9-3-17-10-20-2 9 2 17 10 20z" />
          <path d="M32 40c-6-6-14-6-19-2 5 6 13 6 19 2zM32 40c6-6 14-6 19-2-5 6-13 6-19 2z" />
          <path d="M14 50c6 6 30 6 36 0" fill="none" stroke={fill} strokeWidth="3.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function gearPath(cx: number, cy: number, ro: number, ri: number, teeth: number) {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const corners = [a - step * 0.22, a - step * 0.14, a + step * 0.14, a + step * 0.22, a + step * 0.5 - step * 0.14, a + step * 0.5 + step * 0.14];
    const rads = [ri, ro, ro, ri, ri, ri];
    corners.forEach((c, k) => pts.push(`${(cx + Math.cos(c) * rads[k]).toFixed(2)},${(cy + Math.sin(c) * rads[k]).toFixed(2)}`));
  }
  return `M${pts.join('L')}Z`;
}

interface Props {
  team: TeamId;
  active?: boolean;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  label?: string;
}

/** Көлемді 3D қалқан-эмблема */
export function TeamEmblem({ team, active, score, size = 'md', onClick, label }: Props) {
  const t = teamById(team);
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      className={`emblem emblem-${size} ${active ? 'is-active' : ''}`}
      onClick={onClick}
      style={{ '--tc': t.color, '--td': t.dark, '--tl': t.light } as React.CSSProperties}
      aria-pressed={onClick ? !!active : undefined}
      title={t.name}
      type={onClick ? 'button' : undefined}
    >
      <span className="emblem-shield">
        <span className="emblem-inner">
          <TeamIcon team={team} size={size === 'lg' ? 64 : size === 'md' ? 40 : 28} />
          <span className="emblem-name">{t.name}</span>
          <svg className="emblem-orn" viewBox="0 0 60 14" aria-hidden>
            <path d="M30 2c-4 0-6 4-10 4s-6-3-10-3M30 2c4 0 6 4 10 4s6-3 10-3M30 2v10M24 9c3 0 4 3 6 3s3-3 6-3" fill="none" stroke="#e8c97e" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </span>
      {score !== undefined && <span className="emblem-score">{label ?? `${score} балл`}</span>}
    </Tag>
  );
}
