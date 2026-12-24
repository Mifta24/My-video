#!/usr/bin/env python3
"""Parse narasi Shorts Suhuf #04 (Kereta Mati Lampu, 14-S) dari script Don -> src/suhuf-kereta-mati-lampu/vo/spec-shorts.json.

Setiap kalimat = satu klip VO. `text` = subtitle (PERSIS naskah), `say` (opsional) = ejaan TTS
(hanya pelafalan, tanpa menambah/mengubah kata). Adegan tanpa narasi ("-") = tanpa klip.
Run: python3 scripts/build-spec-kereta-mati-lampu.py
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
md = (root / "src/suhuf-kereta-mati-lampu/Suhuf-Pengetahuan-04-Kereta-Mati-Lampu-shorts-script.md").read_text()
# Pelafalan saja: handle dibaca nama kanal, "Suhuff" supaya f terdengar (edge-tts membaca "Suhuf" seperti "suhu"), singkatan TMII dieja per huruf, ejaan lama "oe" dibaca "u".
SAY = [("@suhufpengetahuan", "Suhuf Pengetahuan"), ("Suhuf", "Suhuff"), ("TMII", "Te Em I I"), ("Soekarno", "Sukarno")]


def sentences(t):
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z@\"])", t.strip())
    return [p.strip() for p in parts if p.strip()]


scenes = []
for m in re.finditer(r"^S-(\d+) \| .*?\nNARASI: (.*?)\n", md, re.M):
    sid = f"s{int(m.group(1)):02d}"
    clips = []
    text = m.group(2).strip()
    if text != "-":
        for i, s in enumerate(sentences(text)):
            say = s
            for a, b in SAY:
                say = say.replace(a, b)
            c = {"id": f"{sid}_{i + 1:02d}", "text": s}
            if say != s:
                c["say"] = say
            clips.append(c)
    scenes.append({"id": sid, "clips": clips})

out = {"voice": "id-ID-ArdiNeural", "rate": "-8%", "scenes": scenes}
(root / "src/suhuf-kereta-mati-lampu/vo/spec-shorts.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
words = sum(len(c["text"].split()) for s in scenes for c in s["clips"])
print(len(scenes), "scenes", sum(len(s["clips"]) for s in scenes), "clips", words, "words")
