import React from 'react';
import { Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F } from '../theme';

export type SfxName = 'click' | 'pop' | 'whoosh' | 'success' | 'type' | 'rise';

/** A one-shot sound effect at a local frame. */
export const Sfx: React.FC<{ at: number; name: SfxName; volume?: number }> = ({ at, name, volume = 0.5 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={60} layout="none">
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

/** 0→1 over `len` frames from `at`, eased. */
export const ramp = (frame: number, at: number, len = 12) =>
  interpolate(frame, [at, at + len], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

/** Visible window with fade in/out. */
export const windowed = (frame: number, from: number, to: number, fade = 8) =>
  Math.min(ramp(frame, from, fade), 1 - ramp(frame, to - fade, fade));

export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 180 } });
  return (
    <div style={{ ...style, opacity: frame < at ? 0 : 1, transform: `${style?.transform ?? ''} scale(${0.6 + 0.4 * s})` }}>
      {children}
    </div>
  );
};

/** Persistent label so nobody mistakes the footage for real bookings. */
export const DemoChip: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      right: 44,
      top: 14,
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '6px 14px',
      borderRadius: 999,
      background: 'rgb(21 20 15 / 0.82)',
      color: C.paper,
      fontFamily: F.mono,
      fontSize: 18,
      fontWeight: 600,
      letterSpacing: '0.06em',
      textTransform: 'uppercase',
      zIndex: 20,
    }}
  >
    <span style={{ width: 9, height: 9, borderRadius: 9, background: C.lime }} />
    Demo · fictional mock data
  </div>
);

export const Logo: React.FC<{ size: number }> = ({ size }) => (
  // Same glyph as frontdend/public/sitto-icon.svg
  <img src={staticFile('sitto-icon.svg')} style={{ width: size, height: size, display: 'block' }} />
);
