import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { C, F } from '../theme';
import { Sfx, ramp } from '../components/ui';

// ---------------------------------------------------------------------------
// Phone mockup. Screenshots are 1170x2532 (390x844 CSS px at 3x); every x/y
// below is in those screenshot pixels, the same space as src/boxes-mobile.json.

export const SCREEN_W = 560;
export const SCREEN_H = Math.round((SCREEN_W * 2532) / 1170);
export const K = SCREEN_W / 1170;
const BEZEL = 16;
export const PHONE_TOP = 380;

export type Layer = { src: string; at: number; anim?: 'fade' | 'push' | 'up' | 'cut' };

const shot = (src: string) => staticFile(`shots/m/${src}.png`);

/** Stack of screenshots; each new one animates in over the previous. */
export const Screen: React.FC<{ layers: Layer[] }> = ({ layers }) => {
  const frame = useCurrentFrame();
  let cur = 0;
  layers.forEach((l, i) => {
    if (frame >= l.at) cur = i;
  });
  const L = layers[cur];
  const anim = cur === 0 ? 'cut' : L.anim ?? 'push';
  const p = anim === 'cut' ? 1 : ramp(frame, L.at, anim === 'fade' ? 8 : 12);
  const prev = cur > 0 && p < 1 ? layers[cur - 1] : null;

  const enter: React.CSSProperties =
    anim === 'push'
      ? { transform: `translateX(${(1 - p) * 100}%)`, boxShadow: '-30px 0 60px rgb(0 0 0 / 0.25)' }
      : anim === 'up'
        ? { transform: `translateY(${(1 - p) * 70}%)`, opacity: Math.min(1, p * 1.6) }
        : { opacity: p };
  const exit: React.CSSProperties =
    anim === 'push'
      ? { transform: `translateX(${-30 * p}%)`, filter: `brightness(${1 - 0.25 * p})` }
      : anim === 'up'
        ? { transform: `translateY(${-45 * p}%)`, opacity: 1 - p }
        : {};

  const img = (src: string, style: React.CSSProperties) => (
    <Img key={src} src={shot(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }} />
  );
  return (
    <>
      {prev && img(prev.src, exit)}
      {img(L.src, enter)}
    </>
  );
};

/** A finger tap: dot lands, presses, ripple rings out. */
export const Tap: React.FC<{ at: number; x: number; y: number; silent?: boolean }> = ({ at, x, y, silent }) => {
  const frame = useCurrentFrame();
  if (frame < at - 10 || frame > at + 22) return silent ? null : <Sfx at={at} name="click" volume={0.55} />;
  const land = ramp(frame, at - 10, 8);
  const press = frame >= at && frame < at + 5 ? 0.82 : 1;
  const out = 1 - ramp(frame, at + 12, 10);
  const ring = ramp(frame, at, 16);
  return (
    <>
      {!silent && <Sfx at={at} name="click" volume={0.55} />}
      <div
        style={{
          position: 'absolute',
          left: x * K,
          top: y * K,
          width: 150 * ring,
          height: 150 * ring,
          marginLeft: -75 * ring,
          marginTop: -75 * ring,
          borderRadius: 999,
          border: `5px solid ${C.cobalt}`,
          opacity: frame >= at ? 1 - ring : 0,
          zIndex: 5,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x * K - 34,
          top: y * K - 34,
          width: 68,
          height: 68,
          borderRadius: 99,
          background: 'rgb(255 255 255 / 0.55)',
          border: '4px solid rgb(21 20 15 / 0.7)',
          boxShadow: '0 8px 24px rgb(0 0 0 / 0.3)',
          transform: `scale(${(0.4 + 0.6 * land) * press})`,
          opacity: land * out,
          zIndex: 6,
        }}
      />
    </>
  );
};

