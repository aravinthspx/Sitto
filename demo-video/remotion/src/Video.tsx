import React from 'react';
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from './components/Captions';
import { ramp } from './components/ui';
import { timeline } from './timeline';
import { paperBg } from './theme';
import { Hook } from './scenes/Hook';
import { Reveal } from './scenes/Reveal';
import { Dashboard } from './scenes/Dashboard';
import { Find } from './scenes/Find';
import { MapScene } from './scenes/MapScene';
import { Book } from './scenes/Book';
import { Montage } from './scenes/Montage';
import { Outro } from './scenes/Outro';

const SCENES: Record<string, React.FC<{ frames: number }>> = {
  hook: Hook,
  reveal: Reveal,
  dashboard: Dashboard,
  find: Find,
  map: MapScene,
  book: Book,
  montage: Montage,
  outro: Outro,
};

// Speech spans in absolute frames, for ducking the music under the voice
const SPEECH = timeline.scenes.flatMap((s) => s.lines.map((l) => [s.from + l.from, s.from + l.from + l.frames]));
const BASE = 0.24;
const DUCKED = 0.075;
const RAMP = 8;

const musicVolume = (f: number) => {
  let duck = 0;
  for (const [a, b] of SPEECH) {
    const w = Math.min(f - (a - RAMP), b + RAMP - f) / RAMP;
    duck = Math.max(duck, Math.min(1, Math.max(0, w)));
  }
  const end = interpolate(f, [timeline.total - 75, timeline.total], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (BASE - (BASE - DUCKED) * duck) * end;
};

const SceneFade: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: first ? 1 : ramp(frame, 0, 7) }}>{children}</AbsoluteFill>;
};

export const SittoDemo: React.FC = () => (
  <AbsoluteFill style={paperBg}>
    {timeline.scenes.map((s, i) => {
      const Comp = SCENES[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
          <SceneFade first={i === 0}>
            <Comp frames={s.frames} />
          </SceneFade>
          {s.lines.map((l) => (
            <Sequence key={l.id} from={l.from} name={`vo ${l.id}`} layout="none">
              <Audio src={staticFile(`audio/vo/${l.id}.wav`)} volume={1} />
            </Sequence>
          ))}
        </Sequence>
      );
    })}
    <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
    <Captions />
  </AbsoluteFill>
);
