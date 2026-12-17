import React, {createContext, useContext} from 'react';
import {Img, OffthreadVideo, staticFile} from 'remotion';
import {C, CHAT_BG, MEDIA, SRC_H, SRC_W, rgba} from '../BrandTheme';

/** Camera in source pixels: centre (x, y) and visible width w. */
export type Cam = {x: number; y: number; w: number};
export type Box = {left: number; top: number; width: number; height: number};

/** Scale of the source inside the window — lets overlays keep constant stroke widths. */
export const CamScale = createContext(1);
export const useCamScale = () => useContext(CamScale);

export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  w: a.w + (b.w - a.w) * t,
});

type Props = {
  box: Box;
  cam: Cam;
  still?: string; // public path of a still frame
  video?: {fromSec: number; rate?: number}; // play the cropped recording from this source time
  dim?: number; // 0..1 navy veil
  blur?: number; // px
  radius?: number;
  glass?: boolean;
  opacity?: number;
  scale?: number; // whole-window scale (pop-in)
  children?: React.ReactNode; // overlays in SOURCE coordinates (motion-tracked)
};

/**
 * Screen recording inside a premium glass frame. Crops/zooms the horizontal recording
 * dynamically for the 9:16 canvas (never stretched). Overlays are motion-tracked.
 */
export const ScreenRecording: React.FC<Props> = ({
  box,
  cam,
  still,
  video,
  dim = 0,
  blur = 0,
  radius = 30,
  glass = true,
  opacity = 1,
  scale = 1,
  children,
}) => {
  const s = box.width / cam.w;
  const tx = box.width / 2 - cam.x * s;
  const ty = box.height / 2 - cam.y * s;
  const pad = glass ? 12 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: box.left - pad,
        top: box.top - pad,
        width: box.width + pad * 2,
        height: box.height + pad * 2,
        borderRadius: radius + pad,
        padding: pad,
        background: glass ? `linear-gradient(145deg, ${rgba(C.ivory, 0.16)}, ${rgba(C.ivory, 0.04)})` : undefined,
        border: glass ? `1.5px solid ${rgba(C.gold, 0.42)}` : undefined,
        boxShadow: glass ? `0 40px 90px ${rgba('#000000', 0.5)}, 0 0 60px ${rgba(C.gold, 0.08)}` : undefined,
        backdropFilter: glass ? 'blur(18px)' : undefined,
        opacity,
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: box.width,
          height: box.height,
          overflow: 'hidden',
          borderRadius: radius,
          background: CHAT_BG,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: SRC_W,
            height: SRC_H,
            transformOrigin: '0 0',
            transform: `translate(${tx}px, ${ty}px) scale(${s})`,
            filter: blur ? `blur(${blur / s}px)` : undefined,
          }}
        >
          {still ? <Img src={staticFile(still)} style={{width: SRC_W, height: SRC_H, display: 'block'}} /> : null}
          {video ? (
            <OffthreadVideo
              src={staticFile(MEDIA.screen)}
              startFrom={Math.round(video.fromSec * 30)}
              playbackRate={video.rate ?? 1}
              muted
              style={{width: SRC_W, height: SRC_H, display: 'block'}}
            />
          ) : null}
          <CamScale.Provider value={s}>{children}</CamScale.Provider>
        </div>
        {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: rgba(C.navy, dim)}} /> : null}
        {/* subtle inner sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${rgba('#FFFFFF', 0.0)} 70%, ${rgba(C.navy, 0.10)})`,
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};
