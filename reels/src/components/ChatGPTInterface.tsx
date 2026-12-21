import React from 'react';
import {C, FONT_UI} from '../theme';

/* ------------------------------------------------------------------ */
/*  Icons (hand-drawn SVG, no screen recordings / bitmaps)             */
/* ------------------------------------------------------------------ */

/** Stylised "knot" mark used as the assistant logo */
export const GptLogo: React.FC<{size: number; color?: string; spin?: number}> = ({size, color = '#fff', spin = 0}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{transform: `rotate(${spin}deg)`}}>
    {[0, 60, 120, 180, 240, 300].map((r) => (
      <rect
        key={r}
        x={-9}
        y={-38}
        width={30}
        height={46}
        rx={15}
        fill="none"
        stroke={color}
        strokeWidth={6.5}
        transform={`rotate(${r})`}
      />
    ))}
  </svg>
);

const IconMenu: React.FC<{c?: string}> = ({c = C.gptText}) => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round">
    <path d="M4 8h16M4 16h10" />
  </svg>
);
const IconEdit: React.FC = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke={C.gptText} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
    <path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z" />
  </svg>
);
const IconPlus: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.gptText} strokeWidth={2} strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const IconMic: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.gptText} strokeWidth={1.8} strokeLinecap="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
const IconWave: React.FC = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={2.4} strokeLinecap="round">
    <path d="M5 10v4M9 7v10M13 9v6M17 6v12M21 10v4" />
  </svg>
);
const IconArrowUp: React.FC = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);
const IconChevron: React.FC = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke={C.gptMuted} strokeWidth={2.2} strokeLinecap="round">
    <path d="M7 10l5 5 5-5" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */

export const Caret: React.FC<{frame: number; color?: string; h?: number; solid?: boolean}> = ({
  frame,
  color = C.gptText,
  h = 40,
  solid,
}) => {
  const on = solid || Math.floor(frame / 15) % 2 === 0;
  return (
    <span
      style={{
        display: 'inline-block',
        width: 3,
        height: h,
        marginLeft: 3,
        background: color,
        verticalAlign: 'text-bottom',
        opacity: on ? 1 : 0,
      }}
    />
  );
};

export const UserBubble: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{display: 'flex', justifyContent: 'flex-end', ...style}}>
    <div
      style={{
        background: C.gptSurface,
        color: C.gptText,
        borderRadius: 34,
        padding: '22px 30px',
        maxWidth: '84%',
        fontSize: 34,
        lineHeight: 1.38,
        fontWeight: 450,
      }}
    >
      {children}
    </div>
  </div>
);

export const AssistantBlock: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{display: 'flex', gap: 22, alignItems: 'flex-start', ...style}}>
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: 26,
        border: `1.5px solid ${C.gptBorder}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: 2,
      }}
    >
      <GptLogo size={34} />
    </div>
    <div style={{color: C.gptText, fontSize: 33, lineHeight: 1.45, flex: 1}}>{children}</div>
  </div>
);

/** ChatGPT "thinking" indicator: pulsing dot + shimmering label */
export const Thinking: React.FC<{frame: number; label?: string}> = ({frame, label = 'Ойланып жатыр'}) => {
  const pulse = 0.75 + 0.25 * Math.sin(frame / 3);
  const shimmerX = ((frame * 18) % 700) - 200;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
      <div style={{width: 52, display: 'flex', justifyContent: 'center'}}>
        <div style={{width: 26, height: 26, borderRadius: 13, background: C.gptText, transform: `scale(${pulse})`}} />
      </div>
      <span
        style={{
          fontSize: 32,
          fontWeight: 500,
          backgroundImage: `linear-gradient(90deg, ${C.gptMuted} 0%, ${C.gptMuted} ${shimmerX - 80}px, #fff ${shimmerX}px, ${C.gptMuted} ${shimmerX + 80}px, ${C.gptMuted} 100%)`,
          WebkitBackgroundClip: 'text',
          color: 'transparent',
        }}
      >
        {label}…
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Composer (message box)                                             */
/* ------------------------------------------------------------------ */

export type ComposerProps = {
  children?: React.ReactNode; // typed content (null -> placeholder)
  placeholder?: string;
  hasText: boolean;
  sendPress?: number; // 0..1 press animation of the send button
  sendGlow?: number; // 0..1 golden glow around send button
  minHeight?: number;
  frame: number;
  showPlaceholderCaret?: boolean;
};

