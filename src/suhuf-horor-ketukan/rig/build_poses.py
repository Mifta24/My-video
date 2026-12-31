"""Pose kunci untuk animasi (Remotion) — tiap pose: PNG 1920x1080 (preview) + SVG berlayer di ../svg-layers/.
Struktur layer: <g id="{char}-{part}" data-part data-pivot="x,y"> ; nested: arm-L > forearm-L > hand-L ; leg-L > shin-L > foot-L.
"""
import os, sys, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from render import render
from horrorkit import W, H, PAL, svg_doc, grain, vignette, label, oswald, rr, glow, darkmask, seg_clock, CHARS
from rigkit import figure, compose, in_hand, phone, hand_local, joint_markers, rot

OUT = os.path.dirname(HERE); SRC = os.path.join(HERE, 'src'); LAY = os.path.join(OUT, 'svg-layers')
os.makedirs(SRC, exist_ok=True); os.makedirs(LAY, exist_ok=True)
VER = 'SUHUF PENGETAHUAN — KETUKAN 03:00 — POSE KUNCI V2'

def slate(teks, x=W - 60, y=66):
    s1, w1 = oswald(x, y, teks, 30, PAL['bone'], tracking=4, anchor='end', op=0.85)
    s2, w2 = label(x, y + 30, VER, 20, '#9aa7bd', anchor='end')
    w = max(w1, w2)
    return f'<rect x="{x-w-24}" y="{y-40}" width="{w+44}" height="86" rx="8" fill="#000" opacity="0.45"/>' + s1 + s2

def caption(judul, sub, x0=60):
    w1 = oswald(0, 0, judul, 32, PAL['bone'], tracking=3)[1]; w2 = label(0, 0, sub, 21, PAL['fog'])[1]
    bw = max(w1, w2) + 70
    s1, _ = oswald(x0 + 40, H - 66, judul, 32, PAL['bone'], tracking=3); s2, _ = label(x0 + 40, H - 34, sub, 21, '#9aa7bd')
    return (f'<rect x="{x0}" y="{H-108}" width="{bw:.0f}" height="94" fill="{PAL["ink"]}" opacity="0.66" rx="8"/>'
            f'<rect x="{x0+20}" y="{H-94}" width="6" height="66" fill="{PAL["amber"]}"/>' + s1 + s2)

def layer_tree(svg):
    """Ekstrak struktur layer (id + pivot) dari svg berlayer, urut kemunculan, dengan kedalaman nesting."""
    tree = []; depth = 0
    for m in re.finditer(r'<g\b([^>]*)>|</g>', svg):
        if m.group(0) == '</g>': depth -= 1; continue
        attrs = m.group(1)
        idm = re.search(r'id="([^"]+)"', attrs); pv = re.search(r'data-pivot="([^"]+)"', attrs)
        if idm and pv:
            tree.append(dict(id=idm.group(1), depth=depth, pivot=[round(float(v), 1) for v in pv.group(1).split(',')]))
        depth += 1
    return tree

def tree_panel(tree, x, y, w=330):
    out = [rr(x, y, w, 36 + 22 * len(tree) + 16, 12, PAL['ink'], 'opacity="0.72"')]
    out.append(oswald(x + 20, y + 30, 'LAYER SVG (id · pivot)', 20, PAL['amber'], tracking=2)[0])
    for i, n in enumerate(tree):
        out.append(label(x + 20 + n['depth'] * 16, y + 58 + i * 22, ('└ ' if n['depth'] else '') + n['id'], 15, PAL['bone'], op=0.9)[0])
        out.append(label(x + w - 18, y + 58 + i * 22, f'{n["pivot"][0]:.0f},{n["pivot"][1]:.0f}', 13, PAL['fog'], anchor='end')[0])
    return ''.join(out)

