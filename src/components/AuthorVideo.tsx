import {AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, f, FPS, mix, out, prog, SEGMENTS, T} from '../lib';

/** Исходник автора: полный кадр <-> окно. Без блюра и эффектов на лице, наезд не более 5 %. */
export const WIN = {x: 120, y: 205, w: 840, h: 545};
export const AuthorVideo: React.FC = () => {
  const fr = useCurrentFrame();
  const inOut = Easing.bezier(0.65, 0, 0.2, 1);
  const p = prog(fr, T.chat - 0.15, T.chat + 0.4, inOut) - prog(fr, T.goalEnd - 0.1, T.goalEnd, inOut);
  const x = mix(p, 0, WIN.x), y = mix(p, 0, WIN.y), w = mix(p, 1080, WIN.w), h = mix(p, 1920, WIN.h);
  // лёгкие смены крупности на склейках скрывают jump cut
  const zoom = fr < f(2.2) ? interpolate(fr, [0, f(0.9), f(2.2)], [1, 1.04, 1.045], {easing: Easing.out(Easing.cubic)})
    : fr < f(out(8.15)) ? 1 + 0.012 * prog(fr, 2.2, 5.15, Easing.linear)
    : fr < f(T.chat) ? 1.035
    : fr < f(T.part3) ? 1.0 : interpolate(fr, [f(T.part3), f(T.part3 + 5.5)], [1.03, 1.05]);
  const s = mix(p, zoom, WIN.w / 1080);
  const tx = mix(p, (1080 - 1080 * zoom) / 2, 0), ty = mix(p, (1 - zoom) * 960, -600 * (WIN.w / 1080));
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: mix(p, 0, 44), overflow: 'hidden', boxShadow: p > 0.02 ? `0 0 0 3px ${C.gold}, 0 40px 80px rgba(4,9,18,.6)` : undefined}}>
      <div style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}}>
        {SEGMENTS.map((g) => <Sequence key={g.a} from={f(g.at)} durationInFrames={f(g.b - g.a)} layout="none">
          <OffthreadVideo muted src={staticFile('author.mp4')} trimBefore={Math.round(g.a * FPS)} style={{width: 1080, height: 1920, display: 'block'}} />
        </Sequence>)}
      </div>
    </div>
  </AbsoluteFill>;
};
