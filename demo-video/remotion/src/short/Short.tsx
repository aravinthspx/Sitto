import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { TransitionSeries, linearTiming, springTiming } from '@remotion/transitions';
import type { TransitionPresentation, TransitionTiming } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { flip } from '@remotion/transitions/flip';
import { clockWipe } from '@remotion/transitions/clock-wipe';
import { C, F } from '../theme';
import { Sfx } from '../components/ui';
import { buildShort, wordTimes } from './timeline';
import { iris, zoomThrough } from './kit';
import { ShortBook, ShortFind, ShortHook, ShortLogin, ShortMap, ShortOutro, ShortPass, ShortReveal } from './scenes';
import script from '../../../script/short.json';
import voice from '../voice-short.json';

export const short = buildShort(script, voice);

const SCENES: Record<string, React.FC<{ frames: number; voAt: number }>> = {
  hook: ShortHook,
  reveal: ShortReveal,
  login: ShortLogin,
  find: ShortFind,
  map: ShortMap,
  book: ShortBook,
  pass: ShortPass,
  outro: ShortOutro,
};

const W = 1080;
const H = 1920;
const io = Easing.inOut(Easing.cubic);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transition = (type: string, frames: number): { presentation: TransitionPresentation<any>; timing: TransitionTiming } => {
  const lin = linearTiming({ durationInFrames: frames, easing: io });
  switch (type) {
    case 'clock-wipe':
      return { presentation: clockWipe({ width: W, height: H }), timing: lin };
    case 'slide-up':
      return { presentation: slide({ direction: 'from-bottom' }), timing: springTiming({ durationInFrames: frames, config: { damping: 200 } }) };
    case 'wipe-right':
      return { presentation: wipe({ direction: 'from-right' }), timing: lin };
    case 'flip':
      return { presentation: flip({ direction: 'from-right', perspective: 2400 }), timing: lin };
    case 'zoom-through':
      return { presentation: zoomThrough(), timing: lin };
    case 'iris':
      // opens from the Confirm button
      return { presentation: iris({ x: 552, y: 1290 }), timing: linearTiming({ durationInFrames: frames, easing: Easing.in(Easing.cubic) }) };
    case 'slide-left':
    default:
      return { presentation: slide({ direction: 'from-right' }), timing: lin };
  }
};

// Music ducks under the voice
const SPEECH = short.scenes.map((s) => [s.line.abs, s.line.abs + s.line.frames]);
const musicVolume = (f: number) => {
  let duck = 0;
  for (const [a, b] of SPEECH) duck = Math.max(duck, Math.min(1, Math.max(0, Math.min(f - (a - 8), b + 8 - f) / 8)));
  const fade = interpolate(f, [0, 8, short.total - 40, short.total], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (0.3 - 0.2 * duck) * fade;
};

/** Karaoke caption: the whole line, current word on a lime block. */
const KaraokeCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = short.scenes.find((sc) => sc.id !== 'outro' && frame >= sc.line.abs - 2 && frame < sc.line.abs + sc.line.frames + 14);
  if (!s) return null;
  const words = wordTimes(s.line);
  const inn = spring({ frame: frame - s.line.abs + 2, fps, config: { damping: 14, stiffness: 200 } });
  const out = interpolate(frame, [s.line.abs + s.line.frames + 6, s.line.abs + s.line.frames + 14], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1450,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 50,
        opacity: out,
        transform: `translateY(${(1 - inn) * 40}px) scale(${0.9 + 0.1 * inn})`,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '6px 12px',
          padding: '18px 28px',
          borderRadius: 30,
          background: 'rgb(21 20 15 / 0.88)',
          fontFamily: F.heading,
          fontWeight: 800,
          fontSize: 54,
          lineHeight: 1.15,
          letterSpacing: '-0.01em',
          boxShadow: '0 20px 50px rgb(0 0 0 / 0.3)',
        }}
      >
        {words.map((w: { w: string; from: number; to: number }, i: number) => {
          const now = frame >= w.from && frame < w.to;
          const said = frame >= w.from;
          return (
            <span
              key={i}
              style={{
                padding: '0 8px',
                borderRadius: 10,
                background: now ? C.lime : 'transparent',
                color: now ? C.ink : C.paper,
                opacity: said ? 1 : 0.4,
                transform: now ? 'scale(1.08)' : undefined,
                display: 'inline-block',
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Chrome: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: (frame / short.total) * W, background: C.lime, zIndex: 60 }} />
      <div
        style={{
          position: 'absolute',
          top: 40,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          zIndex: 60,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 18px',
            borderRadius: 999,
            background: 'rgb(21 20 15 / 0.78)',
            color: C.paper,
            fontFamily: F.mono,
            fontSize: 22,
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span style={{ width: 10, height: 10, borderRadius: 10, background: C.lime }} />
          Demo · fictional mock data
        </div>
      </div>
    </>
  );
};

export const SittoShort: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <TransitionSeries>
      {short.scenes.flatMap((s) => {
        const Comp = SCENES[s.id];
        const out = [
          <TransitionSeries.Sequence key={s.id} durationInFrames={s.frames} name={s.id}>
            <Comp frames={s.frames} voAt={s.voAt} />
            <Sequence from={s.voAt} layout="none" name={`vo ${s.vo}`}>
              <Audio src={staticFile(`audio/vo-short/${s.vo}.wav`)} />
            </Sequence>
          </TransitionSeries.Sequence>,
        ];
        if (s.transitionOut) {
          const t = transition(s.transitionOut.type, s.transitionOut.frames);
          out.push(<TransitionSeries.Transition key={`${s.id}-t`} presentation={t.presentation} timing={t.timing} />);
        }
        return out;
      })}
    </TransitionSeries>
    {short.scenes.slice(1).map((s) => (
      <Sfx key={s.id} at={s.from} name="whoosh" volume={0.4} />
    ))}
    <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
    <KaraokeCaptions />
    <Chrome />
  </AbsoluteFill>
);