# ---------------------------------------------------------------- set: kamar kos 7 (versi ringkas)
def kamar_bg(dark=0.78):
    b = [f'<rect width="{W}" height="760" fill="#283126"/>', f'<rect y="740" width="{W}" height="20" fill="#1c2219"/>',
         f'<rect y="760" width="{W}" height="320" fill="#171a14"/>']
    for yy in (820, 905, 1010):
        b.append(f'<line x1="0" y1="{yy}" x2="{W}" y2="{yy}" stroke="#0c0f0a" stroke-width="2" opacity="0.5"/>')
    # jam
    b.append(rr(150, 640, 260, 18, 4, '#241f18')); b.append(rr(170, 658, 16, 100, 3, '#1b1712')); b.append(rr(374, 658, 16, 100, 3, '#1b1712'))
    b.append(rr(196, 568, 170, 72, 8, '#08090c')); b.append(glow(280, 604, 120, PAL['red'], 0.22)); b.append(seg_clock(222, 584, 42, '03:00', PAL['red'])[0])
    return ''.join(b)

def pintu_celah(x=1416):
    from build_frames import pintu
    b = [rr(x, 214, 328, 548, 2, '#141a12'), pintu(x + 14, 228, 300, 532, handle_side=-1), rr(x + 18, 752, 292, 10, 1, '#c79a45'),
         rr(x + 114, 752, 46, 10, 1, PAL['ink']), rr(x + 178, 752, 46, 10, 1, PAL['ink']),
         f'<path d="M{x+18},762 L{x+310},762 L{x+414},900 L{x-76},900 Z" fill="{PAL["amber"]}" opacity="0.13" filter="url(#b14)"/>']
    return ''.join(b)

def kasur(x=540, y=830, w=600):
    return (f'<ellipse cx="{x+w/2}" cy="{y+120}" rx="{w*0.55}" ry="22" fill="#000" opacity="0.5"/>' + rr(x, y, w, 118, 18, '#3e4756') +
            rr(x, y, w, 30, 14, '#4c5666') + rr(x + 30, y - 40, 170, 60, 22, '#58616e'))

def seat_dent(cx, seat):
    """Kasur melesak di bawah pantat + bayangan di tepi depan kasur -> terbaca DUDUK di tepi kasur (bukan berdiri di depannya)."""
    return (f'<g id="dimas-seat" data-part="seat">'
            f'<path d="M{cx-150},{seat-6} Q{cx},{seat+22} {cx+150},{seat-6} L{cx+150},{seat+4} Q{cx},{seat+34} {cx-150},{seat+4} Z" fill="#000" opacity="0.28" filter="url(#b14)"/>'
            f'<ellipse cx="{cx}" cy="{seat+30}" rx="130" ry="22" fill="#000" opacity="0.30" filter="url(#b14)"/></g>')

# ---------------------------------------------------------------- pose
def p01_duduk():
    """Dimas duduk di tepi kasur, badan ke kamera, kepala menoleh ke pintu (kanan), tangan mencengkeram tepi kasur."""
    cx, seat = 840, 836
    P = dict(seat_y=seat, thigh_len=0.34, shin_len=0.62, legL=(-30, -4), legR=(30, 4), footL='front', footR='front',   # paha memendek ke kamera, telapak di garis lantai kasur
             reachL=(14, 0.96), reachR=(14, 0.96), bendL=1, bendR=-1, handL='flat', handR='flat',   # simetris, siku sedikit keluar (dulu kiri lurus kaku, kanan 'sayap')
             hand_angL=8, hand_angR=-8, hand_syL=0.7, hand_syR=0.7, torso_ang=2, sh_tilt=-3, shrug=6, head_turn=0.75, head_tilt=-4, gaze=(0.3, 0), expr='waspada')
    parts, J, order = figure(cx, 1000, 560, 'dimas', P, pfx='dimas', shadow=False)
    fig = compose(parts, order)
    fig = seat_dent(cx, seat) + fig
    bg = kamar_bg() + pintu_celah() + kasur(540, seat - 6, 600)
    scene = bg + fig + darkmask(1000, 640, 80, 1300, op=0.72)
    return 'pose-01-dimas-duduk-kasur', scene, fig, J, ('POSE 01 — DIMAS DUDUK DI TEPI KASUR, MENOLEH KE PINTU', 'Scene 1/4 · bahu naik (tegang), tangan menekan kasur, kepala menoleh 75% · animasi: head turn + napas (torso 1-2px)')

