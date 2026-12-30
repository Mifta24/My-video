"""Suhuf Pengetahuan — horrorkit v1.
Toolkit SVG untuk episode horor "Jangan Pernah Menjawab Ketukan Pintu Jam 3 Pagi".
Gaya: ilustrasi vektor sinematik gelap (cel-shading), BUKAN render anime realis.
Semua elemen digambar dari kode; teks diubah ke path (fontTools).
"""
import math, os, random
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1920, 1080

# ---------------------------------------------------------------- palet global
PAL = dict(
    ink='#04060a',      # hitam pekat (shadow mutlak, siluet makhluk)
    night='#0b1220',    # biru-hitam dasar malam
    night2='#131f33',   # biru gelap kedua (dinding kena cahaya)
    steel='#22304a',    # biru abu (rim light, logam)
    fog='#6b7a93',      # abu kebiruan (teks sekunder, kabut)
    bone='#cfd6e4',     # putih tulang (teks utama, highlight)
    moss='#36412e',     # hijau kusam (dinding kos, air banjir)
    moss_l='#4c5a3d',   # hijau kusam terang
    amber='#d8a94e',    # kuning redup (bohlam)
    amber_d='#8a6a26',  # kuning redup gelap
    red='#ff3524',      # merah jam digital (SATU-SATUNYA merah di film)
)

# ---------------------------------------------------------------- teks -> path
_fonts = {}

def _font(name):
    if name not in _fonts:
        f = TTFont(os.path.join(HERE, 'fonts', name))
        _fonts[name] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm, f['hmtx'])
    return _fonts[name]

def text_path(fontfile, text, size, tracking=0.0):
    """-> (d, width, (xmin,ymin,xmax,ymax)) px, baseline y=0, kiri x=0, y ke bawah."""
    f, gs, cmap, upem, hmtx = _font(fontfile)
    s = size / upem
    pen = SVGPathPen(gs); bp = BoundsPen(gs)
    x = 0.0
    for ch in text:
        gn = cmap.get(ord(ch))
        if gn is None:
            x += size * 0.3; continue
        t = (s, 0, 0, -s, x, 0)
        gs[gn].draw(TransformPen(pen, t))
        gs[gn].draw(TransformPen(bp, t))
        x += hmtx[gn][0] * s + tracking
    width = x - tracking
    return pen.getCommands(), width, (bp.bounds or (0, 0, 0, 0))

def label(x, y, text, size, fill, font='Inter.ttf', tracking=0.0, anchor='start', bold=0.0, op=1.0):
    d, w, _ = text_path(font, text, size, tracking)
    if anchor == 'middle': x -= w / 2
    elif anchor == 'end':  x -= w
    stroke = f' stroke="{fill}" stroke-width="{bold}"' if bold else ''
    return (f'<path transform="translate({x:.1f},{y:.1f})" d="{d}" fill="{fill}"'
            f'{stroke} opacity="{op}"/>'), w

def oswald(x, y, text, size, fill, tracking=0.0, anchor='start', bold=0.0, op=1.0):
    return label(x, y, text, size, fill, 'Oswald.ttf', tracking, anchor, bold, op)

def lum(hexc):
    hexc = hexc.lstrip('#'); r, g, b = (int(hexc[i:i+2], 16) for i in (0, 2, 4))
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)

def contrast(a, b):
    la, lb = lum(a), lum(b)
    if la < lb: la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)

# ---------------------------------------------------------------- svg dasar
COMMON_DEFS = f'''
<filter id="b6"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b14"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="b30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="b60" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="60"/></filter>
<filter id="grainF" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.35 0.35 0.35 0 0"/>
</filter>
<radialGradient id="vig" cx="50%" cy="46%" r="72%">
  <stop offset="55%" stop-color="#000" stop-opacity="0"/>
  <stop offset="100%" stop-color="#000" stop-opacity="0.62"/>
</radialGradient>
'''

def svg_doc(body, defs='', w=W, h=H, bg=PAL['night']):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}">'
            f'<defs>{COMMON_DEFS}{defs}</defs>'
            f'<rect width="{w}" height="{h}" fill="{bg}"/>'
            f'{body}</svg>')

def grain(op=0.05, w=W, h=H):
    return f'<rect width="{w}" height="{h}" filter="url(#grainF)" opacity="{op}"/>'

def vignette(op=1.0, w=W, h=H):
    return f'<rect width="{w}" height="{h}" fill="url(#vig)" opacity="{op}"/>'

def rain(n, x0, x1, y0, y1, seed=1, dx=-14, ln=(40, 130), color='#aebdd4', op=0.14, sw=2):
    rng = random.Random(seed); out = []
    for _ in range(n):
        x = rng.uniform(x0, x1); y = rng.uniform(y0, y1)
        l = rng.uniform(*ln); o = op * rng.uniform(0.4, 1.0)
        out.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x+dx*l/90:.0f}" y2="{y+l:.0f}" '
                   f'stroke="{color}" stroke-width="{sw}" opacity="{o:.2f}" stroke-linecap="round"/>')
    return ''.join(out)

def rr(x, y, w, h, r, fill, extra=''):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fill}" {extra}/>'

_gid = [0]

def glow(cx, cy, r, color, op=0.5, blur=None):
    """Glow halus via radialGradient (tidak bergantung filter blur)."""
    _gid[0] += 1; gid = f'gl{_gid[0]}'
    return (f'<radialGradient id="{gid}"><stop offset="0" stop-color="{color}" stop-opacity="{op}"/>'
            f'<stop offset="0.35" stop-color="{color}" stop-opacity="{op*0.45:.3f}"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>'
            f'<circle cx="{cx}" cy="{cy}" r="{r*1.6:.0f}" fill="url(#{gid})"/>')

