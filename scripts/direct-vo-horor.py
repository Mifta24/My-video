#!/usr/bin/env python3
"""VO "disutradarai" untuk suhuf-horor-ketukan (pengganti gen-vo-horor.py untuk suara emosional).

FTS TTS tidak punya kontrol emosi (hanya input/voice/format), jadi "akting" dibuat di sini:
  1. Tiap klip dipecah per frasa (karakter: vo/direction.json; narasi: per kalimat otomatis + override).
  2. Tiap frasa di-TTS beberapa kali (takes). Hasil FTS bervariasi tiap panggilan, jadi dipilih take yang
     kata-katanya benar (STT faster-whisper) dan intonasinya paling hidup (rentang pitch + dinamika).
  3. Frasa disetel sendiri-sendiri (pitch/tempo/gain), dirangkai dengan jeda dramatis, lalu diberi gaya
     (scream/whisper/shaky/ghost/demon) + efek lingkungan dari tabel WHO di gen-vo-horor.py.
  4. Tiap klip jadi dicek STT; hasil + skor ditulis ke out/horor-ketukan/vo-direct/report.json.
  5. Tulis public/suhuf-horor-ketukan/vo/<id>.mp3 dan vo/durations.json (timeline ikut otomatis).
Rekaman manusia di public/suhuf-horor-ketukan/vo-human/<id>.* tetap menang (diproses gen-vo-horor.py).

Pakai (python dengan numpy + faster_whisper, mis. ~/projects/autoshortgenAI/.venv/bin/python):
  HF_HUB_OFFLINE=1 python scripts/direct-vo-horor.py [--only s6_11,s4_17] [--fetch-only] [--no-stt] [--force]
Butuh: ~/.local/bin/fts-tts, ffmpeg dengan rubberband/asoftclip.
"""
import argparse
import difflib
import hashlib
import importlib.util
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("genvo", ROOT / "scripts/gen-vo-horor.py")
G = importlib.util.module_from_spec(spec)
spec.loader.exec_module(G)

DIRECTION = ROOT / "src/suhuf-horor-ketukan/vo/direction.json"
TAKES = ROOT / "out/horor-ketukan/vo-takes"
WORK = ROOT / "out/horor-ketukan/vo-direct"
SFX = ROOT / "public/suhuf-horor-ketukan/sfx-cc0"
VERSION = "d2"

NAR_WHO = {"nar", "nar_close"}
DEF_TAKES_CHAR, DEF_TAKES_NAR = 3, 1
DEF_GAP_NAR = 0.4


# ---------- util ----------
def sh(args, **kw):
    return subprocess.run([G.FFMPEG, "-v", "error", "-y", *args], check=True, **kw)