def p02_gagang():
    """Dimas berdiri di bidang pintu (lebih kecil karena kedalaman), tangan kanan menggenggam gagang, siku turun; tangan kiri mengepal di dada."""
    from build_frames import pintu
    door_x = 1416
    hx, hy = door_x + 14 + 300 * 0.14, 228 + 532 * 0.52   # gagang (handle_side=-1)
    cx, fy, hgt = 1340, 772, 470
    s = hgt / 770
    P = dict(hip_dx=16, sh_tilt=-5, hip_tilt=5, torso_ang=8, legL=(-14, -6), legR=(6, 2), footL='left', footR='right',
             wristR=(hx - 6, hy + 10), bendR=1, handR='grip', hand_angR=-92,
             wristL=(cx + 2, fy - 500 * s), bendL=1, handL='fist', hand_angL=-40, head_turn=1.0, head_tilt=6, gaze=(0.8, 0.3), expr='takut')
    parts, J, order = figure(cx, fy, hgt, 'dimas', P, pfx='dimas')
    fig = compose(parts, order)
    bg = kamar_bg() + pintu_celah(door_x)
    # bayangan Dimas jatuh ke pintu (cahaya dari kiri bawah/jam) — tipis
    sh = f'<ellipse cx="{cx+40}" cy="{fy-240}" rx="120" ry="250" fill="#000" opacity="0.18" filter="url(#b30)"/>'
    scene = bg + sh + fig + darkmask(1300, 560, 140, 1300, op=0.7)
    return 'pose-02-dimas-tangan-gagang', scene, fig, J, ('POSE 02 — DIMAS, TANGAN DI GAGANG PINTU', 'Scene 4/6 · berdiri di bidang pintu, berat di kaki kanan, badan condong; tangan kiri mengepal di dada · animasi: gemetar hand-R 1px/2f')

