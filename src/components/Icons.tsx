import {color} from '../BrandTheme';
const paths = {
  target: <><circle cx="24" cy="24" r="18" /><circle cx="24" cy="24" r="10.5" /><circle cx="24" cy="24" r="3" /></>,
  calendar: <><rect x="7" y="9" width="34" height="32" rx="6" /><path d="M7 19h34M16 5v8M32 5v8M15 27h4M22 27h4M29 27h4M15 34h4M22 34h4" /></>,
  check: <><path d="M8 13l3.5 3.5L18 10M8 25l3.5 3.5L18 22M8 37l3.5 3.5L18 34M25 14h16M25 26h16M25 38h16" /></>,
  bookmark: <path d="M12 6h24a2 2 0 0 1 2 2v34L24 32 10 42V8a2 2 0 0 1 2-2z" />,
  follow: <><circle cx="19" cy="16" r="8.5" /><path d="M4 41c1-9 7-14 15-14 4 0 7.500 1.200 10 3.500M37 27v14M30 34h14" /></>,
};
export const Icon = ({name, size = 56, stroke = color.gold, fill = 'none'}: {name: keyof typeof paths; size?: number; stroke?: string; fill?: string}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill={fill} stroke={stroke} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
);
