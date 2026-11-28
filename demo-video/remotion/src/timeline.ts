import narration from '../../script/narration.json';
import voice from './voice.json';
// plain JS module shared with the SRT exporter
import { buildTimeline, captionChunks, FPS } from './timeline-core.js';

export type Line = { id: string; text: string; from: number; frames: number };
export type Scene = { id: string; from: number; frames: number; lines: Line[] };
export type Timeline = { fps: number; total: number; scenes: Scene[] };
export type Caption = { from: number; to: number; text: string };

export const timeline: Timeline = buildTimeline(narration, voice);
export const captions: Caption[] = captionChunks(timeline);
export { FPS };
export const sec = (s: number) => Math.round(s * FPS);

export const scene = (id: string): Scene => {
  const s = timeline.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown scene ${id}`);
  return s;
};
