import React from 'react';
import { useCurrentFrame } from 'remotion';
import { AppShot } from '../components/AppShot';
import { Pop } from '../components/ui';
import { C, F } from '../theme';
import B from '../boxes.json';

// "Pick a building, then a floor, then a room. Say, Computer Lab 4 on the third floor."
const CLICK = { bld: 30, floor: 62, room: 120 };

export const Find: React.FC = () => {
  const frame = useCurrentFrame();
  const at = (k: string, f: number, dx = 0) => {
    const b = (B as unknown as Record<string, { x: number; y: number }>)[k];
    return [
      { at: f - 16, x: b.x + dx, y: b.y },
      { at: f, x: b.x + dx, y: b.y, click: true },
    ];
  };
  const crumbs = [
    { at: CLICK.bld, text: 'CSE Block' },
    { at: CLICK.floor, text: 'Third floor' },
    { at: CLICK.room, text: 'Computer Lab 4' },
  ];
  return (
    <>
      <AppShot
        images={[
          { src: 'campus', at: 0, fade: 0 },
          { src: 'building', at: CLICK.bld + 4, fade: 6 },
          { src: 'floor', at: CLICK.floor + 4, fade: 6 },
          { src: 'map-3d', at: CLICK.room + 6, fade: 8 },
        ]}
        cams={[
          { at: 0, x: 960, y: 540, z: 1 },
          { at: CLICK.room + 6, x: 960, y: 540, z: 1 },
          { at: CLICK.room + 40, x: 700, y: 480, z: 1.15 },
        ]}
        cursor={[
          { at: 0, x: 1100, y: 800 },
          ...at('campus-cse', CLICK.bld),
          ...at('building-fl3', CLICK.floor),
          { at: CLICK.floor + 30, x: 700, y: 520 },
          ...at('floor-lab4', CLICK.room),
          { at: CLICK.room + 30, x: 1000, y: 760 },
        ]}
      />
      {/* breadcrumb of the path taken */}
      <div style={{ position: 'absolute', left: 190, bottom: 150, display: 'flex', gap: 12, alignItems: 'center' }}>
        {crumbs.map((c, i) =>
          frame >= c.at ? (
            <Pop key={i} at={c.at}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {i > 0 && <span style={{ fontFamily: F.mono, fontSize: 30, color: C.grey }}>›</span>}
                <span
                  style={{
                    padding: '10px 22px',
                    borderRadius: 999,
                    background: i === 2 ? C.lime : C.ink,
                    color: i === 2 ? C.ink : C.paper,
                    fontFamily: F.body,
                    fontWeight: 650,
                    fontSize: 32,
                    boxShadow: '0 12px 26px -12px rgb(21 20 15 / 0.6)',
                  }}
                >
                  {c.text}
                </span>
              </div>
            </Pop>
          ) : null,
        )}
      </div>
    </>
  );
};
