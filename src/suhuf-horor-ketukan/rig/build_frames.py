"""Style frame lokasi — 5 frame PNG 1920x1080 (render Chromium)."""
import os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from horrorkit import (W, H, PAL, svg_doc, grain, vignette, rain, label, oswald, rr, glow,
                       darkmask, clip_g, seg_clock, slate, bust, seated, CHARS)
from render import render

OUT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'src')
os.makedirs(SRC, exist_ok=True)


def rig_seated(cx, seat, ckey, expr, hgt, turn=0.0, fy=982):
    """Tokoh duduk di kursi: rig rigkit (pangkuan, lutut menekuk, tangan bertumpu di paha)."""
    from rigkit import figure, compose
    s = hgt / 770
    # lutut dibuka (paha terlihat memendek ke arah kamera), telapak tangan bertumpu di lutut dengan siku menekuk keluar
    P = dict(seat_y=seat, thigh_len=0.40, shin_len=0.62, legL=(-38, -6), legR=(38, 6),
             wristL=(cx - 80 * s, seat + 1 * s), wristR=(cx + 80 * s, seat + 3 * s), bendL=1, bendR=-1,   # telapak di paha atas, siku sedikit menekuk (dulu di lutut: di luar jangkauan -> lengan lurus kaku)
             armlenL=(1.0, 1.0), armlenR=(1.0, 1.0),
             handL='flat', handR='flat', hand_angL=8, hand_angR=-8, hand_syL=0.7, hand_syR=0.7,
             head_turn=turn, gaze=(turn * 0.6, 0), expr=expr)
    parts, J, order = figure(cx, fy, hgt, ckey, P)
    # panjang tulang kering dihitung supaya telapak tepat menapak lantai (dulu kaki menggantung di atas lantai)
    P['shin_len'] = (fy - 22 * s - J['kneeL'][1]) / (160 * s)
    parts, J, order = figure(cx, fy, hgt, ckey, P)
    return compose(parts, order)


def caption(judul, sub, x0=60):
    w1 = oswald(0, 0, judul, 32, PAL['bone'], tracking=3)[1]
    w2 = label(0, 0, sub, 21, PAL['fog'])[1]
    bw = max(w1, w2) + 70
    assert x0 + bw <= W - 40, ('caption terlalu lebar', judul, x0 + bw)
    s1, _ = oswald(x0 + 40, H - 66, judul, 32, PAL['bone'], tracking=3)
    s2, _ = label(x0 + 40, H - 34, sub, 21, '#9aa7bd')
    return (f'<rect x="{x0}" y="{H-108}" width="{bw:.0f}" height="94" fill="{PAL["ink"]}" opacity="0.66" rx="8"/>'
            f'<rect x="{x0+20}" y="{H-94}" width="6" height="66" fill="{PAL["amber"]}"/>' + s1 + s2)


def sandal(x, y, s=1.0, rot=0, c='#39465a'):
    return (f'<g transform="rotate({rot} {x} {y})">'
            f'<ellipse cx="{x}" cy="{y+4*s}" rx="{17*s}" ry="{8*s}" fill="#000" opacity="0.5"/>'
            f'<ellipse cx="{x}" cy="{y}" rx="{13*s}" ry="{30*s}" fill="{c}"/>'
            f'<path d="M{x-11*s},{y+2*s} L{x},{y-16*s} L{x+11*s},{y+2*s}" stroke="#1b2230" stroke-width="{4*s}" fill="none"/></g>')


def pintu(x, y, w, h, warna='#3a4537', warna_d='#2c3529', handle_side=1):
    out = [rr(x, y, w, h, 3, warna)]
    for py, ph in [(y + h*0.08, h*0.34), (y + h*0.5, h*0.38)]:
        out.append(rr(x + w*0.14, py, w*0.72, ph, 4, warna_d, 'opacity="0.85"'))
        out.append(rr(x + w*0.17, py + h*0.015, w*0.66, ph - h*0.03, 3, warna, 'opacity="0.55"'))
    hx = x + (w*0.86 if handle_side > 0 else w*0.14)
    out.append(rr(hx - w*0.03, y + h*0.49, w*0.06, h*0.08, 3, '#1d2126'))
    out.append(f'<circle cx="{hx}" cy="{y+h*0.52}" r="{w*0.032}" fill="#6a7480"/>')
    return ''.join(out)


def kipas(x, y, s=1.0):
    c, d = '#3a4350', '#262d36'
    hy = y - 190 * s
    out = [rr(x - 6*s, hy, 12*s, 190*s, 4, d),
           f'<ellipse cx="{x}" cy="{y}" rx="{70*s}" ry="{14*s}" fill="{d}"/>',
           f'<circle cx="{x}" cy="{hy}" r="{86*s}" fill="#141920"/>']
    for a in (20, 140, 260):
        out.append(f'<ellipse cx="{x+38*s}" cy="{hy}" rx="{40*s}" ry="{20*s}" fill="{c}" transform="rotate({a} {x} {hy})"/>')
    for a in range(0, 360, 15):
        out.append(f'<line x1="{x}" y1="{hy}" x2="{x}" y2="{hy-86*s}" stroke="{c}" stroke-width="{2*s}" transform="rotate({a} {x} {hy})"/>')
    out.append(f'<circle cx="{x}" cy="{hy}" r="{86*s}" fill="none" stroke="{c}" stroke-width="{6*s}"/>')
    out.append(f'<circle cx="{x}" cy="{hy}" r="{16*s}" fill="#4a5563"/>')
    return ''.join(out)


