#!/usr/bin/env python3
"""SFX sintesis untuk suhuf-horor-ketukan. Python murni (tanpa numpy), deterministik, bebas lisensi.
Output: public/suhuf-horor-ketukan/sfx/*.mp3   Run: python3 scripts/gen-sfx-horor.py [nama ...]
Tidak ada musik berlagu; hanya ambience dan efek. Azan = sintesis sangat sederhana (nada panjang berlekuk), bukan rekaman.
"""
import math
import os
import random
import struct
import subprocess
import sys
import tempfile
import wave

SR = 22050
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.path.join(ROOT, "public", "suhuf-horor-ketukan", "sfx")
FFBIN = os.path.expanduser("~/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg")
FFMPEG = os.environ.get("FFMPEG") or (FFBIN if os.path.exists(FFBIN) else "ffmpeg")
rnd = random.Random(300)
TAU = 2 * math.pi


def buf(sec):
    return [0.0] * int(SR * sec)


def add(dst, src, at, gain=1.0):
    i = int(at * SR)
    n = len(dst)
    for k, v in enumerate(src):
        j = i + k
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
        e = min(1.0, t / att) if att > 0 else 1.0
        out.append(e * math.exp(-t / dec))
    return out


def fade(xs, fin=0.02, fout=0.05):
    n = len(xs)
    a, b = int(fin * SR), int(fout * SR)
    return [x * min(1.0, k / a if a else 1, (n - 1 - k) / b if b else 1) for k, x in enumerate(xs)]


def tone(freq, sec, amp=1.0, harmonics=(1.0,), vib=0.0, vibf=5.0):
    n = int(SR * sec)
    out = []
    ph = 0.0
    for k in range(n):
        t = k / SR
        f = freq * (1 + vib * math.sin(TAU * vibf * t))
        ph += TAU * f / SR
        v = 0.0
        for i, h in enumerate(harmonics):
            v += h * math.sin(ph * (i + 1))
        out.append(amp * v)
    return out


