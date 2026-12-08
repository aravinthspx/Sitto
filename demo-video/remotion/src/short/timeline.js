// Timing for the vertical Short (SittoShort, 1080x1920). Shared by the
// composition and scripts/export-srt-short.mjs so video and .srt agree.
//
// Scenes are joined by transitions that overlap them, so a scene starts
// `transition.frames` before the previous one ends.

export const FPS = 30;

// frames = scene length; voAt = frame (inside the scene) where its line starts
export const SHORT_SCENES = [
  { id: 'hook', frames: 105, vo: 's1', voAt: 10 },
  { id: 'reveal', frames: 80, vo: 's2', voAt: 8 },
  { id: 'login', frames: 120, vo: 's3', voAt: 8 },
  { id: 'find', frames: 125, vo: 's4', voAt: 10 },
  { id: 'map', frames: 150, vo: 's5', voAt: 12 },
  { id: 'book', frames: 100, vo: 's6', voAt: 8 },
  { id: 'pass', frames: 130, vo: 's7', voAt: 14 },
  { id: 'outro', frames: 120, vo: 's8', voAt: 14 },
];

// Transition i joins scene i and scene i + 1
export const SHORT_TRANSITIONS = [
  { type: 'clock-wipe', frames: 18 },
  { type: 'slide-up', frames: 14 },
  { type: 'wipe-right', frames: 14 },
  { type: 'flip', frames: 20 },
  { type: 'zoom-through', frames: 14 },
  { type: 'iris', frames: 16 },
  { type: 'slide-left', frames: 14 },
];

export function buildShort(script, voice) {
  const text = {};
  for (const s of script.scenes) for (const l of s.lines) text[l.id] = l.text;
  let from = 0;
  const scenes = SHORT_SCENES.map((s, i) => {
    const dur = voice[s.vo];
    if (dur == null) throw new Error(`No voice duration for ${s.vo}; run: python audio/make_voice.py short`);
    const line = { id: s.vo, text: text[s.vo], at: s.voAt, frames: Math.ceil(dur * FPS), abs: from + s.voAt };
    const scene = { ...s, from, line, transitionOut: SHORT_TRANSITIONS[i] ?? null };
    from += s.frames - (SHORT_TRANSITIONS[i]?.frames ?? 0);
    return scene;
  });
  const last = scenes[scenes.length - 1];
  return { fps: FPS, total: last.from + last.frames, scenes };
}

// Word timings inside a line, weighted by word length, for karaoke captions
export function wordTimes(line) {
  const words = line.text.split(/\s+/);
  const weights = words.map((w) => w.replace(/[^\w]/g, '').length + 2);
  const sum = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  return words.map((w, i) => {
    const from = line.abs + Math.round((t / sum) * line.frames);
    t += weights[i];
    return { w, from, to: line.abs + Math.round((t / sum) * line.frames) };
  });
}
