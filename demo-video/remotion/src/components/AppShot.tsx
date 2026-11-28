import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, F, paperBg } from '../theme';
import { DemoChip, Sfx, ramp } from './ui';

// All coordinates are in screenshot pixels (1920x1080), the same space as
// src/boxes.json, so cursor targets land exactly on what Playwright clicked.

export type ShotImg = { src: string; at: number; fade?: number };
export type Cam = { at: number; x: number; y: number; z: number };
export type CursorPt = { at: number; x: number; y: number; click?: boolean; grab?: boolean; silent?: boolean };
export type Note = { from: number; to: number; x: number; y: number; text: string; dir?: 'up' | 'down' | 'left' | 'right'; tone?: 'ink' | 'lime' };

// The app window sits on the paper background, slightly inset.
const S = 0.86;
const VW = 1920 * S;
const VH = 1080 * S;
const BAR = 42;
const LEFT = (1920 - VW) / 2;
const TOP = 24;

const ease = Easing.inOut(Easing.cubic);

function camAt(frame: number, cams: Cam[]) {
  let c = cams[0];
  for (let i = 0; i < cams.length - 1; i++) {
    const a = cams[i];
    const b = cams[i + 1];
    if (frame >= b.at) c = b;
    else if (frame > a.at) {
      // move during the 24 frames before the next keyframe, unless they are closer
      const start = Math.max(a.at, b.at - 24);
      const t = interpolate(frame, [start, b.at], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
      c = { at: frame, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
      break;
    } else break;
  }
  const z = Math.max(1, c.z);
  const x = Math.min(Math.max(c.x, 960 / z), 1920 - 960 / z);
  const y = Math.min(Math.max(c.y, 540 / z), 1080 - 540 / z);
  return { x, y, z };
}

function cursorAt(frame: number, pts: CursorPt[]) {
  if (frame <= pts[0].at) return pts[0];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (frame < b.at) {
      const t = interpolate(frame, [a.at, b.at], [0, 1], { easing: b.at - a.at > 2 ? ease : undefined });
      return { ...a, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, grab: a.grab && b.grab };
    }
  }
  return pts[pts.length - 1];
}

export const AppShot: React.FC<{
  images: ShotImg[];
  cams?: Cam[];
  cursor?: CursorPt[];
  notes?: Note[];
  url?: string;
}> = ({ images, cams = [{ at: 0, x: 960, y: 540, z: 1 }], cursor, notes = [], url = 'sitto · campus seat booking' }) => {
  const frame = useCurrentFrame();
  const cam = camAt(frame, cams);
  const toScreen = (x: number, y: number) => ({
    x: LEFT + S * (960 + (x - cam.x) * cam.z),
    y: TOP + BAR + S * (540 + (y - cam.y) * cam.z),
  });

  // Only mount the current image and the one fading out under it
  let cur = 0;
  images.forEach((im, i) => {
    if (frame >= im.at) cur = i;
  });
  const shown = [cur - 1, cur].filter((i) => i >= 0);

  const c = cursor ? cursorAt(frame, cursor) : null;
  const cp = c ? toScreen(c.x, c.y) : null;
  const clicks = (cursor ?? []).filter((p) => p.click);

  return (
    <AbsoluteFill style={paperBg}>
      <DemoChip />
      {/* window */}
      <div
        style={{
          position: 'absolute',
          left: LEFT,
          top: TOP,
          width: VW,
          height: VH + BAR,
          borderRadius: 18,
          overflow: 'hidden',
          background: '#fff',
          border: `1px solid ${C.rule}`,
          boxShadow: '0 2px 0 rgb(21 20 15 / 0.04), 0 40px 80px -40px rgb(21 20 15 / 0.45)',
        }}
      >
        <div style={{ height: BAR, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', background: C.paperDeep, borderBottom: `1px solid ${C.rule}` }}>
          {['#E36A5F', '#E8BF4A', '#6CC46A'].map((b) => (
            <span key={b} style={{ width: 13, height: 13, borderRadius: 13, background: b }} />
          ))}
          <div style={{ marginLeft: 18, padding: '4px 16px', borderRadius: 8, background: '#fff', border: `1px solid ${C.rule}`, fontFamily: F.mono, fontSize: 15, color: C.grey }}>
            {url}
          </div>
        </div>
        <div style={{ position: 'relative', width: VW, height: VH, overflow: 'hidden' }}>
          <div
            style={{
              position: 'absolute',
              width: 1920,
              height: 1080,
              transformOrigin: '0 0',
              transform: `scale(${S}) translate(${960 - cam.x * cam.z}px, ${540 - cam.y * cam.z}px) scale(${cam.z})`,
            }}
          >
            {shown.map((i) => {
              const im = images[i];
              const op = i === cur ? (im.fade === 0 ? 1 : ramp(frame, im.at, im.fade ?? 6)) : 1;
              return <Img key={im.src} src={staticFile(`shots/${im.src}.png`)} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, opacity: op }} />;
            })}
          </div>
        </div>
      </div>

      {/* callouts */}
      {notes.map((n, i) => (
        <Callout key={i} note={n} frame={frame} pos={toScreen(n.x, n.y)} />
      ))}

      {/* click ripples + sounds */}
      {clicks.map((p, i) => {
        const age = frame - p.at;
        const at = toScreen(p.x, p.y);
        return (
          <React.Fragment key={i}>
            {!p.silent && <Sfx at={p.at} name="click" volume={0.55} />}
            {age >= 0 && age < 16 && (
              <div
                style={{
                  position: 'absolute',
                  left: at.x,
                  top: at.y,
                  width: 20 + age * 6,
                  height: 20 + age * 6,
                  transform: 'translate(-50%,-50%)',
                  borderRadius: 999,
                  border: `4px solid ${C.cobalt}`,
                  opacity: 1 - age / 16,
                }}
              />
            )}
          </React.Fragment>
        );
      })}

      {c && cp && <Cursor x={cp.x} y={cp.y} grab={!!c.grab} pressed={clicks.some((p) => frame - p.at >= 0 && frame - p.at < 5)} />}
    </AbsoluteFill>
  );
};

const Cursor: React.FC<{ x: number; y: number; grab: boolean; pressed: boolean }> = ({ x, y, grab, pressed }) => (
  <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none' }}>
    {/* highlight halo */}
    <div style={{ position: 'absolute', left: -34, top: -34, width: 68, height: 68, borderRadius: 68, background: 'rgb(215 255 58 / 0.45)', transform: `scale(${pressed ? 0.8 : 1})` }} />
    {grab ? (
      <div style={{ position: 'absolute', left: -20, top: -20, width: 40, height: 40, borderRadius: 40, background: C.ink, border: '3px solid #fff', display: 'grid', placeItems: 'center', boxShadow: '0 4px 12px rgb(0 0 0 / 0.3)' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 9 4 12l4 3M16 9l4 3-4 3M4 12h16" />
        </svg>
      </div>
    ) : (
      <svg width="38" height="44" viewBox="0 0 19 22" style={{ position: 'absolute', left: -4, top: -3, transform: `scale(${pressed ? 0.9 : 1})`, filter: 'drop-shadow(0 3px 4px rgb(0 0 0 / 0.35))' }}>
        <path d="M2 1.5v16.2l4.3-4.1 2.9 6.6 3-1.3-2.9-6.5h6z" fill="#fff" stroke={C.ink} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    )}
  </div>
);

const Callout: React.FC<{ note: Note; frame: number; pos: { x: number; y: number } }> = ({ note, frame, pos }) => {
  const inn = ramp(frame, note.from, 10);
  const out = 1 - ramp(frame, note.to - 8, 8);
  const o = Math.min(inn, out);
  if (o <= 0) return null;
  const dir = note.dir ?? 'up';
  const L = 70 * inn;
  const off = { up: [0, -L], down: [0, L], left: [-L, 0], right: [L, 0] }[dir];
  const anchor = { up: 'translate(-50%,-100%)', down: 'translate(-50%,0)', left: 'translate(-100%,-50%)', right: 'translate(0,-50%)' }[dir];
  const lime = note.tone === 'lime';
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: pos.x - 12, top: pos.y - 12, width: 24, height: 24, borderRadius: 24, border: `4px solid ${C.cobalt}`, background: 'rgb(255 255 255 / 0.7)' }} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width="1" height="1">
        <line x1={pos.x} y1={pos.y} x2={pos.x + off[0]} y2={pos.y + off[1]} stroke={C.cobalt} strokeWidth={4} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: pos.x + off[0],
          top: pos.y + off[1],
          transform: `${anchor} scale(${0.9 + 0.1 * inn})`,
          whiteSpace: 'nowrap',
          padding: '12px 22px',
          borderRadius: 14,
          background: lime ? C.lime : C.ink,
          color: lime ? C.ink : C.paper,
          fontFamily: F.body,
          fontWeight: 650,
          fontSize: 34,
          boxShadow: '0 14px 30px -12px rgb(21 20 15 / 0.5)',
        }}
      >
        {note.text}
      </div>
    </div>
  );
};
