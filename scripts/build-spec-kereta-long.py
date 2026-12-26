#!/usr/bin/env python3
"""Parse narasi Long #04 "Kereta Rahasia 1946" (14-L, V3) -> src/suhuf-kereta-mati-lampu/long/vo/spec-long.json.

Sumber: salinan identik naskah V3 Don (long/Suhuf-Pengetahuan-04-Kereta-Rahasia-1946-long-script-v3.md, cek `cmp`).
V4 (draf 2): narasi santai dari naskah v4 (fakta sama dengan V3), tempo -5%.
Narasi TIDAK diubah dari md: tiap kalimat = satu klip VO (`text` = subtitle, ejaan asli).
`say` hanya ejaan baca TTS (Panduan baca naskah + ejaan lafal nama), tidak tampil di layar.
`para` = kalimat pertama paragraf (jeda sedikit lebih panjang). `pre`/`post` = jeda ekstra (detik) di empat titik naskah.
Dicek: gabungan `text` == long-v3-narasi-voiceover.txt kata per kata.
Run: python3 scripts/build-spec-kereta-long.py
"""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
here = root / "src/suhuf-kereta-mati-lampu/long"
md = (here / "Suhuf-Pengetahuan-04-Kereta-Rahasia-1946-long-script-v4.md").read_text()
vo_txt = (here / "long-v4-narasi-voiceover.txt").read_text()

# Ejaan baca TTS (urutan penting). Teks layar tetap ejaan asli.
SAY = [
    ("IL-8", "i-el delapan"),
    ("IL-7", "i-el tujuh"),
    ("NICA", "ni-ka"),
    (" AC ", " a-se "),
    ("Sapi'ie", "sa-pi-i"),
    ("Soekarno", "Sukarno"),
    ("Sjahrir", "Syahrir"),
    ("Suhuf", "Suhuff"),
]

# Jeda yang diminta naskah (detik ekstra sebelum/sesudah klip yang memuat frasa).
PAUSE = {
    "Buat apa?": (0.55, 0.9),
    "Aku juga tidak.": (0.75, 0.6),
    "gelap sekali.": (0.0, 1.1),
    "Sapi'ie salah satunya.": (0.6, 0.0),
    "diam-diam, dalam gelap?": (0.0, 0.9),
}


def sentences(par):
    parts = re.split(r"(?<=[.!?\"])\s+(?=[A-Z\"])", par.strip())
    return [p.strip() for p in parts if p.strip()]


babs = [(m.start(), int(m.group(1)), m.group(2).strip()) for m in re.finditer(r"^## BAB (\d+) — (.+)$", md, re.M)]
scenes = []
for m in re.finditer(r"^### V3-(\d+) \| [^|]+\| (.+?) \| \d+ kata\n\n\*\*NARASI:\*\*\n\n(.*?)\n\n\*\*VISUAL:\*\*", md, re.M | re.S):
    n = int(m.group(1))
    sid = f"k{n:02d}"
    bab = [b for b in babs if b[0] < m.start()][-1]
    clips = []
    for pi, par in enumerate(m.group(3).strip().split("\n\n")):
        for si, s in enumerate(sentences(par)):
            say = s
            for a, b in SAY:
                say = say.replace(a, b)
            c = {"id": f"{sid}_{len(clips) + 1:02d}", "text": s}
            if say != s:
                c["say"] = say
            if si == 0 and pi > 0:
                c["para"] = True
            for k, (pre, post) in PAUSE.items():
                if s.rstrip("\"").endswith(k):
                    if pre:
                        c["pre"] = pre
                    if post:
                        c["post"] = post
            clips.append(c)
    scenes.append({"id": sid, "code": f"V3-{n:02d}", "title": m.group(2).strip(), "bab": bab[1], "babTitle": bab[2], "clips": clips})

assert len(scenes) == 23, len(scenes)
out = {"voice": "id-ID-ArdiNeural", "rate": "-5%", "scenes": scenes}
(here / "vo/spec-long.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
joined = " ".join(c["text"] for s in scenes for c in s["clips"])
assert joined.split() == vo_txt.split(), "narasi spec != long-v4-narasi-voiceover.txt"
n_pause = sum(1 for s in scenes for c in s["clips"] if "pre" in c or "post" in c)
print(len(scenes), "segmen", sum(len(s["clips"]) for s in scenes), "klip", len(joined.split()), "kata (identik dengan narasi VO)", n_pause, "titik jeda")
