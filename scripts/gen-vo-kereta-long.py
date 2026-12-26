"""Generate VO Suhuf #04 (Kereta Mati Lampu, Long 14-L "Kereta Rahasia 1946") dari src/suhuf-kereta-mati-lampu/long/vo/spec-long.json (edge-tts).

id-ID-ArdiNeural; tempo dari spec["rate"] diterapkan lewat ffmpeg atempo (edge-tts menolak rate negatif), trim hening, loudnorm -16 LUFS.
Hanya klip yang teksnya berubah (hash di manifest.json) yang dibuat ulang.
Menulis public/suhuf-kereta-mati-lampu/vo-long/<id>.mp3 dan src/suhuf-kereta-mati-lampu/long/vo/durations-long.json.
Run (VPS): FFMPEG=~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg FFPROBE=.../ffprobe \
     ~/projects/tts-venv/venv/bin/python scripts/gen-vo-kereta-long.py [--measure-only]
"""
import asyncio
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
FFMPEG = os.environ.get("FFMPEG") or "ffmpeg"
FFPROBE = os.environ.get("FFPROBE") or "ffprobe"
SPEC = root / "src/suhuf-kereta-mati-lampu/long/vo/spec-long.json"
OUT = root / "public/suhuf-kereta-mati-lampu/vo-long"
DUR = root / "src/suhuf-kereta-mati-lampu/long/vo/durations-long.json"


def duration(path: Path) -> float:
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()), 3)


async def synth(spec, clip, sem):
    import edge_tts
    async with sem:
        path = OUT / f"{clip['id']}.mp3"
        raw = OUT / f"{clip['id']}.raw.mp3"
        for attempt in range(10):
            try:
                # edge-tts sering menolak rate negatif (NoAudioReceived): minta +0%, lalu perlambat di ffmpeg (atempo, pitch tetap).
                await edge_tts.Communicate(clip.get("say", clip["text"]), spec["voice"], rate="+0%").save(str(raw))
                break
            except Exception:  # noqa: BLE001
                if attempt == 9:
                    raise
                await asyncio.sleep(1.5 + attempt)
        tempo = 1 + float(spec["rate"].rstrip("%")) / 100
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", str(raw), "-af",
                        f"atempo={tempo:.3f},"
                        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
                        "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
                        "loudnorm=I=-16:TP=-1.5:LRA=11",
                        "-ar", "44100", "-b:a", "160k", str(path)], check=True)
        raw.unlink()


async def run():
    spec = json.loads(SPEC.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    clips = [c for s in spec["scenes"] for c in s["clips"]]
    h = lambda c: hashlib.sha1((spec["voice"] + spec["rate"] + c.get("say", c["text"])).encode()).hexdigest()[:12]
    todo = [] if "--measure-only" in sys.argv else [
        c for c in clips if manifest.get(c["id"]) != h(c) or not (OUT / f"{c['id']}.mp3").exists()]
    print(len(todo), "of", len(clips), "clips to generate")
    sem = asyncio.Semaphore(2)
    await asyncio.gather(*(synth(spec, c, sem) for c in todo))
    for c in todo:
        manifest[c["id"]] = h(c)
    manifest_path.write_text(json.dumps(manifest, indent=1) + "\n")
    durations = {c["id"]: duration(OUT / f"{c['id']}.mp3") for c in clips}
    DUR.write_text(json.dumps(durations, indent=1) + "\n")
    total = sum(durations.values())
    print(f"speech {total:.1f}s")


asyncio.run(run())
