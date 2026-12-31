"""Latar & layer PNG untuk Remotion (suhuf-horor-ketukan) dari template Dex V2 (salinan di folder ini; asli tidak diubah).

Berbeda dari build_frames/build_inserts Dex, di sini: TANPA caption/slate/anotasi/panah, TANPA grain+vignette (dibuat
live di Remotion), dan elemen yang dianimasikan (jam digital, bayangan celah, karakter, gagang) dipisah menjadi layer PNG
transparan supaya bisa digerakkan. Pose berlayer Dex dipakai apa adanya (SVG) langsung oleh Remotion.

Jalankan: ~/.hermes/tools/python-3.14.9*/bin/python3 src/suhuf-horor-ketukan/rig/build_bg.py [nama ...]
Output: public/suhuf-horor-ketukan/bg/*.png (1920x1080, RGBA).
"""
import glob
import math
import os
import random
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image  # noqa: E402

import build_frames as F  # noqa: E402
import build_inserts as I  # noqa: E402
import build_poses as P  # noqa: E402
from horrorkit import (CHARS, COMMON_DEFS, H, PAL, W, bust, clip_g, darkmask, glow, label, oswald, rain, rr,  # noqa: E402
                       seated, seg_clock)
from rigkit import bust as rig_bust, compose, figure, helm  # noqa: E402

FONTS_LINK = os.path.join(HERE, 'fonts')  # horrorkit membaca fonts/ relatif; arahkan ke public/.../fonts
if not os.path.exists(FONTS_LINK):
    os.symlink(os.path.join('..', '..', '..', 'public', 'suhuf-horor-ketukan', 'fonts'), FONTS_LINK)
OUT = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'public', 'suhuf-horor-ketukan', 'bg'))
os.makedirs(OUT, exist_ok=True)
CHROME = glob.glob(os.path.expanduser('~/.hermes/tools/chromium-*/chrome-linux64/chrome'))[0]
LIBS = os.path.expanduser('~/.hermes/tools/chromium-libs/root/usr/lib64')


def svg_doc_t(body, defs='', bg=None):
    bgrect = f'<rect width="{W}" height="{H}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{COMMON_DEFS}{defs}</defs>{bgrect}{body}</svg>')


