import React from 'react';
import { AppShot } from '../components/AppShot';
import { Sfx } from '../components/ui';
import { scene } from '../timeline';
import B from '../boxes.json';

// "Sign in with your student account."
// "Your dashboard shows campus time, whether booking is open, and how many seats are free right now."
export const Dashboard: React.FC = () => {
  const s = scene('dashboard');
  const l4 = s.lines[1].from;
  const dash = l4 - 34; // dashboard appears just after sign-in
  return (
    <>
      <AppShot
        images={[
          { src: 'login-empty', at: 0, fade: 0 },
          { src: 'login-filled', at: 40, fade: 14 },
          { src: 'dash-0', at: dash, fade: 8 },
          // the live clock ticks once a second
          { src: 'dash-1', at: dash + 30, fade: 0 },
          { src: 'dash-2', at: dash + 60, fade: 0 },
          { src: 'dash-3', at: dash + 90, fade: 0 },
        ]}
        cams={[
          { at: 0, x: 1460, y: 560, z: 1.12 },
          { at: dash, x: 900, y: 420, z: 1.25 },
          { at: l4 + 26, x: 1560, y: 290, z: 2.2 },
          { at: l4 + 104, x: 1600, y: 500, z: 2.4 },
        ]}
        cursor={[
          { at: 0, x: 1700, y: 950 },
          { at: 14, x: B['login-email'].x - 120, y: B['login-email'].y },
          { at: 16, x: B['login-email'].x - 120, y: B['login-email'].y, click: true },
          { at: 42, x: B['login-email'].x - 60, y: B['login-email'].y + 60 },
          { at: 56, x: B['login-submit'].x, y: B['login-submit'].y },
          { at: 60, x: B['login-submit'].x, y: B['login-submit'].y, click: true },
          { at: dash + 20, x: 1950, y: 1200 },
        ]}
        notes={[
          { from: l4 + 30, to: l4 + 86, x: 1500, y: 240, text: 'Live campus time · IST', dir: 'left' },
          { from: l4 + 52, to: l4 + 92, x: 1430, y: 326, text: 'Booking window open', dir: 'left' },
          { from: l4 + 112, to: s.frames, x: 1520, y: 452, text: '100 seats free right now', dir: 'left', tone: 'lime' },
        ]}
      />
      <Sfx at={20} name="type" volume={0.45} />
      <Sfx at={dash} name="whoosh" volume={0.25} />
    </>
  );
};
