#!/usr/bin/env python3
"""QA VO Long #04: transkripsi tiap klip (faster-whisper, lokal) lalu bandingkan dengan teks naskah.

Run: PATH=$HOME/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin:$PATH ~/projects/stt/venv/bin/python scripts/qa-vo-kereta-long.py [model] [id...]
Output: out/_qa-kereta-long/stt.json + ringkasan selisih kata (setelah normalisasi angka/ejaan baca).
"""
import json
import re
import subprocess
import sys
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

root = Path(__file__).resolve().parent.parent
spec = json.loads((root / "src/suhuf-kereta-mati-lampu/long/vo/spec-long.json").read_text())
args = [a for a in sys.argv[1:]]
model_name = args[0] if args else "small"
only = set(args[1:])
outd = root / "out/_qa-kereta-long"
outd.mkdir(parents=True, exist_ok=True)
m = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=6)


def norm(s):
    s = s.lower().replace("-", " ")
    s = re.sub(r"[^a-z0-9' ]", " ", s)
    return s.split()


res = {}
for sc in spec["scenes"]:
    for c in sc["clips"]:
        if only and c["id"] not in only and sc["id"] not in only:
            continue
        raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(root / f"public/suhuf-kereta-mati-lampu/vo-long/{c['id']}.mp3"), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
        audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
        segs, _ = m.transcribe(audio, language="id", vad_filter=False, beam_size=5)
        heard = " ".join(s.text.strip() for s in segs)
        ref = c.get("say", c["text"])
        ratio = SequenceMatcher(None, norm(ref), norm(heard)).ratio()
        res[c["id"]] = {"text": c["text"], "say": ref, "heard": heard, "ratio": round(ratio, 3)}
        flag = "" if ratio >= 0.9 else "  <-- CEK"
        print(f"{c['id']} {ratio:.2f}{flag}\n  naskah: {ref}\n  dengar: {heard}", flush=True)
(outd / f"stt-{model_name}.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
low = [k for k, v in res.items() if v["ratio"] < 0.9]
print("klip:", len(res), "rata-rata:", round(sum(v["ratio"] for v in res.values()) / max(1, len(res)), 3), "di bawah 0.9:", low)
