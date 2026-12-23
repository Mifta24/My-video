#!/usr/bin/env python3
"""SFX + musik latar Suhuf #04 (Kereta Mati Lampu, Shorts 14-S). Python murni, deterministik, bebas lisensi.

Output: public/suhuf-kereta-mati-lampu/sfx/*.mp3
Run: FFMPEG=/path/ffmpeg python3 scripts/gen-sfx-kereta-mati-lampu.py
"""
import math
import os
import random
import struct
import subprocess
import tempfile
import wave

SR = 22050
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "suhuf-kereta-mati-lampu", "sfx")
FFMPEG = os.environ.get("FFMPEG") or "ffmpeg"
rnd = random.Random(1946)
TAU = 2 * math.pi


def buf(sec):
    return [0.0] * int(SR * sec)


def add(dst, src, at, gain=1.0, wrap=False):
    i = int(at * SR)
    n = len(dst)
    for k, v in enumerate(src):
        j = i + k
        if j >= n:
            if not wrap:
                break
            j -= n
            if j >= n:
                break
        dst[j] += v * gain


def lp(xs, a):
    y, out = 0.0, []
    for x in xs:
        y += a * (x - y)
        out.append(y)
    return out


def hp(xs, a):
    lo = lp(xs, a)
    return [x - l for x, l in zip(xs, lo)]


def noise(n):
    return [rnd.uniform(-1, 1) for _ in range(n)]


def env_ad(n, att, dec):
    out = []
    for k in range(n):
        t = k / SR
        out.append(min(1.0, t / att) * math.exp(-t * dec) if att > 0 else math.exp(-t * dec))
    return out


def write(name, x, peak=0.7):
    m = max(1e-9, max(abs(v) for v in x))
    x = [v / m * peak for v in x]
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        path = tmp.name
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v)) * 32767)) for v in x))
    os.makedirs(OUT, exist_ok=True)
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", path, "-ar", "44100", "-b:a", "160k", os.path.join(OUT, f"{name}.mp3")], check=True)
    os.unlink(path)
    print(f"{name}: {len(x) / SR:.2f}s")


# ---------- suasana ----------
def crickets():
    # dua jangkrik: denyut 4,4 / 4,9 kHz, 3-4 denyut per kicau, ulang ~0,55 dtk. 4 dtk, loop mulus.
    out = buf(4.0)
    for f0, start, per, gain in ((4400, 0.0, 0.55, 1.0), (4900, 0.27, 0.62, 0.7)):
        t0 = start
        while t0 < 4.0:
            pulses = rnd.choice((3, 4))
            for p in range(pulses):
                n = int(SR * 0.022)
                chirp = [math.sin(TAU * f0 * k / SR) * math.sin(math.pi * k / n) for k in range(n)]
                add(out, chirp, t0 + p * 0.034, gain, wrap=True)
            t0 += per + rnd.uniform(-0.04, 0.04)
    return out


def whistle(sec, far=True):
    # peluit uap: tiga nada (akor) dengan vibrato pelan + hembusan. Versi "jauh" dilowpass.
    n = int(SR * sec)
    out = []
    ph = [0.0, 0.0, 0.0]
    fs = (523.0, 659.0, 784.0)
    breath = lp(noise(n), 0.25)
    for k in range(n):
        t = k / SR
        e = min(1.0, t / 0.09) * min(1.0, (sec - t) / 0.35)
        vib = 1 + 0.006 * math.sin(TAU * 5.5 * t)
        s = 0.0
        for i, f in enumerate(fs):
            ph[i] += TAU * f * vib / SR
            s += math.sin(ph[i]) * (1.0, 0.8, 0.6)[i]
        s += breath[k] * 0.9
        out.append(s * e)
    return lp(out, 0.18) if far else lp(out, 0.5)


def rumble():
    n = int(SR * 2.4)
    x = lp(lp(noise(n), 0.02), 0.03)
    return [v * math.sin(math.pi * k / n) ** 1.5 * (0.7 + 0.3 * math.sin(TAU * 1.3 * k / SR)) for k, v in enumerate(x)]


def rub():
    # kain mengelap: 4 sapuan bolak-balik (noise band)
    out = buf(1.7)
    for i in range(4):
        n = int(SR * 0.32)
        x = hp(lp(noise(n), 0.35), 0.08)
        sw = [v * math.sin(math.pi * k / n) ** 2 for k, v in enumerate(x)]
        add(out, sw, 0.05 + i * 0.4, 1.0 if i % 2 == 0 else 0.75)
    return out