def darkmask(cx, cy, r0, r1, color='#04060a', op=0.8, w=W, h=H):
    """Falloff cahaya: transparan di sekitar sumber, gelap di luar."""
    _gid[0] += 1; gid = f'dm{_gid[0]}'
    return (f'<radialGradient id="{gid}" gradientUnits="userSpaceOnUse" cx="{cx}" cy="{cy}" r="{r1}">'
            f'<stop offset="0" stop-color="{color}" stop-opacity="0"/>'
            f'<stop offset="{r0/r1:.3f}" stop-color="{color}" stop-opacity="0"/>'
            f'<stop offset="1" stop-color="{color}" stop-opacity="{op}"/></radialGradient>'
            f'<rect width="{w}" height="{h}" fill="url(#{gid})"/>')

def clip_g(content, path_d):
    _gid[0] += 1; cid = f'cp{_gid[0]}'
    return f'<clipPath id="{cid}"><path d="{path_d}"/></clipPath><g clip-path="url(#{cid})">{content}</g>'

# ---------------------------------------------------------------- jam 7-segmen
_SEG = {  # a=atas, b=kanan-atas, c=kanan-bawah, d=bawah, e=kiri-bawah, f=kiri-atas, g=tengah
    '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
    '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd',
}

def seg_digit(x, y, h, ch, color, op=1.0, off_op=0.06):
    """Digit 7-segmen, tinggi h, lebar ~h*0.56."""
    w = h * 0.56; t = h * 0.11; g = t * 0.3
    segs = {
        'a': (x+t, y, w-2*t, t), 'g': (x+t, y+h/2-t/2, w-2*t, t), 'd': (x+t, y+h-t, w-2*t, t),
        'f': (x, y+t*0.6+g, t, h/2-t-g), 'b': (x+w-t, y+t*0.6+g, t, h/2-t-g),
        'e': (x, y+h/2+t*0.4, t, h/2-t-g), 'c': (x+w-t, y+h/2+t*0.4, t, h/2-t-g),
    }
    on = _SEG.get(ch, '')
    out = []
    for k, (sx, sy, sw_, sh_) in segs.items():
        o = op if k in on else off_op
        out.append(rr(sx, sy, sw_, sh_, t*0.35, color, f'opacity="{o:.2f}"'))
    return ''.join(out), w

def seg_clock(x, y, h, text, color, op=1.0, colon_on=True, off_op=0.06):
    """text seperti '03:00'. Mengembalikan (svg, total_width)."""
    out = []; cx = x
    for ch in text:
        if ch == ':':
            t = h * 0.11
            o = op if colon_on else off_op
            out.append(rr(cx + t, y + h*0.28, t, t, t*0.35, color, f'opacity="{o:.2f}"'))
            out.append(rr(cx + t, y + h*0.62, t, t, t*0.35, color, f'opacity="{o:.2f}"'))
            cx += h * 0.34
        else:
            s, w = seg_digit(cx, y, h, ch, color, op, off_op)
            out.append(s); cx += w + h * 0.14
    return ''.join(out), cx - x

# ---------------------------------------------------------------- karakter
# Geometri bust s=1: kepala tinggi 300 (cy-150..cy+150), setengah-lebar 95.
CHARS = {
    'dimas': dict(nama='DIMAS', umur='24 th — anak kos kamar 7, karyawan baru',
        skin='#c79b76', skin_sh='#96684a', hair='#1b1915', hair_hi='#32302a',
        top='#5b6b7e', top_d='#44525f', bottom='#2b2f36', tinggi='172 cm',
        hairstyle='short', outfit='kemeja', brow_w=7),
    'rian': dict(nama='RIAN', umur='±22 th — tetangga kamar 6, ramai, suka pinjam barang',
        skin='#b98a63', skin_sh='#8a5f41', hair='#221c14', hair_hi='#3d3425',
        top='#6b4f3a', top_d='#51392a', bottom='#303a44', tinggi='168 cm',
        hairstyle='wavy', outfit='kaos_jaket', jacket='#3e4a3e', jacket_d='#2d372d', brow_w=8),
    'ratna': dict(nama='BU RATNA', umur='±60 th — pemilik kos, datar, hemat kata',
        skin='#c2996f', skin_sh='#8f6a49', hair='#8d8d8d', hair_hi='#b5b5b5',
        top='#566049', top_d='#414a37', bottom='#3a3028', tinggi='156 cm',
        hairstyle='bun', outfit='daster', brow_w=6, tua=True, soft=True),
    'ibu': dict(nama='IBU', umur='±52 th — ibu Dimas, hangat, logat Jawa tipis',
        skin='#c9a07e', skin_sh='#97714f', hair='#333', hair_hi='#444',
        top='#5d5544', top_d='#484236', bottom='#484236', tinggi='158 cm',
        hairstyle='jilbab', jilbab='#7a6a4a', jilbab_d='#5c4f36', outfit='gamis',
        brow_w=6, tua=True),
    'fajar': dict(nama='FAJAR', umur='kilas balik (desaturasi) — penghuni lama kamar 7',
        skin='#a39a90', skin_sh='#7b7269', hair='#3a3d42', hair_hi='#4c5056',
        top='#6a6f76', top_d='#53575d', bottom='#43464b', tinggi='170 cm',
        hairstyle='flat', outfit='hoodie', brow_w=7),
}

