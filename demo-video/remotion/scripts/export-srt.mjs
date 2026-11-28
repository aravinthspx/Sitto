// Writes out/sitto-demo.srt from the same timeline the video is rendered with.
//   node scripts/export-srt.mjs
import fs from 'node:fs';
import { buildTimeline, captionChunks, FPS } from '../src/timeline-core.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const timeline = buildTimeline(read('../../script/narration.json'), read('../src/voice.json'));
const caps = captionChunks(timeline);

const ts = (frame) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

const srt = caps.map((c, i) => `${i + 1}\n${ts(c.from)} --> ${ts(c.to)}\n${c.text}\n`).join('\n');
fs.mkdirSync(new URL('../out/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../out/sitto-demo.srt', import.meta.url), srt);
console.log(`${caps.length} captions, runtime ${(timeline.total / FPS).toFixed(2)} s (${timeline.total} frames)`);
