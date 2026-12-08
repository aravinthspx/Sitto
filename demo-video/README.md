# SITTO demo video

This folder holds a 71.6 s animated product demo of SITTO, an editable Remotion (React + TypeScript) project, and the scripts that produce its footage and audio.

| Deliverable | Path |
|---|---|
| Video (1920×1080, 30 fps, H.264 + AAC) | `remotion/out/sitto-demo.mp4` |
| Captions (SRT) | `remotion/out/sitto-demo.srt` |
| Narration script and shot list | `script/SCRIPT.md` (lines live in `script/narration.json`) |
| Vertical Short (1080×1920, 27 s, for Shorts/Reels) | `remotion/out/sitto-short.mp4` + `sitto-short.srt` |
| Short timeline (scenes, transitions, animations) | `script/SHORT_TIMELINE.md` |
| Asset and license list | `ASSETS_AND_LICENSES.md` |
| Editable project | `remotion/` |

`remotion/out/` is gitignored. Re-render it, or attach the MP4 wherever you submit it.

## Layout

```
capture/capture.mjs        Playwright: real clicks in SITTO (mock mode) -> remotion/public/shots + src/boxes.json
audio/make_voice.py        Kokoro TTS -> public/audio/vo/*.wav + src/voice.json (line durations)
audio/make_music.py        numpy synth -> public/audio/music.wav + public/audio/sfx/*.wav
script/narration.json      the narration, one entry per scene/line
remotion/src/timeline-core.js  scene timing (lead/gap/tail) + caption splitting, shared with the SRT exporter
remotion/src/scenes/*.tsx  one file per scene: images, camera moves, cursor path, callouts, SFX
remotion/src/components/   AppShot (window + camera + cursor + callouts), Captions, small UI bits
```

The timeline is driven by the voice: each scene is its lead-in, then its narration lines, then its tail. If you change the wording, regenerate the voice and everything re-times itself, captions and SRT included.

## Re-running

```powershell
# 1. Footage: start the frontend in mock mode, then capture
npm --prefix ..\frontdend run dev -- --mode mock --port 5174
cd capture; npm install; npx playwright-core install chromium-headless-shell; node capture.mjs; cd ..

# 2. Voice-over (needs Python 3.10+). Models go in audio/models/:
#    kokoro-v1.0.int8.onnx and voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx releases
pip install kokoro-onnx soundfile numpy
python audio/make_voice.py

# 3. Music and SFX
python audio/make_music.py 90

# 4. Preview, render, captions
cd remotion; npm install
npm run studio            # live editor at localhost:3000
npm run render            # -> out/sitto-demo.mp4
npm run srt               # -> out/sitto-demo.srt

# The vertical Short: phone-size capture, its own voice-over, then render
node capture/capture-mobile.mjs          # (from demo-video/, mock server on :5174)
python audio/make_voice.py short
npm run render-short      # -> out/sitto-short.mp4
npm run srt-short         # -> out/sitto-short.srt
```

Tweak points:
- **Pacing:** `SCENE_TIMING` in `src/timeline-core.js`.
- **Music level and ducking:** `BASE`, `DUCKED` and `RAMP` in `src/Video.tsx`.
- **Callout text and zoom targets:** the scene files.
