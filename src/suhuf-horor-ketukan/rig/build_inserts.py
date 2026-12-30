"""Insert wajib (5) + halaman style guide. PNG 1920x1080, render Chromium."""
import os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from horrorkit import (W, H, PAL, svg_doc, grain, vignette, rain, label, oswald, rr, glow,
                       darkmask, clip_g, seg_clock, slate, contrast)
from render import render
from build_frames import caption, pintu

OUT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'src')


def save(name, svg):
    open(os.path.join(SRC, name + '.svg'), 'w').write(svg)
    render(svg, os.path.join(OUT, name + '.png'))
    print('OK', name)


def tag(teks):
    return slate(teks)


# ---------------------------------------------------------------- I1 JAM 03:00
def i_jam():
    b = [f'<rect width="{W}" height="{H}" fill="#050608"/>']
    b.append(f'<rect y="700" width="{W}" height="380" fill="#0d0b09"/>')
    b.append(rr(360, 300, 1200, 420, 40, '#0a0b0e'))
    b.append(rr(380, 320, 1160, 380, 30, '#020203'))
    b.append(glow(960, 510, 640, PAL['red'], 0.16))
    clk, cw = seg_clock(0, 0, 250, '03:00', PAL['red'])
    b.append(f'<g transform="translate({960-cw/2:.0f} 385)">{clk}</g>')
    b.append(f'<path d="M380,720 L1540,720 L1700,900 L220,900 Z" fill="{PAL["red"]}" opacity="0.06"/>')
    # inset kecil urutan 02:59 -> 03:00 (keterangan transisi, bukan jam kedua di frame)
    b.append(rr(1500, 790, 360, 120, 10, PAL['ink'], 'opacity="0.7"'))
    c1, w1 = seg_clock(0, 0, 44, '02:59', PAL['red'], op=0.45)
    b.append(f'<g transform="translate(1528 812)">{c1}</g>')
    b.append(label(1528, 892, 'transisi: 02:59 → 03:00, potong keras', 20, PAL['fog'])[0])
    b.append(grain(0.07)); b.append(vignette(1.0))
    b.append(caption('INSERT 01 — JAM DIGITAL 03:00', 'Satu-satunya merah di film #FF3524 · glow tipis ke meja · titik dua TIDAK berkedip (waktu "berhenti")'))
    b.append(tag('INSERT 1/5'))
    return svg_doc(''.join(b), bg='#050608')


# ---------------------------------------------------------------- I2 CELAH BAWAH PINTU
def i_celah():
    b = [f'<rect width="{W}" height="{H}" fill="#0b0f0a"/>']
    b.append(rr(0, 0, W, 640, 0, '#4a5845'))
    b.append(rr(160, 60, 1600, 520, 6, '#323d2e'))
    b.append(rr(190, 90, 1540, 460, 4, '#3a4537', 'opacity="0.5"'))
    b.append(rr(0, 600, W, 40, 0, '#232b20'))
    # celah terang amber
    b.append(rr(0, 640, W, 34, 0, '#c79a45'))
    b.append(glow(960, 660, 700, PAL['amber'], 0.14))
    # dua bayangan kaki DIAM
    for x0 in (700, 1060):
        b.append(rr(x0, 640, 160, 34, 2, PAL['ink']))
    b.append(f'<rect y="674" width="{W}" height="406" fill="#15140f"/>')
    b.append(f'<path d="M0,674 L1920,674 L1920,940 L0,940 Z" fill="{PAL["amber"]}" opacity="0.12"/>')
    for x0, x1 in ((700, 860), (1060, 1220)):
        b.append(f'<path d="M{x0},674 L{x1},674 L{x1+60},1000 L{x0-60},1000 Z" fill="{PAL["ink"]}" opacity="0.6"/>')
    rng = random.Random(4)
    for _ in range(14):
        xx = rng.uniform(0, W)
        b.append(f'<line x1="{xx:.0f}" y1="{rng.uniform(700,1060):.0f}" x2="{xx+rng.uniform(30,120):.0f}" y2="{rng.uniform(700,1060):.0f}" stroke="#2a261d" stroke-width="2" opacity="0.5"/>')
    b.append(darkmask(960, 660, 400, 1300, op=0.6))
    b.append(grain(0.07)); b.append(vignette(0.9))
    b.append(caption('INSERT 02 — CELAH BAWAH PINTU', 'Low angle dari lantai kamar · dua blok hitam TIDAK bergerak sepanjang shot · tanpa wujud, tanpa jari, tanpa mata'))
    b.append(tag('INSERT 2/5'))
    return svg_doc(''.join(b), bg='#0b0f0a')