def galon(x, y, s=1.0):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{58*s}" ry="{10*s}" fill="#000" opacity="0.45"/>'
            f'<path d="M{x-52*s},{y} L{x-44*s},{y-120*s} Q{x-44*s},{y-140*s} {x-20*s},{y-146*s} '
            f'L{x-10*s},{y-170*s} L{x+10*s},{y-170*s} L{x+20*s},{y-146*s} '
            f'Q{x+44*s},{y-140*s} {x+44*s},{y-120*s} L{x+52*s},{y} Z" fill="#23435c"/>'
            f'<path d="M{x-30*s},{y-126*s} L{x-24*s},{y-30*s}" stroke="#4d7ea6" stroke-width="{8*s}" opacity="0.55"/>'
            f'<rect x="{x-12*s}" y="{y-178*s}" width="{24*s}" height="{10*s}" rx="3" fill="#8e9aab"/>')


def nako(x, y, w, h, slats=6):
    out = [rr(x - 10, y - 10, w + 20, h + 20, 4, '#151b24'), rr(x, y, w, h, 0, '#0d1626')]
    out.append(clip_g(rain(30, x, x + w, y - 40, y + h, seed=5, dx=-8, ln=(30, 70), op=0.3), f'M{x},{y} h{w} v{h} h{-w} Z'))
    sh = h / slats
    for i in range(slats):
        yy = y + i * sh
        out.append(f'<path d="M{x},{yy+sh*0.82} L{x},{yy+sh*0.12} L{x+w},{yy} L{x+w},{yy+sh*0.7} Z" fill="#1f2d42" opacity="0.75"/>')
        out.append(f'<path d="M{x},{yy+sh*0.12} L{x+w},{yy} L{x+w},{yy+0.16*sh} L{x},{yy+sh*0.28} Z" fill="#4a6489" opacity="0.6"/>')
    rng = random.Random(7)
    for _ in range(10):
        wx = x + rng.uniform(12, w - 12); wy = y + rng.uniform(6, h * 0.45); wl = rng.uniform(h * 0.2, h * 0.5)
        out.append(f'<path d="M{wx:.0f},{wy:.0f} q{rng.uniform(-6,6):.0f},{wl*0.5:.0f} 0,{wl:.0f}" stroke="#93a9c9" stroke-width="2.5" fill="none" opacity="0.45"/>')
        out.append(f'<circle cx="{wx:.0f}" cy="{wy+wl:.0f}" r="3.2" fill="#a3b8d6" opacity="0.6"/>')
    for i in range(1, 3):
        out.append(rr(x + i * w / 3 - 3, y, 6, h, 0, '#151b24'))
    return ''.join(out)


def kabel(x0, x1, y0, y1, sag, n=3, color='#05080c'):
    return ''.join(f'<path d="M{x0},{y0+i*9} Q{(x0+x1)/2},{(y0+y1)/2+sag+i*7} {x1},{y1+i*11}" stroke="{color}" stroke-width="3" fill="none"/>'
                   for i in range(n))


def save(name, svg):
    p_svg = os.path.join(SRC, name + '.svg')
    open(p_svg, 'w').write(svg)
    render(svg, os.path.join(OUT, name + '.png'))
    print('OK', name)


# ================================================================ 01 KAMAR KOS 7
def f_kamar():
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
    b.append(nako(120, 130, 300, 320))
    b.append(f'<path d="M120,450 L420,450 L640,900 L20,900 Z" fill="#3a5a86" opacity="0.10" filter="url(#b14)"/>')
    # kemeja di hanger
    b.append(rr(884, 132, 32, 12, 4, '#4a4237'))
    b.append(f'<path d="M900,144 L900,168 M900,168 L846,212 M900,168 L954,212" stroke="#7d8692" stroke-width="5" fill="none"/>')
    b.append(f'<path d="M846,212 L830,350 L850,356 L860,400 L940,400 L950,356 L970,350 L954,212 Z" fill="#53627a"/>')
    b.append(f'<path d="M872,206 L900,250 L928,206 L914,202 L900,226 L886,202 Z" fill="#3d4a5c"/>')
    b.append(f'<line x1="900" y1="250" x2="900" y2="396" stroke="#3d4a5c" stroke-width="3"/>')
    # meja + jam digital
    b.append(rr(150, 640, 260, 18, 4, '#241f18'))
    b.append(rr(170, 658, 16, 100, 3, '#1b1712')); b.append(rr(374, 658, 16, 100, 3, '#1b1712'))
    b.append(f'<ellipse cx="280" cy="760" rx="150" ry="10" fill="#000" opacity="0.4"/>')
    b.append(rr(196, 568, 170, 72, 8, '#08090c'))
    b.append(glow(280, 604, 120, PAL['red'], 0.22))
    b.append(seg_clock(222, 584, 42, '03:00', PAL['red'])[0])
    b.append(galon(520, 758, 0.9))
    b.append(kipas(1210, 755, 0.9))
    # pintu + celah
    b.append(rr(1416, 214, 328, 548, 2, '#141a12'))
    b.append(pintu(1430, 228, 300, 532, handle_side=-1))
    b.append(rr(1434, 752, 292, 10, 1, '#c79a45'))
    b.append(rr(1530, 752, 46, 10, 1, PAL['ink'])); b.append(rr(1594, 752, 46, 10, 1, PAL['ink']))
    b.append(f'<path d="M1434,762 L1726,762 L1830,900 L1340,900 Z" fill="{PAL["amber"]}" opacity="0.13" filter="url(#b14)"/>')
    b.append(f'<path d="M1530,762 L1576,762 L1590,900 L1500,900 Z" fill="{PAL["ink"]}" opacity="0.55" filter="url(#b6)"/>')
    b.append(f'<path d="M1594,762 L1640,762 L1680,900 L1600,900 Z" fill="{PAL["ink"]}" opacity="0.55" filter="url(#b6)"/>')
    b.append(sandal(1760, 960, 1.2, 12)); b.append(sandal(1800, 966, 1.2, 18))
    # kasur
    b.append(f'<ellipse cx="840" cy="950" rx="330" ry="22" fill="#000" opacity="0.5"/>')
    b.append(rr(540, 830, 600, 118, 18, '#323945'))
    b.append(rr(540, 830, 600, 30, 14, '#3f4855'))
    b.append(rr(570, 790, 170, 60, 22, '#4e5764'))
    lap = (f'<path d="M700,860 Q770,820 860,846 Q960,820 1120,870 L1130,946 L690,946 Z" fill="#2a3b4e"/>'
           f'<path d="M760,880 q60,-14 120,6 M900,872 q70,-10 140,16" stroke="#1e2b3a" stroke-width="5" fill="none"/>')
    b.append(seated(840, 870, 0.78, 'dimas', 'takut', lap_cover=lap))
    b.append(darkmask(1000, 640, 80, 1300, op=0.78))
    b.append(grain(0.06)); b.append(vignette(0.9))
    b.append(caption('STYLE FRAME 01 — KAMAR KOS NOMOR 7, 03:00',
                     'Scene 1/4/6 · jam merah + amber dari celah pintu + biru nako · dua bayangan kaki DIAM di celah'))
    b.append(slate('LOKASI 1/5'))
    return svg_doc(''.join(b))


