# Assets and licenses

Everything in the video can be reused and redistributed with the project.

| Asset | Where | Source | License |
|---|---|---|---|
| App screenshots (login, dashboard, campus, building, floor, 3D map drag frames, booking, QR pass, reservations, admin, mobile) | `remotion/public/shots/` | Captured from this repository's own SITTO frontend in mock mode by `capture/capture.mjs` (Playwright). Fictional demo accounts and data only. | Project's own work |
| SITTO icon | `remotion/public/sitto-icon.svg` | Copied from `frontdend/public/sitto-icon.svg` | Project's own work |
| Voice-over (11 lines) | `remotion/public/audio/vo/` | Generated locally with Kokoro-82M (hexgrad), voice `af_heart`, run through `kokoro-onnx` 0.6.1 | Model weights: Apache-2.0; `kokoro-onnx`: MIT. Output audio is free to use. |
| Background music | `remotion/public/audio/music.wav` | Synthesised from scratch with numpy by `audio/make_music.py` | Original, released CC0 |
| Sound effects (click, pop, whoosh, success, type, rise) | `remotion/public/audio/sfx/` | Synthesised by `audio/make_music.py` | Original, released CC0 |
| Fonts: Bricolage Grotesque, Instrument Sans, JetBrains Mono | npm `@fontsource-variable/*` | Same fonts the SITTO app uses | SIL Open Font License 1.1 |
| Remotion 4.0.242 | npm | remotion.dev | Remotion License. Free for individuals, small teams and non-commercial or educational use. Companies above the threshold need a company license. |
| Playwright-core 1.49.1 | npm (capture only) | Microsoft | Apache-2.0 |

No third-party stock footage, music or images are used. Downloaded model files (`audio/models/`) are not committed; `README.md` explains how to fetch them.
