import React from 'react';
import { AbsoluteFill, Img, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AppShot } from '../components/AppShot';
import { DemoChip, Sfx, ramp } from '../components/ui';
import { C, F, paperBg } from '../theme';

// "Your bookings live in one place. It works on your phone. And staff get an admin console for the whole campus."
const PHONES = 62;
const ADMIN = 112;

const Label: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, at, 10);
  return (
    <div style={{ position: 'absolute', left: 190, bottom: 150, opacity: o, transform: `translateX(${(1 - o) * -30}px)`, padding: '12px 26px', borderRadius: 14, background: C.ink, color: C.paper, fontFamily: F.heading, fontWeight: 720, fontSize: 46, letterSpacing: '-0.02em', boxShadow: '0 18px 40px -18px rgb(21 20 15 / 0.6)' }}>
      {text}
    </div>
  );
};

const Phone: React.FC<{ src: string; delay: number; x: number; tilt: number }> = ({ src, delay, x, tilt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 110 } });
  const H = 860;
  const W = Math.round((H * 1170) / 2532);
  return (
    <div style={{ position: 'absolute', left: x - W / 2, top: 110 + (1 - s) * 700, transform: `rotate(${tilt * s}deg)`, width: W + 28, height: H + 28, padding: 14, borderRadius: 70, background: C.ink, boxShadow: '0 50px 90px -40px rgb(21 20 15 / 0.65)' }}>
      <Img src={staticFile(`shots/${src}.png`)} style={{ width: W, height: H, borderRadius: 56, display: 'block' }} />
    </div>
  );
};

export const Montage: React.FC = () => (
  <>
    <Sequence durationInFrames={PHONES} layout="none">
      <AppShot
        images={[{ src: 'reservations', at: 0, fade: 0 }]}
        cams={[
          { at: 0, x: 960, y: 540, z: 1 },
          { at: 34, x: 520, y: 470, z: 1.6 },
        ]}
      />
      <Label at={6} text="My Reservations" />
    </Sequence>
    <Sequence from={PHONES} durationInFrames={ADMIN - PHONES} layout="none">
      <AbsoluteFill style={paperBg}>
        <DemoChip />
        <Phone src="mobile-dash" delay={0} x={760} tilt={-4} />
        <Phone src="mobile-map" delay={6} x={1160} tilt={4} />
        <Label at={4} text="On your phone" />
      </AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.3} />
    </Sequence>
    <Sequence from={ADMIN} layout="none">
      <AppShot
        images={[{ src: 'admin', at: 0, fade: 6 }]}
        cams={[
          { at: 0, x: 960, y: 540, z: 1 },
          { at: 60, x: 900, y: 380, z: 1.3 },
        ]}
      />
      <Label at={4} text="Admin console · prototype" />
      <Sfx at={0} name="whoosh" volume={0.2} />
    </Sequence>
  </>
);