# ================================================================ 02 LORONG
def f_lorong():
    b = []
    wall_top = lambda x: 330 * x / 700
    wall_bot = lambda x: 1080 - 320 * x / 700
    b.append(f'<path d="M0,0 L1920,0 L1260,330 L700,330 Z" fill="#11160f"/>')
    b.append(f'<path d="M0,0 L700,330 L700,760 L0,1080 Z" fill="#2a3328"/>')
    b.append(f'<path d="M0,1040 L700,742 L700,760 L0,1080 Z" fill="#1d241b"/>')
    b.append(rr(700, 330, 560, 430, 0, '#0b1018'))
    b.append(rr(1000, 440, 120, 90, 2, '#121b28'))
    b.append(f'<path d="M0,1080 L700,760 L1260,760 L1920,1080 Z" fill="#14171a"/>')
    b.append(f'<path d="M0,1080 L700,760 L1260,760 L1920,1080 Z" fill="#2c4260" opacity="0.32"/>')
    rng = random.Random(9)
    for _ in range(40):
        yy = rng.uniform(775, 1075); t = (yy - 760) / 320
        xl, xr = 700 - 700 * t, 1260 + 660 * t
        xx = rng.uniform(xl + 40, xr - 40)
        b.append(f'<ellipse cx="{xx:.0f}" cy="{yy:.0f}" rx="{(20+70*t):.0f}" ry="{(2+4*t):.1f}" fill="#9db3d2" opacity="{rng.uniform(0.08,0.2):.2f}"/>')
    open_d = 'M1260,330 L1920,0 L1920,1080 L1260,760 Z'
    side = [f'<path d="{open_d}" fill="#0d1624"/>',
            f'<path d="M1400,500 L1600,400 L1800,500 Z" fill="#131b26"/>', rr(1430, 500, 340, 230, 4, '#18222f'),
            rr(1556, 560, 80, 76, 4, PAL['amber'], 'opacity="0.6"'), glow(1596, 598, 80, PAL['amber'], 0.25),
            rain(90, 1260, 1960, -40, 1080, seed=11, dx=-16, op=0.2)]
    b.append(clip_g(''.join(side), open_d))
    for t in (0.0, 0.45, 1.0):
        x = 1260 + 660 * t; yb = 760 + 320 * t; hh = 80 + 200 * t
        b.append(rr(x - 6 - 6 * t, yb - hh, 12 + 12 * t, hh, 3, '#1b2a1e'))
    b.append(f'<path d="M1260,680 L1920,800" stroke="#1b2a1e" stroke-width="14"/>')
    b.append(f'<path d="M1260,720 L1920,940" stroke="#1b2a1e" stroke-width="8"/>')
    b.append(f'<line x1="704" y1="430" x2="1256" y2="430" stroke="#2a332a" stroke-width="3"/>')
    for jx, jw, jc in [(800, 64, '#44525f'), (930, 56, '#4c5a3d'), (1060, 70, '#3a3028')]:
        b.append(f'<path d="M{jx},430 L{jx-12},452 L{jx-4},560 L{jx+jw+4},560 L{jx+jw+12},452 L{jx+jw},430 Z" fill="{jc}"/>')
        b.append(rr(jx + 4, 424, 6, 12, 1, '#888')); b.append(rr(jx + jw - 10, 424, 6, 12, 1, '#888'))

    def lerp(xa, xb, ya, yb, x):
        return ya + (x - xa) / (xb - xa) * (yb - ya)

    def door(xa, xb, no):
        ta = wall_bot(xa) - 0.6 * (wall_bot(xa) - wall_top(xa)); tb = wall_bot(xb) - 0.6 * (wall_bot(xb) - wall_top(xb))
        ba, bb = wall_bot(xa) - 2, wall_bot(xb) - 2
        o = [f'<path d="M{xa-8},{ta-10} L{xb+5},{tb-6} L{xb+5},{bb} L{xa-8},{ba} Z" fill="#141a12"/>',
             f'<path d="M{xa},{ta} L{xb},{tb} L{xb},{bb} L{xa},{ba} Z" fill="#3a4537"/>']
        ia, ib = xa + (xb - xa) * 0.15, xb - (xb - xa) * 0.15
        for f0, f1 in ((0.08, 0.42), (0.52, 0.9)):
            yv = lambda x, f: lerp(xa, xb, ta, tb, x) + (lerp(xa, xb, ba, bb, x) - lerp(xa, xb, ta, tb, x)) * f
            o.append(f'<path d="M{ia:.0f},{yv(ia,f0):.0f} L{ib:.0f},{yv(ib,f0):.0f} L{ib:.0f},{yv(ib,f1):.0f} L{ia:.0f},{yv(ia,f1):.0f} Z" fill="#2c3529" opacity="0.85"/>')
        hx = xb - (xb - xa) * 0.12
        o.append(f'<circle cx="{hx:.0f}" cy="{(tb+bb)/2+10:.0f}" r="{max(4,(xb-xa)*0.04):.0f}" fill="#6a7480"/>')
        nx = (xa + xb) / 2; ny = lerp(xa, xb, ta, tb, nx) + (ba - ta) * 0.2; r = max(15, (xb - xa) * 0.12)
        o.append(f'<ellipse cx="{nx:.0f}" cy="{ny:.0f}" rx="{r*0.85:.0f}" ry="{r:.0f}" fill="#cfd6e4" opacity="0.88"/>')
        o.append(oswald(nx, ny + r * 0.52, no, r * 1.45, '#141a12', anchor='middle')[0])
        return ''.join(o)
    b.append(door(610, 664, '5')); b.append(door(460, 572, '6')); b.append(door(150, 400, '7'))
    b.append(rr(540, 92, 40, 10, 3, '#0a0d0a'))
    b.append(f'<line x1="560" y1="100" x2="560" y2="176" stroke="#0a0d0a" stroke-width="4"/>')
    b.append(f'<circle cx="560" cy="190" r="15" fill="{PAL["amber"]}"/>')
    b.append(glow(560, 194, 170, PAL['amber'], 0.32))
    # lantai BASAH berkilap: pantulan bohlam + garis kilap
    b.append(f'<path d="M520,800 L600,800 L700,1080 L380,1080 Z" fill="{PAL["amber"]}" opacity="0.10"/>')
    b.append(f'<path d="M545,800 L575,800 L610,1080 L470,1080 Z" fill="{PAL["amber"]}" opacity="0.10"/>')
    for i in range(22):
        xx = 240 + i * 22; yy = 960 + (i % 5) * 22
        b.append(f'<line x1="{xx}" y1="{yy}" x2="{xx+36}" y2="{yy-4}" stroke="#c2d2e8" stroke-width="3" opacity="0.28"/>')
    # contact line dinding-lantai (plint)
    b.append(f'<path d="M0,1080 L700,760" stroke="#0a0c0e" stroke-width="8"/>')
    # BIDANG KERING V2b. Logika nilai: lantai basah = GELAP berkilap (pantulan bohlam + kilau putih);
    # bidang kering = beton MATTE lebih terang & kusam (#5b5f58), tanpa kilau; pantulan bohlam & kilau TERPUTUS tepat di tepi kaki.
    DRY = '#8a8577'; DRY_SH = '#6a665b'
    def foot(cx_, cy_, rot, flip, sc=1.0, fill=DRY, rim=None):
        toes = ''.join(f'<ellipse cx="{(tx)*flip}" cy="{ty}" rx="{r}" ry="{r*1.15}"/>' for tx, ty, r in
                       ((-14, -78, 11), (6, -82, 8), (20, -76, 7), (31, -66, 6), (38, -54, 5)))
        sole = ('M-4,-62 C22,-64 40,-46 36,-14 C32,16 26,40 20,58 C12,80 -22,80 -26,56 '
                'C-30,30 -16,6 -22,-20 C-28,-46 -26,-60 -4,-62 Z')
        rim_attr = f' stroke="{rim}" stroke-width="{3.2/sc:.1f}" stroke-opacity="0.95"' if rim else ''
        return (f'<g transform="translate({cx_} {cy_}) rotate({rot}) scale({1.5*sc*flip} {0.62*sc})" fill="{fill}"{rim_attr}>'
                f'<path d="{sole}" transform="scale({flip} 1)"/>{toes}</g>')
    def wet_patch(cx_, cy_, rx, ry, sc=1.0):
        """genangan berkilap: ellipse gelap kebiruan + pantulan bohlam amber memanjang + garis kilau putih."""
        o = [f'<ellipse cx="{cx_}" cy="{cy_}" rx="{rx}" ry="{ry}" fill="#0e1826" opacity="0.92"/>',
             f'<ellipse cx="{cx_}" cy="{cy_}" rx="{rx*0.7}" ry="{ry*0.6}" fill="#2f4a68" opacity="0.6"/>',
             f'<path d="M{cx_-rx*0.42},{cy_+ry} L{cx_-rx*0.16},{cy_-ry} L{cx_+rx*0.16},{cy_-ry} L{cx_+rx*0.42},{cy_+ry} Z" fill="{PAL["amber"]}" opacity="0.26"/>']
        for i in range(12):
            xx = cx_ - rx * 0.8 + i * (rx * 1.6 / 12); yy = cy_ + ry * (0.1 + 0.6 * ((i % 3) / 2))
            o.append(f'<line x1="{xx:.0f}" y1="{yy:.0f}" x2="{xx+22*sc:.0f}" y2="{yy-2:.0f}" stroke="#eef4ff" stroke-width="{3*sc:.1f}" opacity="0.6"/>')
        return ''.join(o)
    b.append(wet_patch(275, 985, 270, 82))
    # dua telapak kaki KERING (beton matte terang, tanpa kilau) + tepi air tipis
    b.append(foot(236, 1000, -96, 1, sc=1.12, fill=DRY, rim='#eaf3ff'))
    b.append(foot(312, 962, -96, -1, sc=1.12, fill=DRY, rim='#eaf3ff'))
    # penunjuk + label
    b.append(f'<path d="M420,948 L640,880" stroke="{PAL["amber"]}" stroke-width="3"/>')
    b.append(f'<circle cx="420" cy="948" r="5" fill="{PAL["amber"]}"/>')
    b.append(rr(640, 830, 520, 84, 8, PAL['ink'], 'opacity="0.7"'))
    b.append(label(662, 866, 'KERING = dua telapak kaki (beton matte, terang kusam)', 26, PAL['amber'])[0])
    b.append(label(662, 898, 'sekeliling basah gelap berkilap, pantulan bohlam terputus · tak ada jejak datang/pergi', 19, PAL['fog'])[0])
    # INSET DETAIL 2x (kiri atas): setengah basah-berkilap, setengah kering-matte
    ix, iy, ir = 300, 300, 150
    b.append(f'<defs><clipPath id="insetC"><circle cx="{ix}" cy="{iy}" r="{ir}"/></clipPath></defs>')
    inset = (f'<rect x="{ix-ir}" y="{iy-ir}" width="{2*ir}" height="{2*ir}" fill="#14171a"/>'
             + wet_patch(ix, iy, ir * 1.1, ir * 0.78, sc=1.6)
             + foot(ix - 36, iy + 24, -96, 1, sc=2.1, fill=DRY, rim='#eaf3ff') + foot(ix + 36, iy - 14, -96, -1, sc=2.1, fill=DRY, rim='#eaf3ff'))
    b.append(f'<g clip-path="url(#insetC)">{inset}</g>')
    b.append(f'<circle cx="{ix}" cy="{iy}" r="{ir}" fill="none" stroke="{PAL["amber"]}" stroke-width="4"/>')
    b.append(f'<path d="M{ix-ir*0.7:.0f},{iy+ir*0.72:.0f} L275,930" stroke="{PAL["amber"]}" stroke-width="2" stroke-dasharray="8 8" opacity="0.8"/>')
    b.append(oswald(ix, iy - ir - 16, 'DETAIL 2× — BASAH BERKILAP vs KERING MATTE', 24, PAL['amber'], anchor='middle', tracking=2)[0])
    b.append(label(ix - ir + 10, iy + ir + 30, 'basah = gelap + kilau', 17, '#9fc0e6')[0])
    b.append(label(ix + ir - 10, iy + ir + 30, 'kering = terang kusam', 17, DRY, anchor='end')[0])
    b.append(darkmask(560, 600, 120, 1500, op=0.6))
    b.append(grain(0.06)); b.append(vignette(0.85))
    b.append(caption('STYLE FRAME 02 — LORONG KOS SEMI-TERBUKA, SUBUH',
                     'Scene 5 · lantai basah berkilap, satu bidang kering matte di depan pintu 7 · tahan lama', x0=620))
    b.append(slate('LOKASI 2/5 — V2'))
    return svg_doc(''.join(b), bg='#0c131f')