# ---------------------------------------------------------------- I3 GAGANG PINTU BERGERAK
def i_gagang():
    b = [f'<rect width="{W}" height="{H}" fill="#2d3629"/>']
    for x in range(0, W, 120):
        b.append(f'<line x1="{x}" y1="0" x2="{x+30}" y2="{H}" stroke="#262e23" stroke-width="3" opacity="0.5"/>')
    b.append(rr(1560, 0, 360, H, 0, '#141a12'))
    b.append(rr(1580, 0, 340, H, 0, '#1d241a'))
    # plat + gagang tuas (posisi awal samar = ghost, posisi akhir turun 18°)
    b.append(rr(760, 280, 120, 460, 16, '#6a7480'))
    b.append(rr(776, 296, 88, 428, 10, '#525b66'))
    b.append(f'<circle cx="820" cy="430" r="40" fill="#7f8995"/>')
    b.append(rr(804, 600, 32, 64, 10, '#15181c'))
    b.append(f'<g opacity="0.22"><rect x="790" y="404" width="520" height="52" rx="26" fill="#b2bcc8"/></g>')
    b.append(f'<g transform="rotate(18 820 430)"><rect x="790" y="404" width="520" height="52" rx="26" fill="#9aa4b0"/>'
             f'<rect x="790" y="404" width="520" height="16" rx="8" fill="#d0d8e2" opacity="0.6"/></g>')
    # satu busur gerak dari ujung ghost ke ujung akhir, pusat di poros
    import math
    r = 540
    x1, y1 = 820 + r, 430
    x2, y2 = 820 + r * math.cos(math.radians(18)), 430 + r * math.sin(math.radians(18))
    b.append(f'<path d="M{x1:.0f},{y1:.0f} A{r},{r} 0 0 1 {x2:.0f},{y2:.0f}" stroke="{PAL["bone"]}" stroke-width="4" fill="none" opacity="0.7" stroke-dasharray="10 8"/>')
    b.append(f'<path d="M{x2-14:.0f},{y2-18:.0f} L{x2:.0f},{y2:.0f} L{x2+18:.0f},{y2-10:.0f}" stroke="{PAL["bone"]}" stroke-width="4" fill="none" opacity="0.7"/>')
    b.append(darkmask(900, 450, 200, 1300, op=0.75))
    b.append(grain(0.07)); b.append(vignette(0.9))
    b.append(caption('INSERT 03 — GAGANG PINTU BERGERAK DARI LUAR', 'Scene 6 · close-up, gagang turun ±18° SENDIRI, pelan 3 dtk · ghost = posisi awal · detak jantung hanya di shot ini'))
    b.append(tag('INSERT 3/5'))
    return svg_doc(''.join(b), bg='#2d3629')


# ---------------------------------------------------------------- I4 LANTAI KERING (top-down)
def i_kering():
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
    # pintu 7 di atas (ambang)
    b.append(rr(560, 0, 800, 120, 0, '#2c3529'))
    b.append(rr(540, 116, 840, 24, 2, '#3c3a33'))
    # dua telapak kaki KERING: matte, tanpa kilap, tepi tegas
    for cx_, cy_, rot in ((850, 430, -4), (1070, 430, 4)):
        b.append(f'<g transform="translate({cx_} {cy_}) rotate({rot}) scale(1.5 1.5)">'
                 f'<path d="M0,-92 C40,-92 46,-44 40,0 C34,50 38,86 0,92 C-36,86 -30,46 -36,0 C-42,-50 -38,-92 0,-92 Z" fill="#05070a" opacity="0.6" transform="scale(1.08)"/>'
                 f'<path d="M0,-92 C40,-92 46,-44 40,0 C34,50 38,86 0,92 C-36,86 -30,46 -36,0 C-42,-50 -38,-92 0,-92 Z" fill="#5d5a4e"/></g>')
    b.append(f'<path d="M1200,520 L1460,640" stroke="{PAL["amber"]}" stroke-width="3"/>')
    b.append(rr(1460, 610, 380, 120, 8, PAL['ink'], 'opacity="0.7"'))
    b.append(label(1484, 656, 'KERING, matte', 28, PAL['amber'])[0])
    b.append(label(1484, 700, 'lantai sekitar basah, berkilap', 22, PAL['fog'])[0])
    b.append(darkmask(960, 430, 360, 1250, op=0.6))
    b.append(grain(0.06)); b.append(vignette(0.85))
    b.append(caption('INSERT 04 — LANTAI KERING DI DEPAN PINTU 7 (TOP-DOWN)', 'Scene 5 & epilog · seukuran dua telapak kaki · ditahan lama, tanpa musik · tidak ada jejak kaki menuju/menjauh'))
    b.append(tag('INSERT 4/5'))
    return svg_doc(''.join(b), bg='#191c1f')