def p03_berbaring():
    """Dimas berbaring di kasur (kepala kiri, di bantal), setengah bangun bertumpu siku kiri. Rig berdiri diputar -90 di layer root (pivot pinggul).
    Dipasang ke kasur ASLI di latar 'kamar' (x 540..1140, atas 830, bantal 570..740) supaya tidak melayang dan selimut tidak melewati kasur.
    Konversi arah: sudut rig a (0=bawah,+=kanan) -> layar (cos a, -sin a). layar-kanan = a 0, layar-atas = 90, layar-kiri = 180, layar-bawah = -90."""
    hgt = 520; s = hgt / 770
    bed_top = 830
    cx = 880; fy = bed_top - 22 + 346 * s
    H = (cx, fy - 346 * s)
    # torso_ang 20: punggung terangkat di bantal (setengah bangun) — dulu tergeletak rata & tertutup subtitle
    P = dict(torso_ang=20, shrug=2, legL=(24, -36), legR=(30, -30), footL='front', footR='front',
             armL=(-90, 180), handL='flat', hand_angL=172,
             armR=(-40, -10), handR='grip', hand_angR=-30,                       # lengan kanan terkulai DI ATAS selimut, tangan mencengkeram
             head_turn=0.0, head_tilt=-8, gaze=(0, 0.6), expr='takut', contact=False)
    parts, J, order = figure(cx, fy, hgt, 'dimas', P, pfx='dimas', shadow=False)
    # kaki di bawah selimut & lengan kiri di belakang badan tidak digambar (dulu menyembul / terlalu panjang)
    inner = compose(parts, [k for k in order if not k.startswith('leg-') and k not in ('arm-L', 'arm-R')])
    RT = f'rotate(-90 {H[0]:.1f} {H[1]:.1f})'
    fig = f'<g id="dimas-root" data-part="root" data-pivot="{H[0]:.1f},{H[1]:.1f}" transform="{RT}">{inner}</g>'
    hand_over = f'<g id="dimas-arm-over-root" data-part="root" data-pivot="{H[0]:.1f},{H[1]:.1f}" transform="{RT}">{parts["arm-R"]}</g>'  # seluruh lengan kanan DI ATAS selimut
    J = {k: (rot(v, H, -90) if isinstance(v, tuple) else v) for k, v in J.items()}
    head_sh = f'<ellipse cx="{J["head"][0]+14:.0f}" cy="{bed_top-4}" rx="70" ry="16" fill="#000" opacity="0.35" filter="url(#b14)"/>'
    bed = kasur(540, bed_top, 600)
    # selimut: dari pinggang sampai ujung kaki, PAS di dalam kasur (x <= 1136), gundukan lutut, menjuntai di tepi depan kasur
    bx = int(H[0] - 34)
    blanket = (f'<g id="dimas-blanket" data-part="blanket" data-pivot="{bx},{bed_top}">'
               f'<path d="M{bx},{bed_top+92} C{bx-22},{bed_top+40} {bx-8},{bed_top-36} {bx+34},{bed_top-58} '
               f'Q{bx+110},{bed_top-66} {bx+180},{bed_top-60} Q{bx+236},{bed_top-54} {bx+262},{bed_top-26} L1134,{bed_top-12} '
               f'Q1146,{bed_top+40} 1138,{bed_top+92} Z" fill="#2a3b4e"/>'
               f'<path d="M{bx+80},{bed_top-36} q60,-26 120,-22 M{bx+200},{bed_top-34} q40,-4 70,18 M{bx+30},{bed_top+40} q20,-40 36,-66" stroke="#1e2b3a" stroke-width="5" fill="none"/>'
               f'<path d="M{bx},{bed_top+92} C{bx-22},{bed_top+40} {bx-8},{bed_top-36} {bx+34},{bed_top-58}" stroke="#3a5068" stroke-width="4" fill="none"/></g>')
    bg = kamar_bg() + pintu_celah()
    scene = bg + bed + head_sh + fig + blanket + hand_over + darkmask(900, 600, 120, 1400, op=0.72)
    return 'pose-03-dimas-berbaring-terbangun', scene, head_sh + fig + blanket + hand_over, J, ('POSE 03 — DIMAS BERBARING, SETENGAH BANGUN', 'Scene 1 · rig diputar -90° di layer root (pivot pinggul), pas di kasur latar, bertumpu siku kiri, tangan kanan mencengkeram selimut · animasi: mata buka 3f, torso angkat 8°')

