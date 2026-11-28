import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F, inkBg } from '../theme';
import { Logo, Sfx, ramp } from '../components/ui';

// "Meet SITTO: live seat booking for your campus labs and libraries."
export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 2, fps, config: { damping: 13, stiffness: 140 } });
  const word = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ ...inkBg, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
        <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * -20}deg)`, borderRadius: 44, overflow: 'hidden', boxShadow: `0 0 0 3px rgb(215 255 58 / 0.35)` }}>
          <Logo size={210} />
        </div>
        <div style={{ fontFamily: F.heading, fontWeight: 780, fontSize: 250, color: '#fff', letterSpacing: '-0.05em', lineHeight: 1, opacity: word, transform: `translateX(${(1 - word) * -40}px)` }}>
          SITTO
        </div>
      </div>
      <div style={{ marginTop: 40, fontFamily: F.body, fontWeight: 560, fontSize: 52, color: 'rgb(255 255 255 / 0.82)', opacity: ramp(frame, 34, 14), transform: `translateY(${(1 - ramp(frame, 34, 14)) * 20}px)` }}>
        Live seat booking for campus labs &amp; libraries
      </div>
      <div
        style={{
          marginTop: 34,
          padding: '10px 26px',
          borderRadius: 12,
          background: C.lime,
          color: C.ink,
          fontFamily: F.mono,
          fontWeight: 700,
          fontSize: 32,
          letterSpacing: '0.04em',
          opacity: ramp(frame, 78, 10),
          transform: `scale(${0.85 + 0.15 * ramp(frame, 78, 10)})`,
        }}
      >
        EVERY SEAT ACCOUNTED FOR
      </div>
      <Sfx at={0} name="whoosh" volume={0.45} />
      <Sfx at={78} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};