def tring():
    n = int(SR * 0.9)
    return [sum(a * math.sin(TAU * f * k / SR) for f, a in ((2093, 1.0), (3136, 0.5), (4186, 0.3))) * math.exp(-(k / SR) * 5.5) * min(1, k / 60) for k in range(n)]


def steps():
    out = buf(0.95)
    for i in range(4):
        n = int(SR * 0.09)
        st = [(math.sin(TAU * (160 + 40 * (i % 2)) * k / SR) * 0.9 + rnd.uniform(-1, 1) * 0.35 * math.exp(-(k / SR) * 90)) * math.exp(-(k / SR) * 38) for k in range(n)]
        add(out, st, 0.03 + i * 0.21, 1.0 - 0.1 * i)
    return out


def tak():
    n = int(SR * 0.16)
    return [(math.sin(TAU * 820 * k / SR) * 0.8 + math.sin(TAU * 1340 * k / SR) * 0.4 + rnd.uniform(-1, 1) * 0.6 * math.exp(-(k / SR) * 200)) * math.exp(-(k / SR) * 32) for k in range(n)]


def click():
    out = buf(0.2)
    for at, f in ((0.0, 2600), (0.055, 1900)):
        n = int(SR * 0.03)
        c = [(rnd.uniform(-1, 1) * math.exp(-(k / SR) * 400) + math.sin(TAU * f * k / SR) * 0.6) * math.exp(-(k / SR) * 120) for k in range(n)]
        add(out, c, at)
    return out


def clack():
    # "tek-tek" roda: pasangan ketukan tiap 0,75 dtk, 3 dtk loop mulus
    out = buf(3.0)
    for i in range(4):
        for j, dt in enumerate((0.0, 0.16)):
            n = int(SR * 0.12)
            c = [(math.sin(TAU * 110 * k / SR) * 0.9 + math.sin(TAU * 1800 * k / SR) * 0.25 * math.exp(-(k / SR) * 80) + rnd.uniform(-1, 1) * 0.3 * math.exp(-(k / SR) * 150)) * math.exp(-(k / SR) * 30) for k in range(n)]
            add(out, c, i * 0.75 + dt, 0.9 if j == 0 else 0.7, wrap=True)
    return out


def birds():
    out = buf(2.6)
    t0 = 0.05
    while t0 < 2.3:
        notes = rnd.choice((2, 3, 4))
        for p in range(notes):
            n = int(SR * rnd.uniform(0.05, 0.09))
            f1 = rnd.uniform(2600, 3400)
            f2 = f1 * rnd.uniform(1.15, 1.4)
            ph = 0.0
            ch = []
            for k in range(n):
                f = f1 + (f2 - f1) * (k / n)
                ph += TAU * f / SR
                ch.append(math.sin(ph) * math.sin(math.pi * k / n))
            add(out, ch, t0 + p * 0.1, rnd.uniform(0.6, 1.0))
        t0 += rnd.uniform(0.35, 0.6)
    return out


def ticktock():
    out = buf(1.05)
    for i, f in enumerate((2100, 1400, 2100)):
        n = int(SR * 0.05)
        c = [(math.sin(TAU * f * k / SR) + rnd.uniform(-1, 1) * 0.4 * math.exp(-(k / SR) * 300)) * math.exp(-(k / SR) * 90) for k in range(n)]
        add(out, c, 0.02 + i * 0.33)
    return out


def crack():
    # "kretek" es: letupan tajam acak
    out = buf(0.55)
    t0 = 0.0
    while t0 < 0.42:
        n = int(SR * rnd.uniform(0.004, 0.012))
        c = hp([rnd.uniform(-1, 1) * (1 - k / n) for k in range(n)], 0.5)
        add(out, c, t0, rnd.uniform(0.4, 1.0))
        t0 += rnd.uniform(0.015, 0.06)
    return out


def drip():
    out = buf(0.8)
    for at in (0.0, 0.42):
        n = int(SR * 0.16)
        ph = 0.0
        d = []
        for k in range(n):
            t = k / SR
            f = 900 + 1500 * (1 - math.exp(-t * 40))
            ph += TAU * f / SR
            d.append(math.sin(ph) * math.exp(-t * 26))
        add(out, d, at, 1.0 if at == 0 else 0.7)
    return out


def thud():
    n = int(SR * 0.3)
    return [(math.sin(TAU * (70 + 60 * math.exp(-(k / SR) * 25)) * k / SR) + rnd.uniform(-1, 1) * 0.25 * math.exp(-(k / SR) * 120)) * math.exp(-(k / SR) * 14) for k in range(n)]