def load16(path):
    raw = subprocess.run([G.FFMPEG, "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def norm_words(t):
    t = t.lower().replace("«", " ").replace("»", " ")
    t = re.sub(r"[^a-z0-9\s-]", " ", t)
    t = re.sub(r"(.)\1+", r"\1", t)  # dimaaas -> dimas, ssst -> st
    t = t.replace("-", " ").replace("di ", "di")  # "di rumah" == "dirumah"
    return re.sub(r"\s+", "", t)


def similar(a, b):
    a, b = norm_words(a), norm_words(b)
    return difflib.SequenceMatcher(None, a, b).ratio() if a and b else 0.0


def base_rb(char_fx):
    """Ambil pitch (semitone), tempo, formant dari string rubberband di tabel WHO."""
    p = float(re.search(r"pitch=([\d.]+)", char_fx).group(1))
    t = float(re.search(r"tempo=([\d.]+)", char_fx).group(1))
    f = re.search(r"formant=(\w+)", char_fx).group(1)
    return 12 * math.log2(p), t, f


def f0_track(a, sr=16000):
    fr, hop = int(0.04 * sr), int(0.01 * sr)
    out, rms = [], []
    for i in range(0, len(a) - fr, hop):
        x = a[i:i + fr]
        r = float(np.sqrt((x ** 2).mean()))
        rms.append(r)
        if r < 0.02:
            continue
        x = x - x.mean()
        c = np.correlate(x, x, "full")[fr - 1:]
        lo, hi = int(sr / 450), int(sr / 70)
        k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > 0.4 * c[0]:
            out.append(sr / k)
    return np.array(out), np.array(rms)


def expressiveness(path, style):
    a = load16(path)
    f0, rms = f0_track(a)
    if len(f0) < 5:
        return 0.0, 0.0
    st = 12 * np.log2(f0 / 100.0)
    rng = float(np.percentile(st, 90) - np.percentile(st, 10))
    voiced = rms[rms > 0.02]
    dyn = float(np.std(20 * np.log10(voiced + 1e-6))) if len(voiced) > 3 else 0.0
    score = rng + 0.3 * dyn
    if style == "scream":
        score += 0.6 * float(np.median(st)) + 2.0 * float(voiced.max() if len(voiced) else 0)
    return round(score, 2), round(len(a) / 16000, 2)


_model = None


def stt(path):
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        _model = WhisperModel("small", device="cpu", compute_type="int8")
    seg, _ = _model.transcribe(load16(path), language="id", beam_size=5, condition_on_previous_text=False)
    return " ".join(s.text.strip() for s in seg)


# ---------- rencana frasa ----------
def split_sentences(text):
    parts = []
    for chunk in re.split(r"\.\.\.\s*", text):
        sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", chunk) if s.strip()]
        for j, s in enumerate(sents):
            parts.append([s, {"g_ell": j == len(sents) - 1}])
    if parts:
        parts[-1][1]["g_ell"] = False
    return parts


def plan(clip, direction):
    cid, who = clip["id"], clip["who"]
    text = clip.get("say", clip["text"])
    if who in NAR_WHO:
        ov = direction["nar"].get(cid, {})
        phs = []
        sents = split_sentences(text)
        for j, (s, meta) in enumerate(sents):
            o = {"t": ov.get("t", 1.0), "p": ov.get("p", 0.0), "takes": ov.get("takes", DEF_TAKES_NAR),
                 "g": 0.6 if meta["g_ell"] else ov.get("g", DEF_GAP_NAR)}
            # intonasi narasi: tanya naik; kalimat terakhir klip turun (bercerita, bukan membaca daftar)
            if s.rstrip().endswith("?"):
                o["c"] = ["rise", 2.0]
            elif j == len(sents) - 1:
                o["c"] = ov.get("c", ["fall", -1.2])
            if ov.get("tr"):
                o["tr"] = ov["tr"]
            phs.append([s, o])
        return {"style": "none", "ph": phs}
    d = direction["clips"].get(cid)
    if d is None:
        return {"style": "none", "ph": [[s, {"g": 0.35}] for s, _ in split_sentences(text)]}
    return d


def take_path(voice, say, k):
    h = hashlib.sha1(f"fts|{voice}|{say}".encode()).hexdigest()[:12]
    return TAKES / f"{h}_{k}.wav"


def fetch(voice, say, k, clip=None):
    dst = take_path(voice, say, k)
    if dst.exists() and dst.stat().st_size > 2000:
        return dst
    # take 0 dari cache lama vo-raw bila teksnya sama persis (hemat kuota server)
    if k == 0 and clip is not None and say == clip.get("say", clip["text"]):
        old = G.RAW / f"{clip['id']}.wav"
        if old.exists():
            dst.write_bytes(old.read_bytes())
            return dst
    with tempfile.TemporaryDirectory() as td:
        txt = Path(td) / "in.txt"
        txt.write_text(say, encoding="utf-8")
        for attempt in range(3):
            r = subprocess.run([sys.executable, G.FTS, "--in", str(txt), "--out", str(dst), "--format", "wav", "--voice", voice],
                               timeout=300, capture_output=True, text=True)
            if r.returncode == 0 and dst.exists():
                return dst
        raise RuntimeError(f"TTS gagal: {say!r}: {r.stderr[-300:]}")


# ---------- gaya ----------
def rb(p, t, formant="preserved"):
    return f"rubberband=pitch={2 ** (p / 12):.4f}:tempo={t:.3f}:formant={formant}:pitchq=quality:window=standard"


SCREAM = ("lowpass=f=6500,volume=5dB,asoftclip=type=tanh:param=0.9,equalizer=f=1800:t=q:w=1:g=4,"
          "acompressor=threshold=-18dB:ratio=6:attack=1:release=60")
SHAKY = "vibrato=f=5.5:d=0.04,tremolo=f=6:d=0.1"
DEMON_SETS = [  # dicoba berurutan sampai STT lolos (berat -> lebih ringan)
    dict(p=-6, sub=0.6, echo=True),
    dict(p=-6, sub=0.5, echo=False),
    dict(p=-5, sub=0.45, echo=False),
]


def demon_chain(ds):
    echo = "aecho=0.8:0.5:90|230:0.22|0.14," if ds["echo"] else ""
    return (f"asplit=2[da][db];[da]{rb(ds['p'], 0.9, 'shifted')}[da1];"
            f"[db]{rb(-12, 0.9, 'shifted')},lowpass=f=1200,volume={ds['sub']}[db1];"
            f"[da1][db1]amix=2:normalize=0,highpass=f=50,lowshelf=f=140:g=5,volume=3dB,asoftclip=type=atan:param=0.8,"
            f"{echo}acompressor=threshold=-20dB:ratio=4:attack=5:release=120")


# ---------- kontur intonasi (pitch bergerak di dalam frasa, via asendcmd -> rubberband) ----------
def contour_st(kind, n, u):
    """offset semitone pada posisi relatif u (0..1) di frasa."""
    if kind == "rise":    # tanya / memelas: naik di ujung
        return 0.0 if u < 0.5 else n * ((u - 0.5) / 0.5) ** 1.4
    if kind == "fall":    # tegas / final / mengancam: turun di ujung (n negatif)
        return 0.0 if u < 0.55 else n * ((u - 0.55) / 0.45)
    if kind == "arc":     # memanggil / ramah / sing-song
        return n * math.sin(math.pi * u)
    if kind == "start":   # tekanan di awal (seruan), lalu turun
        return n * (1 - u) ** 2
    if kind == "crack":   # suara pecah/hampir menangis: lonjakan singkat + sedikit naik di ujung
        return (n if 0.62 <= u <= 0.76 else 0.0) + (0.4 * n * (u - 0.5) / 0.5 if u > 0.5 else 0.0)
    raise ValueError(kind)


def contour_cmds(c, dur, base_st, idx, step=0.03):
    kinds = c if isinstance(c[0], list) else [c]
    out, t = [], 0.0
    while t <= dur + step:
        u = min(1.0, t / max(dur, 0.05))
        st = base_st + sum(contour_st(k[0], k[1], u) for k in kinds)
        out.append(f"{t:.2f} rubberband@r{idx} pitch {2 ** (st / 12):.4f}")
        t += step
    return ";".join(out)


def trimmed(wav):
    """Take mentah -> versi tanpa hening (cache), supaya waktu kontur = waktu bicara."""
    dst = TAKES / "trim" / wav.name
    if not dst.exists() or dst.stat().st_mtime < wav.stat().st_mtime:
        dst.parent.mkdir(parents=True, exist_ok=True)
        sh(["-i", str(wav), "-af", G.TRIM, "-ar", "24000", "-ac", "1", str(dst)])
    return dst


def offset_for(cid, length, span=34.0):
    return (int(hashlib.sha1(cid.encode()).hexdigest()[:6], 16) % int(span * 10)) / 10.0


def render_clip(clip, pl, chosen, dst, demon_idx=0):
    """chosen: list of (wav, opts). Rangkai frasa + gaya + lingkungan -> dst (mp3)."""
    cid, who = clip["id"], clip["who"]
    voice, char_fx, env_fx, gain = G.WHO[who]
    bp, bt, bf = base_rb(char_fx)
    style = pl.get("style", "none")
    ins, fc, labels = [], [], []
    breaths = []  # (posisi frasa, file napas) -> disisipkan sebelum frasa
    for i, (wav, o) in enumerate(chosen):
        tw = trimmed(wav)
        ins += ["-i", str(tw)]
        if style == "demon":
            p0, t0, f0 = 0.0, o.get("t", 1.0), "preserved"  # pitch demon diatur di demon_chain
        elif "abs" in o:
            p0, t0, f0 = o["abs"][0], o["abs"][1], bf
        else:
            p0, t0, f0 = bp + o.get("p", 0.0), bt * o.get("t", 1.0), bf
        pre = o.get("pre", 0.0)
        gap = o.get("g", 0.0) if i < len(chosen) - 1 else 0.0
        if o.get("c"):
            cmds = contour_cmds(o["c"], G.duration(tw), p0, i)
            chain = f"[{i}]asendcmd=c='{cmds}',{rb(p0, t0, f0).replace('rubberband=', f'rubberband@r{i}=')}"
        else:
            chain = f"[{i}]{rb(p0, t0, f0)}"
        if o.get("tr"):  # getar suara (takut/menangis) per frasa
            chain += f",vibrato=f=6:d={o['tr']},aformat=sample_fmts=s16"  # s16: tanpa ini libmp3lame gagal (ENOMEM) setelah loudnorm
        if o.get("br"):
            breaths.append((i, o["br"], o.get("brv", -6)))
        if o.get("v"):
            chain += f",volume={o['v']}dB"
        if pre:
            chain += f",adelay={int(pre * 1000)}:all=1"
        if gap:
            chain += f",apad=pad_dur={gap}"
        chain += ",aresample=44100,aformat=channel_layouts=mono"
        fc.append(chain + f"[p{i}]")
        labels.append(f"[p{i}]")
    n = len(chosen)
    for j, (i, name, vol) in enumerate(breaths):
        ins += ["-i", str(SFX / f"{name}.mp3")]
        fc.append(f"[{n + j}]volume={vol}dB,apad=pad_dur=0.08,aresample=44100,aformat=channel_layouts=mono[br{j}]")
        labels.insert(labels.index(f"[p{i}]"), f"[br{j}]")
    n += len(breaths)
    fc.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1[cat]")
    if "afade=t=out" in env_fx:  # fade "menjauh" di tabel WHO dirancang untuk klip pendek: geser ke ujung klip
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td) / "cat.wav"
            sh([*ins, "-filter_complex", ";".join(fc), "-map", "[cat]", str(tmp)])
            total = G.duration(tmp)
        env_fx = re.sub(r"afade=t=out:st=[\d.]+:d=([\d.]+)",
                        lambda m: f"afade=t=out:st={max(0.5, total - float(m.group(1)) - 0.1):.2f}:d={m.group(1)}", env_fx)
    if style == "demon":
        ds = DEMON_SETS[demon_idx]
        ins += ["-i", str(SFX / "hit.mp3"), "-i", str(SFX / "sub.mp3"), "-ss", str(offset_for(cid, 40)), "-i", str(SFX / "whisper.mp3")]
        fc.append(f"[cat]{demon_chain(ds)},adelay=120:all=1,apad=pad_dur=1.6,loudnorm=I=-15[dem]")
        fc.append(f"[{n}]atrim=0:3.2,volume=-4dB,afade=t=out:st=2.4:d=0.8,aresample=44100,aformat=channel_layouts=mono[hit]")
        fc.append(f"[{n + 1}]atrim=0:3.5,volume=-8dB,afade=t=out:st=2.5:d=1,aresample=44100,aformat=channel_layouts=mono[sub]")
        fc.append(f"[{n + 2}]atrim=0:4,highpass=f=400,volume=-17dB,afade=t=in:d=0.4,afade=t=out:st=3:d=1,aresample=44100,aformat=channel_layouts=mono[wh]")
        fc.append("[dem][hit][sub][wh]amix=4:normalize=0:duration=first,alimiter=limit=0.9,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
    else:
        sty = {"scream": SCREAM + ",", "shaky": SHAKY + ",", "whisper": "", "ghost": "", "none": ""}[style]
        cur = f"[cat]{sty}{env_fx}" + (f",volume={gain}dB" if gain else "")
        if style == "whisper":
            ins += ["-f", "lavfi", "-t", "30", "-i", "anoisesrc=c=pink:a=0.5"]
            fc.append(cur + ",asplit=2[v][env]")
            fc.append(f"[{n}]highpass=f=1500,lowpass=f=7000,volume=0.05,aresample=44100[nz];[nz][env]sidechaingate=threshold=0.02:ratio=8:attack=5:release=80[nb]")
            fc.append("[v][nb]amix=2:normalize=0:duration=first,tremolo=f=7:d=0.12,loudnorm=I=-16:TP=-1.5:LRA=11[out]")
        elif style == "ghost":
            ins += ["-ss", str(offset_for(cid, 40)), "-i", str(SFX / "whisper.mp3")]
            fc.append(cur + ",apad=pad_dur=0.35,loudnorm=I=-16:TP=-1.5:LRA=11[v]")
            fc.append(f"[{n}]highpass=f=400,volume=-15dB,afade=t=in:d=0.5,aresample=44100,aformat=channel_layouts=mono[w]")
            fc.append("[v][w]amix=2:normalize=0:duration=first,alimiter=limit=0.92[out]")
        else:
            fc.append(cur + ",loudnorm=I=-16:TP=-1.5:LRA=11[out]")
    sh([*ins, "-filter_complex", ";".join(fc), "-map", "[out]", "-ar", "44100", "-ac", "1",
        "-c:a", "libmp3lame", "-b:a", "160k", str(dst)])


# ---------- main ----------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    ap.add_argument("--fetch-only", action="store_true")
    ap.add_argument("--no-stt", action="store_true")
    ap.add_argument("--force", action="store_true", help="olah ulang walau hash sama (take tetap dari cache)")
    ap.add_argument("--out", default=str(G.OUT), help="folder mp3 (default public/.../vo)")
    a = ap.parse_args()

    direction = json.loads(DIRECTION.read_text())
    clips = G.vo_clips(json.loads(G.SCRIPT.read_text()))
    only = {x for x in a.only.split(",") if x}
    out_dir = Path(a.out)
    for d in (TAKES, WORK, out_dir):
        d.mkdir(parents=True, exist_ok=True)
    rep_path = WORK / "report.json"
    report = json.loads(rep_path.read_text()) if rep_path.exists() else {}
    man_path = WORK / "manifest.json"
    manifest = json.loads(man_path.read_text()) if man_path.exists() else {}

    todo = [c for c in clips if (not only or c["id"] in only) and G.human_file(c["id"]) is None]
    plans = {c["id"]: plan(c, direction) for c in todo}

    # 1) ambil semua take (terikat kuota server ~12 req/menit; wrapper fts-tts mengatur jeda)
    need = [(c, s, o) for c in todo for s, o in plans[c["id"]]["ph"]]
    total = sum(o.get("takes", DEF_TAKES_CHAR) for _, _, o in need)
    print(f"{len(todo)} klip, {len(need)} frasa, {total} take", flush=True)
    done = 0
    for c, s, o in need:
        voice = G.WHO[c["who"]][0]
        for k in range(o.get("takes", DEF_TAKES_CHAR)):
            fetch(voice, s, k, c)
            done += 1
        print(f"  take {done}/{total} {c['id']} {s[:40]!r}", flush=True)
    if a.fetch_only:
        return

    # 2) pilih take + rangkai + cek
    for c in todo:
        cid, voice = c["id"], G.WHO[c["who"]][0]
        pl = plans[cid]
        h = hashlib.sha1(json.dumps([VERSION, pl, G.WHO[c["who"]], c["text"], G.TRIM], sort_keys=True).encode()).hexdigest()[:12]
        dst = out_dir / f"{cid}.mp3"
        if not a.force and manifest.get(cid) == h and dst.exists() and out_dir == G.OUT:
            continue
        chosen, picks = [], []
        for s, o in pl["ph"]:
            n = o.get("takes", DEF_TAKES_CHAR)
            cands = []
            for k in range(n):
                p = take_path(voice, s, k)
                sc, dur = expressiveness(p, pl.get("style", "none"))
                sim = 1.0 if (n == 1 or a.no_stt) else similar(stt(p), s)
                cands.append((sim, sc, dur, k, p))
            if n > 1:
                med = float(np.median([x[2] for x in cands]))
                ok = [x for x in cands if x[0] >= 0.75 and x[2] <= med * 1.6] or [max(cands, key=lambda x: x[0])]
                best = max(ok, key=lambda x: x[1])
            else:
                best = cands[0]
            chosen.append((best[4], o))
            picks.append({"say": s, "take": best[3], "sim": round(best[0], 2), "expr": best[1],
                          "all": [(x[3], round(x[0], 2), x[1]) for x in cands]})
        tries = range(len(DEMON_SETS)) if pl.get("style") == "demon" else [0]
        heard, sim = "", 1.0
        for di in tries:
            render_clip(c, pl, chosen, dst, di)
            if a.no_stt:
                break
            heard = stt(dst)
            sim = similar(heard, c["text"])
            if sim >= 0.7:
                break
        report[cid] = {"who": c["who"], "style": pl.get("style", "none"), "text": c["text"], "heard": heard,
                       "sim": round(sim, 2), "dur": G.duration(dst), "picks": picks}
        if out_dir == G.OUT:  # uji ke folder lain tidak boleh menandai klip public sebagai "sudah"
            manifest[cid] = h
        rep_path.write_text(json.dumps(report, indent=1, ensure_ascii=False) + "\n")
        man_path.write_text(json.dumps(manifest, indent=1) + "\n")
        flag = "" if sim >= 0.7 else "  <-- CEK"
        print(f"  ok {cid} {c['who']} {report[cid]['dur']}s sim={sim:.2f} | {heard}{flag}", flush=True)

    if out_dir == G.OUT:
        durations = {c["id"]: G.duration(G.OUT / f"{c['id']}.mp3") for c in clips if (G.OUT / f"{c['id']}.mp3").exists()}
        G.DURATIONS.write_text(json.dumps(durations, indent=1) + "\n")
        tot = sum(durations.values())
        print(f"bicara {tot:.1f}s = {tot / 60:.2f} menit; {len(durations)} klip")


if __name__ == "__main__":
    main()
