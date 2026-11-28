// Shared by the Remotion composition and scripts/export-srt.mjs so the video,
// its captions and the .srt file always agree on timing.
//
// Every scene is: lead-in, its narration lines (with `gap` between lines), tail.
// Line lengths come from voice.json (measured from the generated voice-over),
// so re-recording the narration re-times the whole video automatically.

export const FPS = 30;

export const SCENE_TIMING = {
  hook: { lead: 1.0, gap: 0, tail: 0.8 },
  reveal: { lead: 0.3, gap: 0, tail: 1.0 },
  dashboard: { lead: 0.4, gap: 1.2, tail: 1.4 },
  find: { lead: 0.3, gap: 0, tail: 1.0 },
  map: { lead: 0.6, gap: 0.6, tail: 1.8 },
  book: { lead: 0.3, gap: 0.9, tail: 2.4 },
  montage: { lead: 0.3, gap: 0, tail: 1.6 },
  outro: { lead: 0.5, gap: 0, tail: 3.6 },
};

const f = (sec) => Math.round(sec * FPS);

export function buildTimeline(narration, voice) {
  let t = 0;
  const scenes = [];
  for (const s of narration.scenes) {
    const tm = SCENE_TIMING[s.id];
    if (!tm) throw new Error(`No timing for scene ${s.id}`);
    let cur = tm.lead;
    const lines = s.lines.map((l, i) => {
      if (i > 0) cur += tm.gap;
      const dur = voice[l.id];
      if (dur == null) throw new Error(`No voice duration for ${l.id}; run audio/make_voice.py`);
      const line = { id: l.id, text: l.text, from: f(cur), frames: Math.ceil(dur * FPS) };
      cur += dur;
      return line;
    });
    const from = f(t);
    t += cur + tm.tail;
    scenes.push({ id: s.id, from, frames: f(t) - from, lines });
  }
  return { fps: FPS, total: f(t), scenes };
}

// Split each narration line into short caption cards (breaking on
// punctuation, at most 10 words), timed in proportion to their length.
export function captionChunks(timeline) {
  const flat = [];
  for (const s of timeline.scenes) for (const l of s.lines) flat.push({ ...l, abs: s.from + l.from });
  const out = [];
  flat.forEach((l, li) => {
    // 1) split after punctuation, 2) fold one-word bits into the next part,
    // 3) split anything still longer than 10 words into even halves
    const segs = [];
    let cur = [];
    for (const w of l.text.split(/\s+/)) {
      cur.push(w);
      if (/[.?!,:]$/.test(w)) {
        segs.push(cur);
        cur = [];
      }
    }
    if (cur.length) segs.push(cur);
    const merged = [];
    for (let i = 0; i < segs.length; i++) {
      if (segs[i].length === 1 && i + 1 < segs.length) segs[i + 1] = [...segs[i], ...segs[i + 1]];
      else merged.push(segs[i]);
    }
    const chunks = [];
    for (const m of merged) {
      const parts = Math.ceil(m.length / 10);
      const per = Math.ceil(m.length / parts);
      for (let i = 0; i < m.length; i += per) chunks.push(m.slice(i, i + per).join(' '));
    }
    const total = chunks.reduce((a, c) => a + c.length, 0);
    const nextAbs = li + 1 < flat.length ? flat[li + 1].abs : Infinity;
    let at = l.abs;
    chunks.forEach((c, i) => {
      const len = Math.round((c.length / total) * l.frames);
      let end = i === chunks.length - 1 ? l.abs + l.frames : at + len;
      if (i === chunks.length - 1) end = Math.min(end + 9, nextAbs - 1);
      out.push({ from: at, to: end, text: c.replace(/\.\.\./g, '…') });
      at = end;
    });
  });
  return out;
}