def fan():
    # dengung kipas: 100 Hz + harmonik + desir angin, 3 dtk loop mulus
    n = int(SR * 3.0)
    air = lp(noise(n), 0.12)
    return [(0.35 * math.sin(TAU * 100 * k / SR) + 0.15 * math.sin(TAU * 200 * k / SR) + 0.08 * math.sin(TAU * 300 * k / SR)) * (0.85 + 0.15 * math.sin(TAU * 4 * k / SR)) + air[k] * 0.9 for k in range(n)]


def sigh():
    # "ahh" lega kecil: hembusan napas dengan dua formant (perkiraan vokal "a")
    n = int(SR * 0.75)
    x = noise(n)
    out = []
    y1 = y2 = z1 = z2 = 0.0
    for k in range(n):
        t = k / SR
        # dua resonator sederhana ~800 Hz dan ~1200 Hz
        w1 = TAU * 800 / SR
        w2 = TAU * 1200 / SR
        r = 0.985
        a1 = 2 * r * math.cos(w1)
        a2 = 2 * r * math.cos(w2)
        v1 = x[k] + a1 * y1 - r * r * y2
        y2, y1 = y1, v1
        v2 = x[k] + a2 * z1 - r * r * z2
        z2, z1 = z1, v2
        e = min(1.0, t / 0.08) * math.exp(-t * 3.2)
        voiced = 0.25 * math.sin(TAU * (170 - 30 * t) * t)
        out.append((v1 * 0.6 + v2 * 0.4) * 0.02 * e + voiced * e)
    return out


def chime():
    # nada logo pendek: dua lonceng naik
    out = buf(1.3)
    for at, f in ((0.0, 784.0), (0.16, 1175.0)):
        n = int(SR * 1.0)
        note = [(math.sin(TAU * f * k / SR) + 0.3 * math.sin(TAU * 2 * f * k / SR)) * math.exp(-(k / SR) * 4.0) * min(1, (k / SR) / 0.004) for k in range(n)]
        add(out, note, at)
    return out


def paper():
    n = int(SR * 0.5)
    x = hp(noise(n), 0.15)
    return [v * (math.exp(-(((k / SR) - 0.08) / 0.05) ** 2) + 0.6 * math.exp(-(((k / SR) - 0.25) / 0.09) ** 2)) for k, v in enumerate(x)]


def swoosh():
    n = int(SR * 0.5)
    x = noise(n)
    out = []
    y = 0.0
    for k in range(n):
        a = 0.05 + 0.35 * math.sin(math.pi * k / n)
        y += a * (x[k] - y)
        out.append(y * math.sin(math.pi * k / n) ** 2)
    return out


def popsfx():
    n = int(SR * 0.16)
    ph = 0.0
    out = []
    for k in range(n):
        t = k / SR
        ph += TAU * (380 + 700 * math.exp(-t * 30)) / SR
        out.append(math.sin(ph) * math.exp(-t * 28))
    return out


def ding():
    n = int(SR * 1.0)
    return [(math.sin(TAU * 1318.5 * k / SR) + 0.35 * math.sin(TAU * 2637 * k / SR)) * math.exp(-(k / SR) * 4.5) * min(1, k / 40) for k in range(n)]


def kids():
    # riuh pengunjung kecil: banyak "celoteh" pendek bernada naik-turun (tanpa kata)
    out = buf(2.2)
    t0 = 0.0
    while t0 < 1.9:
        n = int(SR * rnd.uniform(0.08, 0.16))
        f0 = rnd.uniform(300, 480)
        ph = 0.0
        ch = []
        for k in range(n):
            f = f0 * (1 + 0.25 * math.sin(math.pi * k / n))
            ph += TAU * f / SR
            s = math.sin(ph) + 0.4 * math.sin(2 * ph) + 0.2 * math.sin(3 * ph)
            ch.append(s * math.sin(math.pi * k / n))
        add(out, lp(ch, 0.4), t0, rnd.uniform(0.3, 0.7))
        t0 += rnd.uniform(0.05, 0.14)
    return [v * min(1, k / (SR * 0.2)) * min(1, (len(out) - k) / (SR * 0.4)) for k, v in enumerate(out)]


# ---------- musik ----------
def pluck(freq, dur, amp=1.0, bright=0.3, dec=7.0):
    n = int(SR * dur)
    return [(math.sin(TAU * freq * k / SR) + bright * math.sin(2 * TAU * freq * k / SR) * math.exp(-(k / SR) * 14)) * math.exp(-(k / SR) * dec) * min(1.0, (k / SR) / 0.004) * amp for k in range(n)]