/** The handset. `transform` is applied around `origin` (CSS transform-origin of the phone). */
export const Phone: React.FC<{
  children: React.ReactNode;
  transform?: string;
  origin?: string;
  top?: number;
  float?: boolean;
}> = ({ children, transform = '', origin = '50% 50%', top = PHONE_TOP, float = true }) => {
  const frame = useCurrentFrame();
  const bob = float ? Math.sin(frame / 18) * 7 : 0;
  const W = SCREEN_W + BEZEL * 2;
  return (
    <AbsoluteFill style={{ perspective: 2200 }}>
      <div
        style={{
          position: 'absolute',
          left: 540 - W / 2,
          top: top + bob,
          width: W,
          height: SCREEN_H + BEZEL * 2,
          borderRadius: 86,
          background: C.ink,
          padding: BEZEL,
          boxShadow: '0 60px 120px rgb(21 20 15 / 0.35), 0 0 0 3px #2b2a24 inset',
          transform,
          transformOrigin: origin,
        }}
      >
        <div style={{ position: 'relative', width: SCREEN_W, height: SCREEN_H, borderRadius: 70, overflow: 'hidden', background: C.paper }}>
          {children}
          <div
            style={{
              position: 'absolute',
              left: SCREEN_W / 2 - 62,
              top: 12,
              width: 124,
              height: 34,
              borderRadius: 30,
              background: '#000',
              zIndex: 9,
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Kinetic type

export type Word = { t: string; at: number; hl?: boolean };

/** Big headline; each word springs up in turn, all fly out at `until`. */
export const Kinetic: React.FC<{
  words: Word[];
  until?: number;
  y?: number;
  size?: number;
  color?: string;
  hlColor?: string;
  hlText?: string;
  sfx?: boolean;
  plate?: boolean;
}> = ({ words, until = 1e9, y = 170, size = 118, color = C.ink, hlColor = C.lime, hlText = C.ink, sfx = true, plate = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < words[0].at - 1 || frame > until + 10) return null;
  const out = ramp(frame, until, 9);
  return (
    <div
      style={{
        position: 'absolute',
        left: plate ? '50%' : 40,
        right: plate ? undefined : 40,
        top: y,
        ...(plate
          ? { background: C.paper, border: `4px solid ${C.ink}`, borderRadius: 40, padding: '6px 40px 14px', boxShadow: `8px 10px 0 ${C.ink}`, whiteSpace: 'nowrap' as const }
          : {}),
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: `0 ${size * 0.26}px`,
        fontFamily: F.heading,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: '-0.035em',
        color,
        zIndex: 30,
        transform: `${plate ? 'translateX(-50%) ' : ''}translateY(${-80 * out}px)`,
        opacity: 1 - out,
      }}
    >
      {words.map((w, i) => {
        const s = spring({ frame: frame - w.at, fps, config: { damping: 13, stiffness: 170 } });
        const hl = w.hl ? ramp(frame, w.at + 5, 10) : 0;
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: frame < w.at ? 0 : 1 }}>
            {sfx && <Sfx at={w.at} name="pop" volume={0.22} />}
            {w.hl && (
              <span
                style={{
                  position: 'absolute',
                  left: -14,
                  right: -14,
                  top: '8%',
                  bottom: '2%',
                  background: hlColor,
                  borderRadius: 18,
                  transform: `scaleX(${hl}) rotate(-2deg)`,
                  transformOrigin: 'left center',
                }}
              />
            )}
            <span
              style={{
                position: 'relative',
                display: 'inline-block',
                color: w.hl && hl > 0.4 ? hlText : undefined,
                transform: `translateY(${(1 - s) * 90}px) rotate(${(1 - s) * -8}deg) scale(${0.7 + 0.3 * s})`,
                filter: `blur(${(1 - Math.min(1, s)) * 8}px)`,
              }}
            >
              {w.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small label above a headline, typed in. */
export const Eyebrow: React.FC<{ at: number; text: string; y?: number; color?: string; until?: number }> = ({
  at,
  text,
  y = 120,
  color = C.grey,
  until = 1e9,
}) => {
  const frame = useCurrentFrame();
  const n = Math.round(interpolate(frame, [at, at + text.length * 1.2], [0, text.length], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  if (frame < at || frame > until) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        width: '100%',
        textAlign: 'center',
        fontFamily: F.mono,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color,
        zIndex: 30,
      }}
    >
      {text.slice(0, n)}
      <span style={{ opacity: frame % 16 < 8 ? 1 : 0 }}>▍</span>
    </div>
  );
};

/** Pop-in sticker that wobbles a little while it is on screen. */
export const Sticker: React.FC<{
  at: number;
  x: number;
  y: number;
  rot?: number;
  tone?: 'lime' | 'ink' | 'paper' | 'cobalt';
  until?: number;
  children: React.ReactNode;
  size?: number;
}> = ({ at, x, y, rot = -4, tone = 'lime', until = 1e9, children, size = 34 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at || frame > until + 8) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 9, stiffness: 160 } });
  const out = ramp(frame, until, 8);
  const bg = { lime: C.lime, ink: C.ink, paper: '#fff', cobalt: C.cobalt }[tone];
  const fg = tone === 'ink' || tone === 'cobalt' ? C.paper : C.ink;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rot + Math.sin(frame / 10) * 1.5}deg) scale(${s * (1 - out)})`,
        background: bg,
        color: fg,
        fontFamily: F.heading,
        fontWeight: 700,
        fontSize: size,
        padding: `${size * 0.4}px ${size * 0.7}px`,
        borderRadius: 999,
        border: `3px solid ${C.ink}`,
        boxShadow: `6px 8px 0 ${C.ink}`,
        whiteSpace: 'nowrap',
        zIndex: 40,
      }}
    >
      <Sfx at={at} name="pop" volume={0.35} />
      {children}
    </div>
  );
};

/** Burst of brand-coloured confetti from (x, y). */
export const Confetti: React.FC<{ at: number; x: number; y: number; n?: number }> = ({ at, x, y, n = 46 }) => {
  const frame = useCurrentFrame();
  const t = (frame - at) / 30;
  if (t < 0 || t > 2.4) return null;
  const cols = [C.lime, C.paper, C.reserved, C.free, '#fff'];
  return (
    <AbsoluteFill style={{ zIndex: 35, pointerEvents: 'none' }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const v = 700 + random(`v${i}`) * 900;
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 1300 * t * t;
        const r = random(`r${i}`) * 720 * t;
        const w = 16 + random(`w${i}`) * 18;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: w,
              height: w * 0.55,
              borderRadius: i % 3 === 0 ? 99 : 4,
              background: cols[i % cols.length],
              transform: `rotate(${r}deg)`,
              opacity: 1 - ramp(frame, at + 50, 20),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Expanding rings (for reveals and taps outside the phone). */
export const Rings: React.FC<{ at: number; x: number; y: number; color: string; n?: number; max?: number }> = ({
  at,
  x,
  y,
  color,
  n = 4,
  max = 1300,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const p = interpolate(frame, [at + i * 7, at + i * 7 + 40], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        if (p <= 0 || p >= 1) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - (max * p) / 2,
              top: y - (max * p) / 2,
              width: max * p,
              height: max * p,
              borderRadius: 9999,
              border: `${10 * (1 - p) + 2}px solid ${color}`,
              opacity: 1 - p,
            }}
          />
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------------------
// Custom transitions

const ZoomThrough: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const style: React.CSSProperties =
    presentationDirection === 'exiting'
      ? { transform: `scale(${1 + p * 0.9})`, opacity: 1 - p, filter: `blur(${p * 14}px)` }
      : { transform: `scale(${0.65 + 0.35 * p})`, opacity: Math.min(1, p * 1.4) };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};
export const zoomThrough = (): TransitionPresentation<Record<string, never>> => ({ component: ZoomThrough, props: {} });

type IrisProps = { x: number; y: number };
const Iris: React.FC<TransitionPresentationComponentProps<IrisProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps,
}) => {
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  const r = p * 2300;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}px at ${passedProps.x}px ${passedProps.y}px)` }}>{children}</AbsoluteFill>
  );
};
export const iris = (props: IrisProps): TransitionPresentation<IrisProps> => ({ component: Iris, props });

export const shotSrc = shot;
