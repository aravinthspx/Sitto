"""Generate the voice-over, one WAV per narration line, with Kokoro-82M (Apache-2.0).

Writes remotion/public/audio/vo/<line>.wav and remotion/src/voice.json with each
line's duration in seconds, which the Remotion timeline is built from.

    python make_voice.py            # the landscape demo (script/narration.json)
    python make_voice.py short      # the vertical Short (script/short.json -> vo-short/, voice-short.json)
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "audio" / "models"
SHORT = len(sys.argv) > 1 and sys.argv[1] == "short"
OUT = ROOT / "remotion" / "public" / "audio" / ("vo-short" if SHORT else "vo")
OUT.mkdir(parents=True, exist_ok=True)

script = json.loads((ROOT / "script" / ("short.json" if SHORT else "narration.json")).read_text(encoding="utf-8"))
kokoro = Kokoro(str(MODELS / "kokoro-v1.0.int8.onnx"), str(MODELS / "voices-v1.0.bin"))

durations = {}
for scene in script["scenes"]:
    for line in scene["lines"]:
        samples, rate = kokoro.create(line["text"], voice=script["voice"], speed=script["speed"], lang="en-us")
        # Trim leading/trailing silence so timings are tight
        loud = np.where(np.abs(samples) > 0.01)[0]
        if len(loud):
            samples = samples[max(0, loud[0] - int(0.03 * rate)): loud[-1] + int(0.08 * rate)]
        sf.write(OUT / f"{line['id']}.wav", samples, rate)
        durations[line["id"]] = round(len(samples) / rate, 3)
        print(line["id"], durations[line["id"]])

(ROOT / "remotion" / "src" / ("voice-short.json" if SHORT else "voice.json")).write_text(json.dumps(durations, indent=1))
print("total speech", round(sum(durations.values()), 2))