# ================================================================ 03 GANG BANJIR
def f_gang(with_dimas=True):
    b = []
    b.append(f'<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1420"/>'
             f'<stop offset="0.75" stop-color="#1b2a3e"/><stop offset="1" stop-color="#4a4630"/></linearGradient></defs>')
    b.append(f'<rect width="{W}" height="310" fill="url(#sky3)"/>')
    L = 'M0,0 L700,300 L700,652 L0,1080 Z'; R = 'M1920,0 L1220,300 L1220,652 L1920,1080 Z'
    b.append(f'<path d="{L}" fill="#232c22"/>'); b.append(f'<path d="{R}" fill="#1d261f"/>')
    for x0, x1, lit in ((60, 200, False), (330, 430, True), (540, 610, False)):
        ya0, yb0 = 300 * x0 / 700 + 120 * (1 - x0 / 700), 300 * x1 / 700 + 120 * (1 - x1 / 700)
        ya1, yb1 = ya0 + 260 * (1 - x0 / 700 * 0.55), yb0 + 260 * (1 - x1 / 700 * 0.55)
        fill = PAL['amber'] if lit else '#121812'
        op = 'opacity="0.55"' if lit else ''
        b.append(f'<path d="M{x0},{ya0:.0f} L{x1},{yb0:.0f} L{x1},{yb1:.0f} L{x0},{ya1:.0f} Z" fill="{fill}" {op}/>')
        if lit:
            b.append(glow((x0 + x1) / 2, (ya0 + yb1) / 2, 120, PAL['amber'], 0.22))
        xr0, xr1 = W - x0, W - x1
        b.append(f'<path d="M{xr0},{ya0:.0f} L{xr1},{yb0:.0f} L{xr1},{yb1:.0f} L{xr0},{ya1:.0f} Z" fill="#111711"/>')
    b.append(rr(700, 300, 520, 352, 0, '#141c26'))
    b.append(rr(780, 420, 90, 160, 2, '#0d131b')); b.append(rr(1050, 420, 90, 160, 2, '#0d131b'))
    b.append(rr(1320, 150, 18, 600, 2, '#080b10'))
    b.append(rr(1290, 176, 78, 8, 2, '#080b10'))
    b.append(kabel(0, 1329, 120, 182, 60, 3)); b.append(kabel(1329, 1920, 182, 150, 50, 3)); b.append(kabel(700, 1329, 300, 182, -10, 2))
    b.append(rain(110, 0, W, -60, 1080, seed=31, dx=-18, op=0.15))
    m = []
    m.append(f'<path d="M330,720 Q340,640 420,630 L560,630 Q600,632 610,660 L640,720 Z" fill="#2b3440"/>')
    m.append(rr(410, 610, 150, 26, 10, '#151a21'))
    m.append(f'<path d="M600,660 L640,560 L660,566 L624,666 Z" fill="#232a33"/>')
    m.append(rr(612, 548, 90, 14, 6, '#151a21'))
    m.append(f'<circle cx="692" cy="532" r="9" fill="#151a21"/><line x1="690" y1="548" x2="692" y2="532" stroke="#151a21" stroke-width="4"/>')
    m.append(f'<path d="M330,720 Q340,640 420,630 L560,630 Q600,632 610,660 L640,720" stroke="#5d6b80" stroke-width="4" fill="none"/>')
    m.append(f'<ellipse cx="636" cy="604" rx="16" ry="20" fill="#3d4757" stroke="#5d6b80" stroke-width="3"/>')
    m.append(f'<circle cx="400" cy="750" r="48" fill="#0e1116"/><circle cx="640" cy="750" r="48" fill="#0e1116"/>')
    b.append(''.join(m))
    ch = CHARS['dimas']
    d = []
    d.append(f'<path d="M886,610 L1034,610 L1040,900 L880,900 Z" fill="{ch["bottom"]}"/>')
    d.append(f'<path d="M868,470 Q960,446 1052,470 L1046,670 L874,670 Z" fill="{ch["top"]}"/>')
    d.append(f'<path d="M940,470 L960,500 L980,470 Z" fill="{ch["top_d"]}"/>')
    # lengan atas
    for sx in (-1, 1):
        d.append(f'<path d="M{960+86*sx},474 C{960+112*sx},510 {960+112*sx},560 {960+96*sx},592 L{960+70*sx},590 '
                 f'C{960+80*sx},556 {960+80*sx},520 {960+64*sx},490 Z" fill="{ch["top_d"]}" stroke="#07090c" stroke-opacity="0.5" stroke-width="3"/>')
    # tas ransel dipeluk tinggi di dada
    d.append(rr(894, 486, 132, 116, 22, '#4a3b2c', 'stroke="#07090c" stroke-opacity="0.5" stroke-width="3"'))
    d.append(rr(910, 504, 100, 28, 8, '#3a2e22'))
    # lengan bawah melingkar di depan tas
    d.append(f'<path d="M1052,590 Q1000,604 930,572" stroke="{ch["top_d"]}" stroke-width="30" stroke-linecap="round" fill="none"/>')
    d.append(f'<path d="M868,590 Q920,600 990,566" stroke="{ch["top"]}" stroke-width="30" stroke-linecap="round" fill="none"/>')
    d.append(f'<ellipse cx="928" cy="570" rx="17" ry="13" fill="{ch["skin"]}"/><ellipse cx="992" cy="564" rx="17" ry="13" fill="{ch["skin"]}"/>')
    d.append(bust(960, 384, 0.42, 'dimas', 'waspada', shoulders=False))
    if with_dimas:  # latar video: tokoh dipasang sebagai layer rig terpisah (sosok bawaan = Dimas dobel di scene 7)
        b.append(''.join(d))
    b.append(f'<defs><linearGradient id="water3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a37" stop-opacity="0.93"/>'
             f'<stop offset="1" stop-color="#20291f" stop-opacity="0.98"/></linearGradient></defs>')
    b.append(f'<path d="M0,650 L1920,650 L1920,1080 L0,1080 Z" fill="url(#water3)"/>')
    b.append(f'<path d="M340,672 L440,672 L430,900 L350,900 Z" fill="{PAL["amber"]}" opacity="0.06" filter="url(#b14)"/>')
    rng = random.Random(21)
    for _ in range(46):
        xx = rng.uniform(0, W); yy = rng.uniform(664, 1060); t = (yy - 650) / 430
        wl = 30 + 90 * t
        b.append(f'<path d="M{xx:.0f},{yy:.0f} q{wl/2:.0f},-{3+5*t:.0f} {wl:.0f},0 q{wl/2:.0f},{3+5*t:.0f} {wl:.0f},0" stroke="#5d6e55" stroke-width="{2+2*t:.1f}" fill="none" opacity="{rng.uniform(0.15,0.35):.2f}"/>')
    if with_dimas:
        b.append(f'<ellipse cx="960" cy="656" rx="120" ry="14" fill="none" stroke="#7d8d70" stroke-width="5" opacity="0.8"/>')
        b.append(f'<ellipse cx="960" cy="662" rx="180" ry="22" fill="none" stroke="#5d6e55" stroke-width="3" opacity="0.5"/>')
    b.append(f'<path d="M320,652 q80,-10 160,0 q80,10 170,0" stroke="#7d8d70" stroke-width="4" fill="none" opacity="0.6"/>')
    b.append(f'<path d="M1300,652 q30,-8 56,0" stroke="#7d8d70" stroke-width="4" fill="none" opacity="0.6"/>')
    b.append(darkmask(960, 480, 120, 1300, op=0.6))
    b.append(grain(0.06)); b.append(vignette(0.85))
    b.append(caption('STYLE FRAME 03 — GANG BANJIR SETINGGI PINGGANG, MAGRIB',
                     'Scene 6 · air hijau kusam #2E3A2C, sisa kuning redup di cakrawala · motor mogok, tanpa ojek', x0=60))
    b.append(slate('LOKASI 3/5'))
    return svg_doc(''.join(b), bg='#0c1420')


