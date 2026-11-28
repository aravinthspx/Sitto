import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { captions } from '../timeline';
import { C, F } from '../theme';
import { ramp } from './ui';

/** Burned-in captions, the same cards that scripts/export-srt.mjs writes to the .srt. */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const cap = captions.find((c) => frame >= c.from && frame < c.to);
  if (!cap) return null;
  const o = Math.min(ramp(frame, cap.from, 4), 1 - ramp(frame, cap.to - 4, 4));
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 34, pointerEvents: 'none' }}>
      <div
        style={{
          opacity: o,
          transform: `translateY(${(1 - ramp(frame, cap.from, 6)) * 10}px)`,
          maxWidth: 1500,
          padding: '14px 34px 16px',
          borderRadius: 18,
          background: 'rgb(21 20 15 / 0.9)',
          color: '#fff',
          fontFamily: F.body,
          fontWeight: 600,
          fontSize: 42,
          lineHeight: 1.25,
          textAlign: 'center',
          letterSpacing: '-0.005em',
          boxShadow: `0 0 0 2px rgb(215 255 58 / 0.0), 0 18px 40px -18px rgb(0 0 0 / 0.6)`,
          borderBottom: `4px solid ${C.lime}`,
        }}
      >
        {cap.text}
      </div>
    </AbsoluteFill>
  );
};