# ---------------------------------------------------------------- I5 CHAT GENERIK
def bubble(x, y, w, teks_lines, mine, meta, size=30):
    h = 26 + len(teks_lines) * (size + 10) + 34
    fill = '#2f4a3a' if mine else '#1e2633'
    out = [rr(x, y, w, h, 22, fill)]
    for i, t in enumerate(teks_lines):
        out.append(label(x + 26, y + 26 + size + i * (size + 10) - 6, t, size, '#e4e9f1')[0])
    out.append(label(x + w - (72 if mine else 24), y + h - 16, meta.strip(), 18, '#8d9bb3', anchor='end')[0])
    return ''.join(out), h


def checks(x, y, color='#9a9a9a'):
    return (f'<path d="M{x},{y} l8,9 l16,-18" stroke="{color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
            f'<path d="M{x+12},{y} l8,9 l16,-18" stroke="{color}" stroke-width="3.5" fill="none" stroke-linecap="round"/>')


def i_chat():
    b = [f'<rect width="{W}" height="{H}" fill="#06080c"/>']
    b.append(glow(960, 540, 520, '#4a6489', 0.2))
    px, py, pw, ph = 630, 40, 540, 900
    b.append(rr(px - 14, py - 14, pw + 28, ph + 28, 64, '#111418'))
    b.append(rr(px, py, pw, ph, 50, '#0c1016'))
    b.append(rr(px + 210, py + 18, 120, 26, 13, '#000'))
    # header chat generik (tanpa logo)
    b.append(rr(px, py, pw, 150, 50, '#141b26'))
    b.append(rr(px, py + 100, pw, 50, 0, '#141b26'))
    b.append(label(px + 32, py + 118, '←', 34, '#cfd6e4')[0])
    b.append(f'<circle cx="{px+110}" cy="{py+106}" r="30" fill="#5c4f36"/>')
    b.append(label(px + 110, py + 117, 'I', 30, '#e4e9f1', anchor='middle')[0])
    b.append(label(px + 156, py + 100, 'Ibu', 32, '#e4e9f1')[0])
    b.append(label(px + 156, py + 132, 'sedang merekam pesan suara...', 20, '#8fb59a')[0])
    y = py + 190
    s, h = bubble(px + 24, y, 330, ['Mas, kamu pulang?'], False, '03:02'); b.append(s); y += h + 18
    s, h = bubble(px + 136, y, 380, ['Enggak, Bu. Aku', 'masih di Jakarta.'], True, '03:02      '); b.append(s)
    b.append(checks(px + 136 + 380 - 56, y + h - 30, '#5f8fd6')); y += h + 18
    s, h = bubble(px + 24, y, 400, ['Lho, terus yang di', 'depan rumah siapa?'], False, '03:03'); b.append(s); y += h + 26
    # pesan akhir: BU JANGAN DIJAWAB + dua centang ABU-ABU
    s, h = bubble(px + 86, y, 430, ['BU JANGAN DIJAWAB'], True, '03:03      ', size=34)
    b.append(s); b.append(checks(px + 86 + 430 - 56, y + h - 30)); y += h
    b.append(rr(px + 86 - 6, y - h - 6, 442, h + 12, 26, 'none', f'stroke="{PAL["amber"]}" stroke-width="3" opacity="0.7"'))
    b.append(rr(px + 24, py + ph - 100, pw - 120, 64, 32, '#141b26'))
    b.append(label(px + 54, py + ph - 58, 'Ketik pesan', 24, '#5a6678')[0])
    b.append(f'<circle cx="{px+pw-56}" cy="{py+ph-68}" r="32" fill="#2f4a3a"/>')
    # anotasi
    b.append(f'<path d="M{px+520},{y-40} L1340,{y-40}" stroke="{PAL["amber"]}" stroke-width="3"/>')
    b.append(rr(1340, y - 110, 520, 140, 8, PAL['ink'], 'opacity="0.75"'))
    b.append(label(1366, y - 66, 'dua centang ABU-ABU #9A9A9A', 26, PAL['amber'])[0])
    b.append(label(1366, y - 30, 'tidak pernah berubah biru (dibaca)', 22, PAL['fog'])[0])
    b.append(label(1366, y + 4, 'centang biru #5F8FD6 hanya di pesan lama', 20, PAL['fog'])[0])
    b.append(rr(60, 230, 520, 210, 8, PAL['ink'], 'opacity="0.6"'))
    b.append(oswald(90, 284, 'UI GENERIK', 30, PAL['bone'], tracking=3)[0])
    for i, t in enumerate(['tanpa logo / warna merek WhatsApp', 'avatar huruf, bukan foto', 'font Inter, gelembung radius 22']):
        b.append(label(90, 330 + i * 34, '— ' + t, 22, PAL['fog'])[0])
    b.append(grain(0.05)); b.append(vignette(0.8))
    b.append(caption('INSERT 05 — LAYAR CHAT GENERIK, BIDIKAN AKHIR', 'Scene 8 · tampil penuh lalu potong ke hitam · tanpa logo aplikasi · jam di gelembung = 03:0x'))
    b.append(tag('INSERT 5/5'))
    return svg_doc(''.join(b), bg='#06080c')


