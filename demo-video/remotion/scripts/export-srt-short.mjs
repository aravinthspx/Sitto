// Writes out/sitto-short.srt from the same timeline the Short is rendered with.
//   node scripts/export-srt-short.mjs
import fs from 'node:fs';
import { buildShort, FPS } from '../src/short/timeline.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const short = buildShort(read('../../script/short.json'), read('../src/voice-short.json'));

const ts = (frame) => {
  const ms = Math.round((frame / FPS) * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

const srt = short.scenes
  .map((s, i) => `${i + 1}\n${ts(s.line.abs)} --> ${ts(s.line.abs + s.line.frames + 10)}\n${s.line.text}\n`)
  .join('\n');
fs.mkdirSync(new URL('../out/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../out/sitto-short.srt', import.meta.url), srt);
console.log(`runtime ${(short.total / FPS).toFixed(2)} s (${short.total} frames)`);
for (const s of short.scenes) console.log(s.id.padEnd(7), ts(s.from), '→', ts(s.from + s.frames), ' vo', ts(s.line.abs), s.transitionOut?.type ?? '');
