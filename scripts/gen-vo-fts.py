"""Generate VO from any spec JSON using the FTS TTS server (tts.fts-tech.co.id). Default for new videos.

Spec format (same as the edge-tts scripts):
  {"voice": "fachrio-original", "rate": "-2%", "scenes": [{"id": "s01", "clips": [{"id": "s01_01", "text": "...", "say": "optional spoken text"}]}]}
- voice: FTS voice id (fachrio-original, sawit-original, solo-original, dikayo-v2, tegar-v2, faza-original).
  Edge voices (e.g. id-ID-ArdiNeural) are ignored and fall back to the default fachrio-original.
- rate: tempo via ffmpeg atempo (pitch kept). "+0%" = normal.

Per clip: fts-tts (WAV) -> trim silence -> loudnorm -16 LUFS -> 44.1 kHz mp3 160k.
Only clips whose text, voice, or rate changed are regenerated (hash in <out>/manifest.json).
Writes <out>/<id>.mp3 and the durations JSON (seconds per clip id).

Run (VPS):
  FFMPEG=~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg FFPROBE=~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffprobe \
  python3 scripts/gen-vo-fts.py --spec src/<proj>/vo/spec-shorts.json --out public/<proj>/vo \
      --durations src/<proj>/vo/durations-shorts.json [--measure-only] [--jobs 2]
Needs: fts-tts on PATH (or FTS_TTS_BIN) with an API key in ~/.config/fts-tts/api_key.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

FFMPEG = os.environ.get("FFMPEG") or "ffmpeg"
FFPROBE = os.environ.get("FFPROBE") or "ffprobe"
FTS = os.environ.get("FTS_TTS_BIN") or shutil.which("fts-tts") or os.path.expanduser("~/.local/bin/fts-tts")
DEFAULT_VOICE = "fachrio-original"


def voice_of(spec) -> str:
    v = spec.get("voice") or DEFAULT_VOICE
    return DEFAULT_VOICE if v.endswith("Neural") else v


def tempo_of(spec) -> float:
    return 1 + float(str(spec.get("rate", "+0%")).rstrip("%")) / 100


def duration(path: Path) -> float:
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()), 3)


def synth(clip, voice: str, tempo: float, out: Path):
    with tempfile.TemporaryDirectory() as td:
        txt, raw = Path(td) / "in.txt", Path(td) / "raw.wav"
        txt.write_text(clip.get("say", clip["text"]), encoding="utf-8")
        subprocess.run([sys.executable, FTS, "--in", str(txt), "--out", str(raw), "--format", "wav", "--voice", voice],
                       check=True, timeout=300)
        af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
              "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,")
        if abs(tempo - 1) > 1e-6:
            af += f"atempo={tempo:.4f},"
        af += "loudnorm=I=-16:TP=-1.5:LRA=11"
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", str(raw), "-af", af, "-ar", "44100", "-b:a", "160k",
                        str(out / f"{clip['id']}.mp3")], check=True)
    return clip["id"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True, type=Path)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--durations", required=True, type=Path)
    ap.add_argument("--measure-only", action="store_true")
    ap.add_argument("--jobs", type=int, default=2)
    a = ap.parse_args()

    spec = json.loads(a.spec.read_text())
    voice, tempo = voice_of(spec), tempo_of(spec)
    a.out.mkdir(parents=True, exist_ok=True)
    manifest_path = a.out / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    clips = [c for s in spec["scenes"] for c in s["clips"]]
    h = lambda c: hashlib.sha1(f"fts|{voice}|{tempo:.4f}|{c.get('say', c['text'])}".encode()).hexdigest()[:12]
    todo = [] if a.measure_only else [
        c for c in clips if manifest.get(c["id"]) != h(c) or not (a.out / f"{c['id']}.mp3").exists()]
    print(f"voice={voice} tempo={tempo:.3f}: {len(todo)} of {len(clips)} clips to generate", flush=True)

    with ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:
        for cid in ex.map(lambda c: synth(c, voice, tempo, a.out), todo):
            manifest[cid] = h(next(c for c in todo if c["id"] == cid))
            manifest_path.write_text(json.dumps(manifest, indent=1) + "\n")  # save progress per clip
            print("  ok", cid, flush=True)

    durations = {c["id"]: duration(a.out / f"{c['id']}.mp3") for c in clips}
    a.durations.parent.mkdir(parents=True, exist_ok=True)
    a.durations.write_text(json.dumps(durations, indent=1) + "\n")
    total = sum(durations.values())
    print(f"speech {total:.1f}s = {total / 60:.2f} min")


if __name__ == "__main__":
    main()