# ---------------------------------------------------------------- STYLE GUIDE
def style_guide():
    b = [f'<rect width="{W}" height="{H}" fill="{PAL["night"]}"/>']
    b.append(oswald(80, 110, 'STYLE GUIDE — KETUKAN 03:00', 64, PAL['bone'], tracking=5)[0])
    b.append(label(80, 156, 'Suhuf Pengetahuan · horor fiksi · 16:9 1920×1080 · ilustrasi vektor sinematik gelap, cel-shading 2 tone', 24, '#9aa7bd')[0])
    # palet
    pal = [('INK', PAL['ink'], 'bayangan, celah'), ('NIGHT', PAL['night'], 'dasar malam'),
           ('NIGHT 2', PAL['night2'], 'dinding terkena'), ('STEEL', PAL['steel'], 'rim light dingin'),
           ('MOSS', PAL['moss'], 'dinding kos, air'), ('MOSS L', PAL['moss_l'], 'hijau kusam terang'),
           ('AMBER', PAL['amber'], 'bohlam, celah pintu'), ('BONE', PAL['bone'], 'teks utama'),
           ('RED', PAL['red'], 'HANYA jam digital')]
    b.append(oswald(80, 230, 'PALET', 30, PAL['amber'], tracking=3)[0])
    for i, (nm, c, use) in enumerate(pal):
        x = 80 + (i % 3) * 300; y = 260 + (i // 3) * 120
        b.append(rr(x, y, 90, 90, 10, c, f'stroke="{PAL["fog"]}" stroke-width="1"'))
        b.append(oswald(x + 106, y + 30, nm, 24, PAL['bone'], tracking=2)[0])
        b.append(label(x + 106, y + 58, c.upper(), 20, '#9aa7bd')[0])
        b.append(label(x + 106, y + 84, use, 17, PAL['fog'])[0])
    # aturan cahaya
    b.append(oswald(80, 650, 'ATURAN PENCAHAYAAN', 30, PAL['amber'], tracking=3)[0])
    rules = ['1 sumber hangat per frame (bohlam/celah) + 1 sumber dingin (nako/hujan)',
             'Merah #FF3524 hanya untuk jam digital — tidak di tempat lain',
             'Bayangan panjang, falloff gelap ke tepi (vignette 0.85–1.0)',
             'Wajah: cel shadow 2 tone, rim light STEEL di sisi gelap',
             'Kilas balik: saturasi -40, tint #8A93A5, tanpa amber',
             'Makhluk TIDAK PERNAH tampil: hanya blok hitam diam / gagang bergerak',
             'Tanpa darah, gore, atau jumpscare visual']
    for i, r in enumerate(rules):
        b.append(label(80, 694 + i * 38, '— ' + r, 22, PAL['bone'], op=0.92)[0])
    # tipografi + judul
    tx = 1000
    b.append(oswald(tx, 230, 'TIPOGRAFI', 30, PAL['amber'], tracking=3)[0])
    b.append(rr(tx, 254, 840, 330, 12, '#050709'))
    b.append(glow(tx + 420, 420, 300, PAL['red'], 0.06))
    for i, ln in enumerate(['JANGAN PERNAH MENJAWAB', 'KETUKAN PINTU', 'JAM 3 PAGI']):
        sz = [62, 62, 96][i]; col = [PAL['bone'], PAL['bone'], PAL['red']][i]
        b.append(oswald(tx + 420, 336 + [0, 76, 180][i], ln, sz, col, tracking=6, anchor='middle')[0])
    b.append(label(tx, 618, 'Judul: Oswald SemiBold/Bold, tracking +6%, CAPS, 3 baris, rata tengah', 21, PAL['bone'], op=0.9)[0])
    b.append(label(tx, 650, '"JAM 3 PAGI" merah (satu-satunya merah selain jam). Muncul setelah ketukan terakhir.', 21, PAL['bone'], op=0.9)[0])
    b.append(label(tx, 682, 'Teks layar/subtitle: Inter Medium 44–52px @1080p, putih tulang, bayangan 60%', 21, PAL['bone'], op=0.9)[0])
    b.append(label(tx, 714, 'Font OFL (Oswald, Inter) — lisensi di template/fonts/', 19, PAL['fog'])[0])
    # safe area diagram
    b.append(oswald(tx, 780, 'UKURAN & SAFE AREA', 30, PAL['amber'], tracking=3)[0])
    sx, sy, sw_, sh_ = tx, 800, 384, 216
    b.append(rr(sx, sy, sw_, sh_, 2, '#1a2333', f'stroke="{PAL["fog"]}" stroke-width="2"'))
    b.append(rr(sx + sw_ * 0.035, sy + sh_ * 0.035, sw_ * 0.93, sh_ * 0.93, 0, 'none', f'stroke="{PAL["amber"]}" stroke-width="2" stroke-dasharray="6 4"'))
    b.append(rr(sx + sw_ * 0.05, sy + sh_ * 0.05, sw_ * 0.9, sh_ * 0.9, 0, 'none', f'stroke="{PAL["bone"]}" stroke-width="2"'))
    b.append(rr(sx + sw_ * 0.1, sy + sh_ * 0.78, sw_ * 0.8, sh_ * 0.12, 3, '#cfd6e4', 'opacity="0.25"'))
    b.append(label(sx + sw_ / 2, sy + sh_ * 0.87, 'zona subtitle', 13, PAL['bone'], anchor='middle')[0])
    for i, t in enumerate(['Master 1920×1080, 24/25 fps, 16:9', 'Action safe 93% (1786×1004) — garis putus amber',
                            'Title safe 90% (1728×972) — garis putih', 'Subtitle: bawah 10–22% tinggi frame',
                            'Hindari teks di kanan-bawah (UI YouTube)', 'Cek kebaca di 640×360 (sudah diuji)']):
        b.append(label(sx + sw_ + 30, sy + 26 + i * 34, t, 19, PAL['bone'], op=0.9)[0])
    cr = contrast(PAL['bone'], PAL['night'])
    b.append(label(80, 968, f'Kontras: BONE/NIGHT {cr:.1f}:1 · #9AA7BD/NIGHT {contrast("#9aa7bd", PAL["night"]):.1f}:1', 20, PAL['fog'])[0])
    b.append(label(80, 998, f'AMBER/INK {contrast(PAL["amber"], PAL["ink"]):.1f}:1 · semua lolos WCAG AA (≥4.5:1)', 20, PAL['fog'])[0])
    b.append(grain(0.04))
    b.append(tag('STYLE GUIDE'))
    return svg_doc(''.join(b))


ITEMS = [('insert-01-jam-0300', i_jam), ('insert-02-celah-pintu', i_celah), ('insert-03-gagang-pintu', i_gagang),
         ('insert-04-lantai-kering', i_kering), ('insert-05-chat-generik', i_chat), ('style-guide', style_guide)]

if __name__ == '__main__':
    only = sys.argv[1:]
    for name, fn in ITEMS:
        if only and not any(o in name for o in only):
            continue
        save(name, fn())