# ================================================================ 04 RUMAH BU RATNA
def f_ratna():
    b = []
    b.append(f'<rect width="{W}" height="780" fill="#37382e"/>')
    b.append(f'<rect y="560" width="{W}" height="220" fill="#2e2f27"/>')
    b.append(f'<rect y="556" width="{W}" height="8" fill="#22231d"/>')
    b.append(f'<rect y="780" width="{W}" height="300" fill="#221d17"/>')
    for i in range(-3, 12):
        b.append(f'<line x1="{960+(i-4)*200}" y1="780" x2="{960+(i-4)*330}" y2="1080" stroke="#14110d" stroke-width="2" opacity="0.6"/>')
    b.append(rr(110, 120, 330, 400, 6, '#1d232c'))
    b.append(rr(126, 136, 298, 368, 2, '#5a6b84', 'opacity="0.45"'))
    b.append(rr(270, 136, 10, 368, 0, '#1d232c'))
    for gx, flip in ((110, 1), (440, -1)):
        b.append(f'<path d="M{gx},110 q{60*flip},200 {10*flip},420 l{70*flip},0 q{-40*flip},-210 0,-420 Z" fill="#4c4434"/>')
    b.append(f'<path d="M126,520 L424,520 L600,960 L-60,960 Z" fill="#9fb0c8" opacity="0.08" filter="url(#b14)"/>')
    b.append(rr(560, 170, 150, 190, 6, '#1d1913'))
    b.append(rr(574, 186, 122, 142, 2, '#5b5341', 'opacity="0.7"'))
    for hx in (612, 660):
        b.append(f'<circle cx="{hx}" cy="236" r="16" fill="#3b3529"/><path d="M{hx-26},328 q26,-70 52,0 Z" fill="#3b3529"/>')
    cx_, cy_ = 960, 230
    b.append(f'<circle cx="{cx_}" cy="{cy_}" r="96" fill="#14120f"/><circle cx="{cx_}" cy="{cy_}" r="82" fill="#d4ccb9"/>')
    for a in range(0, 360, 30):
        b.append(f'<line x1="{cx_}" y1="{cy_-76}" x2="{cx_}" y2="{cy_-64}" stroke="#3a362c" stroke-width="5" transform="rotate({a} {cx_} {cy_})"/>')
    b.append(f'<line x1="{cx_}" y1="{cy_+8}" x2="{cx_}" y2="{cy_-44}" stroke="#1d1a14" stroke-width="8" stroke-linecap="round" transform="rotate(202.5 {cx_} {cy_})"/>')
    b.append(f'<line x1="{cx_}" y1="{cy_+10}" x2="{cx_}" y2="{cy_-66}" stroke="#1d1a14" stroke-width="5" stroke-linecap="round" transform="rotate(270 {cx_} {cy_})"/>')
    b.append(f'<line x1="{cx_}" y1="{cy_+12}" x2="{cx_}" y2="{cy_-70}" stroke="#8a3b2e" stroke-width="2" transform="rotate(40 {cx_} {cy_})"/>')
    b.append(f'<circle cx="{cx_}" cy="{cy_}" r="7" fill="#1d1a14"/>')
    b.append(rr(1250, 150, 170, 236, 4, '#c9c0a8', 'opacity="0.85"'))
    b.append(rr(1250, 150, 170, 52, 4, '#7d3a2e'))
    for i in range(4):
        for j in range(5):
            b.append(rr(1264 + j * 30, 222 + i * 38, 20, 22, 2, '#6b6350', 'opacity="0.5"'))

    def kursi(x):
        return (rr(x - 120, 560, 240, 22, 6, '#3f3122') + rr(x - 120, 560, 22, 240, 4, '#3f3122') + rr(x + 98, 560, 22, 240, 4, '#3f3122') +
                rr(x - 100, 600, 200, 10, 3, '#33281c') + rr(x - 130, 790, 260, 26, 6, '#4a3a28') +
                rr(x - 124, 816, 18, 160, 3, '#33281c') + rr(x + 106, 816, 18, 160, 3, '#33281c'))
    b.append(kursi(380)); b.append(kursi(1540))
    b.append(f'<ellipse cx="380" cy="980" rx="170" ry="14" fill="#000" opacity="0.4"/><ellipse cx="1540" cy="980" rx="170" ry="14" fill="#000" opacity="0.4"/>')
    # duduk pakai rig lengkap (paha, lutut, tangan di pangkuan) — dulu seated() berdiri kaku di depan kursi
    b.append(rig_seated(380, 790, 'dimas', 'cemas', 640, turn=0.35))
    b.append(rig_seated(1540, 790, 'ratna', 'serius', 610, turn=-0.35))
    b.append(f'<ellipse cx="960" cy="990" rx="380" ry="16" fill="#000" opacity="0.4"/>')
    b.append(f'<path d="M660,770 L1260,770 L1300,804 L620,804 Z" fill="#5a4632"/>')
    b.append(rr(620, 800, 680, 30, 6, '#4a3a28'))
    b.append(rr(620, 830, 680, 14, 0, '#33281c'))
    b.append(rr(650, 844, 26, 140, 4, '#33281c')); b.append(rr(1244, 844, 26, 140, 4, '#33281c'))
    for tx in (860, 1060):
        b.append(f'<ellipse cx="{tx}" cy="800" rx="58" ry="12" fill="#5c4f36"/>')
        b.append(f'<path d="M{tx-40},752 L{tx+40},752 Q{tx+38},800 {tx},800 Q{tx-38},800 {tx-40},752 Z" fill="#d4ccb9"/>')
        b.append(f'<ellipse cx="{tx}" cy="752" rx="40" ry="9" fill="#d4ccb9"/>')
        b.append(f'<ellipse cx="{tx}" cy="754" rx="34" ry="7" fill="#9a5a1e"/>')
        b.append(f'<path d="M{tx+40},760 q24,8 0,26" stroke="#d4ccb9" stroke-width="6" fill="none"/>')
    b.append(rr(700, 650, 420, 44, 8, PAL['ink'], 'opacity="0.6"'))
    b.append(label(910, 680, 'dua teh penuh, dingin, tanpa uap', 22, PAL['amber'], anchor='middle')[0])
    b.append(f'<rect width="{W}" height="{H}" fill="#2c4260" opacity="0.10"/>')
    b.append(darkmask(380, 420, 160, 1700, op=0.62))
    b.append(grain(0.055)); b.append(vignette(0.85))
    b.append(caption('STYLE FRAME 04 — RUANG TAMU BU RATNA, PAGI KELABU',
                     'Scene 5 · jam dinding 06:45 (detak = sound design) · dua teh tak tersentuh · cahaya dingin dari jendela', x0=60))
    b.append(slate('LOKASI 4/5'))
    return svg_doc(''.join(b), bg='#221d17')