export const Composer: React.FC<ComposerProps> = ({
  children,
  placeholder = 'Кез келген сұрақ қойыңыз',
  hasText,
  sendPress = 0,
  sendGlow = 0,
  minHeight = 170,
  frame,
  showPlaceholderCaret = true,
}) => {
  return (
    <div
      style={{
        background: C.gptSurface,
        borderRadius: 40,
        padding: '28px 26px 22px 34px',
        minHeight,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: '0 10px 40px rgba(0,0,0,0.35), inset 0 0 0 1.5px rgba(255,255,255,0.06)',
        fontFamily: FONT_UI,
      }}
    >
      <div style={{fontSize: 35, lineHeight: 1.42, color: C.gptText, minHeight: 50, paddingRight: 10}}>
        {hasText ? (
          children
        ) : (
          <span style={{color: C.gptMuted}}>
            {showPlaceholderCaret && <Caret frame={frame} h={38} />}
            {placeholder}
          </span>
        )}
      </div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18}}>
        <div style={{display: 'flex', gap: 16, alignItems: 'center'}}>
          <div style={{width: 60, height: 60, borderRadius: 30, border: `1.5px solid ${C.gptBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <IconPlus />
          </div>
          <div style={{height: 60, borderRadius: 30, border: `1.5px solid ${C.gptBorder}`, display: 'flex', alignItems: 'center', padding: '0 24px', color: C.gptMuted, fontSize: 27, gap: 10}}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={C.gptMuted} strokeWidth={1.8}>
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
            </svg>
            Іздеу
          </div>
        </div>
        <div style={{display: 'flex', gap: 18, alignItems: 'center'}}>
          <IconMic />
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 32,
              background: hasText ? '#fff' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${1 - 0.14 * sendPress})`,
              boxShadow: sendGlow > 0 ? `0 0 ${30 * sendGlow}px ${8 * sendGlow}px rgba(214,181,122,${0.8 * sendGlow})` : 'none',
            }}
          >
            {hasText ? <IconArrowUp /> : <IconWave />}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Window shell                                                       */
/* ------------------------------------------------------------------ */

export type ChatGPTInterfaceProps = {
  width: number;
  height: number;
  /** chat area content (messages) */
  children?: React.ReactNode;
  /** composer element; placed at the bottom (chat) or centred under the greeting (empty) */
  composer: React.ReactNode;
  mode: 'empty' | 'chat';
  /** 0..1 cross-fade between empty and chat layouts */
  chatProgress?: number;
  frame: number;
  style?: React.CSSProperties;
};

export const ChatGPTInterface: React.FC<ChatGPTInterfaceProps> = ({
  width,
  height,
  children,
  composer,
  mode,
  chatProgress = mode === 'chat' ? 1 : 0,
  frame,
  style,
}) => {
  const headerH = 104;
  const p = chatProgress;
  return (
    <div
      style={{
        width,
        height,
        background: C.gptBg,
        borderRadius: 48,
        overflow: 'hidden',
        position: 'relative',
        fontFamily: FONT_UI,
        color: C.gptText,
        boxShadow: '0 40px 120px rgba(0,0,0,0.55), 0 0 0 1.5px rgba(255,255,255,0.08)',
        ...style,
      }}
    >
      {/* header */}
      <div
        style={{
          height: headerH,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 34px',
          borderBottom: `1px solid ${p > 0.5 ? C.gptBorder : 'transparent'}`,
        }}
      >
        <IconMenu />
        <div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 36, fontWeight: 600}}>
          ChatGPT <IconChevron />
        </div>
        <IconEdit />
      </div>

      {/* empty state */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: headerH,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 40px 60px',
          opacity: 1 - p,
          transform: `translateY(${-60 * p}px)`,
        }}
      >
        <GptLogo size={96} />
        <div style={{fontSize: 46, fontWeight: 600, marginTop: 30, marginBottom: 50, letterSpacing: -0.5}}>
          Бүгін немен көмектесейін?
        </div>
        {mode === 'empty' && <div style={{width: '100%'}}>{composer}</div>}
      </div>

      {/* chat state */}
      {mode === 'chat' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 40,
              right: 40,
              top: headerH + 34,
              bottom: 250,
              overflow: 'hidden',
              opacity: p,
            }}
          >
            {children}
          </div>
          <div style={{position: 'absolute', left: 30, right: 30, bottom: 56}}>{composer}</div>
          <div
            style={{
              position: 'absolute',
              bottom: 14,
              width: '100%',
              textAlign: 'center',
              fontSize: 22,
              color: C.gptMuted,
            }}
          >
            ChatGPT қателесуі мүмкін. Маңызды ақпаратты тексеріңіз.
          </div>
        </>
      )}
    </div>
  );
};