def write(name, x, peak=0.7, extra_af=None):
    m = max(1e-9, max(abs(v) for v in x))
    g = peak / m
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, name + ".wav")
        with wave.open(w, "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(SR)
            f.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, v * g)) * 32767)) for v in x))
        os.makedirs(OUT, exist_ok=True)
        args = [FFMPEG, "-y", "-v", "error", "-i", w]
        if extra_af:
            args += ["-af", extra_af]
        args += ["-ar", "44100", "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(OUT, name + ".mp3")]
        subprocess.run(args, check=True)
    print("ok", name, f"{len(x)/SR:.1f}s")


# ------------------------------------------------------------------ ambience
def rain(sec=24.0, heavy=False):
    """Hujan konstan: noise terfilter + gemericik acak + gemuruh rendah tipis. Loop-friendly (fade halus)."""
    n = int(SR * sec)
    base = lp(noise(n), 0.35 if heavy else 0.22)
    base = hp(base, 0.01)
    out = [v * (0.5 if heavy else 0.35) for v in base]
    # tetesan
    for _ in range(int(sec * (160 if heavy else 90))):
        at = rnd.uniform(0, sec - 0.05)
        d = fade([rnd.uniform(-1, 1) for _ in range(int(SR * 0.012))], 0.001, 0.008)
        add(out, lp(d, rnd.uniform(0.3, 0.9)), at, rnd.uniform(0.05, 0.22))
    # gemuruh rendah sangat tipis (angin)
    low = lp(lp(noise(n), 0.01), 0.01)
    mx = max(abs(v) for v in low) or 1
    out = [o + l / mx * 0.12 * (0.6 + 0.4 * math.sin(TAU * 0.07 * k / SR)) for k, (o, l) in enumerate(zip(out, low))]
    return fade(out, 0.5, 0.5)


def rain_distant(sec=24.0):
    """Hujan desa dari dalam rekaman ponsel: lebih tumpul."""
    x = rain(sec)
    return lp(x, 0.08)


def room_tone(sec=24.0):
    """Dengung lampu/kipas sangat tipis (untuk Scene 6 saat hujan berhenti)."""
    n = int(SR * sec)
    hum = tone(100, sec, 0.25, (1.0, 0.3, 0.15))
    hiss = lp(noise(n), 0.12)
    return fade([h + s * 0.06 for h, s in zip(hum, hiss)], 0.5, 0.5)


def day_ambience(sec=24.0):
    """Permukiman siang: angin ringan, kicau burung jarang, motor lewat jauh. Tanpa musik."""
    n = int(SR * sec)
    out = [v * 0.12 for v in lp(noise(n), 0.05)]
    for _ in range(int(sec * 0.5)):
        at = rnd.uniform(0, sec - 0.6)
        f = rnd.uniform(2200, 3400)
        chirp = tone(f, 0.12, 0.5, (1.0,), vib=0.08, vibf=22)
        add(out, fade(chirp, 0.01, 0.05), at, 0.25)
        add(out, fade(tone(f * 1.2, 0.09, 0.5), 0.01, 0.04), at + 0.16, 0.2)
    # motor lewat (dua kali), pitch turun (doppler kasar)
    for at in (3.0, 14.5):
        seg = []
        for k in range(int(SR * 4)):
            t = k / SR
            f = 90 + 40 * math.exp(-((t - 1.8) ** 2) / 1.2)
            amp = math.exp(-((t - 2.0) ** 2) / 1.0)
            seg.append(amp * (0.6 * math.sin(TAU * f * t) + 0.3 * math.sin(TAU * 2 * f * t) + 0.1 * (rnd.random() * 2 - 1)))
        add(out, lp(seg, 0.3), at, 0.35)
    return fade(out, 0.5, 0.5)


def morning_kos(sec=24.0):
    """Pagi kos: tetes air talang + gayung + pintu jauh."""
    n = int(SR * sec)
    out = [v * 0.08 for v in lp(noise(n), 0.08)]
    for _ in range(int(sec * 1.4)):
        at = rnd.uniform(0, sec - 0.3)
        f = rnd.uniform(1400, 2600)
        d = [math.sin(TAU * (f * (1 + 0.6 * math.exp(-k / SR / 0.01))) * k / SR) for k in range(int(SR * 0.09))]
        add(out, [v * e for v, e in zip(d, env_ad(len(d), 0.001, 0.03))], at, 0.3)
    for at in (5.0, 12.0, 19.0):
        g = lp(noise(int(SR * 0.4)), 0.5)
        add(out, [v * e for v, e in zip(g, env_ad(len(g), 0.01, 0.12))], at, 0.25)
    return fade(out, 0.5, 0.5)


def hallway_hum(sec=24.0):
    n = int(SR * sec)
    hum = tone(120, sec, 0.3, (1.0, 0.4, 0.2, 0.1))
    flick = []
    for k in range(n):
        t = k / SR
        flick.append(1.0 if (int(t * 7) % 11) != 3 else 0.6)
    return fade([h * f for h, f in zip(hum, flick)], 0.5, 0.5)


# ------------------------------------------------------------------ efek
def knock(far=False):
    """SATU sampel ketukan: tok... tok... tok... (3 dtk), pukulan di kayu (noise impulsif + resonansi 180/260 Hz)."""
    out = buf(3.0)
    for i, at in enumerate((0.25, 1.05, 1.9)):
        imp = [rnd.uniform(-1, 1) for _ in range(int(SR * 0.012))]
        imp = [v * e for v, e in zip(imp, env_ad(len(imp), 0.0005, 0.004))]
        body = []
        for k in range(int(SR * 0.28)):
            t = k / SR
            body.append(math.exp(-t / 0.045) * (0.8 * math.sin(TAU * 182 * t) + 0.5 * math.sin(TAU * 262 * t) + 0.25 * math.sin(TAU * 410 * t)))
        add(out, lp(imp, 0.6), at, 0.9)
        add(out, body, at, 1.0)
    if far:
        out = lp(out, 0.08)
    return out


def drone():
    """Drone rendah untuk judul (12 dtk): 55 Hz + 82.4 Hz detuned, sangat pelan membengkak lalu hilang."""
    sec = 12.0
    a = tone(55, sec, 0.5, (1.0, 0.5, 0.25), vib=0.004, vibf=0.3)
    b = tone(82.8, sec, 0.3, (1.0, 0.4), vib=0.006, vibf=0.22)
    c = tone(110.6, sec, 0.12, (1.0,), vib=0.01, vibf=0.5)
    out = []
    for k, (x, y, z) in enumerate(zip(a, b, c)):
        t = k / SR
        e = min(1.0, t / 2.5) * (1.0 if t < 8.5 else max(0.0, 1 - (t - 8.5) / 3.5))
        out.append((x + y + z) * e)
    return out


def heartbeat(sec=24.0, bpm=78):
    """Detak jantung (hanya untuk bagian gagang pintu): lub-dub pelan, bpm naik sedikit."""
    out = buf(sec)
    t = 0.0
    while t < sec - 0.5:
        b = bpm + 10 * (t / sec)
        for off, g in ((0.0, 1.0), (0.17, 0.7)):
            seg = []
            for k in range(int(SR * 0.16)):
                tt = k / SR
                seg.append(math.exp(-tt / 0.045) * math.sin(TAU * (48 + 20 * math.exp(-tt / 0.03)) * tt))
            add(out, seg, t + off, g)
        t += 60.0 / b
    return fade(out, 0.8, 1.0)


def dial():
    """Nada sambung telepon (6 dtk): 425 Hz, 1 dtk bunyi / 4 dtk diam gaya Indonesia (dipadatkan 1/2).\n"""
    out = buf(6.0)
    for at in (0.3, 3.3):
        seg = fade(tone(425, 1.0, 0.6, (1.0, 0.15)), 0.01, 0.01)
        add(out, lp(seg, 0.6), at, 1.0)
    return out


def ring():
    """Dering ponsel keras (3,5 dtk): pola dua nada cepat, dua kali."""
    out = buf(3.5)
    for at in (0.0, 1.6):
        for i in range(8):
            f = 1760 if i % 2 == 0 else 1320
            seg = fade(tone(f, 0.09, 0.8, (1.0, 0.3)), 0.004, 0.01)
            add(out, seg, at + i * 0.1, 1.0)
    return out


def hangup():
    """Telepon terputus: tiga 'tut' pendek 425 Hz."""
    out = buf(1.5)
    for at in (0.0, 0.5, 1.0):
        add(out, fade(tone(425, 0.25, 0.6), 0.01, 0.02), at, 1.0)
    return lp(out, 0.5)


def steps():
    """Dua langkah kaki di lantai rumah desa (dalam rekaman ponsel)."""
    out = buf(2.5)
    for at in (0.5, 1.15):
        imp = lp([rnd.uniform(-1, 1) for _ in range(int(SR * 0.06))], 0.25)
        add(out, [v * e for v, e in zip(imp, env_ad(len(imp), 0.002, 0.03))], at, 1.0)
    return lp(out, 0.15)


def keydoor():
    """Kunci diputar dua kali + pintu kayu berderit (sangat pelan, di layar hitam)."""
    out = buf(4.0)
    for at in (0.3, 0.9):
        seg = []
        for k in range(int(SR * 0.25)):
            t = k / SR
            seg.append(math.exp(-t / 0.08) * (math.sin(TAU * 1200 * t) * 0.3 + rnd.uniform(-1, 1) * 0.6))
        add(out, hp(seg, 0.2), at, 0.5)
        add(out, [v * e for v, e in zip([math.sin(TAU * 310 * k / SR) for k in range(int(SR * 0.1))], env_ad(int(SR * 0.1), 0.001, 0.03))], at + 0.12, 0.4)
    # derit: sinus frekuensi naik perlahan dengan grit
    seg = []
    for k in range(int(SR * 1.8)):
        t = k / SR
        f = 380 + 140 * (t / 1.8) + 18 * math.sin(TAU * 7 * t)
        seg.append(math.sin(TAU * f * t) * (0.5 + 0.5 * math.sin(TAU * 11 * t)) * (0.4 + 0.3 * rnd.random()))
    e = [min(1.0, k / (SR * 0.4)) * (1 if k < SR * 1.3 else max(0, 1 - (k - SR * 1.3) / (SR * 0.5))) for k in range(len(seg))]
    add(out, lp([s * ee for s, ee in zip(seg, e)], 0.5), 1.7, 0.35)
    return out


def chaos():
    """Kebakaran palsu: langkah berlarian + teriakan (vokal sintetis tanpa kata) + tangis, dibangun berlapis 12 dtk."""
    sec = 12.0
    out = buf(sec)
    n_steps = 90
    for i in range(n_steps):
        at = rnd.uniform(0.3, sec - 0.2) * (0.3 + 0.7 * rnd.random())
        imp = lp([rnd.uniform(-1, 1) for _ in range(int(SR * 0.05))], 0.3)
        add(out, [v * e for v, e in zip(imp, env_ad(len(imp), 0.002, 0.03))], at, 0.5 * (at / sec + 0.3))
    for i in range(10):
        at = rnd.uniform(1.5, sec - 1.0)
        f0 = rnd.uniform(260, 420)
        seg = []
        for k in range(int(SR * rnd.uniform(0.5, 0.9))):
            t = k / SR
            f = f0 * (1 + 0.25 * math.sin(TAU * 2.2 * t)) * (1 - 0.15 * t)
            seg.append(0.5 * math.sin(TAU * f * t) + 0.25 * math.sin(TAU * 2 * f * t) + 0.12 * math.sin(TAU * 3 * f * t))
        seg = [v * e for v, e in zip(seg, env_ad(len(seg), 0.05, 0.5))]
        add(out, lp(seg, 0.5), at, 0.35 * (at / sec + 0.4))
    # tangis: nada 500 Hz bergetar turun, putus-putus
    for at in (4.0, 7.5, 9.8):
        for j in range(4):
            seg = tone(520 - j * 20, 0.35, 0.4, (1.0, 0.3), vib=0.06, vibf=6)
            add(out, fade(seg, 0.03, 0.1), at + j * 0.42, 0.3)
    return lp(fade(out, 1.0, 0.02), 0.6)


def azan():
    """Azan subuh SAMAR (7 dtk) — sintesis: nada panjang berlekuk pentatonik, sangat tumpul & jauh (bukan rekaman).\n"""
    sec = 7.0
    out = buf(sec)
    notes = ((392, 0.0, 1.4), (440, 1.5, 0.8), (392, 2.4, 1.6), (349, 4.2, 0.9), (392, 5.2, 1.6))
    for f, at, d in notes:
        seg = tone(f, d, 0.6, (1.0, 0.45, 0.2, 0.1), vib=0.012, vibf=5.2)
        add(out, fade(seg, 0.15, 0.3), at, 1.0)
    return lp(lp(out, 0.12), 0.12)


def breath():
    """Napas pelan sekali (telepon, Scene 6): noise tumpul berdenyut 4 dtk."""
    n = int(SR * 4.0)
    base = lp(noise(n), 0.06)
    return [v * (0.5 + 0.5 * math.sin(TAU * 0.3 * k / SR - 1.2)) for k, v in enumerate(base)]


def laugh():
    """Tawa kecil dari balik pintu: tiga hembusan pendek bernada (Dimas tiruan)."""
    out = buf(1.4)
    for i, at in enumerate((0.0, 0.22, 0.46)):
        seg = tone(190 - i * 8, 0.16, 0.5, (1.0, 0.5, 0.3, 0.2), vib=0.03, vibf=30)
        hiss = lp(noise(len(seg)), 0.3)
        add(out, [v * e for v, e in zip([s + h * 0.35 for s, h in zip(seg, hiss)], env_ad(len(seg), 0.01, 0.08))], at, 1.0)
    return lp(out, 0.5)


def vibrate():
    """Ponsel bergetar di kasur: 2 pulsa."""
    out = buf(1.6)
    for at in (0.0, 0.7):
        seg = tone(150, 0.45, 0.6, (1.0, 0.6, 0.3))
        mod = [0.6 + 0.4 * math.sin(TAU * 60 * k / SR) for k in range(len(seg))]
        add(out, fade([s * m for s, m in zip(seg, mod)], 0.01, 0.05), at, 1.0)
    return out


def typing():
    """Ketikan di layar ponsel (gemetar, salah ketik): klik-klik kecil tidak rata, 3 dtk."""
    out = buf(3.0)
    t = 0.1
    while t < 2.9:
        imp = [rnd.uniform(-1, 1) for _ in range(int(SR * 0.006))]
        add(out, hp([v * e for v, e in zip(imp, env_ad(len(imp), 0.0005, 0.003))], 0.3), t, rnd.uniform(0.3, 0.8))
        t += rnd.uniform(0.08, 0.3)
    return out


def msg_in():
    """Notifikasi pesan masuk, generik dua nada pendek."""
    out = buf(0.8)
    add(out, fade(tone(880, 0.12, 0.6, (1.0, 0.2)), 0.005, 0.05), 0.0, 1.0)
    add(out, fade(tone(1175, 0.18, 0.6, (1.0, 0.2)), 0.005, 0.1), 0.13, 1.0)
    return out


def clock_tick(sec=24.0):
    out = buf(sec)
    t = 0.2
    i = 0
    while t < sec:
        imp = [rnd.uniform(-1, 1) for _ in range(int(SR * 0.008))]
        f = 2400 if i % 2 == 0 else 1900
        seg = [v * e + 0.4 * math.sin(TAU * f * k / SR) * e for k, (v, e) in enumerate(zip(imp, env_ad(len(imp), 0.0005, 0.004)))]
        add(out, seg, t, 0.6)
        t += 1.0
        i += 1
    return fade(out, 0.3, 0.3)


def drip(sec=24.0):
    out = buf(sec)
    t = 0.5
    while t < sec - 0.3:
        f = rnd.uniform(900, 1800)
        d = [math.sin(TAU * (f * (1 + 0.8 * math.exp(-k / SR / 0.012))) * k / SR) for k in range(int(SR * 0.12))]
        add(out, [v * e for v, e in zip(d, env_ad(len(d), 0.001, 0.04))], t, 0.5)
        t += rnd.uniform(1.2, 3.5)
    return fade(out, 0.3, 0.3)


def water_wade(sec=12.0):
    """Air banjir: gelombang pelan + motor mogok batuk sekali."""
    n = int(SR * sec)
    out = [v * 0.3 * (0.7 + 0.3 * math.sin(TAU * 0.4 * k / SR)) for k, v in enumerate(lp(noise(n), 0.15))]
    for at in (2.0, 2.6, 3.0):
        seg = []
        for k in range(int(SR * 0.3)):
            t = k / SR
            seg.append(math.exp(-t / 0.08) * (math.sin(TAU * 70 * t) + 0.5 * rnd.uniform(-1, 1)))
        add(out, lp(seg, 0.4), at, 0.5)
    return fade(out, 0.5, 0.5)


SFX = {
    "rain": lambda: rain(24.0), "rain-heavy": lambda: rain(24.0, heavy=True), "rain-distant": lambda: rain_distant(24.0),
    "room": lambda: room_tone(24.0), "day": lambda: day_ambience(24.0), "morning": lambda: morning_kos(24.0),
    "hallway": lambda: hallway_hum(24.0), "knock": knock, "knock-far": lambda: knock(far=True), "drone": drone,
    "heartbeat": lambda: heartbeat(24.0), "dial": dial, "ring": ring, "hangup": hangup, "steps": steps, "keydoor": keydoor,
    "chaos": chaos, "azan": azan, "breath": breath, "laugh": laugh, "vibrate": vibrate, "typing": typing, "msg": msg_in,
    "tick": lambda: clock_tick(24.0), "drip": lambda: drip(24.0), "water": lambda: water_wade(12.0),
}

if __name__ == "__main__":
    names = sys.argv[1:] or list(SFX)
    for n in names:
        write(n, SFX[n](), peak=0.8 if n in ("knock", "ring") else 0.6)