def p04_selimut():
    """Dimas duduk meringkuk, selimut ditarik menutup kepala seperti tudung (sesuai naskah); hanya wajah + dua tangan mencengkeram tepi selimut.
    Lengan TIDAK digambar (di bawah selimut) -> tidak ada garis lengan menembus selimut. Selimut selebar bahu yang meringkuk, bukan kubah raksasa."""
    cx, seat = 840, 850
    P = dict(seat_y=seat, hideLegs=True, torso_ang=0, shrug=10, wristL=(cx - 34, seat - 196), wristR=(cx + 38, seat - 192), bendL=1, bendR=-1,
             handL='fist', handR='fist', hand_angL=162, hand_angR=-162, head_tilt=0, head_turn=0.15, gaze=(0.2, -0.2), expr='panik')
    parts, J, order = figure(cx, 1000, 560, 'dimas', P, pfx='dimas', shadow=False)
    hx, hy = J['head']; hs = J['hs']   # skala kepala
    fw, fh = 95 * hs, 150 * hs
    neck_y = J['neck'][1]
    body = (f'M{cx-205},{seat+84} C{cx-210},{seat-40} {cx-170},{neck_y+30} {cx-110},{neck_y+6} '
            f'C{hx-fw*1.5:.0f},{hy+fh*0.4:.0f} {hx-fw*1.55:.0f},{hy-fh*1.25:.0f} {hx:.0f},{hy-fh*1.32:.0f} '
            f'C{hx+fw*1.55:.0f},{hy-fh*1.25:.0f} {hx+fw*1.5:.0f},{hy+fh*0.4:.0f} {cx+110},{neck_y+6} '
            f'C{cx+170},{neck_y+30} {cx+210},{seat-40} {cx+205},{seat+84} Q{cx+100},{seat+70} {cx},{seat+90} Q{cx-100},{seat+70} {cx-205},{seat+84} Z')
    hole = (f'M{hx:.0f},{hy-fh*0.78:.0f} C{hx+fw*1.02:.0f},{hy-fh*0.78:.0f} {hx+fw*1.05:.0f},{hy+fh*0.55:.0f} {hx:.0f},{hy+fh*0.98:.0f} '
            f'C{hx-fw*1.05:.0f},{hy+fh*0.55:.0f} {hx-fw*1.02:.0f},{hy-fh*0.78:.0f} {hx:.0f},{hy-fh*0.78:.0f} Z')
    blanket = (f'<g id="dimas-blanket" data-part="blanket" data-pivot="{cx},{neck_y+20:.0f}">'
               f'<path d="{body} {hole}" fill="#2a3b4e" fill-rule="evenodd"/>'
               f'<path d="{hole}" fill="none" stroke="#1a2533" stroke-width="10" opacity="0.8"/>'
               f'<path d="M{cx-150},{seat-40} q30,-70 40,-150 M{cx+140},{seat-30} q-24,-80 -30,-160 M{cx-30},{seat+50} q10,-100 -6,-190 '
               f'M{hx-fw*1.2:.0f},{hy-fh*0.2:.0f} q-10,{fh*0.6:.0f} {-30},{fh*1.1:.0f} M{hx+fw*1.2:.0f},{hy-fh*0.2:.0f} q10,{fh*0.6:.0f} 30,{fh*1.1:.0f}" stroke="#1e2b3a" stroke-width="5" fill="none"/>'
               f'<path d="M{hx-fw*1.42:.0f},{hy+fh*0.1:.0f} C{hx-fw*1.55:.0f},{hy-fh*1.25:.0f} {hx-fw*0.4:.0f},{hy-fh*1.34:.0f} {hx:.0f},{hy-fh*1.32:.0f}" stroke="#3a5068" stroke-width="4" fill="none"/>'
               f'</g>')
    over = J['hand_svg_L'].replace('id="dimas-hand-L"', 'id="dimas-hand-L-over"') + J['hand_svg_R'].replace('id="dimas-hand-R"', 'id="dimas-hand-R-over"')
    folds = ''.join(f'<path d="M{w[0]-46:.0f},{w[1]+4:.0f} Q{w[0]:.0f},{w[1]-14:.0f} {w[0]+46:.0f},{w[1]+4:.0f} Q{w[0]+40:.0f},{w[1]+30:.0f} {w[0]:.0f},{w[1]+34:.0f} Q{w[0]-40:.0f},{w[1]+30:.0f} {w[0]-46:.0f},{w[1]+4:.0f} Z" '
                    f'fill="#2f4258" stroke="#1a2533" stroke-width="4"/>' for w in (J['wrL'], J['wrR']))
    fig = compose(parts, [k for k in order if k not in ('head', 'arm-L', 'arm-R')]) + parts['head'] + blanket + over + f'<g id="dimas-blanket-folds" data-part="blanket">{folds}</g>'
    bg = kamar_bg() + pintu_celah() + kasur(540, seat - 6, 600)
    scene = bg + fig + darkmask(1000, 640, 80, 1300, op=0.74)
    return 'pose-04-dimas-bawah-selimut', scene, fig, J, ('POSE 04 — DIMAS DI BAWAH SELIMUT', 'Scene 6 · selimut ditarik menutup kepala (tudung), dua tangan mengepal di tepi selimut (layer hand di ATAS blanket) · animasi: gemetar 1px, mata melirik ke pintu')

