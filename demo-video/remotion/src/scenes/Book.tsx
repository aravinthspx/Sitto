import React from 'react';
import { AppShot } from '../components/AppShot';
import { Sfx } from '../components/ui';
import { scene } from '../timeline';
import B from '../boxes.json';

// "Choose a start time, and how long you need. Up to three hours."
// "Confirm, and you get a QR pass. Scan it at the door within fifteen minutes, or the seat goes back to everyone else."
export const Book: React.FC = () => {
  const s = scene('book');
  const l9 = s.lines[1].from;
  const t11 = 34;
  const hrs = 66;
  const ready = l9 - 26;
  const confirm = l9 + 4;
  const pass = confirm + 14;
  const qr = l9 + 64;
  const deadline = l9 + 106;
  const c = B['summary-confirm'];
  return (
    <>
      <AppShot
        images={[
          { src: 'summary', at: 0, fade: 0 },
          { src: 'summary-picked', at: hrs + 3, fade: 5 },
          { src: 'summary-ready', at: ready, fade: 10 },
          { src: 'pass-top', at: pass, fade: 8 },
          { src: 'pass-qr', at: qr, fade: 10 },
        ]}
        cams={[
          { at: 0, x: 1500, y: 640, z: 1.45 },
          { at: hrs + 20, x: 1500, y: 700, z: 1.45 },
          { at: ready, x: 1260, y: 640, z: 1.2 },
          { at: pass, x: 960, y: 540, z: 1 },
          { at: qr, x: 960, y: 540, z: 1 },
          { at: qr + 24, x: 960, y: 330, z: 1.55 },
          { at: deadline, x: 960, y: 740, z: 1.9 },
          { at: s.frames - 20, x: 960, y: 720, z: 1.9 },
          { at: s.frames, x: 960, y: 600, z: 1.3 },
        ]}
        cursor={[
          { at: 0, x: 1100, y: 650 },
          { at: t11 - 16, x: B['summary-11'].x, y: B['summary-11'].y },
          { at: t11, x: B['summary-11'].x, y: B['summary-11'].y, click: true },
          { at: hrs - 14, x: B['summary-2h'].x, y: B['summary-2h'].y },
          { at: hrs, x: B['summary-2h'].x, y: B['summary-2h'].y, click: true },
          { at: ready, x: c.x + 120, y: c.y - 120 },
          { at: confirm - 6, x: c.x, y: c.y },
          { at: confirm, x: c.x, y: c.y, click: true },
          { at: pass + 30, x: 1950, y: 1150 },
        ]}
        notes={[
          { from: hrs + 14, to: ready + 4, x: B['summary-2h'].x + 152, y: B['summary-2h'].y - 30, text: '1 to 3 hours', dir: 'up' },
          { from: pass + 6, to: qr, x: 960, y: 420, text: 'Booked · seat A11', dir: 'down', tone: 'lime' },
          { from: qr + 26, to: deadline - 8, x: 1105, y: 280, text: 'Scan at the door', dir: 'right' },
          { from: deadline + 4, to: s.frames - 10, x: 960, y: 760, text: 'Check in within 15 min, or the seat is released', dir: 'down', tone: 'lime' },
        ]}
      />
      <Sfx at={pass} name="success" volume={0.55} />
      <Sfx at={qr} name="whoosh" volume={0.18} />
    </>
  );
};