def render(svg_text, png_path):
    tmpdir = os.environ.get('TMPDIR', '/tmp')
    html = os.path.join(tmpdir, 'hk_bg.html')
    with open(html, 'w') as f:
        f.write('<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}'
                'svg{display:block}</style></head><body>' + svg_text + '</body></html>')
    e = dict(os.environ)
    e['LD_LIBRARY_PATH'] = LIBS
    subprocess.run([CHROME, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
                    '--default-background-color=00000000', '--force-device-scale-factor=1',
                    f'--window-size={W},{H + 240}', f'--screenshot={png_path}', '--virtual-time-budget=2000', 'file://' + html],
                   env=e, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    im = Image.open(png_path).convert('RGBA')
    assert im.size[0] == W and im.size[1] >= H, im.size
    im.crop((0, 0, W, H)).save(png_path, optimize=True)


def strip_overlay(svg):
    """Buang grain/vignette/caption/slate dari hasil fungsi Dex: ambil body sampai sebelum darkmask terakhir tidak mungkin
    secara string; jadi fungsi di bawah membangun ulang scene dengan memanggil primitif yang sama."""
    raise NotImplementedError


# ------------------------------------------------------------------ KAMAR 7 (Scene 1/4/6) — latar tanpa Dimas, tanpa jam & bayangan
def kamar_base(with_rain=True):
    b = []
    b.append(f'<rect width="{W}" height="760" fill="#283126"/>')
    rng = random.Random(3)
    for _ in range(10):
        xx, yy = rng.uniform(0, W), rng.uniform(80, 640)
        b.append(f'<ellipse cx="{xx:.0f}" cy="{yy:.0f}" rx="{rng.uniform(40,120):.0f}" ry="{rng.uniform(20,60):.0f}" fill="#1c2319" opacity="0.5" filter="url(#b30)"/>')
    b.append(f'<rect y="740" width="{W}" height="20" fill="#1c2219"/>')
    b.append(f'<rect y="760" width="{W}" height="320" fill="#171a14"/>')
    for i in range(-2, 9):
        b.append(f'<line x1="{960+(i-3)*240}" y1="760" x2="{960+(i-3)*420}" y2="1080" stroke="#0c0f0a" stroke-width="2" opacity="0.6"/>')
    for yy in (820, 905, 1010):
        b.append(f'<line x1="0" y1="{yy}" x2="{W}" y2="{yy}" stroke="#0c0f0a" stroke-width="2" opacity="0.5"/>')
    # nako tanpa hujan (hujan dianimasikan di Remotion)
    b.append(F.nako(120, 130, 300, 320) if with_rain else nako_dry(120, 130, 300, 320))
    b.append(f'<path d="M120,450 L420,450 L640,900 L20,900 Z" fill="#3a5a86" opacity="0.10" filter="url(#b14)"/>')
    b.append(rr(884, 132, 32, 12, 4, '#4a4237'))
    b.append(f'<path d="M900,144 L900,168 M900,168 L846,212 M900,168 L954,212" stroke="#7d8692" stroke-width="5" fill="none"/>')
    b.append(f'<path d="M846,212 L830,350 L850,356 L860,400 L940,400 L950,356 L970,350 L954,212 Z" fill="#53627a"/>')
    b.append(f'<path d="M872,206 L900,250 L928,206 L914,202 L900,226 L886,202 Z" fill="#3d4a5c"/>')
    b.append(f'<line x1="900" y1="250" x2="900" y2="396" stroke="#3d4a5c" stroke-width="3"/>')
    # meja (jam digital = layer terpisah)
    b.append(rr(150, 640, 260, 18, 4, '#241f18'))
    b.append(rr(170, 658, 16, 100, 3, '#1b1712')); b.append(rr(374, 658, 16, 100, 3, '#1b1712'))
    b.append(f'<ellipse cx="280" cy="760" rx="150" ry="10" fill="#000" opacity="0.4"/>')
    b.append(rr(196, 568, 170, 72, 8, '#08090c'))
    b.append(F.galon(520, 758, 0.9))
    b.append(F.kipas(1210, 755, 0.9))
    # pintu + celah terang (bayangan kaki = layer terpisah)
    b.append(rr(1416, 214, 328, 548, 2, '#141a12'))
    b.append(F.pintu(1430, 228, 300, 532, handle_side=-1))
    b.append(rr(1434, 752, 292, 10, 1, '#c79a45'))
    b.append(f'<path d="M1434,762 L1726,762 L1830,900 L1340,900 Z" fill="{PAL["amber"]}" opacity="0.13" filter="url(#b14)"/>')
    b.append(F.sandal(1760, 960, 1.2, 12)); b.append(F.sandal(1800, 966, 1.2, 18))
    # kasur (kosong)
    b.append(f'<ellipse cx="840" cy="950" rx="330" ry="22" fill="#000" opacity="0.5"/>')
    b.append(rr(540, 830, 600, 118, 18, '#323945'))
    b.append(rr(540, 830, 600, 30, 14, '#3f4855'))
    b.append(rr(570, 790, 170, 60, 22, '#4e5764'))
    return ''.join(b)


def nako_dry(x, y, w, h, slats=6):
    out = [rr(x - 10, y - 10, w + 20, h + 20, 4, '#1a1f17'), rr(x, y, w, h, 2, '#0e1a2a')]
    sh = h / slats
    for i in range(slats):
        yy = y + i * sh
        out.append(f'<path d="M{x},{yy} L{x+w},{yy+6} L{x+w},{yy+sh*0.55} L{x},{yy+sh*0.55-6} Z" fill="#1d2f49" opacity="0.9"/>')
        out.append(f'<path d="M{x},{yy+sh*0.55-6} L{x+w},{yy+sh*0.55} L{x+w},{yy+sh*0.62} L{x},{yy+sh*0.62-6} Z" fill="#3a5a86" opacity="0.35"/>')
    out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="#2a3a52" stroke-width="3"/>')
    return ''.join(out)


def bg_kamar():
    return svg_doc_t(kamar_base(with_rain=False) + darkmask(1000, 640, 80, 1300, op=0.78), bg=PAL['night'])


def bg_kamar_hangat():
    """Scene 4 awal: lampu kamar menyala (hangat) saat telepon Ibu sebelum tidur."""
    body = kamar_base(with_rain=False)
    body += f'<rect width="{W}" height="{H}" fill="{PAL["amber"]}" opacity="0.16"/>'
    body += glow(960, 60, 520, PAL['amber'], 0.35) + f'<circle cx="960" cy="40" r="16" fill="#f6dc94"/>'
    body += darkmask(960, 400, 500, 1500, op=0.45)
    return svg_doc_t(body, bg=PAL['night'])


def layer_jam(text='03:00', colon=True):
    body = glow(280, 604, 120, PAL['red'], 0.22) + seg_clock(222, 584, 42, text, PAL['red'], colon_on=colon)[0]
    return svg_doc_t(body)


def layer_celah_bayangan():
    body = (rr(1530, 752, 46, 10, 1, PAL['ink']) + rr(1594, 752, 46, 10, 1, PAL['ink']) +
            f'<path d="M1530,762 L1576,762 L1590,900 L1500,900 Z" fill="{PAL["ink"]}" opacity="0.55" filter="url(#b6)"/>'
            f'<path d="M1594,762 L1640,762 L1680,900 L1600,900 Z" fill="{PAL["ink"]}" opacity="0.55" filter="url(#b6)"/>')
    return svg_doc_t(body)


def layer_celah_oranye():
    """Kebakaran palsu: cahaya oranye di celah (dikedipkan opacity-nya di Remotion)."""
    body = (rr(1434, 752, 292, 10, 1, '#ff7a1a') + glow(1580, 760, 260, '#ff6a00', 0.35) +
            f'<path d="M1434,762 L1726,762 L1830,900 L1340,900 Z" fill="#ff7a1a" opacity="0.22" filter="url(#b14)"/>')
    return svg_doc_t(body)


# ------------------------------------------------------------------ INSERT: jam besar (02:58/02:59/03:00) — layer digit terpisah
def insert_jam_bg():
    b = [f'<rect width="{W}" height="{H}" fill="#050608"/>', f'<rect y="700" width="{W}" height="380" fill="#0d0b09"/>',
         rr(360, 300, 1200, 420, 40, '#0a0b0e'), rr(380, 320, 1160, 380, 30, '#020203'),
         f'<path d="M380,720 L1540,720 L1700,900 L220,900 Z" fill="{PAL["red"]}" opacity="0.06"/>']
    return svg_doc_t(''.join(b), bg='#050608')


def insert_jam_digit(text):
    clk, cw = seg_clock(0, 0, 250, text, PAL['red'])
    body = glow(960, 510, 640, PAL['red'], 0.16) + f'<g transform="translate({960-cw/2:.0f} 385)">{clk}</g>'
    return svg_doc_t(body)


# ------------------------------------------------------------------ INSERT: celah bawah pintu (low angle), bayangan terpisah
def insert_celah_bg():
    b = [f'<rect width="{W}" height="{H}" fill="#0b0f0a"/>', rr(0, 0, W, 640, 0, '#4a5845'), rr(160, 60, 1600, 520, 6, '#323d2e'),
         rr(190, 90, 1540, 460, 4, '#3a4537', 'opacity="0.5"'), rr(0, 600, W, 40, 0, '#232b20'), rr(0, 640, W, 34, 0, '#c79a45'),
         glow(960, 660, 700, PAL['amber'], 0.14), f'<rect y="674" width="{W}" height="406" fill="#15140f"/>',
         f'<path d="M0,674 L1920,674 L1920,940 L0,940 Z" fill="{PAL["amber"]}" opacity="0.12"/>']
    rng = random.Random(4)
    for _ in range(14):
        xx = rng.uniform(0, W)
        b.append(f'<line x1="{xx:.0f}" y1="{rng.uniform(700,1060):.0f}" x2="{xx+rng.uniform(30,120):.0f}" y2="{rng.uniform(700,1060):.0f}" stroke="#2a261d" stroke-width="2" opacity="0.5"/>')
    b.append(darkmask(960, 660, 400, 1300, op=0.6))
    return svg_doc_t(''.join(b), bg='#0b0f0a')


def insert_celah_bayangan():
    b = []
    for x0 in (700, 1060):
        b.append(rr(x0, 640, 160, 34, 2, PAL['ink']))
    for x0, x1 in ((700, 860), (1060, 1220)):
        b.append(f'<path d="M{x0},674 L{x1},674 L{x1+60},1000 L{x0-60},1000 Z" fill="{PAL["ink"]}" opacity="0.6"/>')
    return svg_doc_t(''.join(b))


# ------------------------------------------------------------------ INSERT: gagang pintu (close-up), tuas = layer terpisah (pivot 820,430)
def insert_gagang_bg():
    b = [f'<rect width="{W}" height="{H}" fill="#2d3629"/>']
    for x in range(0, W, 120):
        b.append(f'<line x1="{x}" y1="0" x2="{x+30}" y2="{H}" stroke="#262e23" stroke-width="3" opacity="0.5"/>')
    b.append(rr(1560, 0, 360, H, 0, '#141a12')); b.append(rr(1580, 0, 340, H, 0, '#1d241a'))
    b.append(rr(760, 280, 120, 460, 16, '#6a7480')); b.append(rr(776, 296, 88, 428, 10, '#525b66'))
    b.append(f'<circle cx="820" cy="430" r="40" fill="#7f8995"/>')
    b.append(rr(804, 600, 32, 64, 10, '#15181c'))
    b.append(darkmask(900, 450, 200, 1300, op=0.75))
    return svg_doc_t(''.join(b), bg='#2d3629')


def insert_gagang_tuas():
    body = (f'<rect x="790" y="404" width="380" height="52" rx="26" fill="#9aa4b0"/>'
            f'<rect x="790" y="404" width="380" height="16" rx="8" fill="#d0d8e2" opacity="0.6"/>')
    return svg_doc_t(body)


def insert_gagang_tangan():
    """Tangan Dimas menggenggam tuas (close-up), layer DI ATAS tuas: jari melingkar di tengah tuas (x~1000-1120),
    lengan masuk dari kanan bawah. Pivot sama dengan tuas (820,430) supaya ikut berputar."""
    ch = CHARS['dimas']
    sk, sh, top, topd = ch['skin'], ch['skin_sh'], ch['top'], ch['top_d']
    body = (
        # lengan (dari kanan bawah ke pergelangan)
        f'<path d="M1120,500 L1500,760 L1700,1080 L1300,1080 L1000,560 Z" fill="{top}"/>'
        f'<path d="M1090,520 L1460,790" stroke="{topd}" stroke-width="6" fill="none"/>'
        # pergelangan + punggung tangan di bawah tuas
        f'<path d="M980,470 C990,520 1040,560 1110,540 L1150,520 C1170,500 1160,470 1140,462 L990,462 Z" fill="{sk}"/>'
        f'<path d="M1010,520 C1050,548 1100,548 1140,526" stroke="{sh}" stroke-width="5" fill="none"/>'
        # jari-jari melingkar DI ATAS tuas
        f'<rect x="984" y="396" width="40" height="66" rx="18" fill="{sk}"/>'
        f'<rect x="1024" y="392" width="40" height="70" rx="18" fill="{sk}"/>'
        f'<rect x="1064" y="396" width="40" height="66" rx="18" fill="{sk}"/>'
        f'<rect x="1104" y="404" width="36" height="58" rx="16" fill="{sk}"/>'
        f'<path d="M1024,400 L1024,458 M1064,400 L1064,458 M1104,406 L1104,458" stroke="{sh}" stroke-width="3"/>'
        # ibu jari di depan tuas
        f'<path d="M1000,470 C960,470 950,430 980,414 L1010,410 C1030,420 1030,460 1000,470 Z" fill="{sk}"/>'
    )
    return svg_doc_t(body)


# ------------------------------------------------------------------ INSERT: lantai kering (top-down)
def insert_kering():
    b = [f'<rect width="{W}" height="{H}" fill="#191c1f"/>']
    rng = random.Random(12)
    for i in range(0, W, 160):
        b.append(f'<line x1="{i}" y1="0" x2="{i}" y2="{H}" stroke="#0e1012" stroke-width="3"/>')
    for j in range(0, H, 160):
        b.append(f'<line x1="0" y1="{j}" x2="{W}" y2="{j}" stroke="#0e1012" stroke-width="3"/>')
    b.append(f'<rect width="{W}" height="{H}" fill="#6f8bb0" opacity="0.16"/>')
    for _ in range(70):
        b.append(f'<ellipse cx="{rng.uniform(0,W):.0f}" cy="{rng.uniform(0,H):.0f}" rx="{rng.uniform(20,140):.0f}" ry="{rng.uniform(6,40):.0f}" fill="#b6c8e0" opacity="{rng.uniform(0.05,0.18):.2f}"/>')
    for _ in range(140):
        b.append(f'<circle cx="{rng.uniform(0,W):.0f}" cy="{rng.uniform(0,H):.0f}" r="{rng.uniform(2,6):.1f}" fill="#d6e2f2" opacity="{rng.uniform(0.2,0.5):.2f}"/>')
    b.append(rr(560, 0, 800, 120, 0, '#2c3529')); b.append(rr(540, 116, 840, 24, 2, '#3c3a33'))
    for cx_, cy_, rot in ((850, 430, -4), (1070, 430, 4)):
        b.append(f'<g transform="translate({cx_} {cy_}) rotate({rot}) scale(1.5 1.5)">'
                 f'<path d="M0,-92 C40,-92 46,-44 40,0 C34,50 38,86 0,92 C-36,86 -30,46 -36,0 C-42,-50 -38,-92 0,-92 Z" fill="#05070a" opacity="0.6" transform="scale(1.08)"/>'
                 f'<path d="M0,-92 C40,-92 46,-44 40,0 C34,50 38,86 0,92 C-36,86 -30,46 -36,0 C-42,-50 -38,-92 0,-92 Z" fill="#5d5a4e"/></g>')
    b.append(darkmask(960, 430, 360, 1250, op=0.6))
    return svg_doc_t(''.join(b), bg='#191c1f')


# ------------------------------------------------------------------ LORONG (Scene 2/3/5) — dari f_lorong Dex tanpa anotasi
def bg_lorong(bayangan_kering=True):
    # Panggil fungsi Dex lalu buang bagian anotasi: f_lorong menghasilkan svg_doc penuh. Ambil body-nya dan potong
    # mulai dari penunjuk/inset (string tetap) sampai sebelum darkmask.
    svg = F.f_lorong()
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    # buang bagian anotasi: dari '<path d="M420,948 L640,880"' hingga sebelum darkmask terakhir
    a = body.find('<path d="M420,948 L640,880"')
    d = body.rfind('<rect width="1920" height="1080" filter="url(#grainF)"')
    dm = body.rfind('<radialGradient') if False else None  # noqa
    # darkmask Dex diletakkan sebelum grain; cari 'opacity="0.6"' terakhir sebelum grain tidak andal -> rekonstruksi: keep [0:a] + darkmask
    assert a > 0 and d > 0, (a, d)
    body = body[:a] + darkmask(560, 600, 120, 1500, op=0.6)
    if not bayangan_kering:
        pass
    return svg_doc_t(body, bg=PAL['night'])


def strip_dex(svg, cut_from_marker, darkmask_args):
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    a = body.find(cut_from_marker)
    assert a > 0, cut_from_marker
    return body[:a] + darkmask(*darkmask_args[:-1], op=darkmask_args[-1])


def bg_gang():
    # buang bagian dari darkmask Dex (langsung sebelum grain)
    svg = F.f_gang(with_dimas=False)
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    g = body.find('<rect width="1920" height="1080" filter="url(#grainF)"')
    assert g > 0
    body = body[:g]
    # darkmask Dex sudah termasuk (ia sebelum grain) -> ok
    return svg_doc_t(body, bg=PAL['night'])


def bg_ratna():
    svg = F.f_ratna()
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    # buang label "dua teh penuh..." (kotak ink + label) : dari rr(700,650,...) sampai sebelum '<rect width="1920" height="1080" fill="#2c4260"'
    a = body.find('<rect x="700.0" y="650.0" width="420.0" height="44.0"')
    b_ = body.find('<rect width="1920" height="1080" fill="#2c4260"')
    assert a > 0 and b_ > a, (a, b_)
    body = body[:a] + body[b_:]
    g = body.find('<rect width="1920" height="1080" filter="url(#grainF)"')
    assert g > 0
    return svg_doc_t(body[:g], bg=PAL['night'])


def bg_ibu():
    svg = F.f_ibu()
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    g = body.find('<rect width="1920" height="1080" filter="url(#grainF)"')
    assert g > 0
    return svg_doc_t(body[:g], bg='#0d1828')


def bg_lorong_clean():
    svg = F.f_lorong()
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    a = body.find('<path d="M420,948 L640,880"')
    assert a > 0
    return svg_doc_t(body[:a] + darkmask(560, 600, 120, 1500, op=0.6), bg=PAL['night'])


def bg_lorong_basah():
    """Lorong tanpa bidang kering (Scene 2/3 normal): tutup kaki kering dengan genangan."""
    svg = F.f_lorong()
    body = svg.split('</defs>', 1)[1].rsplit('</svg>', 1)[0]
    a = body.find('<path d="M420,948 L640,880"')
    k = body.rfind('<g transform="translate(236', 0, a)
    k = body.rfind('<g transform="translate(236 1000)', 0, a) if k < 0 else k
    assert a > 0
    pre = body[:a]
    # cari awal dua telapak kering (foot) — foot() menghasilkan <g transform="translate(236 1000)...
    i = pre.rfind('translate(236')
    if i > 0:
        i = pre.rfind('<g', 0, i)
        pre = pre[:i]
    return svg_doc_t(pre + darkmask(560, 600, 120, 1500, op=0.6), bg=PAL['night'])


# ------------------------------------------------------------------ KARAKTER TAMBAHAN (bukan dari 6 pose Dex) — dibuat Stark dgn rigkit Dex
def char_layer(ckey, cx, fy, hgt, pose, pfx=None, extra=''):
    parts, J, order = figure(cx, fy, hgt, ckey, pose, pfx=pfx or ckey)
    return svg_doc_t(compose(parts, order) + extra)


def pose_rian_helm():
    """Scene 3 pagi: Rian berdiri memegang helm basah, ekspresi bingung. Bidang lorong (kanan).
    Helm digambar DI BELAKANG tangan (jari melingkar di tepi helm); lengan kiri menggantung rileks dengan siku sedikit menekuk."""
    cx, fy, hgt = 1300, 1000, 700
    s = hgt / 770
    pose = dict(hip_dx=6, sh_tilt=2, legL=(-6, -2), legR=(8, 3), footL='front', footR='front',
                reachR=(8, 0.96), bendR=-1, handR='fist', hand_angR=-6,     # lengan lurus menggantung membawa helm (dulu siku melebar)
                reachL=(6, 0.98), bendL=1, handL='relaxed',
                head_turn=-0.5, head_tilt=-4, gaze=(-0.3, 0), expr='bingung')
    parts, J, order = figure(cx, fy, hgt, 'rian', pose)
    hx, hy = J['wrR']
    # helm digantung dari tali dagu yang digenggam (helm di bawah kepalan, di belakang tangan)
    # helm tergantung dari DUA tali dagu yang masuk ke kepalan (tali di depan helm, puncak tali tertutup jari)
    gy = hy + 170 * s
    hel = f'<g transform="translate({hx:.0f} {gy:.0f}) rotate(-6) scale({2.1*s:.2f})">{helm(0, 0, 1.0)}</g>'
    for dx, dy in ((-36, -20), (24, -34)):  # kilap air (basah) DI permukaan helm
        hel += f'<circle cx="{hx+dx*s:.0f}" cy="{gy+dy*s:.0f}" r="{4*s:.1f}" fill="#9fc3e8" opacity="0.75"/>'
    hel += (f'<path d="M{hx-78*s:.0f},{gy+40*s:.0f} Q{hx-40*s:.0f},{gy-40*s:.0f} {hx-4*s:.0f},{hy+30*s:.0f} '
            f'M{hx+82*s:.0f},{gy+36*s:.0f} Q{hx+40*s:.0f},{gy-44*s:.0f} {hx+6*s:.0f},{hy+30*s:.0f}" stroke="#10151c" stroke-width="{5*s:.1f}" fill="none" stroke-linecap="round"/>')
    return svg_doc_t(compose(parts, order, insert={'arm-R': hel}))


def pose_dimas_berdiri_lorong():
    """Scene 3 pagi: Dimas berdiri (kiri), bertanya ke Rian. Tangan kanan di pinggang, tangan kiri menggantung rileks."""
    cx, fy, hgt = 620, 1000, 700
    s = hgt / 770
    pose = dict(hip_dx=-4, legL=(-6, -2), legR=(8, 2), footL='front', footR='front',
                reachL=(6, 0.98), bendL=1, handL='relaxed',
                wristR=(cx + 74 * s, fy - 370 * s), bendR=-1, handR='flat', hand_angR=150, hand_syR=0.8,
                head_turn=0.6, head_tilt=3, gaze=(0.4, 0), expr='waspada')
    return char_layer('dimas', cx, fy, hgt, pose)


def pose_ratna_berdiri():
    """Scene 2: Bu Ratna berdiri di depan kos menyerahkan kunci.
    Lengan yang terulur = lengan SISI LAYAR-KIRI (dulu lengan kanan menyilang dada -> lengan terlihat keluar dari bahu yang salah)."""
    cx, fy, hgt = 1180, 1000, 640
    s = hgt / 770
    pose = dict(legL=(-4, 0), legR=(5, 1), wristL=(cx - 196 * s, fy - 420 * s), bendL=-1, handL='grip', hand_angL=-96,
                reachR=(6, 0.98), bendR=-1, handR='relaxed',
                head_turn=-0.6, head_tilt=2, gaze=(-0.4, 0.1), expr='datar')
    parts, J, order = figure(cx, fy, hgt, 'ratna', pose)
    kx, ky = J['wrL']
    from rigkit import key7
    extra = f'<g transform="translate({kx-34*s:.0f} {ky+30*s:.0f}) scale({1.5*s:.2f})">{key7(0, 0, 1.0)}</g>'
    return svg_doc_t(compose(parts, order) + extra)


def pose_dimas_berdiri_kunci():
    """Scene 2: Dimas (kiri) menerima kunci: tangan kanan terulur rendah di depan badan (siku turun), tangan kiri menggantung."""
    cx, fy, hgt = 740, 1000, 700
    s = hgt / 770
    pose = dict(legL=(-6, -2), legR=(6, 2), wristR=(cx + 200 * s, fy - 398 * s), bendR=1, handR='flat', hand_angR=-100, hand_syR=0.8,   # telapak tepat di bawah kunci
                reachL=(6, 0.98), bendL=1, handL='relaxed',
                head_turn=0.6, head_tilt=0, gaze=(0.4, 0), expr='ramah')
    return char_layer('dimas', cx, fy, hgt, pose)


def pose_dimas_tas_berjalan():
    """Scene 7: Dimas berjalan keluar gang menjinjing tas (tangan kanan memegang gagang tas), tangan kiri berayun ke belakang."""
    cx, fy, hgt = 900, 1010, 720
    s = hgt / 770
    pose = dict(hip_dx=4, torso_ang=3, legL=(-14, 4), legR=(14, -4), footL='left', footR='right',
                reachR=(8, 0.97), bendR=-1, handR='fist', hand_angR=-4,      # tas dijinjing di sisi badan, lengan lurus (dulu siku keluar, tangan di depan selangkangan)
                reachL=(4, 0.95), bendL=1, handL='relaxed', armlenL=(1.0, 0.95),
                head_turn=-0.5, head_tilt=3, gaze=(-0.4, 0.2), expr='datar')
    parts, J, order = figure(cx, fy, hgt, 'dimas', pose)
    wx, wy = J['wrR']
    # gagang melengkung MASUK ke kepalan (puncak lengkung di balik jari) -> terbaca digenggam, bukan menempel di ujung jari
    bag = (f'<path d="M{wx-26*s:.0f},{wy+80*s:.0f} Q{wx:.0f},{wy-4*s:.0f} {wx+26*s:.0f},{wy+80*s:.0f}" stroke="#2c2219" stroke-width="{9*s:.1f}" fill="none"/>'
           + rr(wx - 70 * s, wy + 76 * s, 140 * s, 140 * s, 16 * s, '#4a3b2c', 'stroke="#07090c" stroke-opacity="0.4" stroke-width="3"')
           + rr(wx - 52 * s, wy + 96 * s, 104 * s, 30 * s, 8 * s, '#3a2e22')
           + f'<ellipse cx="{wx:.0f}" cy="{fy+8*s:.0f}" rx="{70*s:.0f}" ry="{8*s:.0f}" fill="#000" opacity="0.3"/>')
    return svg_doc_t(compose(parts, order, insert={'arm-R': bag}))


def pose_fajar_duduk():
    """Scene 5 kilas balik: Fajar duduk di tepi kasur latar 'kamar' (desaturasi), mulut terbuka tanpa suara.
    Rig lengkap (paha, lutut, telapak di lantai) — dulu torso tanpa kaki di atas balok."""
    cx, seat = 840, 836
    pose = dict(seat_y=seat, thigh_len=0.34, shin_len=0.62, legL=(-26, -4), legR=(26, 4),
                reachL=(8, 0.985), reachR=(8, 0.985), bendL=1, bendR=-1, handL='fist', handR='fist',
                hand_angL=10, hand_angR=-10, shrug=8, head_tilt=-3, gaze=(0, -0.2), expr='panik')
    parts, J, order = figure(cx, 1000, 560, 'fajar', pose)
    dent = (f'<path d="M{cx-150},{seat-6} Q{cx},{seat+22} {cx+150},{seat-6} L{cx+150},{seat+4} Q{cx},{seat+34} {cx-150},{seat+4} Z" fill="#000" opacity="0.28" filter="url(#b14)"/>')
    return svg_doc_t(dent + compose(parts, order))


def pose_ratna_duduk():
    return svg_doc_t(F.rig_seated(1540, 790, 'ratna', 'serius', 610, turn=-0.35))


def pose_dimas_duduk_ratna():
    return svg_doc_t(F.rig_seated(380, 790, 'dimas', 'cemas', 640, turn=0.35))


def bust_layer(ckey, expr, s=1.1):
    # rigkit.bust: leher tebal + bahu lebar (≈2.2x kepala), dagu membulat
    return svg_doc_t(rig_bust(960, 450, s, ckey, expr))


def dokter_ruang():
    """Scene 7: ruang periksa dokter, sederhana (dinding putih kusam, meja, lampu periksa)."""
    b = [f'<rect width="{W}" height="760" fill="#b9c1c4"/>', f'<rect y="760" width="{W}" height="320" fill="#6b7478"/>',
         rr(0, 740, W, 20, 0, '#8a9296'), rr(1200, 420, 560, 340, 6, '#d7dcdc'), rr(1230, 450, 500, 24, 4, '#9aa3a6'),
         rr(300, 300, 360, 220, 8, '#e4e8e8'), rr(320, 320, 320, 180, 4, '#cfd5d6'),
         f'<circle cx="960" cy="120" r="60" fill="#f4f1dc"/>', glow(960, 130, 420, '#f4f1dc', 0.3),
         rr(120, 520, 700, 240, 10, '#7f8a8e'), rr(130, 530, 680, 60, 6, '#e8ecec'),
         darkmask(960, 400, 500, 1500, op=0.55), f'<rect width="{W}" height="{H}" fill="#1a2a3a" opacity="0.35"/>']
    return svg_doc_t(''.join(b), bg='#b9c1c4')


def kamar_lain():
    """Scene 7 malam ketiga: kamar lain (kontrakan teman), lebih polos, biru dingin."""
    b = [f'<rect width="{W}" height="760" fill="#1d2430"/>', f'<rect y="760" width="{W}" height="320" fill="#121820"/>',
         rr(0, 744, W, 16, 0, '#0d1118'), rr(1300, 200, 300, 420, 4, '#0a1220'), rr(1290, 190, 320, 10, 2, '#2a3240'),
         rr(1290, 620, 320, 10, 2, '#2a3240'), rr(300, 800, 700, 130, 16, '#2a3444'), rr(300, 800, 700, 28, 12, '#364254'),
         rr(330, 760, 180, 60, 20, '#44506a'), rr(1100, 700, 200, 16, 4, '#1a1f28'), rr(1120, 716, 14, 80, 3, '#141820'),
         rr(1270, 716, 14, 80, 3, '#141820'), glow(1450, 410, 300, '#6f8bb0', 0.12), darkmask(700, 600, 300, 1400, op=0.7)]
    return svg_doc_t(''.join(b), bg='#0b1220')


def krl_window():
    """Scene 3 montase: jendela KRL dengan kota lewat (biru pagi)."""
    b = [f'<rect width="{W}" height="{H}" fill="#1a2230"/>', rr(0, 0, W, 180, 0, '#262c36'), rr(0, 900, W, 180, 0, '#1b1f27'),
         rr(120, 200, 1680, 680, 20, '#0c1a2c'), rr(140, 220, 1640, 640, 14, '#7f95ad')]
    rng = random.Random(9)
    for i in range(26):
        x = 140 + i * 64 + rng.uniform(-10, 10); h = rng.uniform(120, 420)
        b.append(rr(x, 860 - h, 56, h, 2, rng.choice(['#4e5e73', '#3f4e60', '#5a6a80'])))
    b.append(rr(140, 760, 1640, 100, 0, '#2f3a48'))
    b.append(rr(960 - 10, 180, 20, 720, 0, '#262c36'))
    b.append(darkmask(960, 540, 600, 1500, op=0.5))
    return svg_doc_t(''.join(b), bg='#1a2230')


def kantor():
    b = [f'<rect width="{W}" height="{H}" fill="#202a33"/>', rr(0, 760, W, 320, 0, '#141b22')]
    for i in range(4):
        x = 160 + i * 440
        b.append(rr(x, 560, 360, 200, 6, '#2c3844')); b.append(rr(x + 60, 400, 240, 150, 6, '#0d1218'))
        b.append(rr(x + 72, 412, 216, 126, 3, '#4f7aa8', 'opacity="0.55"'))
        b.append(rr(x + 170, 550, 20, 20, 2, '#0d1218'))
    b.append(rr(0, 0, W, 60, 0, '#2a3640'))
    for x in range(200, W, 480):
        b.append(rr(x, 60, 220, 14, 4, '#dfe6ea', 'opacity="0.5"'))
    b.append(darkmask(960, 500, 500, 1500, op=0.55))
    return svg_doc_t(''.join(b), bg='#202a33')


def nasi_bungkus():
    """Dimas makan nasi bungkus di kamar (close-up meja): kertas cokelat, sendok."""
    b = [f'<rect width="{W}" height="{H}" fill="#171a14"/>', rr(0, 620, W, 460, 0, '#241f18'),
         f'<path d="M560,700 Q960,560 1360,700 L1300,900 L620,900 Z" fill="#a7865a"/>',
         f'<path d="M640,720 Q960,620 1280,720 L1240,860 L680,860 Z" fill="#e7dcc0"/>',
         f'<ellipse cx="960" cy="800" rx="200" ry="60" fill="#d9c7a2"/>', rr(1120, 740, 300, 20, 10, '#9aa4b0'),
         f'<ellipse cx="1420" cy="750" rx="40" ry="22" fill="#9aa4b0"/>', glow(960, 300, 500, PAL['amber'], 0.2),
         darkmask(960, 760, 400, 1300, op=0.65)]
    return svg_doc_t(''.join(b), bg='#171a14')


def ojek_layar():
    """Scene 6: layar aplikasi ojek generik 'Tidak ada pengemudi' (ponsel di tengah)."""
    px, py, pw, ph = 630, 40, 540, 900
    b = [f'<rect width="{W}" height="{H}" fill="#06080c"/>', glow(960, 540, 520, '#4a6489', 0.2),
         rr(px - 14, py - 14, pw + 28, ph + 28, 64, '#111418'), rr(px, py, pw, ph, 50, '#0c1016'),
         rr(px + 210, py + 18, 120, 26, 13, '#000'), rr(px, py + 60, pw, 520, 0, '#1a2a22')]
    rng = random.Random(6)
    for _ in range(14):
        x = px + rng.uniform(20, pw - 60); y = py + rng.uniform(80, 540)
        b.append(rr(x, y, rng.uniform(30, 120), rng.uniform(16, 50), 4, '#223a2c'))
    b.append(f'<circle cx="{px+pw/2}" cy="{py+330}" r="22" fill="#5fb1d6"/><circle cx="{px+pw/2}" cy="{py+330}" r="60" fill="#5fb1d6" opacity="0.2"/>')
    b.append(rr(px + 24, py + 600, pw - 48, 240, 24, '#141b26'))
    b.append(label(px + pw / 2, py + 690, 'Tidak ada pengemudi', 34, '#e4e9f1', anchor='middle')[0])
    b.append(label(px + pw / 2, py + 736, 'di sekitar Anda', 26, '#8fa0b8', anchor='middle')[0])
    b.append(rr(px + 80, py + 770, pw - 160, 50, 25, '#2f4a3a'))
    b.append(label(px + pw / 2, py + 804, 'Coba lagi', 24, '#cfe3d8', anchor='middle')[0])
    return svg_doc_t(''.join(b), bg='#06080c')


def ponsel_layar(judul, sub, kind):
    """Layar ponsel penuh: kind=call (Panggilan masuk — Ibu), dialing (Memanggil Ibu...), reject."""
    px, py, pw, ph = 630, 40, 540, 900
    b = [f'<rect width="{W}" height="{H}" fill="#06080c"/>', glow(960, 540, 520, '#4a6489', 0.2),
         rr(px - 14, py - 14, pw + 28, ph + 28, 64, '#111418'), rr(px, py, pw, ph, 50, '#0c1016'),
         rr(px + 210, py + 18, 120, 26, 13, '#000')]
    b.append(f'<circle cx="{px+pw/2}" cy="{py+300}" r="80" fill="#5c4f36"/>')
    b.append(label(px + pw / 2, py + 324, 'I', 72, '#e4e9f1', anchor='middle')[0])
    b.append(oswald(px + pw / 2, py + 450, judul, 54, '#e4e9f1', tracking=2, anchor='middle')[0])
    b.append(label(px + pw / 2, py + 500, sub, 28, '#8fa0b8', anchor='middle')[0])
    if kind == 'call':
        b.append(f'<circle cx="{px+140}" cy="{py+760}" r="52" fill="#b3372b"/>')
        b.append(f'<circle cx="{px+pw-140}" cy="{py+760}" r="52" fill="#2f8a4a"/>')
        for cx_, rot in ((px + 140, 135), (px + pw - 140, -45)):
            b.append(f'<g transform="translate({cx_} {py+760}) rotate({rot})"><path d="M-18,-6 q18,-14 36,0 l-6,10 q-12,-8 -24,0 Z M-18,-6 l-6,10 q6,22 30,26 l6,-10 q-18,-4 -30,-26 Z" fill="#fff"/></g>')
    elif kind == 'dialing':
        b.append(f'<circle cx="{px+pw/2}" cy="{py+760}" r="52" fill="#b3372b"/>')
    return svg_doc_t(''.join(b), bg='#06080c')


def chat_ui():
    """Scene 7: layar chat generik KOSONG (gelembung ditambahkan oleh Remotion). Header 'Ibu'."""
    px, py, pw, ph = 630, 40, 540, 900
    b = [f'<rect width="{W}" height="{H}" fill="#06080c"/>', glow(960, 540, 520, '#4a6489', 0.2),
         rr(px - 14, py - 14, pw + 28, ph + 28, 64, '#111418'), rr(px, py, pw, ph, 50, '#0c1016'),
         rr(px + 210, py + 18, 120, 26, 13, '#000'), rr(px, py, pw, 150, 50, '#141b26'), rr(px, py + 100, pw, 50, 0, '#141b26'),
         label(px + 32, py + 118, '←', 34, '#cfd6e4')[0], f'<circle cx="{px+110}" cy="{py+106}" r="30" fill="#5c4f36"/>',
         label(px + 110, py + 117, 'I', 30, '#e4e9f1', anchor='middle')[0], label(px + 156, py + 100, 'Ibu', 32, '#e4e9f1')[0],
         rr(px + 24, py + ph - 100, pw - 120, 64, 32, '#141b26'), label(px + 54, py + ph - 58, 'Ketik pesan', 24, '#5a6678')[0],
         f'<circle cx="{px+pw-56}" cy="{py+ph-68}" r="32" fill="#2f4a3a"/>']
    return svg_doc_t(''.join(b), bg='#06080c')


def black():
    return svg_doc_t('', bg='#000000')


BUILD = {
    'kamar': bg_kamar, 'kamar-hangat': bg_kamar_hangat,
    'layer-jam-0300': lambda: layer_jam('03:00'), 'layer-jam-0259': lambda: layer_jam('02:59'), 'layer-jam-0258': lambda: layer_jam('02:58'),
    'layer-jam-0300-nocolon': lambda: layer_jam('03:00', colon=False),
    'layer-celah-bayangan': layer_celah_bayangan, 'layer-celah-oranye': layer_celah_oranye,
    'insert-jam-bg': insert_jam_bg, 'insert-jam-0258': lambda: insert_jam_digit('02:58'), 'insert-jam-0259': lambda: insert_jam_digit('02:59'),
    'insert-jam-0300': lambda: insert_jam_digit('03:00'),
    'insert-celah-bg': insert_celah_bg, 'insert-celah-bayangan': insert_celah_bayangan,
    'insert-gagang-bg': insert_gagang_bg, 'insert-gagang-tuas': insert_gagang_tuas, 'insert-gagang-tangan': insert_gagang_tangan,
    'insert-kering': insert_kering,
    'lorong': bg_lorong_clean, 'lorong-basah': bg_lorong_basah, 'gang': bg_gang, 'ratna': bg_ratna, 'ibu': bg_ibu,
    'pose-rian-helm': pose_rian_helm, 'pose-dimas-lorong': pose_dimas_berdiri_lorong, 'pose-ratna-kunci': pose_ratna_berdiri,
    'pose-dimas-kunci': pose_dimas_berdiri_kunci, 'pose-dimas-tas': pose_dimas_tas_berjalan, 'pose-fajar-duduk': pose_fajar_duduk,
    'pose-ratna-duduk': pose_ratna_duduk, 'pose-dimas-duduk-ratna': pose_dimas_duduk_ratna,
    'bust-dimas-takut': lambda: bust_layer('dimas', 'takut'), 'bust-dimas-waspada': lambda: bust_layer('dimas', 'waspada'),
    'bust-dimas-panik': lambda: bust_layer('dimas', 'panik'), 'bust-rian-ramah': lambda: bust_layer('rian', 'ramah'),
    'bust-rian-bingung': lambda: bust_layer('rian', 'bingung'), 'bust-ratna-serius': lambda: bust_layer('ratna', 'serius'),
    'bust-ratna-datar': lambda: bust_layer('ratna', 'datar'),
    'dokter': dokter_ruang, 'kamar-lain': kamar_lain, 'krl': krl_window, 'kantor': kantor, 'nasi': nasi_bungkus,
    'ojek': ojek_layar, 'call-ibu': lambda: ponsel_layar('Ibu', 'Panggilan masuk', 'call'),
    'dialing-ibu': lambda: ponsel_layar('Ibu', 'Memanggil...', 'dialing'),
    'reject-ibu': lambda: ponsel_layar('Ibu', 'Panggilan ditolak', 'none'),
    'chat-ui': chat_ui,
}

if __name__ == '__main__':
    names = sys.argv[1:] or list(BUILD)
    for n in names:
        svg = BUILD[n]()
        p = os.path.join(OUT, n + '.png')
        render(svg, p)
        print('OK', n, os.path.getsize(p) // 1024, 'KB')