def p05_ponsel():
    """Dimas duduk, memegang ponsel dua tangan di dada; cahaya biru dari layar ke wajah."""
    cx, seat = 840, 836
    P = dict(seat_y=seat, thigh_len=0.34, shin_len=0.62, legL=(-26, -4), legR=(26, 4), wristL=(cx - 30, seat - 104), wristR=(cx + 38, seat - 100), bendL=1, bendR=-1,
             armlenL=(0.92, 0.5), armlenR=(0.92, 0.5),   # siku turun rapat ke rusuk, lengan bawah naik ke ponsel (dulu siku melebar)
             handL='phone', handR='phone', hand_angL=155, hand_angR=-155, torso_ang=0, shrug=4, head_tilt=6, gaze=(0, 0.7), expr='cemas')
    parts, J, order = figure(cx, 1000, 560, 'dimas', P, pfx='dimas', shadow=False)
    ph = f'<g id="dimas-prop-phone" data-part="prop" data-pivot="{cx+4},{seat-118}">{phone(cx + 4, seat - 118, 1.25, 4, glow=True)}{glow(cx + 4, seat - 118, 90, "#9fc3e8", 0.35)}</g>'
    skin = '#c79b76'
    # jari di depan tepi ponsel (ibu jari kiri-kanan) -> terbaca menggenggam, bukan ponsel melayang di antara dua telapak
    thumbs = (f'<g id="dimas-hand-R-over" data-part="hand">'
              f'<rect x="{cx-26}" y="{seat-126}" width="14" height="34" rx="7" fill="{skin}" transform="rotate(-12 {cx-19} {seat-109})"/>'
              f'<rect x="{cx+20}" y="{seat-124}" width="14" height="34" rx="7" fill="{skin}" transform="rotate(12 {cx+27} {seat-107})"/>'
              f'<path d="M{cx-26},{seat-96} q7,6 14,0 M{cx+20},{seat-94} q7,6 14,0" stroke="#96684a" stroke-width="2" fill="none" opacity="0.6"/></g>')
    fig = compose(parts, [k for k in order if k not in ('head',)]) + ph + thumbs + parts['head']
    # cahaya biru di wajah (overlay lembut)
    face_glow = glow(J['head'][0], J['head'][1] + 40, 120, '#9fc3e8', 0.3)
    fig = seat_dent(cx, seat) + fig
    bg = kamar_bg() + pintu_celah() + kasur(540, seat - 6, 600)
    scene = bg + fig + face_glow + darkmask(cx, seat - 160, 140, 1300, op=0.76)
    return 'pose-05-dimas-memegang-ponsel', scene, fig, J, ('POSE 05 — DIMAS MEMEGANG PONSEL', 'Scene 3/6 · dua tangan, layar menyala biru ke wajah, kepala menunduk · animasi: ibu jari mengetik (hand-R rotate ±4°), flicker layar')

