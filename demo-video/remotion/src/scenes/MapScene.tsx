import React from 'react';
import { useCurrentFrame } from 'remotion';
import { AppShot, CursorPt, ShotImg } from '../components/AppShot';
import { Pop, Sfx, windowed } from '../components/ui';
import { C, F } from '../theme';
import { scene } from '../timeline';
import B from '../boxes.json';

// "Here's the room in 3D. Drag to turn it. The whiteboard marks the front, and colours show what's free, reserved, or taken."
// "Tap a green seat to pick it, and a pin marks your choice. Prefer a flat plan? Switch to top view."
const boxes = B as unknown as Record<string, { x: number; y: number }> & { dragFrames: number };

export const MapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const s = scene('map');
  const l7 = s.lines[1].from;
  const DRAG = 52; // first frame of the real drag capture
  const n = boxes.dragFrames;
  const reset = DRAG + n + 6;
  const legend = reset + 40;
  const pick = l7 + 32;
  const topClick = l7 + 112;

  const drag: ShotImg[] = Array.from({ length: n }, (_, i) => ({ src: `drag-${String(i).padStart(2, '0')}`, at: DRAG + i, fade: 0 }));
  const dragCursor: CursorPt[] = Array.from({ length: n }, (_, i) => ({ at: DRAG + i, x: boxes[`drag-${i}`].x, y: boxes[`drag-${i}`].y, grab: true }));
  const a11 = boxes['seat-a11'];
  const top = boxes['map-topview'];

  return (
    <>
      <AppShot
        images={[
          { src: 'map-3d', at: 0, fade: 0 },
          ...drag,
          { src: 'map-reset', at: reset, fade: 8 },
          { src: 'map-hover', at: pick - 12, fade: 6 },
          { src: 'map-picked', at: pick + 3, fade: 4 },
          { src: 'map-top', at: topClick + 4, fade: 8 },
        ]}
        cams={[
          { at: 0, x: 700, y: 480, z: 1.15 },
          { at: reset, x: 700, y: 480, z: 1.15 },
          { at: pick + 6, x: a11.x, y: a11.y, z: 1.9 },
          { at: pick + 56, x: a11.x, y: a11.y, z: 1.9 },
          { at: topClick - 14, x: 700, y: 480, z: 1 },
          { at: topClick + 40, x: 700, y: 480, z: 1 },
          { at: s.frames, x: 700, y: 470, z: 1.15 },
        ]}
        cursor={[
          { at: 0, x: 1000, y: 760 },
          { at: DRAG - 8, x: dragCursor[0].x, y: dragCursor[0].y },
          ...dragCursor,
          { at: DRAG + n + 30, x: 1150, y: 820 },
          { at: pick - 14, x: a11.x, y: a11.y },
          { at: pick, x: a11.x, y: a11.y, click: true },
          { at: pick + 40, x: a11.x + 140, y: a11.y + 160 },
          { at: topClick - 8, x: top.x, y: top.y },
          { at: topClick, x: top.x, y: top.y, click: true },
          { at: topClick + 40, x: 1150, y: 820 },
        ]}
        notes={[
          { from: DRAG + 4, to: DRAG + n - 6, x: boxes['drag-0'].x, y: boxes['drag-0'].y + 80, text: 'Drag to turn the room', dir: 'down' },
          { from: reset + 4, to: legend + 6, x: 680, y: 272, text: 'Whiteboard = front of the room', dir: 'up' },
          { from: pick + 10, to: pick + 58, x: a11.x, y: a11.y - 30, text: 'A11 · your pick', dir: 'up', tone: 'lime' },
          { from: topClick + 12, to: s.frames - 6, x: top.x, y: top.y + 20, text: 'Flat top-down plan', dir: 'down' },
        ]}
      />
      {/* seat colour legend */}
      <div style={{ position: 'absolute', right: 230, top: 330, opacity: windowed(frame, legend, l7 + 6), padding: '26px 30px', borderRadius: 22, background: '#fff', border: `1px solid ${C.rule}`, boxShadow: '0 30px 60px -30px rgb(21 20 15 / 0.5)' }}>
        <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 600, letterSpacing: '0.08em', color: C.grey, marginBottom: 14 }}>SEAT STATUS · LIVE</div>
        {[
          { c: C.free, t: 'Free', at: legend + 2 },
          { c: C.reserved, t: 'Reserved', at: legend + 24 },
          { c: C.taken, t: 'Taken', at: legend + 46 },
        ].map((r) => (
          <Pop key={r.t} at={r.at}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '8px 0', fontFamily: F.body, fontWeight: 650, fontSize: 40, color: C.ink }}>
              <span style={{ width: 44, height: 32, borderRadius: 8, background: r.c, boxShadow: 'inset 0 -5px 0 rgb(0 0 0 / 0.12)' }} />
              {r.t}
            </div>
          </Pop>
        ))}
      </div>
      <Sfx at={DRAG} name="whoosh" volume={0.22} />
      <Sfx at={pick + 2} name="pop" volume={0.5} />
      {[legend + 2, legend + 24, legend + 46].map((f) => (
        <Sfx key={f} at={f} name="pop" volume={0.14} />
      ))}
    </>
  );
};
