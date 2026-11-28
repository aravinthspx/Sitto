import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F, inkBg } from '../theme';
import { Logo, Sfx, ramp } from '../components/ui';

// "SITTO. Find a seat before the bell."
export const Outro: React.FC<{ frames: number }> = ({ frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 2, fps, config: { damping: 14, stiffness: 150 } });
  const fadeOut = interpolate(frame, [frames - 18, frames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const meta = ramp(frame, 66, 14);
  return (
    <AbsoluteFill style={{ ...inkBg, alignItems: 'center', justifyContent: 'center', opacity: fadeOut }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${0.7 + 0.3 * logo})`, opacity: logo }}>
        <div style={{ borderRadius: 30, overflow: 'hidden' }}>
          <Logo size={140} />
        </div>
        <div style={{ fontFamily: F.heading, fontWeight: 780, fontSize: 170, color: '#fff', letterSpacing: '-0.05em' }}>SITTO</div>
      </div>
      <div style={{ marginTop: 28, fontFamily: F.heading, fontWeight: 700, fontSize: 84, color: '#fff', letterSpacing: '-0.03em', opacity: ramp(frame, 26, 12) }}>
        Find a seat <span style={{ background: C.lime, color: C.ink, padding: '0 16px', borderRadius: 14 }}>before the bell.</span>
      </div>
      <div style={{ marginTop: 56, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, opacity: meta, transform: `translateY(${(1 - meta) * 16}px)` }}>
        <div style={{ padding: '12px 28px', borderRadius: 999, border: `2px solid ${C.lime}`, color: C.lime, fontFamily: F.mono, fontWeight: 600, fontSize: 34 }}>
          Try it → sitto-self.vercel.app
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: 'rgb(255 255 255 / 0.6)', letterSpacing: '0.04em' }}>
          React · Flask · Supabase  —  DSA Mini Project · 21CSC201J
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 22, color: 'rgb(255 255 255 / 0.42)' }}>Demo footage uses fictional mock data</div>
      </div>
      <Sfx at={0} name="whoosh" volume={0.3} />
      <Sfx at={26} name="success" volume={0.3} />
    </AbsoluteFill>
  );
};
