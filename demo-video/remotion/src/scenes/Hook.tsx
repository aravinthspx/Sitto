import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { scene } from '../timeline';
import { C, F, paperBg } from '../theme';
import { Sfx, ramp } from '../components/ui';

// "Free period. You climb three floors to the lab... and every seat is taken."
const COLS = 6;
const ROWS = 5;
// deterministic shuffle of the 30 seats for the order they fill up
const ORDER = Array.from({ length: COLS * ROWS }, (_, i) => i).sort((a, b) => ((a * 37) % 31) - ((b * 37) % 31));

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = scene('hook');
  const L = s.lines[0].from;
  const fillFrom = L + 58;
  const fillTo = L + 118;
  const stampAt = L + 124;

  const words = [
    { at: L - 6, text: 'Free period.', color: C.ink },
    { at: L + 28, text: 'Three floors up.', color: C.ink },
    { at: L + 92, text: 'Every seat: taken.', color: C.taken },
  ];
  const curWord = [...words].reverse().find((w) => frame >= w.at) ?? words[0];
  const wIn = spring({ frame: frame - curWord.at, fps, config: { damping: 16, stiffness: 160 } });
  const floor = frame < L + 40 ? 1 : frame < L + 56 ? 2 : 3;
  const stamp = spring({ frame: frame - stampAt, fps, config: { damping: 11, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ ...paperBg, padding: '0 150px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ width: 840 }}>
        <div style={{ fontFamily: F.mono, fontSize: 28, fontWeight: 600, letterSpacing: '0.08em', color: C.grey, opacity: ramp(frame, 4, 14) }}>
          11:02 AM · BETWEEN CLASSES · FLOOR <span style={{ color: C.ink, background: C.lime, padding: '0 8px', borderRadius: 6 }}>{floor}</span>
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: F.heading,
            fontWeight: 760,
            fontSize: 132,
            lineHeight: 0.98,
            letterSpacing: '-0.045em',
            color: curWord.color,
            opacity: frame < words[0].at ? 0 : 1,
            transform: `translateY(${(1 - wIn) * 40}px)`,
          }}
        >
          {curWord.text}
        </div>
      </div>

      <div style={{ position: 'relative', opacity: ramp(frame, L + 10, 16) }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 96px)`, gap: 18, padding: 34, background: '#fff', borderRadius: 28, border: `1px solid ${C.rule}`, boxShadow: '0 40px 80px -40px rgb(21 20 15 / 0.4)' }}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const rank = ORDER.indexOf(i);
            // a few seats start out already taken or reserved
            const startTaken = rank < 9;
            const at = interpolate(rank, [9, COLS * ROWS - 1], [fillFrom, fillTo]);
            const taken = startTaken || frame >= at;
            const flip = startTaken ? 1 : spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 240 } });
            const color = taken ? (rank % 4 === 1 && startTaken ? C.reserved : C.taken) : C.free;
            return (
              <div key={i} style={{ width: 96, height: 72, borderRadius: 14, background: color, transform: `scale(${taken ? 0.85 + 0.15 * flip : 1})`, boxShadow: 'inset 0 -6px 0 rgb(0 0 0 / 0.12)' }} />
            );
          })}
        </div>
        <div style={{ textAlign: 'center', marginTop: 18, fontFamily: F.mono, fontSize: 24, fontWeight: 600, color: C.grey, letterSpacing: '0.06em' }}>
          COMPUTER LAB · 3RD FLOOR
        </div>
        {frame >= stampAt && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '44%',
              transform: `translate(-50%,-50%) rotate(-9deg) scale(${2 - stamp})`,
              opacity: Math.min(1, stamp * 1.5),
              padding: '6px 40px',
              border: `10px solid ${C.ink}`,
              borderRadius: 20,
              background: C.lime,
              color: C.ink,
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 150,
              letterSpacing: '-0.03em',
            }}
          >
            FULL
          </div>
        )}
      </div>

      {[0, 7, 14, 20].map((k) => (
        <Sfx key={k} at={interpolate(9 + k, [9, COLS * ROWS - 1], [fillFrom, fillTo])} name="pop" volume={0.18} />
      ))}
      <Sfx at={stampAt} name="pop" volume={0.6} />
      <Sfx at={s.frames - 36} name="rise" volume={0.5} />
    </AbsoluteFill>
  );
};