EXPR = {
    # brow=(geser_y, tilt): tilt + = ujung dalam turun (fokus/tegang), tilt - = ujung dalam naik (takut/cemas)
    'netral':  dict(eye=1.0, brow=(0, 0), mouth='line'),
    'waspada': dict(eye=0.55, brow=(8, 12), mouth='pressed', glance=0.75),
    'takut':   dict(eye=1.25, brow=(-14, -12), mouth='pressed'),
    'panik':   dict(eye=1.65, brow=(-30, -30), mouth='open_s', sweat=True, pup=0.5, sweat2=True),
    'ramah':   dict(eye=0.8, brow=(-4, -4), mouth='senyum'),
    'bingung': dict(eye=1.1, brow=(-14, -14), mouth='kecil', alis_beda=True, glance=-0.6),
    'datar':   dict(eye=0.5, brow=(6, 0), mouth='line'),
    'serius':  dict(eye=0.8, brow=(-4, 18), mouth='turun', glance=-0.6),
    'hangat':  dict(eye=0.42, brow=(-2, -6), mouth='senyum'),
    'cemas':   dict(eye=1.3, brow=(-18, -22), mouth='kecil', glance=0.5, sweat=True),
    'kosong':  dict(eye=0.95, brow=(0, -4), mouth='open_s', kosong=True),
}

def _hair(cx, cy, s, ch):
    st = ch['hairstyle']; c = ch['hair']; hi = ch['hair_hi']
    p = lambda d: f'<path d="{d}" fill="{c}"/>'
    if st == 'short':  # Dimas: pendek sedikit berantakan, poni miring
        d = (f'M{cx-100*s},{cy-10*s} C{cx-108*s},{cy-120*s} {cx-60*s},{cy-172*s} {cx},{cy-170*s} '
             f'C{cx+62*s},{cy-172*s} {cx+106*s},{cy-118*s} {cx+100*s},{cy-14*s} '
             f'L{cx+86*s},{cy-30*s} C{cx+80*s},{cy-78*s} {cx+60*s},{cy-92*s} {cx+30*s},{cy-96*s} '
             f'C{cx-10*s},{cy-100*s} {cx-30*s},{cy-82*s} {cx-52*s},{cy-92*s} '
             f'C{cx-70*s},{cy-100*s} {cx-84*s},{cy-72*s} {cx-88*s},{cy-34*s} Z')
        tufts = (f'<path d="M{cx-20*s},{cy-168*s} l{10*s},{-16*s} l{8*s},{16*s} Z" fill="{c}"/>'
                 f'<path d="M{cx+34*s},{cy-162*s} l{12*s},{-14*s} l{6*s},{18*s} Z" fill="{c}"/>')
        shine = f'<path d="M{cx-58*s},{cy-128*s} q{44*s},{-26*s} {96*s},{-10*s}" stroke="{hi}" stroke-width="{6*s}" fill="none" opacity="0.5"/>'
        return p(d) + tufts + shine
    if st == 'wavy':  # Rian: ikal mengembang
        d = (f'M{cx-104*s},{cy+6*s} C{cx-128*s},{cy-96*s} {cx-66*s},{cy-184*s} {cx+4*s},{cy-178*s} '
             f'C{cx+78*s},{cy-184*s} {cx+126*s},{cy-88*s} {cx+102*s},{cy+8*s} '
             f'C{cx+112*s},{cy-34*s} {cx+84*s},{cy-52*s} {cx+66*s},{cy-88*s} '
             f'C{cx+40*s},{cy-70*s} {cx+8*s},{cy-104*s} {cx-16*s},{cy-80*s} '
             f'C{cx-44*s},{cy-104*s} {cx-66*s},{cy-64*s} {cx-84*s},{cy-80*s} '
             f'C{cx-94*s},{cy-52*s} {cx-112*s},{cy-40*s} {cx-104*s},{cy+6*s} Z')
        curls = ''.join(f'<circle cx="{cx+dx*s}" cy="{cy+dy*s}" r="{r*s}" fill="{c}"/>'
                        for dx, dy, r in [(-96, -58, 26), (-52, -128, 30), (16, -148, 32), (76, -116, 28), (102, -48, 24)])
        shine = f'<path d="M{cx-52*s},{cy-140*s} q{52*s},{-24*s} {104*s},{6*s}" stroke="{hi}" stroke-width="{6*s}" fill="none" opacity="0.4"/>'
        return curls + p(d) + shine
    if st == 'bun':  # Bu Ratna: disisir rapi ke belakang + sanggul kecil
        bun = f'<circle cx="{cx}" cy="{cy-170*s}" r="{34*s}" fill="{c}"/>'
        d = (f'M{cx-98*s},{cy-6*s} C{cx-104*s},{cy-116*s} {cx-58*s},{cy-168*s} {cx},{cy-166*s} '
             f'C{cx+58*s},{cy-168*s} {cx+104*s},{cy-116*s} {cx+98*s},{cy-6*s} '
             f'L{cx+84*s},{cy-22*s} C{cx+84*s},{cy-92*s} {cx+48*s},{cy-116*s} {cx},{cy-116*s} '
             f'C{cx-48*s},{cy-116*s} {cx-84*s},{cy-92*s} {cx-84*s},{cy-22*s} Z')
        strands = f'<path d="M{cx-70*s},{cy-130*s} q{70*s},{-26*s} {140*s},0" stroke="{hi}" stroke-width="{4*s}" fill="none" opacity="0.6"/>'
        return bun + p(d) + strands
    if st == 'jilbab':  # Ibu: kerudung polos menutup rambut, jatuh ke dada
        jc, jd = ch['jilbab'], ch['jilbab_d']
        outer = (f'M{cx-118*s},{cy+150*s} C{cx-142*s},{cy-10*s} {cx-110*s},{cy-176*s} {cx},{cy-186*s} '
                 f'C{cx+110*s},{cy-176*s} {cx+142*s},{cy-10*s} {cx+118*s},{cy+150*s} '
                 f'L{cx+74*s},{cy+170*s} C{cx+96*s},{cy+30*s} {cx+86*s},{cy-70*s} {cx+60*s},{cy-104*s} '
                 f'C{cx+30*s},{cy-128*s} {cx-30*s},{cy-128*s} {cx-60*s},{cy-104*s} '
                 f'C{cx-86*s},{cy-70*s} {cx-96*s},{cy+30*s} {cx-74*s},{cy+170*s} Z')
        ciput = (f'<path d="M{cx-84*s},{cy-60*s} C{cx-74*s},{cy-118*s} {cx-36*s},{cy-130*s} {cx},{cy-130*s} '
                 f'C{cx+36*s},{cy-130*s} {cx+74*s},{cy-118*s} {cx+84*s},{cy-60*s}" stroke="#2e2a24" stroke-width="{13*s}" fill="none"/>')
        drape = (f'<path d="M{cx-92*s},{cy+96*s} C{cx-60*s},{cy+160*s} {cx-30*s},{cy+176*s} {cx},{cy+178*s} '
                 f'C{cx+30*s},{cy+176*s} {cx+60*s},{cy+160*s} {cx+92*s},{cy+96*s} L{cx+128*s},{cy+150*s} '
                 f'C{cx+120*s},{cy+230*s} {cx+60*s},{cy+262*s} {cx},{cy+266*s} C{cx-60*s},{cy+262*s} {cx-120*s},{cy+230*s} {cx-128*s},{cy+150*s} Z" fill="{jc}"/>')
        folds = (f'<path d="M{cx-60*s},{cy+190*s} q{20*s},{40*s} {8*s},{70*s} M{cx+40*s},{cy+196*s} q{-14*s},{36*s} {4*s},{64*s} '
                 f'M{cx-110*s},{cy+60*s} q{-6*s},{50*s} {10*s},{96*s}" stroke="{jd}" stroke-width="{5*s}" fill="none" opacity="0.9"/>')
        return f'<path d="{outer}" fill="{jc}"/>' + drape + folds + ciput
    if st == 'flat':  # Fajar: lurus lepek menutup dahi
        d = (f'M{cx-98*s},{cy-2*s} C{cx-106*s},{cy-120*s} {cx-58*s},{cy-170*s} {cx},{cy-168*s} '
             f'C{cx+58*s},{cy-170*s} {cx+106*s},{cy-120*s} {cx+98*s},{cy-2*s} '
             f'L{cx+84*s},{cy-14*s} L{cx+70*s},{cy-66*s} L{cx+48*s},{cy-58*s} L{cx+28*s},{cy-74*s} '
             f'L{cx+2*s},{cy-60*s} L{cx-24*s},{cy-76*s} L{cx-48*s},{cy-58*s} L{cx-70*s},{cy-68*s} '
             f'L{cx-84*s},{cy-14*s} Z')
        return p(d)
    return ''