def bass_note(freq, dur, amp=1.0):
    n = int(SR * dur)
    return [math.sin(TAU * freq * (k / SR)) * math.exp(-(k / SR) * 3.0) * min(1, (k / SR) / 0.01) * amp for k in range(n)]


def pad(freqs, dur, amp):
    n = int(SR * dur)
    return [sum(math.sin(TAU * f * k / SR) for f in freqs) / len(freqs) * math.sin(math.pi * k / n) * amp for k in range(n)]


BAR = 2.4  # 100 bpm, 4/4
BARS = 10  # 24 dtk, loop mulus


def bed(kind):
    # misteri-ceria: D dorian (Dm - C - G - Dm), pizzicato + lonceng jarang.
    # ceria: D mayor (D - G - A - D) dengan pola yang sama -> bisa disilang-pudar tanpa lompat tempo.
    if kind == "misteri":
        chords = [([293.66, 349.23, 440.0], 146.83), ([261.63, 329.63, 392.0], 130.81), ([196.0, 246.94, 293.66], 98.0), ([293.66, 349.23, 440.0], 146.83), ([233.08, 293.66, 349.23], 116.54)]
        prog = [0, 1, 2, 0, 0, 1, 4, 1, 2, 0]
        bell = [587.33, 659.25, 698.46, 880.0, 987.77]
    else:
        chords = [([293.66, 369.99, 440.0], 146.83), ([293.66, 392.0, 493.88], 98.0), ([277.18, 329.63, 440.0], 110.0), ([246.94, 293.66, 369.99], 123.47)]
        prog = [0, 1, 2, 0, 3, 1, 2, 0, 1, 2]
        bell = [587.33, 659.25, 739.99, 880.0, 987.77]
    out = buf(BAR * BARS)
    beat = BAR / 4
    for b, ci in enumerate(prog):
        notes, root = chords[ci]
        t0 = b * BAR
        order = [0, 1, 2, 1, 0, 2, 1, 2]
        for i, idx in enumerate(order):
            add(out, pluck(notes[idx] * (2 if i in (2, 5) else 1), 0.45, 0.42 if i % 2 == 0 else 0.3, 0.25, 8.0), t0 + i * beat / 2, wrap=True)
        add(out, bass_note(root, 1.0, 0.8), t0, wrap=True)
        add(out, bass_note(root * 1.5, 0.6, 0.45), t0 + 2 * beat, wrap=True)
        add(out, pad(notes, BAR, 0.12), t0, wrap=True)
        if b % 2 == 1:
            for j, at in enumerate((0.5, 1.5, 2.5)):
                f = bell[(b * 2 + j * 3 + rnd.randint(0, 1)) % len(bell)]
                add(out, pluck(f, 0.7, 0.22, 0.6, 5.0), t0 + at * beat, wrap=True)
        # ketukan lembut (shaker) tiap setengah ketuk: memberi rasa "jalan"
        for i in range(8):
            n = int(SR * 0.04)
            sh = hp([rnd.uniform(-1, 1) * math.exp(-(k / SR) * 90) for k in range(n)], 0.3)
            add(out, sh, t0 + i * beat / 2, 0.10 if i % 2 else 0.16, wrap=True)
    return out


if __name__ == "__main__":
    write("crickets", crickets(), 0.5)
    write("whistle-far", whistle(1.7, True), 0.6)
    write("whistle", whistle(0.75, False), 0.6)
    write("rumble", rumble(), 0.7)
    write("rub", rub(), 0.6)
    write("tring", tring(), 0.55)
    write("steps", steps(), 0.6)
    write("tak", tak(), 0.6)
    write("click", click(), 0.7)
    write("clack", clack(), 0.6)
    write("birds", birds(), 0.5)
    write("ticktock", ticktock(), 0.6)
    write("crack", crack(), 0.6)
    write("drip", drip(), 0.55)
    write("thud", thud(), 0.7)
    write("fan", fan(), 0.5)
    write("sigh", sigh(), 0.5)
    write("chime", chime(), 0.55)
    write("paper", paper(), 0.6)
    write("swoosh", swoosh(), 0.55)
    write("pop", popsfx(), 0.6)
    write("ding", ding(), 0.5)
    write("kids", kids(), 0.5)
    write("bed-misteri", bed("misteri"), 0.7)
    write("bed-ceria", bed("ceria"), 0.7)