def p06_ibu_telepon():
    """Ibu memegang telepon (gagang ponsel di telinga), tangan kiri memegang siku; ruang tamu desa."""
    cx, fy = 760, 1000
    hgt = 620; s = hgt / 770
    # tangan kanan ke telinga lewat IK: siku turun rapat ke badan, lengan bawah naik miring ke pipi (dulu satu tabung lurus vertikal)
    P = dict(hip_dx=-6, sh_tilt=3, legL=(-5, 0), legR=(6, 1), armR=(20, -176), armlenR=(0.6, 1.2), handR='grip', hand_angR=180,
             wristL=(cx + 6 * s, fy - 392 * s), bendL=1, handL='relaxed', hand_angL=80, head_tilt=8, expr='cemas')
    parts, J, order = figure(cx, fy, hgt, 'ibu', P, pfx='ibu')
    ph = f'<g id="ibu-prop-phone" data-part="prop">{in_hand(J["wrR"], J["hand_ang_R"], phone(-12, 44 * s, 1.15 * s, 0, glow=False), flip=-1)}</g>'
    fig = compose(parts, order) + ph + J['hand_svg_R'].replace('id="ibu-hand-R"', 'id="ibu-hand-R-over"')
    # latar: dinding rumah desa, lampu kuning redup, jendela gelap
    bg = (f'<rect width="{W}" height="760" fill="#3a3326"/>' + f'<rect y="760" width="{W}" height="320" fill="#201c15"/>' +
          rr(1180, 220, 380, 360, 6, '#15181f') + rr(1170, 210, 400, 14, 3, '#5a4a30') + rr(1170, 580, 400, 14, 3, '#5a4a30') +
          f'<line x1="1370" y1="220" x2="1370" y2="580" stroke="#5a4a30" stroke-width="10"/>' +
          rr(1160, 760, 20, 0, 0, '#000') + glow(960, 90, 260, PAL['amber'], 0.3) + f'<circle cx="960" cy="110" r="18" fill="{PAL["amber"]}"/>' +
          f'<line x1="960" y1="0" x2="960" y2="92" stroke="#0a0d0a" stroke-width="4"/>' +
          rr(300, 660, 300, 100, 8, '#4a3a28') + rr(320, 600, 260, 60, 6, '#2b2218') + rr(230, 760, 18, 0, 0, '#000'))
    scene = bg + fig + darkmask(960, 300, 300, 1500, op=0.62)
    return 'pose-06-ibu-memegang-telepon', scene, fig, J, ('POSE 06 — IBU MEMEGANG TELEPON', 'Scene 4 · ponsel di telinga (tampak tepi), siku rapat ke badan, tangan kiri di perut · animasi: kepala miring ±3°, alis naik saat "Mas?"')

POSES = [p01_duduk, p02_gagang, p03_berbaring, p04_selimut, p05_ponsel, p06_ibu_telepon]

def build(only=None):
    meta = []
    for fn in POSES:
        name, scene, fig, J, (judul, sub) = fn()
        if only and not any(o in name for o in only): continue
        tree = layer_tree(fig)
        body = scene + grain(0.06) + vignette(0.85) + caption(judul, sub) + slate(name.upper().replace('-', ' ')) + tree_panel(tree, 40, 120)
        svg = svg_doc(body)
        open(os.path.join(SRC, name + '.svg'), 'w').write(svg)
        render(svg, os.path.join(OUT, name + '.png'))
        # SVG berlayer: hanya figur + properti, latar transparan, viewBox penuh (koordinat sama dengan PNG)
        lay = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
               f'<defs><filter id="b14"><feGaussianBlur stdDeviation="14"/></filter></defs>{fig}</svg>')
        lp = os.path.join(LAY, name + '.svg'); open(lp, 'w').write(lay)
        meta.append(dict(file=name + '.png', svg_layers='svg-layers/' + name + '.svg', judul=judul, catatan=sub,
                         joints={k: [round(v, 1) for v in J[k]] for k in ('neck', 'shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'hip', 'kneeL', 'kneeR', 'ankL', 'ankR', 'head')},
                         layers=tree))
        print('OK', name, len(tree), 'layer')
    return meta

if __name__ == '__main__':
    meta = build(sys.argv[1:] or None)
    json.dump(meta, open(os.path.join(HERE, 'src', 'poses-meta.json'), 'w'), indent=1, ensure_ascii=False)