def bust(cx, cy, s, ckey, ekey, rim=True, shoulders=True):
    """Kepala+bahu, tinggi kepala 300*s. cy = tengah kepala. shoulders=False bila ditempel ke badan."""
    ch = CHARS[ckey]; ex = EXPR[ekey]
    skin, sh = ch['skin'], ch['skin_sh']
    out = []
    if shoulders:
        out.append(f'<path d="M{cx-150*s},{cy+265*s} C{cx-140*s},{cy+170*s} {cx-70*s},{cy+138*s} '
                   f'{cx},{cy+138*s} C{cx+70*s},{cy+138*s} {cx+140*s},{cy+170*s} {cx+150*s},{cy+265*s} Z" '
                   f'fill="{ch.get("jacket", ch["top"]) if ch["outfit"] == "kaos_jaket" else ch["top"]}"/>')
        if ch['outfit'] == 'kaos_jaket':
            out.append(f'<path d="M{cx-52*s},{cy+142*s} L{cx},{cy+265*s} L{cx+52*s},{cy+142*s} Q{cx},{cy+132*s} {cx-52*s},{cy+142*s} Z" fill="{ch["top"]}"/>')
    # leher
    # leher tebal melebar ke bahu (dulu 48px: kepala terlihat seperti ditempel)
    _nb = cy + (190 if not shoulders else 160) * s
    out.append(f'<path d="M{cx-40*s},{cy+96*s} L{cx+40*s},{cy+96*s} L{cx+42*s},{_nb-30*s} Q{cx+46*s},{_nb-4*s} {cx+70*s},{_nb} '
               f'L{cx-70*s},{_nb} Q{cx-46*s},{_nb-4*s} {cx-42*s},{_nb-30*s} Z" fill="{skin}"/>')
    out.append(f'<ellipse cx="{cx}" cy="{cy+110*s}" rx="{38*s}" ry="{12*s}" fill="{sh}" opacity="0.38"/>')
    # telinga (sembunyikan kalau jilbab)
    if ch['hairstyle'] != 'jilbab':
        for sx in (-1, 1):
            out.append(f'<ellipse cx="{cx+97*s*sx}" cy="{cy+2*s}" rx="{14*s}" ry="{24*s}" fill="{skin}"/>')
    # wajah
    face = (f'M{cx},{cy-150*s} C{cx+72*s},{cy-150*s} {cx+95*s},{cy-92*s} {cx+95*s},{cy-18*s} '
            f'C{cx+95*s},{cy+64*s} {cx+58*s},{cy+146*s} {cx},{cy+150*s} '
            f'C{cx-58*s},{cy+146*s} {cx-95*s},{cy+64*s} {cx-95*s},{cy-18*s} '
            f'C{cx-95*s},{cy-92*s} {cx-72*s},{cy-150*s} {cx},{cy-150*s} Z')
    out.append(f'<path d="{face}" fill="{skin}"/>')
    # cel shadow sisi kanan wajah
    out.append(f'<path d="M{cx+30*s},{cy-146*s} C{cx+86*s},{cy-128*s} {cx+95*s},{cy-60*s} {cx+95*s},{cy-18*s} '
               f'C{cx+95*s},{cy+64*s} {cx+58*s},{cy+146*s} {cx},{cy+150*s} '
               f'C{cx+26*s},{cy+92*s} {cx+48*s},{cy+10*s} {cx+30*s},{cy-146*s} Z" '
               f'fill="#000" opacity="{0.10 if ch.get("soft") else 0.18}"/>')
    # mata
    ew, eh = 27*s, 13.5*s*ex['eye']
    for sx in (-1, 1):
        ecx = cx + 46*s*sx; ecy = cy - 6*s
        out.append(f'<ellipse cx="{ecx}" cy="{ecy}" rx="{ew}" ry="{eh}" fill="#f0ece4"/>')
        pup = 10.5*s * ex.get('pup', 1.0) if not ex.get('kosong') else 6.5*s
        pdx = ex.get('glance', 0.0) * ew * 0.55
        out.append(f'<circle cx="{ecx+pdx}" cy="{ecy+1*s}" r="{pup}" fill="#241d18"/>')
        if not ex.get('kosong'):
            out.append(f'<circle cx="{ecx-3*s}" cy="{ecy-3*s}" r="{3*s}" fill="#e8eef8" opacity="0.9"/>')
        # kelopak atas
        out.append(f'<path d="M{ecx-ew},{ecy-eh*0.45} Q{ecx},{ecy-eh*1.7} {ecx+ew},{ecy-eh*0.45}" '
                   f'stroke="{sh}" stroke-width="{4.5*s}" fill="none"/>')
    if ex.get('kosong'):  # tatapan kosong Fajar: bayangan di atas mata
        out.append(f'<path d="M{cx-78*s},{cy-40*s} h{156*s} v{26*s} h{-156*s} Z" fill="#000" opacity="0.22"/>')
    # alis
    bdy, btilt = ex['brow']
    for sx in (-1, 1):
        tilt = btilt * sx * (-1 if ex.get('alis_beda') and sx < 0 else 1)
        bx = cx + 46*s*sx; by = cy - 44*s + bdy*s
        out.append(f'<path d="M{bx-26*s},{by+tilt*s*0.5} Q{bx},{by-8*s} {bx+26*s},{by-tilt*s*0.5}" '
                   f'stroke="{ch["hair"] if ch["hairstyle"] != "jilbab" else "#4a3c2a"}" '
                   f'stroke-width="{ch["brow_w"]*s}" fill="none" stroke-linecap="round"/>')
    # hidung
    out.append(f'<path d="M{cx},{cy+26*s} q{-7*s},{16*s} {2*s},{24*s}" stroke="{sh}" '
               f'stroke-width="{4*s}" fill="none" stroke-linecap="round"/>')
    # mulut
    m = ex['mouth']; my = cy + 68*s
    if m == 'line':
        out.append(f'<path d="M{cx-22*s},{my} q{22*s},{6*s} {44*s},0" stroke="{sh}" stroke-width="{5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'pressed':
        out.append(f'<line x1="{cx-20*s}" y1="{my}" x2="{cx+20*s}" y2="{my}" stroke="{sh}" stroke-width="{6*s}" stroke-linecap="round"/>')
    elif m == 'senyum':
        out.append(f'<path d="M{cx-26*s},{my-6*s} q{26*s},{22*s} {52*s},0" stroke="{sh}" stroke-width="{5.5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'kecil':
        out.append(f'<ellipse cx="{cx}" cy="{my}" rx="{9*s}" ry="{7*s}" fill="{sh}"/>')
    elif m == 'open_s':
        out.append(f'<ellipse cx="{cx}" cy="{my+2*s}" rx="{14*s}" ry="{12*s}" fill="#2b1d16"/>')
    elif m == 'open_l':
        out.append(f'<ellipse cx="{cx}" cy="{my+4*s}" rx="{20*s}" ry="{19*s}" fill="#2b1d16"/>')
        out.append(f'<path d="M{cx-14*s},{my+14*s} q{14*s},{10*s} {28*s},0" fill="#7e4a3c"/>')
    elif m == 'turun':
        out.append(f'<path d="M{cx-20*s},{my+4*s} q{20*s},{-10*s} {40*s},0" stroke="{sh}" stroke-width="{5*s}" fill="none" stroke-linecap="round"/>')
    # keriput usia
    if ch.get('tua'):
        for sx in (-1, 1):
            out.append(f'<path d="M{cx+62*s*sx},{cy+34*s} q{10*s*sx},{14*s} {4*s*sx},{28*s}" '
                       f'stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.6"/>')
        out.append(f'<path d="M{cx-26*s},{cy-76*s} q{26*s},{-8*s} {52*s},0" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.5"/>')
    # keringat
    if ex.get('sweat'):
        out.append(f'<path d="M{cx-86*s},{cy-64*s} q{-9*s},{16*s} 0,{24*s} q{10*s},{-8*s} 0,{-24*s} Z" fill="#9fc3e8" opacity="0.85"/>')
    if ex.get('sweat2'):
        out.append(f'<path d="M{cx+88*s},{cy-40*s} q{9*s},{16*s} 0,{24*s} q{-10*s},{-8*s} 0,{-24*s} Z" fill="#9fc3e8" opacity="0.85"/>')
        # garis gemetar di pipi
        out.append(f'<path d="M{cx-58*s},{cy+44*s} l{10*s},{-5*s} M{cx-44*s},{cy+52*s} l{10*s},{-5*s}" '
                   f'stroke="{sh}" stroke-width="{3*s}" opacity="0.7"/>')
    # rambut / jilbab
    out.append(_hair(cx, cy, s, ch))
    # rim light kiri (sinematik)
    if rim and not ch.get('soft'):
        out.append(f'<path d="M{cx-95*s},{cy-18*s} C{cx-95*s},{cy+64*s} {cx-58*s},{cy+146*s} {cx},{cy+150*s}" '
                   f'stroke="{PAL["steel"]}" stroke-width="{3*s}" fill="none" opacity="0.35"/>')
    return ''.join(out)

def full_body(cx, fy, hgt, ckey, ekey='netral'):
    """Berdiri tampak depan. fy = garis lantai, hgt = tinggi total px."""
    ch = CHARS[ckey]
    s = hgt / 770.0
    out = []
    # bayangan lantai
    out.append(f'<ellipse cx="{cx}" cy="{fy}" rx="{150*s}" ry="{22*s}" fill="#000" opacity="0.4" filter="url(#b14)"/>')
    hs = 0.60 * s  # skala kepala
    cyh = fy - hgt + 150 * hs  # tengah kepala
    chin = cyh + 150 * hs
    skin, sh = ch['skin'], ch['skin_sh']
    shoulder_y = chin + 34 * s
    outfit = ch['outfit']
    sw = 92 * s  # setengah lebar bahu
    hip_y = fy - 320 * s
    # ----- badan dulu (di bawah kepala)
    if outfit in ('daster', 'gamis'):
        hem = fy - 26 * s
        out.append(f'<path d="M{cx-sw},{shoulder_y} C{cx-sw-10*s},{shoulder_y+60*s} {cx-118*s},{hem-200*s} {cx-128*s},{hem} '
                   f'L{cx+128*s},{hem} C{cx+118*s},{hem-200*s} {cx+sw+10*s},{shoulder_y+60*s} {cx+sw},{shoulder_y} '
                   f'Q{cx},{shoulder_y-20*s} {cx-sw},{shoulder_y} Z" fill="{ch["top"]}"/>')
        # motif garis halus daster
        if outfit == 'daster':
            for i in range(5):
                yy = shoulder_y + (90 + i * 95) * s
                out.append(f'<path d="M{cx-110*s},{yy} q{110*s},{18*s} {220*s},0" stroke="{ch["top_d"]}" stroke-width="{3*s}" fill="none" opacity="0.7"/>')
        # lengan panjang
        for sx in (-1, 1):
            ax = cx + (sw - 12*s) * sx
            out.append(f'<path d="M{ax-20*s*sx},{shoulder_y+6*s} L{ax+26*s*sx},{shoulder_y+40*s} '
                       f'L{ax+18*s*sx},{hip_y+130*s} L{ax-26*s*sx},{hip_y+126*s} Z" fill="{ch["top_d"]}"/>')
            out.append(f'<circle cx="{ax-2*s*sx}" cy="{hip_y+150*s}" r="{17*s}" fill="{skin}"/>')
        # kaki + sandal
        for sx in (-1, 1):
            out.append(f'<ellipse cx="{cx+46*s*sx}" cy="{fy-8*s}" rx="{34*s}" ry="{12*s}" fill="{sh}"/>')
    else:
        # celana
        out.append(f'<path d="M{cx-56*s},{hip_y} L{cx+56*s},{hip_y} L{cx+52*s},{fy-16*s} L{cx+14*s},{fy-16*s} '
                   f'L{cx+8*s},{hip_y+140*s} L{cx-8*s},{hip_y+140*s} L{cx-14*s},{fy-16*s} L{cx-52*s},{fy-16*s} Z" '
                   f'fill="{ch["bottom"]}"/>')
        # sepatu/sandal
        for sx in (-1, 1):
            out.append(f'<path d="M{cx+10*s*sx},{fy-18*s} h{46*s*sx} q{14*s*sx},0 {14*s*sx},{12*s} l0,{6*s} h{-60*s*sx} Z" fill="#15171c"/>')
        # torso
        if outfit == 'kemeja':
            out.append(f'<path d="M{cx-sw},{shoulder_y} C{cx-sw-6*s},{shoulder_y+40*s} {cx-66*s},{hip_y-40*s} {cx-62*s},{hip_y+8*s} '
                       f'L{cx+62*s},{hip_y+8*s} C{cx+66*s},{hip_y-40*s} {cx+sw+6*s},{shoulder_y+40*s} {cx+sw},{shoulder_y} '
                       f'Q{cx},{shoulder_y-20*s} {cx-sw},{shoulder_y} Z" fill="{ch["top"]}"/>')
            # kerah + kancing + saku
            out.append(f'<path d="M{cx-26*s},{shoulder_y-12*s} L{cx},{shoulder_y+26*s} L{cx+26*s},{shoulder_y-12*s} '
                       f'L{cx+14*s},{shoulder_y-16*s} L{cx},{shoulder_y+6*s} L{cx-14*s},{shoulder_y-16*s} Z" fill="{ch["top_d"]}"/>')
            out.append(f'<line x1="{cx}" y1="{shoulder_y+26*s}" x2="{cx}" y2="{hip_y+4*s}" stroke="{ch["top_d"]}" stroke-width="{3*s}"/>')
            for i in range(4):
                out.append(f'<circle cx="{cx}" cy="{shoulder_y+(56+i*62)*s}" r="{4*s}" fill="{ch["top_d"]}"/>')
            out.append(rr(cx-52*s, shoulder_y+58*s, 30*s, 34*s, 4*s, ch['top_d'], 'opacity="0.55"'))
            sleeve = ch['top']; sleeve_d = ch['top_d']
        elif outfit == 'kaos_jaket':
            out.append(f'<path d="M{cx-62*s},{shoulder_y+4*s} L{cx+62*s},{shoulder_y+4*s} L{cx+58*s},{hip_y+8*s} L{cx-58*s},{hip_y+8*s} Z" fill="{ch["top"]}"/>')
            jc, jd = ch['jacket'], ch['jacket_d']
            for sx in (-1, 1):
                out.append(f'<path d="M{cx+30*s*sx},{shoulder_y-16*s} L{cx+sw*sx},{shoulder_y} '
                           f'C{cx+(sw+6*s)*sx},{shoulder_y+40*s} {cx+66*s*sx},{hip_y-40*s} {cx+62*s*sx},{hip_y+20*s} '
                           f'L{cx+30*s*sx},{hip_y+20*s} Z" fill="{jc}"/>')
                out.append(f'<line x1="{cx+32*s*sx}" y1="{shoulder_y-10*s}" x2="{cx+32*s*sx}" y2="{hip_y+16*s}" stroke="{jd}" stroke-width="{4*s}"/>')
            sleeve = jc; sleeve_d = jd
        else:  # hoodie (Fajar)
            out.append(f'<path d="M{cx-sw},{shoulder_y+4*s} C{cx-sw-6*s},{shoulder_y+50*s} {cx-70*s},{hip_y-30*s} {cx-66*s},{hip_y+24*s} '
                       f'L{cx+66*s},{hip_y+24*s} C{cx+70*s},{hip_y-30*s} {cx+sw+6*s},{shoulder_y+50*s} {cx+sw},{shoulder_y+4*s} '
                       f'Q{cx},{shoulder_y-16*s} {cx-sw},{shoulder_y+4*s} Z" fill="{ch["top"]}"/>')
            out.append(f'<path d="M{cx-44*s},{shoulder_y-6*s} Q{cx},{shoulder_y+44*s} {cx+44*s},{shoulder_y-6*s} '
                       f'Q{cx},{shoulder_y+14*s} {cx-44*s},{shoulder_y-6*s} Z" fill="{ch["top_d"]}"/>')
            for sx in (-1, 1):
                out.append(f'<line x1="{cx+16*s*sx}" y1="{shoulder_y+30*s}" x2="{cx+20*s*sx}" y2="{shoulder_y+78*s}" stroke="{ch["top_d"]}" stroke-width="{4*s}"/>')
            out.append(rr(cx-40*s, hip_y-66*s, 80*s, 48*s, 10*s, ch['top_d'], 'opacity="0.6"'))
            sleeve = ch['top']; sleeve_d = ch['top_d']
        # lengan
        for sx in (-1, 1):
            ax = cx + (sw - 10*s) * sx
            out.append(f'<path d="M{ax-18*s*sx},{shoulder_y+4*s} L{ax+24*s*sx},{shoulder_y+42*s} '
                       f'L{ax+14*s*sx},{hip_y+116*s} L{ax-22*s*sx},{hip_y+112*s} Z" fill="{sleeve}"/>')
            out.append(f'<line x1="{ax+20*s*sx}" y1="{shoulder_y+150*s}" x2="{ax-8*s*sx}" y2="{shoulder_y+154*s}" stroke="{sleeve_d}" stroke-width="{3*s}" opacity="0.7"/>')
            out.append(f'<circle cx="{ax-4*s*sx}" cy="{hip_y+134*s}" r="{16*s}" fill="{skin}"/>')
    # bahu membulat (hilangkan sudut patah)
    for sx in (-1, 1):
        out.append(f'<circle cx="{cx+(sw-26*s)*sx}" cy="{shoulder_y+22*s}" r="{18*s}" '
                   f'fill="{ch.get("jacket", ch["top"]) if outfit=="kaos_jaket" else ch["top"]}"/>')
    # cel shadow badan sisi kanan (diagonal halus)
    out.append(f'<path d="M{cx+44*s},{shoulder_y-6*s} L{cx+sw-2*s},{shoulder_y+40*s} L{cx+50*s},{fy-16*s} '
               f'L{cx+34*s},{fy-16*s} Z" fill="#000" opacity="0.10"/>')
    # kepala (pakai bust tanpa bahu: gambar bust lalu tutup? -> gambar bust versi kecil DI ATAS badan)
    out.append(bust(cx, cyh, hs, ckey, ekey, rim=True, shoulders=False))
    return ''.join(out)

# ---------------------------------------------------------------- pose duduk (tampak depan)
def seated(cx, seat_y, s, ckey, ekey='netral', floor_y=None, legs=True, lap_cover=None):
    """Duduk menghadap kamera. seat_y = tinggi dudukan. s ~ skala (1.0 -> kepala tinggi 300*0.6)."""
    ch = CHARS[ckey]; skin = ch['skin']
    hs = 0.6 * s
    top = ch.get('jacket', ch['top']) if ch['outfit'] == 'kaos_jaket' else ch['top']
    top_d = ch.get('jacket_d', ch['top_d']) if ch['outfit'] == 'kaos_jaket' else ch['top_d']
    shoulder_y = seat_y - 300 * s
    cyh = shoulder_y - 40 * s - 150 * hs
    sw = 92 * s
    out = []
    dress = ch['outfit'] in ('daster', 'gamis')
    bottom = ch['top'] if dress else ch['bottom']
    if legs and floor_y:
        for sx in (-1, 1):
            lx = cx + 22 * s if sx > 0 else cx - 66 * s
            out.append(rr(lx, seat_y + 10 * s, 44 * s, floor_y - seat_y - 24 * s, 10 * s,
                          bottom if not dress else ch['top_d']))
            out.append(f'<ellipse cx="{cx+46*s*sx}" cy="{floor_y-10*s}" rx="{30*s}" ry="{11*s}" fill="#15171c"/>')
    # paha (dilihat dari depan: blok lebar pendek)
    out.append(rr(cx - 78 * s, seat_y - 30 * s, 156 * s, 70 * s, 24 * s, bottom))
    # torso
    out.append(f'<path d="M{cx-sw},{shoulder_y} C{cx-sw-4*s},{shoulder_y+60*s} {cx-72*s},{seat_y-80*s} {cx-70*s},{seat_y-10*s} '
               f'L{cx+70*s},{seat_y-10*s} C{cx+72*s},{seat_y-80*s} {cx+sw+4*s},{shoulder_y+60*s} {cx+sw},{shoulder_y} '
               f'Q{cx},{shoulder_y-20*s} {cx-sw},{shoulder_y} Z" fill="{top}"/>')
    if ch['outfit'] == 'kemeja':
        out.append(f'<path d="M{cx-26*s},{shoulder_y-12*s} L{cx},{shoulder_y+26*s} L{cx+26*s},{shoulder_y-12*s} Z" fill="{top_d}"/>')
        out.append(f'<line x1="{cx}" y1="{shoulder_y+26*s}" x2="{cx}" y2="{seat_y-14*s}" stroke="{top_d}" stroke-width="{3*s}"/>')
    if ch['outfit'] == 'daster':
        for i in range(3):
            yy = shoulder_y + (70 + i * 80) * s
            out.append(f'<path d="M{cx-80*s},{yy} q{80*s},{14*s} {160*s},0" stroke="{top_d}" stroke-width="{3*s}" fill="none" opacity="0.7"/>')
    # lengan: turun lalu tangan bertumpu di paha
    for sx in (-1, 1):
        ax = cx + (sw - 8 * s) * sx
        out.append(f'<path d="M{ax-14*s*sx},{shoulder_y+2*s} C{ax+22*s*sx},{shoulder_y+40*s} {ax+18*s*sx},{seat_y-110*s} '
                   f'{ax+4*s*sx},{seat_y-40*s} L{cx+40*s*sx},{seat_y-4*s} L{cx+30*s*sx},{seat_y-36*s} '
                   f'L{ax-16*s*sx},{seat_y-70*s} C{ax-20*s*sx},{seat_y-140*s} {ax-30*s*sx},{shoulder_y+50*s} {ax-14*s*sx},{shoulder_y+2*s} Z" '
                   f'fill="{top_d}" stroke="#07090c" stroke-opacity="0.55" stroke-width="{3*s}" stroke-linejoin="round"/>')
        out.append(f'<path d="M{ax+16*s*sx},{seat_y-118*s} q{-10*s*sx},{12*s} {-24*s*sx},{14*s}" stroke="#07090c" stroke-opacity="0.45" stroke-width="{3*s}" fill="none"/>')
        out.append(f'<ellipse cx="{cx+36*s*sx}" cy="{seat_y-14*s}" rx="{20*s}" ry="{14*s}" fill="{skin}"/>')
    if lap_cover:
        out.append(lap_cover)
    out.append(bust(cx, cyh, hs, ckey, ekey, shoulders=False))
    return ''.join(out)


# ---------------------------------------------------------------- slate produksi
def slate(teks, x=W-60, y=66):
    s1, _ = oswald(x, y, teks, 30, PAL['bone'], tracking=4, anchor='end', op=0.85)
    s2, _ = label(x, y+30, 'SUHUF PENGETAHUAN — KETUKAN 03:00 — STYLE FRAME V1', 20, '#9aa7bd', anchor='end')
    bg = f'<rect x="{x-s1_w(teks)-24}" y="{y-40}" width="{s1_w(teks)+44}" height="86" rx="8" fill="#000" opacity="0.45"/>'
    return bg + s1 + s2


def s1_w(teks):
    w1 = oswald(0, 0, teks, 30, PAL['bone'], tracking=4)[1]
    w2 = label(0, 0, 'SUHUF PENGETAHUAN — KETUKAN 03:00 — STYLE FRAME V1', 20, PAL['fog'])[1]
    return max(w1, w2)
