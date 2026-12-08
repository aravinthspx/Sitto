import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F, inkBg, paperBg } from '../theme';
import { Logo, Sfx, ramp } from '../components/ui';
import { Confetti, Eyebrow, K, Kinetic, Layer, Phone, PHONE_TOP, Rings, SCREEN_H, Screen, Sticker, Tap } from './kit';
import boxes from '../boxes-mobile.json';

type P = { frames: number; voAt: number };
const B = boxes as unknown as Record<string, { x: number; y: number }>;
const ease = Easing.inOut(Easing.cubic);
const lerp = (f: number, input: number[], output: number[]) =>
  interpolate(f, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

/** Phone entrance: springs up from below with a 3D tilt. */
const useEnter = (at = 0, from: 'below' | 'scale' = 'below') => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 120 } });
  return from === 'below'
    ? `translateY(${(1 - s) * 1100}px) rotateX(${(1 - s) * 35}deg)`
    : `scale(${0.75 + 0.25 * s}) rotateZ(${(1 - s) * -6}deg)`;
};

// 1 · HOOK — a full lab: seats flip from free to taken, counter hits 0, "FULL." stamp
export const ShortHook: React.FC<P> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const COLS = 4;
  const N = 24;
  const flipAt = (i: number) => 16 + Math.floor(random(`seat${i}`) * 40);
  const free = Array.from({ length: N }).filter((_, i) => frame < flipAt(i) + 4).length;
  const fullAt = 62;
  const shake = frame >= fullAt && frame < fullAt + 12 ? (random(`sh${frame}`) - 0.5) * 34 : 0;
  const stamp = spring({ frame: frame - fullAt, fps, config: { damping: 11, stiffness: 200 } });
  const push = lerp(frame, [0, 105], [1, 1.08]);
  return (
    <AbsoluteFill style={{ ...inkBg, transform: `translateX(${shake}px) scale(${push})` }}>
      <Eyebrow at={2} text="Free period · CSE Block, 3rd floor" color="rgb(243 240 232 / 0.6)" y={150} />
      <div
        style={{
          position: 'absolute',
          top: 220,
          width: '100%',
          textAlign: 'center',
          fontFamily: F.heading,
          fontWeight: 800,
          color: free === 0 ? C.taken : C.paper,
          fontSize: 190,
          letterSpacing: '-0.05em',
          opacity: ramp(frame, 6, 8),
        }}
      >
        {free}
        <span style={{ fontSize: 64, letterSpacing: '-0.02em', marginLeft: 18, color: 'rgb(243 240 232 / 0.7)' }}>seats free</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 540 - (COLS * 170 - 30) / 2,
          top: 560,
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 140px)`,
          gap: '34px 30px',
          perspective: 900,
        }}
      >
        {Array.from({ length: N }).map((_, i) => {
          const inn = spring({ frame: frame - 2 - i, fps, config: { damping: 14 } });
          const flip = ramp(frame, flipAt(i), 8);
          const taken = flip > 0.5;
          return (
            <div
              key={i}
              style={{
                width: 140,
                height: 104,
                transform: `scale(${inn}) rotateX(${flip * 180}deg)`,
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 18,
                  background: taken ? C.taken : C.free,
                  transform: taken ? 'rotateX(180deg)' : undefined,
                  boxShadow: '0 10px 0 rgb(0 0 0 / 0.35)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 18,
                  right: 18,
                  top: -16,
                  height: 22,
                  borderRadius: 8,
                  background: taken ? '#b84a4e' : '#2a9c58',
                  opacity: inn,
                }}
              />
            </div>
          );
        })}
      </div>
      {Array.from({ length: N }).map((_, i) => (
        <Sfx key={i} at={flipAt(i)} name="type" volume={0.12} />
      ))}
      {frame >= fullAt && (
        <div
          style={{
            position: 'absolute',
            top: 760,
            width: '100%',
            textAlign: 'center',
            fontFamily: F.heading,
            fontWeight: 800,
            fontSize: 250,
            color: C.paper,
            letterSpacing: '-0.05em',
            transform: `rotate(-9deg) scale(${2.2 - 1.2 * stamp})`,
            opacity: Math.min(1, stamp * 2),
            textShadow: `10px 12px 0 ${C.taken}`,
          }}
        >
          FULL.
        </div>
      )}
      <Sfx at={fullAt} name="pop" volume={0.6} />
    </AbsoluteFill>
  );
};

// 2 · REVEAL — lime flood, logo spins in, rings pulse, wordmark staggers up
export const ShortReveal: React.FC<P> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 4, fps, config: { damping: 10, stiffness: 140 } });
  const letters = 'SITTO'.split('');
  return (
    <AbsoluteFill style={{ background: C.lime }}>
      <Sfx at={2} name="rise" volume={0.5} />
      <Rings at={6} x={540} y={760} color={C.ink} n={5} max={1500} />
      <div
        style={{
          position: 'absolute',
          left: 540 - 140,
          top: 620,
          transform: `scale(${logo}) rotate(${(1 - logo) * -180}deg)`,
          filter: 'drop-shadow(0 30px 40px rgb(21 20 15 / 0.3))',
        }}
      >
        <Logo size={280} />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 960,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: 230,
          letterSpacing: '-0.05em',
          color: C.ink,
        }}
      >
        {letters.map((l, i) => {
          const s = spring({ frame: frame - 12 - i * 3, fps, config: { damping: 12, stiffness: 180 } });
          return (
            <span key={i} style={{ display: 'inline-block', transform: `translateY(${(1 - s) * 160}px) rotate(${(1 - s) * 20}deg)`, opacity: s }}>
              {l}
            </span>
          );
        })}
      </div>
      <Eyebrow at={30} text="Live seat booking for campus" color={C.ink} y={1250} />
    </AbsoluteFill>
  );
};

// 3 · LOGIN — phone springs up, tap Sign in, dashboard with live clock
export const ShortLogin: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const enter = useEnter(0);
  const tapAt = 40;
  const layers: Layer[] = [
    { src: 'login-filled', at: 0 },
    { src: 'dash-0', at: tapAt + 6, anim: 'fade' },
    { src: 'dash-1', at: tapAt + 36, anim: 'cut' },
    { src: 'dash-2', at: tapAt + 66, anim: 'cut' },
  ];
  const tilt = lerp(frame, [30, 60, 120], [0, -7, 5]);
  return (
    <AbsoluteFill style={paperBg}>
      <Kinetic words={[{ t: 'Sign', at: voAt }, { t: 'in.', at: voAt + 4, hl: true }]} until={58} />
      <Kinetic words={[{ t: 'Live', at: 64 }, { t: 'seats.', at: 68, hl: true }]} />
      <Phone transform={`${enter} rotateY(${tilt}deg)`}>
        <Screen layers={layers} />
        <Tap at={tapAt} x={B['login-submit'].x} y={B['login-submit'].y} />
      </Phone>
      <Sticker at={tapAt + 24} x={200} y={PHONE_TOP + 520} rot={-8}>
        ● 100 free
      </Sticker>
      <Sticker at={tapAt + 34} x={880} y={PHONE_TOP + 820} rot={6} tone="ink">
        Booking open
      </Sticker>
    </AbsoluteFill>
  );
};

// 4 · FIND — building → floor → lab, one beat per word
export const ShortFind: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const b1 = voAt;
  const b2 = voAt + 22;
  const b3 = voAt + 44;
  const layers: Layer[] = [
    { src: 'campus', at: 0 },
    { src: 'building', at: b1 + 4 },
    { src: 'floor', at: b2 + 4 },
    { src: 'floor-room', at: b3 + 2, anim: 'up' },
  ];
  const swing = lerp(frame, [0, b1 + 4, b2 + 4, b3 + 4, 125], [0, -9, 9, -5, 0]);
  const word = (t: string, at: number, until?: number, n?: string) => (
    <>
      <Eyebrow at={at} text={`Step ${n} / 03`} until={until} color={C.cobalt} />
      <Kinetic words={[{ t, at, hl: n === '03' }]} until={until} size={132} />
    </>
  );
  return (
    <AbsoluteFill style={paperBg}>
      {word('Building.', b1, b2 - 2, '01')}
      {word('Floor.', b2, b3 - 2, '02')}
      {word('Lab.', b3, undefined, '03')}
      <Phone transform={`rotateY(${swing}deg)`}>
        <Screen layers={layers} />
        <Tap at={b1} x={B['campus-cse'].x} y={B['campus-cse'].y} />
        <Tap at={b2} x={585} y={2390} />
        <Tap at={b3 + 22} x={B['floor-room'].x} y={B['floor-room'].y} />
      </Phone>
      <Sticker at={b3 + 12} x={860} y={PHONE_TOP + 640} rot={5}>
        20 free
      </Sticker>
    </AbsoluteFill>
  );
};

// 5 · MAP — zoom in, spin the 3D room (52 captured drag frames), tap A11
export const ShortMap: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const n = B.dragFrames as unknown as number;
  const d0 = 14;
  const layers: Layer[] = [
    { src: 'map-3d', at: 0 },
    ...Array.from({ length: n }).map((_, i) => ({ src: `drag-${String(i).padStart(2, '0')}`, at: d0 + i, anim: 'cut' as const })),
    { src: 'map-reset', at: d0 + n + 2, anim: 'fade' },
  ];
  const tapAt = d0 + n + 20;
  layers.push({ src: 'map-picked', at: tapAt + 3, anim: 'fade' });
  const seat = B['seat-a11'];
  const zoom = lerp(frame, [0, 20, tapAt - 14, tapAt + 4], [1, 1.28, 1.28, 1.42]);
  const originY = ((seat.y * K + 16) / (SCREEN_H + 32)) * 100;
  const spinY = frame > d0 && frame < d0 + n ? Math.sin(((frame - d0) / n) * Math.PI * 2) * 8 : 0;
  const finger = B[`drag-${Math.min(n - 1, Math.max(0, frame - d0))}`];
  return (
    <AbsoluteFill style={paperBg}>
      <Phone transform={`scale(${zoom}) rotateY(${spinY}deg)`} origin={`50% ${originY}%`} float={false} top={PHONE_TOP + 60}>
        <Screen layers={layers} />
        {frame >= d0 - 8 && frame <= d0 + n + 4 && (
          <div
            style={{
              position: 'absolute',
              left: finger.x * K - 34,
              top: finger.y * K - 34,
              width: 68,
              height: 68,
              borderRadius: 99,
              background: 'rgb(255 255 255 / 0.55)',
              border: '4px solid rgb(21 20 15 / 0.7)',
              opacity: ramp(frame, d0 - 8, 6) * (1 - ramp(frame, d0 + n, 4)),
              zIndex: 6,
            }}
          />
        )}
        <Tap at={tapAt} x={seat.x} y={seat.y} />
        {frame >= tapAt && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 7 }}>
            <Rings at={tapAt} x={seat.x * K} y={seat.y * K} color={C.lime} n={3} max={360} />
          </div>
        )}
      </Phone>
      <Kinetic words={[{ t: 'Spin', at: voAt }, { t: 'it.', at: voAt + 5 }]} until={tapAt - 8} plate y={130} />
      <Kinetic words={[{ t: 'Tap', at: tapAt - 4 }, { t: 'it.', at: tapAt, hl: true }]} plate y={130} />
      <Sticker at={18} x={900} y={PHONE_TOP + 150} rot={8} tone="cobalt">
        3D
      </Sticker>
      <Sticker at={tapAt + 8} x={540} y={1330} rot={-3} size={44}>
        Seat A11 · Free ✓
      </Sticker>
    </AbsoluteFill>
  );
};

// 6 · BOOK — pick 11:00, 2 hrs, scroll, Confirm
export const ShortBook: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const enter = useEnter(0, 'scale');
  const t11 = voAt + 4;
  const t2h = voAt + 22;
  const tc = voAt + 50;
  const layers: Layer[] = [
    { src: 'summary', at: 0 },
    { src: 'summary-picked', at: t2h + 3, anim: 'fade' },
    { src: 'summary-ready', at: t2h + 16, anim: 'up' },
  ];
  const tilt = lerp(frame, [0, 100], [6, -6]);
  return (
    <AbsoluteFill style={paperBg}>
      <Kinetic
        words={[
          { t: '11:00', at: t11 },
          { t: '·', at: t2h },
          { t: '2 hrs', at: t2h },
        ]}
        until={tc - 8}
        size={124}
      />
      <Kinetic words={[{ t: 'Confirm.', at: tc - 4, hl: true }]} size={132} />
      <Phone transform={`${enter} rotateY(${tilt}deg)`}>
        <Screen layers={layers} />
        <Tap at={t11} x={B['summary-11'].x} y={B['summary-11'].y} />
        <Tap at={t2h} x={B['summary-2h'].x} y={B['summary-2h'].y} />
        <Tap at={tc} x={B['summary-confirm'].x} y={B['summary-confirm'].y} />
      </Phone>
      <Sfx at={tc + 4} name="success" volume={0.55} />
    </AbsoluteFill>
  );
};

// 7 · PASS — confetti, booking confirmed, scroll to QR, scanner sweep
export const ShortPass: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const enter = useEnter(0, 'scale');
  const qrAt = 54;
  const layers: Layer[] = [
    { src: 'pass-top', at: 0 },
    { src: 'pass-qr', at: qrAt, anim: 'up' },
  ];
  // QR square in pass-qr.png, screenshot px
  const qr = { x0: 265, x1: 890, y0: 570, y1: 1220 };
  const sweep = frame > qrAt + 14 ? ((frame - qrAt - 14) % 36) / 36 : -1;
  const sy = qr.y0 + (qr.y1 - qr.y0) * (sweep < 0.5 ? sweep * 2 : 2 - sweep * 2);
  return (
    <AbsoluteFill style={{ ...inkBg, backgroundColor: C.cobalt }}>
      <Kinetic words={[{ t: 'Booked.', at: 4, hl: true }]} until={qrAt - 4} color={C.paper} size={132} />
      <Kinetic words={[{ t: 'Scan', at: voAt + 40 }, { t: 'in.', at: voAt + 46, hl: true }]} color={C.paper} />
      <Confetti at={2} x={540} y={700} />
      <Phone transform={enter}>
        <Screen layers={layers} />
        {sweep >= 0 && (
          <div
            style={{
              position: 'absolute',
              left: qr.x0 * K - 10,
              width: (qr.x1 - qr.x0) * K + 20,
              top: sy * K - 3,
              height: 6,
              background: C.lime,
              boxShadow: `0 0 26px 8px ${C.lime}`,
              borderRadius: 6,
              zIndex: 8,
            }}
          />
        )}
      </Phone>
      <Sticker at={qrAt + 20} x={250} y={PHONE_TOP + 880} rot={-6} tone="paper">
        Check in by 11:15
      </Sticker>
    </AbsoluteFill>
  );
};

// 8 · OUTRO — logo, tagline, My Reservations peeks up, link
export const ShortOutro: React.FC<P> = ({ voAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: frame - 2, fps, config: { damping: 12 } });
  const peek = spring({ frame: frame - 30, fps, config: { damping: 16, stiffness: 90 } });
  return (
    <AbsoluteFill style={paperBg}>
      <div style={{ position: 'absolute', left: 540 - 70, top: 120, transform: `scale(${logo}) rotate(${(1 - logo) * 90}deg)` }}>
        <Logo size={140} />
      </div>
      <Kinetic
        words={[
          { t: 'Find', at: voAt + 6 },
          { t: 'a', at: voAt + 10 },
          { t: 'seat', at: voAt + 14 },
          { t: 'before', at: voAt + 24 },
          { t: 'the', at: voAt + 28 },
          { t: 'bell.', at: voAt + 32, hl: true },
        ]}
        y={300}
        size={124}
      />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(1 - peek) * 900}px) scale(0.8)`, transformOrigin: '50% 100%' }}>
        <Phone top={760} transform="rotate(-4deg)">
          <Img src={staticFile('shots/m/reservations.png')} style={{ width: '100%', height: '100%' }} />
        </Phone>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 640,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: ramp(frame, 60, 10),
          transform: `translateY(${(1 - ramp(frame, 60, 12)) * 40}px)`,
        }}
      >
        <div
          style={{
            background: C.ink,
            color: C.lime,
            fontFamily: F.mono,
            fontWeight: 700,
            fontSize: 40,
            padding: '20px 40px',
            borderRadius: 999,
          }}
        >
          sitto-self.vercel.app
        </div>
      </div>
    </AbsoluteFill>
  );
};
