#!/usr/bin/env python3
"""VO draf untuk "Jangan Pernah Menjawab Ketukan Pintu Jam 3 Pagi" (suhuf-horor-ketukan).

Membaca src/suhuf-horor-ketukan/vo/script.json (blok t="vo"), lalu per klip:
  1. TTS mentah via FTS TTS (fts-tts, WAV) -> cache out/horor-ketukan/vo-raw/<id>.wav (hash teks+voice di manifest)
     ATAU rekaman manusia bila ada public/suhuf-horor-ketukan/vo-human/<id>.(wav|mp3) (menang atas TTS).
  2. Olahan ffmpeg sesuai "who" (karakter TTS: pitch/tempo rubberband; efek pintu/telepon/rekaman untuk semua sumber).
  3. Simpan public/suhuf-horor-ketukan/vo/<id>.mp3 + durasi ke src/suhuf-horor-ketukan/vo/durations.json.
Timeline Remotion membaca durations.json, jadi ganti suara = jalankan skrip ini lagi + render ulang.

Pakai (VPS):
  python3 scripts/gen-vo-horor.py [--only s4_17,s6_18] [--jobs 2] [--measure-only] [--force]
Butuh: ~/.local/bin/fts-tts (API key di ~/.config/fts-tts/api_key), ffmpeg dengan filter rubberband.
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

ROOT = Path(__file__).resolve().parent.parent
FFBIN = Path(os.path.expanduser("~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin"))
FFMPEG = os.environ.get("FFMPEG") or (str(FFBIN / "ffmpeg") if (FFBIN / "ffmpeg").exists() else "ffmpeg")
FFPROBE = os.environ.get("FFPROBE") or (str(FFBIN / "ffprobe") if (FFBIN / "ffprobe").exists() else "ffprobe")
FTS = os.environ.get("FTS_TTS_BIN") or shutil.which("fts-tts") or os.path.expanduser("~/.local/bin/fts-tts")

SCRIPT = ROOT / "src/suhuf-horor-ketukan/vo/script.json"
DURATIONS = ROOT / "src/suhuf-horor-ketukan/vo/durations.json"
OUT = ROOT / "public/suhuf-horor-ketukan/vo"
HUMAN = ROOT / "public/suhuf-horor-ketukan/vo-human"
RAW = ROOT / "out/horor-ketukan/vo-raw"


def st(n):  # semitone -> rasio
    return 2 ** (n / 12)


def rb(pitch=0.0, tempo=1.0, formant="preserved"):
    return f"rubberband=pitch={st(pitch):.4f}:tempo={tempo:.3f}:formant={formant}:pitchq=quality:window=standard"


TRIM = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,"
        "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse")
# Efek lingkungan (dipakai untuk TTS maupun rekaman manusia)
DOOR = ("highpass=f=80,lowshelf=f=200:g=4,equalizer=f=2500:t=q:w=1.2:g=2,"
        "agate=threshold=0.008:ratio=4:attack=0.5:release=120,"
        "acompressor=threshold=-24dB:ratio=5:attack=3:release=80")  # kering, dekat, tanpa napas
PHONE = "highpass=f=350,lowpass=f=3200,acompressor=threshold=-22dB:ratio=4,volume=-3dB"
REC = "highpass=f=300,lowpass=f=3600,acrusher=bits=10:mode=log:mix=0.08:aa=1,acompressor=threshold=-20dB:ratio=4"  # mic ponsel
GRIT = ("highpass=f=60,lowshelf=f=180:g=5,acrusher=bits=12:mode=log:mix=0.12:aa=1,"
        "acompressor=threshold=-26dB:ratio=6:attack=2:release=100")
ECHO = "aecho=0.7:0.6:260|520:0.35|0.18,lowpass=f=4000,volume=-2dB"
CLOSE = "lowshelf=f=160:g=3,equalizer=f=3000:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=3:attack=10:release=150"

# who -> (voice FTS, olahan karakter (hanya TTS), efek (semua sumber), gain akhir dB)
WHO = {
    "nar":            ("fachrio-original", rb(0, 0.92), "highpass=f=70," + CLOSE, 0),
    "nar_close":      ("fachrio-original", rb(0, 0.88), "highpass=f=60,lowshelf=f=140:g=5," + CLOSE, 0),
    "dimas":          ("fachrio-original", rb(0, 0.97), "highpass=f=70", 0),
    "dimas_whisper":  ("fachrio-original", rb(-0.5, 0.90), "highpass=f=200,lowpass=f=6000,acompressor=threshold=-24dB:ratio=6", -7),
    "dimas_panik":    ("fachrio-original", rb(1.0, 1.06), "highpass=f=90", 1),
    "dimas_fake":     ("fachrio-original", rb(-0.7, 0.90), DOOR, 0),
    "dimas_fake_rec": ("fachrio-original", rb(-0.7, 0.93), REC + ",volume=-5dB", 0),
    "ibu_door":       ("faza-original", rb(-1.5, 0.90), DOOR, 0),
    "ibu_tel":        ("faza-original", rb(-1.5, 0.92), PHONE, -1),
    "ibu_tel_small":  ("faza-original", rb(-1.5, 0.92), PHONE + ",volume=-9dB", 0),
    "ibu_rec":        ("faza-original", rb(-1.5, 0.88), REC + ",volume=-2dB", 0),
    "ibu_rec_jauh":   ("faza-original", rb(-1.5, 0.95), REC + ",volume=-7dB,afade=t=out:st=1.2:d=1.5", 0),
    "rian":           ("tegar-v2", rb(0.5, 1.03), "highpass=f=70", 0),
    "rian_door":      ("tegar-v2", rb(0.5, 1.03), DOOR, 0),
    "ratna":          ("faza-original", rb(-4.0, 0.88), "lowpass=f=6500,acompressor=threshold=-22dB:ratio=4", 0),
    "ratna_door":     ("faza-original", rb(-4.0, 0.88), "lowpass=f=6500," + DOOR, 0),
    "ratna_door_panik": ("faza-original", rb(-3.5, 1.02), "lowpass=f=6500," + DOOR, 1),
    "ratna_echo":     ("faza-original", rb(-4.0, 0.85), "lowpass=f=6500," + ECHO, -2),
    "berat":          ("faza-original", rb(-6, 0.85, "shifted"), GRIT, 0),
}


def run(args, **kw):
    subprocess.run([FFMPEG, "-v", "error", "-y", *args], check=True, **kw)


def duration(path: Path) -> float:
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return round(float(r.stdout.strip()), 3)


def vo_clips(script):
    return [b for s in script["scenes"] for b in s["blocks"] if b["t"] == "vo"]


def human_file(cid):
    for ext in ("wav", "mp3", "m4a", "flac"):
        p = HUMAN / f"{cid}.{ext}"
        if p.exists():
            return p
    return None


def raw_hash(clip, voice):
    return hashlib.sha1(f"fts|{voice}|{clip.get('say', clip['text'])}".encode()).hexdigest()[:12]


def synth_raw(clip, voice, dst: Path):
    with tempfile.TemporaryDirectory() as td:
        txt = Path(td) / "in.txt"
        txt.write_text(clip.get("say", clip["text"]), encoding="utf-8")
        subprocess.run([sys.executable, FTS, "--in", str(txt), "--out", str(dst), "--format", "wav", "--voice", voice],
                       check=True, timeout=300)


def process(clip, raw_manifest, force):
    cid, who = clip["id"], clip["who"]
    voice, char_fx, env_fx, gain = WHO[who]
    hp = human_file(cid)
    if hp is not None:
        src, chain, src_tag = hp, env_fx, f"human:{hp.name}"
    else:
        src = RAW / f"{cid}.wav"
        h = raw_hash(clip, voice)
        if force or raw_manifest.get(cid) != h or not src.exists():
            synth_raw(clip, voice, src)
            raw_manifest[cid] = h
        chain, src_tag = char_fx + "," + env_fx, f"tts:{voice}"
    af = TRIM + "," + chain + (f",volume={gain}dB" if gain else "") + ",loudnorm=I=-16:TP=-1.5:LRA=11"
    # loudnorm sendiri menaikkan sample rate ke 192k; paksa 44.1k mono di output
    run(["-i", str(src), "-af", af, "-ar", "44100", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "160k", str(OUT / f"{cid}.mp3")])
    return cid, src_tag


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="", help="daftar id dipisah koma")
    ap.add_argument("--jobs", type=int, default=2)
    ap.add_argument("--measure-only", action="store_true")
    ap.add_argument("--force", action="store_true", help="paksa TTS ulang (abaikan cache mentah)")
    a = ap.parse_args()

    script = json.loads(SCRIPT.read_text())
    clips = vo_clips(script)
    unknown = sorted({c["who"] for c in clips} - set(WHO))
    if unknown:
        sys.exit(f"who tidak dikenal: {unknown}")
    for d in (OUT, RAW, HUMAN):
        d.mkdir(parents=True, exist_ok=True)
    raw_manifest_path = RAW / "manifest.json"
    raw_manifest = json.loads(raw_manifest_path.read_text()) if raw_manifest_path.exists() else {}
    out_manifest_path = OUT / "manifest.json"
    out_manifest = json.loads(out_manifest_path.read_text()) if out_manifest_path.exists() else {}

    def out_hash(c):
        voice, char_fx, env_fx, gain = WHO[c["who"]]
        hp = human_file(c["id"])
        src = f"human|{hp.name}|{hp.stat().st_mtime_ns}" if hp else f"fts|{voice}|{c.get('say', c['text'])}"
        return hashlib.sha1(f"{src}|{char_fx if not hp else ''}|{env_fx}|{gain}|{TRIM}".encode()).hexdigest()[:12]

    only = {x for x in a.only.split(",") if x}
    todo = [] if a.measure_only else [
        c for c in clips if (not only or c["id"] in only)
        and (a.force or out_manifest.get(c["id"]) != out_hash(c) or not (OUT / f"{c['id']}.mp3").exists())]
    print(f"{len(todo)} dari {len(clips)} klip diproses", flush=True)

    with ThreadPoolExecutor(max_workers=max(1, a.jobs)) as ex:
        for cid, tag in ex.map(lambda c: process(c, raw_manifest, a.force), todo):
            out_manifest[cid] = out_hash(next(c for c in clips if c["id"] == cid))
            raw_manifest_path.write_text(json.dumps(raw_manifest, indent=1) + "\n")
            out_manifest_path.write_text(json.dumps(out_manifest, indent=1) + "\n")
            print("  ok", cid, tag, flush=True)

    durations = {}
    for c in clips:
        p = OUT / f"{c['id']}.mp3"
        if p.exists():
            durations[c["id"]] = duration(p)
    DURATIONS.write_text(json.dumps(durations, indent=1) + "\n")
    missing = [c["id"] for c in clips if c["id"] not in durations]
    total = sum(durations.values())
    print(f"bicara {total:.1f}s = {total / 60:.2f} menit; {len(durations)} klip; hilang: {missing or '-'}")


if __name__ == "__main__":
    main()
