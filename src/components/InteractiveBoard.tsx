import React from 'react';
import {Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../theme';

export const BOARD_W = 1500;
export const BOARD_H = 844;
export const VID_H = 800;
export const VID_W = (VID_H * 9) / 16;

/** Interactive display: vertical Veo clip in the middle, blurred fill on the sides, smart-board UI */
export const InteractiveBoard: React.FC<{uiOpacity?: number}> = ({uiOpacity = 1}) => {
  const f = useCurrentFrame();
  const prog = (f % 240) / 240;
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: '#0b0f16', boxShadow: '0 30px 80px rgba(0,0,0,0.35), inset 0 0 0 3px #2b313c'}}>
      <div style={{position: 'absolute', inset: 14, borderRadius: 8, overflow: 'hidden', background: '#000'}}>
        <Img src={staticFile('tex/veo_first_blur.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85}} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(16,28,48,0.5), rgba(16,28,48,0.1) 30%, rgba(16,28,48,0.1) 70%, rgba(16,28,48,0.5))'}} />
        <div style={{position: 'absolute', left: (BOARD_W - 28 - VID_W) / 2, top: (BOARD_H - 28 - VID_H) / 2, width: VID_W, height: VID_H, boxShadow: '0 0 60px rgba(0,0,0,0.6)'}}>
          <OffthreadVideo src={staticFile('veo.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        {/* smart board UI */}
        <div style={{opacity: uiOpacity}}>
          <div style={{position: 'absolute', right: 22, top: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{width: 54, height: 54, borderRadius: 14, background: i === 0 ? C.gold : 'rgba(255,255,255,0.12)', boxShadow: '0 4px 14px rgba(0,0,0,0.3)'}} />
            ))}
          </div>
          <div style={{position: 'absolute', left: 40, right: 110, bottom: 26, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.2)'}}>
            <div style={{width: `${prog * 100}%`, height: '100%', borderRadius: 4, background: C.gold, boxShadow: `0 0 10px ${C.gold}`}} />
          </div>
        </div>
      </div>
    </div>
  );
};