# ================================================================ 05 RUMAH IBU DI DESA
def f_ibu():
    b = []
    rng = random.Random(17)
    b.append(f'<rect width="{W}" height="{H}" fill="#0d1828"/>')
    for i in range(9):
        xx = -120 + i * 260 + rng.uniform(-40, 40); yy = 330 + rng.uniform(-40, 40)
        for k in range(4):
            b.append(f'<ellipse cx="{xx+rng.uniform(-70,70):.0f}" cy="{yy+rng.uniform(-90,30):.0f}" rx="{rng.uniform(70,140):.0f}" ry="{rng.uniform(70,120):.0f}" fill="#050a11"/>')
    b.append(rain(70, 0, W, -40, 700, seed=40, dx=-20, op=0.12, color='#93a7c4'))
    b.append(f'<path d="M240,400 L960,170 L1680,400 Z" fill="#2a2018"/>')
    b.append(f'<path d="M240,400 L960,170 L1680,400" stroke="#3a5070" stroke-width="4" fill="none" opacity="0.8"/>')
    b.append(f'<path d="M240,400 L1680,400 L1680,430 L240,430 Z" fill="#120d0a"/>')
    b.append(rr(380, 430, 1160, 440, 0, '#3d2f20'))
    for i in range(1, 12):
        b.append(f'<line x1="{380+i*96}" y1="430" x2="{380+i*96}" y2="870" stroke="#1d1710" stroke-width="4" opacity="0.8"/>')
    for wx in (560, 1210):
        b.append(rr(wx, 560, 150, 190, 3, '#120d09'))
        b.append(rr(wx + 10, 570, 130, 170, 2, PAL['amber'], 'opacity="0.10"'))
        b.append(rr(wx + 71, 570, 8, 170, 0, '#120d09')); b.append(rr(wx + 10, 652, 130, 8, 0, '#120d09'))
    b.append(rr(834, 534, 252, 340, 2, '#17110c'))
    b.append(pintu(846, 546, 228, 324, warna='#4a3a28', warna_d='#352a1e'))
    b.append(rr(850, 866, 220, 4, 1, '#0d0a07'))
    
    b.append(f'<path d="M260,870 L1660,870 L1700,900 L220,900 Z" fill="#3a352c"/>')
    b.append(rr(220, 900, 1480, 30, 0, '#2a2620'))
    for tx in (300, 1600):
        b.append(rr(tx - 16, 430, 32, 440, 3, '#241a12'))
        b.append(rr(tx - 24, 860, 48, 14, 2, '#1b1410'))
    b.append(f'<path d="M500,870 L590,870 L578,800 L512,800 Z" fill="#3a2d22"/>')
    for ang in (-40, -15, 10, 35):
        b.append(f'<path d="M545,800 q{ang*0.6:.0f},-60 {ang*1.6:.0f},-90 q{-ang*0.4:.0f},40 {-ang*1.6+0.1:.0f},90 Z" fill="#1f2c18"/>')
    b.append(sandal(1130, 884, 1.1, -78, '#8a7550')); b.append(sandal(1134, 858, 1.1, -70, '#8a7550'))
    b.append(f'<line x1="960" y1="430" x2="960" y2="476" stroke="#000" stroke-width="6"/>')
    b.append(rr(950, 470, 20, 16, 3, '#4a4a46'))
    b.append(f'<circle cx="960" cy="496" r="15" fill="{PAL["amber"]}"/><circle cx="960" cy="494" r="7" fill="#f6dc94"/>')
    b.append(glow(960, 520, 300, PAL['amber'], 0.34))
    b.append(glow(960, 500, 70, '#f6dc94', 0.35))
    b.append(f'<ellipse cx="960" cy="892" rx="380" ry="26" fill="{PAL["amber"]}" opacity="0.14" filter="url(#b14)"/>')
    b.append(darkmask(960, 600, 200, 1150, op=0.8))
    for x in range(250, 1680, 23):
        if 930 < x < 990: continue
        x2 = x + rng.uniform(-8, 8); ln = rng.choice([rng.uniform(20, 70), rng.uniform(420, 470)])
        for k in range(0, int(ln), 46):
            b.append(f'<line x1="{x2:.0f}" y1="{434+k}" x2="{x2-1:.0f}" y2="{434+k+min(26, ln-k):.0f}" stroke="#93a7c4" stroke-width="2" opacity="0.28"/>')
    b.append(clip_g(rain(80, 0, W, 860, 1100, seed=41, dx=-20, op=0.18, color='#93a7c4'), 'M0,930 H1920 V1080 H0 Z'))
    b.append(clip_g(rain(40, 0, 240, 300, 1080, seed=42, dx=-20, op=0.18), 'M0,0 H230 V1080 H0 Z'))
    b.append(clip_g(rain(40, 1690, 1920, 300, 1080, seed=43, dx=-20, op=0.18), 'M1690,0 H1920 V1080 H1690 Z'))
    b.append(grain(0.06)); b.append(vignette(0.9))
    b.append(caption('STYLE FRAME 05 — RUMAH IBU DI DESA, MALAM HUJAN',
                     'Scene 7 · bohlam kuning #D8A94E satu-satunya cahaya · pintu kayu tertutup · sandal Ibu di teras', x0=60))
    b.append(slate('LOKASI 5/5'))
    return svg_doc(''.join(b), bg='#08101b')


FRAMES = [('frame-01-kamar-7', f_kamar), ('frame-02-lorong', f_lorong), ('frame-03-gang-banjir', f_gang),
          ('frame-04-rumah-ratna', f_ratna), ('frame-05-rumah-ibu', f_ibu)]

if __name__ == '__main__':
    only = sys.argv[1:]
    for name, fn in FRAMES:
        if only and not any(o in name for o in only):
            continue
        save(name, fn())
