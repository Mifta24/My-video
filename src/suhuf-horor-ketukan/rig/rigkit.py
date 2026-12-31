"""Suhuf Pengetahuan — rigkit v2.
Rig karakter berlayer untuk episode "Ketukan Jam 3 Pagi". Gaya tetap: vektor sinematik gelap, cel-shading 2 tone.
Perubahan V2: lengan punya siku+pergelangan (2 tulang, IK), tangan vektor berjari (6 jenis), berat badan bertumpu,
kepala bisa menoleh (turn) & miring (tilt). Setiap bagian tubuh = <g id=... data-pivot="x,y"> terpisah (untuk Remotion).
Konvensi sudut: derajat, 0 = ke bawah layar, + = searah jarum jam di layar (ke kanan), cahaya dari kiri.
"""
import math, os, sys, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from horrorkit import PAL, CHARS, EXPR, rr, _hair

# ---------------------------------------------------------------- ekspresi tambahan / revisi V2
EXPR.update({
    'ramah':   dict(eye=0.78, brow=(-7, -8), mouth='senyum_lebar'),
    'bingung': dict(eye=1.1, brow=(-10, -12), mouth='miring', alis_beda=True, glance=-0.55),
    'datar':   dict(eye=0.48, brow=(5, 0), mouth='senyum_tipis'),
    'serius':  dict(eye=0.92, brow=(2, 22), mouth='rapat_turun'),
    'hangat':  dict(eye=0.45, brow=(-2, -6), mouth='senyum'),
    'cemas':   dict(eye=1.3, brow=(-18, -22), mouth='kecil', glance=0.4, sweat=True),
})

def v(a):
    r = math.radians(a); return math.sin(r), math.cos(r)

def ang(p, q):
    return math.degrees(math.atan2(q[0] - p[0], q[1] - p[1]))

def dist(p, q):
    return math.hypot(q[0] - p[0], q[1] - p[1])

def _mix(c1, c2, t):
    """Campur dua warna hex (t=0 -> c1)."""
    a = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(a, b))

def neck_tone(ch):
    """Leher satu tone lebih gelap dari wajah (bayangan dagu menyatu) — kolom di grup kepala & sendi di torso memakai warna SAMA -> tanpa garis sambungan."""
    return _mix(ch['skin'], ch['skin_sh'], 0.45)

def rot(p, c, a):
    """Putar titik p sekitar c sebesar a derajat (searah jarum jam di layar)."""
    r = math.radians(a); dx, dy = p[0] - c[0], p[1] - c[1]
    return (c[0] + dx * math.cos(r) - dy * math.sin(r), c[1] + dx * math.sin(r) + dy * math.cos(r))

def ik2(root, target, l1, l2, bend=1):
    """IK dua tulang. Mengembalikan (sendi_tengah, target_terkoreksi). bend=+1: siku di sisi searah jarum jam dari garis root->target."""
    d = dist(root, target)
    dcl = max(min(d, l1 + l2 - 0.5), abs(l1 - l2) + 0.5)
    base = math.atan2(target[1] - root[1], target[0] - root[0])
    if dcl != d:
        target = (root[0] + dcl * math.cos(base), root[1] + dcl * math.sin(base))
    a = math.acos(max(-1, min(1, (l1 * l1 + dcl * dcl - l2 * l2) / (2 * l1 * dcl))))
    th = base + bend * a
    return (root[0] + l1 * math.cos(th), root[1] + l1 * math.sin(th)), target

_cid = [0]

def capsule(p0, p1, w0, w1, fill, shade=0.14, extra='', cap0=False):
    """Anggota badan: trapesium + ujung bulat, plus cel-shadow sisi kanan/bawah.
    Outline TERBUKA: sisi + ujung p1 saja (cap0=False) supaya sambungan bahu/siku/lutut tidak terlihat seperti engsel."""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1
    ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    a_pts, b_pts = [], []
    for i in range(9):
        t = math.pi * i / 8
        a_pts.append((p0[0] + (w0 / 2) * (-nx * math.cos(t) - ux * math.sin(t)), p0[1] + (w0 / 2) * (-ny * math.cos(t) - uy * math.sin(t))))
    for i in range(9):
        t = math.pi * i / 8
        b_pts.append((p1[0] + (w1 / 2) * (nx * math.cos(t) + ux * math.sin(t)), p1[1] + (w1 / 2) * (ny * math.cos(t) + uy * math.sin(t))))
    pts = a_pts + b_pts
    d = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'
    sw_ = max(1.2, (w0 + w1) * 0.03)
    out = f'<path d="{d}" fill="{fill}" {extra}/>'
    if shade:
        sx, sy = (nx, ny) if (nx > 0.2 or (abs(nx) <= 0.2 and ny > 0)) else (-nx, -ny)
        _cid[0] += 1; cid = f'cap{_cid[0]}'
        q = [(p0[0] + sx * w0 * 0.14, p0[1] + sy * w0 * 0.14), (p1[0] + sx * w1 * 0.14, p1[1] + sy * w1 * 0.14),
             (p1[0] + sx * w1 * 0.9, p1[1] + sy * w1 * 0.9), (p0[0] + sx * w0 * 0.9, p0[1] + sy * w0 * 0.9)]
        q = [(x + ux * (-w0) if i in (0, 3) else x + ux * w1, y + uy * (-w0) if i in (0, 3) else y + uy * w1) for i, (x, y) in enumerate(q)]
        dq = 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in q) + ' Z'
        out += (f'<clipPath id="{cid}"><path d="{d}"/></clipPath>'
                f'<path d="{dq}" fill="#000" opacity="{shade}" clip-path="url(#{cid})"/>')
    # hanya dua sisi panjang (tanpa lingkar ujung) -> sambungan bahu/siku/lutut tidak terbaca sebagai cincin engsel
    if cap0:
        sides = f'M{b_pts[-1][0]:.1f},{b_pts[-1][1]:.1f} L{a_pts[0][0]:.1f},{a_pts[0][1]:.1f} M{a_pts[-1][0]:.1f},{a_pts[-1][1]:.1f} L' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in b_pts)
    else:
        sides = f'M{a_pts[-1][0]:.1f},{a_pts[-1][1]:.1f} L{b_pts[0][0]:.1f},{b_pts[0][1]:.1f} M{b_pts[-1][0]:.1f},{b_pts[-1][1]:.1f} L{a_pts[0][0]:.1f},{a_pts[0][1]:.1f}'
    out += f'<path d="{sides}" fill="none" stroke="#07090c" stroke-opacity="0.4" stroke-width="{sw_:.1f}" stroke-linecap="round"/>'
    return out

# ---------------------------------------------------------------- tangan (koordinat lokal: asal = pergelangan, +y = arah jari, +x = sisi ibu jari)
def hand_local(kind, s, skin, sh):
    o = []
    R = lambda x, y, w, h, r, extra='': rr(x * s, y * s, w * s, h * s, r * s, skin, extra)
    line = lambda d, w=1.6, op=0.55: f'<path d="{d}" stroke="{sh}" stroke-width="{w*s}" fill="none" stroke-linecap="round" opacity="{op}" transform="scale({s})"/>'
    if kind == 'relaxed':   # menggantung santai, jari sedikit menekuk
        o.append(R(-15, -2, 30, 34, 10))
        for fx, fl, rt in ((-10.5, 22, 7), (-3.5, 25, 3), (3.5, 24, -2), (10.5, 19, -7)):
            o.append(R(fx - 3.5, 27, 7, fl, 3.5, f'transform="rotate({rt} {fx*s} {27*s})"'))
        o.append(R(9, 2, 9, 22, 4.5, f'transform="rotate(-28 {13*s} {4*s})"'))
        o.append(line('M-11,30 q11,-3 22,0'))
        o.append(line('M-7,30 v10 M0,31 v11 M7,30 v10', 1.3, 0.45))
    elif kind == 'fist':    # genggam erat (buku jari ke depan)
        o.append(R(-14, -2, 28, 26, 9))
        o.append(R(-14, 18, 28, 16, 7))
        for fx in (-10.5, -3.5, 3.5, 10.5):
            o.append(f'<circle cx="{fx*s}" cy="{20*s}" r="{4.6*s}" fill="{skin}"/>')
        o.append(line('M-14,20 q3.5,-5 7,0 q3.5,-5 7,0 q3.5,-5 7,0 q3.5,-5 7,0', 1.4, 0.5))
        o.append(R(-3, 10, 17, 8, 4, f'transform="rotate(-10 {5*s} {14*s})"'))
        o.append(line('M-7,27 v6 M0,28 v6 M7,27 v6', 1.2, 0.45))
    elif kind in ('grip', 'phone'):   # menggenggam batang / sisi ponsel: jari melingkar ke depan
        fl = 17 if kind == 'grip' else 14
        o.append(R(-15, -2, 30, 30, 9))
        for fx in (-10.5, -3.5, 3.5, 10.5):
            o.append(R(fx - 3.5, 24, 7, fl, 3.5))
            o.append(line(f'M{fx-3.5},{24+fl*0.55} h7', 1.2, 0.5))
        o.append(R(8, 0, 9, 20, 4.5, f'transform="rotate(-40 {12*s} {2*s})"'))
        o.append(line('M-11,26 q11,-3 22,0'))
    elif kind == 'flat':    # telapak menekan permukaan (dilihat dari depan-atas)
        o.append(R(-16, -2, 32, 26, 8))
        for fx, fl, rt in ((-11, 20, 9), (-4, 23, 3), (4, 22, -3), (11, 18, -9)):
            o.append(R(fx - 3.5, 21, 7, fl, 3.5, f'transform="rotate({rt} {fx*s} {21*s})"'))
        o.append(R(14, 0, 9, 18, 4.5, f'transform="rotate(-48 {16*s} {2*s})"'))
        o.append(line('M-12,24 q12,-3 24,0'))
    elif kind == 'pinch':   # menjepit benda kecil: telunjuk lurus, tiga jari menekuk
        o.append(R(-14, -2, 28, 30, 9))
        o.append(R(-13.5, 26, 7, 23, 3.5))
        for fx in (-3.5, 3.5, 10.5):
            o.append(R(fx - 3.5, 24, 7, 12, 3.5))
        o.append(R(8, 4, 9, 26, 4.5, f'transform="rotate(-30 {12*s} {6*s})"'))
        o.append(line('M-10,27 q10,-3 20,0'))
    elif kind == 'open':    # telapak terbuka, jari merenggang (melambai)
        o.append(R(-16, -2, 32, 34, 10))
        for fx, fl, rt in ((-11, 24, 12), (-4, 28, 4), (4, 27, -4), (11, 22, -12)):
            o.append(R(fx - 3.5, 28, 7, fl, 3.5, f'transform="rotate({rt} {fx*s} {28*s})"'))
        o.append(R(14, 2, 9, 22, 4.5, f'transform="rotate(-50 {16*s} {4*s})"'))
        o.append(line('M-12,31 q12,-3 24,0'))
        o.append(line('M-7.5,32 v6 M0,33 v7 M7.5,32 v6', 1.3, 0.45))
    return ''.join(o)

HAND_LEN = 60  # panjang tangan di s=1 (pergelangan -> ujung jari)

def hand(wx, wy, a, s, kind, skin, sh, flip=1, sy=1.0, gid=None, pivot=True):
    """Tangan di pergelangan (wx,wy), arah jari a derajat. flip=-1 untuk tangan kanan (ibu jari di sisi lain)."""
    idattr = f' id="{gid}"' if gid else ''
    piv = f' data-pivot="{wx:.1f},{wy:.1f}" data-part="hand"' if pivot else ''
    return (f'<g{idattr}{piv} transform="translate({wx:.1f} {wy:.1f}) rotate({-a:.1f}) scale({flip} {sy})">'
            f'{hand_local(kind, s, skin, sh)}</g>')

# ---------------------------------------------------------------- kepala v2 (turn + tilt + gaze)
def head(cx, cy, s, ckey, ekey, turn=0.0, tilt=0.0, gaze=(0, 0), rim=True, gid=None, pivot=None, neck=None, chin_w=44):
    """Kepala tinggi 300*s, (cx,cy)=pusat kepala. turn -1..1 (menoleh ke kanan layar bila +), tilt derajat (pivot = pangkal leher)."""
    ch = CHARS[ckey]; ex = EXPR[ekey]
    skin, sh = ch['skin'], ch['skin_sh']
    fx = turn * 20 * s                     # geser fitur wajah
    far = -1 if turn > 0 else 1            # sisi mata yang menjauh
    out = []
    # telinga: hanya yang dekat kamera (sisi berlawanan arah toleh) bila menoleh
    if ch['hairstyle'] != 'jilbab':
        for sx in (-1, 1):
            if abs(turn) > 0.25 and sx != far: continue
            out.append(f'<ellipse cx="{cx+(97-abs(turn)*10)*s*sx + fx*0.3}" cy="{cy+2*s}" rx="{14*s}" ry="{24*s}" fill="{skin}"/>')
    fcx = cx + fx * 0.35
    if ch['hairstyle'] != 'jilbab':
        if neck:  # leher IKUT grup kepala; ujung bawahnya busur lingkaran berpusat di PIVOT (pangkal leher) -> berputar tanpa sudut menyembul
            nw, nr = neck; px_, py_ = pivot
            yi = py_ - math.sqrt(max(nr * nr - nw * nw, 1))
            nd = (f'M{cx-nw:.1f},{cy+40*s:.1f} L{cx+nw:.1f},{cy+40*s:.1f} L{px_+nw:.1f},{yi:.1f} '
                  f'A{nr:.1f},{nr:.1f} 0 0 0 {px_-nw:.1f},{yi:.1f} Z')
            out.append(f'<path d="{nd}" fill="{neck_tone(ch)}"/>')
        else:
            # bayangan jatuh dagu DI leher (bust): pita selebar leher, bawah melengkung lembut
            w_ = chin_w * s
            out.append(f'<path d="M{cx-w_:.1f},{cy+110*s:.1f} L{cx+w_:.1f},{cy+110*s:.1f} L{cx+w_:.1f},{cy+166*s:.1f} '
                       f'Q{cx:.1f},{cy+180*s:.1f} {cx-w_:.1f},{cy+166*s:.1f} Z" fill="{sh}" opacity="0.42"/>')
    face = (f'M{fcx},{cy-150*s} C{fcx+72*s},{cy-150*s} {fcx+95*s},{cy-92*s} {fcx+95*s},{cy-18*s} '
            f'C{fcx+95*s},{cy+64*s} {fcx+58*s},{cy+146*s} {fcx+fx*0.4},{cy+150*s} '
            f'C{fcx-58*s},{cy+146*s} {fcx-95*s},{cy+64*s} {fcx-95*s},{cy-18*s} '
            f'C{fcx-95*s},{cy-92*s} {fcx-72*s},{cy-150*s} {fcx},{cy-150*s} Z')
    out.append(f'<path d="{face}" fill="{skin}"/>')
    out.append(f'<path d="M{fcx+30*s},{cy-146*s} C{fcx+86*s},{cy-128*s} {fcx+95*s},{cy-60*s} {fcx+95*s},{cy-18*s} '
               f'C{fcx+95*s},{cy+64*s} {fcx+58*s},{cy+146*s} {fcx+fx*0.4},{cy+150*s} '
               f'C{fcx+26*s},{cy+92*s} {fcx+48*s},{cy+10*s} {fcx+30*s},{cy-146*s} Z" '
               f'fill="#000" opacity="{0.10 if ch.get("soft") else 0.18}"/>')
    # mata
    gdx, gdy = gaze
    ew0, eh = 27 * s, 13.5 * s * ex['eye']
    for sx in (-1, 1):
        ew = ew0 * ((1 - 0.42 * abs(turn)) if sx == far else (1 - 0.08 * abs(turn)))
        ecx = cx + fx + 46 * s * sx * (1 - 0.12 * abs(turn)); ecy = cy - 6 * s
        out.append(f'<ellipse cx="{ecx:.1f}" cy="{ecy:.1f}" rx="{ew:.1f}" ry="{eh:.1f}" fill="#f0ece4"/>')
        pup = 10.5 * s * ex.get('pup', 1.0) if not ex.get('kosong') else 6.5 * s
        pdx = (ex.get('glance', 0.0) + gdx) * ew * 0.55 + turn * ew * 0.25
        pdy = gdy * eh * 0.6
        out.append(f'<circle cx="{ecx+pdx:.1f}" cy="{ecy+1*s+pdy:.1f}" r="{pup:.1f}" fill="#241d18"/>')
        if not ex.get('kosong'):
            out.append(f'<circle cx="{ecx-3*s+pdx*0.5:.1f}" cy="{ecy-3*s:.1f}" r="{3*s}" fill="#e8eef8" opacity="0.9"/>')
        out.append(f'<path d="M{ecx-ew:.1f},{ecy-eh*0.45:.1f} Q{ecx:.1f},{ecy-eh*1.7:.1f} {ecx+ew:.1f},{ecy-eh*0.45:.1f}" '
                   f'stroke="{sh}" stroke-width="{4.5*s}" fill="none"/>')
        if gdy > 0.3:  # melihat ke bawah: kelopak atas turun
            out.append(f'<path d="M{ecx-ew:.1f},{ecy-eh*0.5:.1f} Q{ecx:.1f},{ecy+eh*0.1:.1f} {ecx+ew:.1f},{ecy-eh*0.5:.1f} Q{ecx:.1f},{ecy-eh*1.7:.1f} {ecx-ew:.1f},{ecy-eh*0.5:.1f} Z" fill="{skin}"/>')
        if ch.get('tua'):
            out.append(f'<path d="M{ecx-ew*0.8:.1f},{ecy+eh+6*s:.1f} q{ew*0.8:.1f},{6*s} {ew*1.6:.1f},0" stroke="{sh}" stroke-width="{2.5*s}" fill="none" opacity="0.5"/>')
    if ex.get('kosong'):
        out.append(f'<path d="M{cx+fx-78*s},{cy-40*s} h{156*s} v{26*s} h{-156*s} Z" fill="#000" opacity="0.22"/>')
    # alis
    bdy, btilt = ex['brow']
    bcol = ch['hair'] if ch['hairstyle'] != 'jilbab' else '#4a3c2a'
    for sx in (-1, 1):
        tilt_ = btilt * sx
        lift = 0
        if ex.get('alis_beda'):
            if sx < 0: tilt_ = -tilt_ * 0.6; lift = -12 * s   # alis kiri terangkat tinggi
            else: tilt_ = tilt_ * 0.4; lift = 6 * s            # alis kanan turun
        bx = cx + fx + 46 * s * sx * (1 - 0.12 * abs(turn)); by = cy - 44 * s + bdy * s + lift
        bw = 26 * s * ((1 - 0.4 * abs(turn)) if sx == far else 1)
        out.append(f'<path d="M{bx-bw:.1f},{by+tilt_*s*0.5:.1f} Q{bx:.1f},{by-8*s:.1f} {bx+bw:.1f},{by-tilt_*s*0.5:.1f}" '
                   f'stroke="{bcol}" stroke-width="{ch["brow_w"]*s}" fill="none" stroke-linecap="round"/>')
    if ekey == 'serius':
        out.append(f'<path d="M{cx+fx-6*s},{cy-62*s} l{-5*s},{18*s} M{cx+fx+6*s},{cy-62*s} l{5*s},{18*s}" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.6" stroke-linecap="round"/>')
    # hidung (menoleh -> hidung ikut ke arah toleh)
    nx = cx + fx * 1.25
    out.append(f'<path d="M{nx:.1f},{cy+26*s} q{(-7+turn*12)*s:.1f},{16*s} {(2+turn*6)*s:.1f},{24*s}" stroke="{sh}" '
               f'stroke-width="{4*s}" fill="none" stroke-linecap="round"/>')
    # mulut
    m = ex['mouth']; my = cy + 68 * s; mx = cx + fx * 1.1
    if m == 'line':
        out.append(f'<path d="M{mx-22*s},{my} q{22*s},{6*s} {44*s},0" stroke="{sh}" stroke-width="{5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'pressed':
        out.append(f'<line x1="{mx-20*s}" y1="{my}" x2="{mx+20*s}" y2="{my}" stroke="{sh}" stroke-width="{6*s}" stroke-linecap="round"/>')
    elif m == 'senyum':
        out.append(f'<path d="M{mx-26*s},{my-6*s} q{26*s},{22*s} {52*s},0" stroke="{sh}" stroke-width="{5.5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'senyum_tipis':
        out.append(f'<path d="M{mx-20*s},{my-2*s} q{20*s},{12*s} {40*s},0" stroke="{sh}" stroke-width="{4.5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'senyum_lebar':
        out.append(f'<path d="M{mx-30*s},{my-10*s} Q{mx},{my+30*s} {mx+30*s},{my-10*s} Q{mx},{my-2*s} {mx-30*s},{my-10*s} Z" fill="#2b1d16"/>')
        out.append(f'<path d="M{mx-24*s},{my-6*s} Q{mx},{my+8*s} {mx+24*s},{my-6*s} Q{mx},{my-2*s} {mx-24*s},{my-6*s} Z" fill="#efe9df"/>')
        out.append(f'<path d="M{mx-34*s},{my-12*s} q{4*s},{12*s} {10*s},{14*s} M{mx+34*s},{my-12*s} q{-4*s},{12*s} {-10*s},{14*s}" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.6"/>')
    elif m == 'miring':
        out.append(f'<path d="M{mx-18*s},{my+2*s} q{14*s},{-10*s} {30*s},{-4*s}" stroke="{sh}" stroke-width="{5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'kecil':
        out.append(f'<ellipse cx="{mx}" cy="{my}" rx="{9*s}" ry="{7*s}" fill="{sh}"/>')
    elif m == 'open_s':
        out.append(f'<ellipse cx="{mx}" cy="{my+2*s}" rx="{14*s}" ry="{12*s}" fill="#2b1d16"/>')
    elif m == 'turun':
        out.append(f'<path d="M{mx-20*s},{my+4*s} q{20*s},{-10*s} {40*s},0" stroke="{sh}" stroke-width="{5*s}" fill="none" stroke-linecap="round"/>')
    elif m == 'rapat_turun':
        out.append(f'<path d="M{mx-22*s},{my} q{22*s},{-9*s} {44*s},0" stroke="{sh}" stroke-width="{6*s}" fill="none" stroke-linecap="round"/>')
        out.append(f'<path d="M{mx-30*s},{my-4*s} l{4*s},{10*s} M{mx+30*s},{my-4*s} l{-4*s},{10*s}" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.5"/>')
    if ch.get('tua'):
        for sx in (-1, 1):
            out.append(f'<path d="M{mx+62*s*sx},{cy+34*s} q{10*s*sx},{14*s} {4*s*sx},{28*s}" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.6"/>')
        out.append(f'<path d="M{cx+fx-26*s},{cy-76*s} q{26*s},{-8*s} {52*s},0" stroke="{sh}" stroke-width="{3*s}" fill="none" opacity="0.5"/>')
    if ex.get('sweat'):
        out.append(f'<path d="M{cx-86*s},{cy-64*s} q{-9*s},{16*s} 0,{24*s} q{10*s},{-8*s} 0,{-24*s} Z" fill="#9fc3e8" opacity="0.85"/>')
    if ex.get('sweat2'):
        out.append(f'<path d="M{cx+88*s},{cy-40*s} q{9*s},{16*s} 0,{24*s} q{-10*s},{-8*s} 0,{-24*s} Z" fill="#9fc3e8" opacity="0.85"/>')
        out.append(f'<path d="M{cx-58*s},{cy+44*s} l{10*s},{-5*s} M{cx-44*s},{cy+52*s} l{10*s},{-5*s}" stroke="{sh}" stroke-width="{3*s}" opacity="0.7"/>')
    out.append(_hair(cx + turn * 6 * s, cy, s, ch))
    if rim and not ch.get('soft'):  # rim-light tipis, berhenti di pipi (dulu sampai dagu -> garis pemisah wajah-leher)
        out.append(f'<path d="M{fcx-95*s},{cy-18*s} C{fcx-95*s},{cy+20*s} {fcx-93*s},{cy+44*s} {fcx-88*s},{cy+62*s}" '
                   f'stroke="{PAL["steel"]}" stroke-width="{3*s}" fill="none" opacity="0.35"/>')
    px, py = pivot if pivot else (cx, cy + 128 * s)
    idattr = f' id="{gid}"' if gid else ''
    return (f'<g{idattr} data-part="head" data-pivot="{px:.1f},{py:.1f}" data-expr="{ekey}" '
            f'transform="rotate({tilt:.1f} {px:.1f} {py:.1f})">{"".join(out)}</g>')

def neck(cx, top_y, s, ch, h=56, w=46, cap=True):
    """Leher tebal (≈45% lebar wajah) yang melebar ke otot trapezius + bayangan dagu. Dulu 38px tegak -> kepala terlihat ditempel."""
    skin, sh = ch['skin'], ch['skin_sh']
    hw, bw, b = w / 2 * s, w * 0.80 * s, top_y + h * s
    d = (f'M{cx-hw:.1f},{top_y:.1f} L{cx+hw:.1f},{top_y:.1f} L{cx+hw*1.02:.1f},{b-h*0.42*s:.1f} '
         f'Q{cx+hw*1.1:.1f},{b-6*s:.1f} {cx+bw:.1f},{b:.1f} L{cx-bw:.1f},{b:.1f} Q{cx-hw*1.1:.1f},{b-6*s:.1f} {cx-hw*1.02:.1f},{b-h*0.42*s:.1f} Z')
    return (f'<path d="{d}" fill="{skin}"/>'
            f'<path d="M{cx+hw*0.15:.1f},{top_y:.1f} L{cx+hw:.1f},{top_y:.1f} L{cx+hw*1.02:.1f},{b-h*0.42*s:.1f} Q{cx+hw*1.1:.1f},{b-6*s:.1f} {cx+bw:.1f},{b:.1f} L{cx+hw*0.3:.1f},{b:.1f} Z" fill="#000" opacity="0.12"/>'
            + (f'<ellipse cx="{cx:.1f}" cy="{top_y+2*s:.1f}" rx="{hw*0.95:.1f}" ry="{h*0.16*s:.1f}" fill="{sh}" opacity="0.38"/>' if cap else ''))

def bust(cx, cy, s, ckey, ekey, turn=0.0, tilt=0.0, gaze=(0, 0), shoulders=True, neck_h=None):
    """Kepala + leher + bahu untuk close-up. Bahu ±212*s (≈2.2x lebar kepala), garis trapezius dari leher ke bahu."""
    ch = CHARS[ckey]
    topc = ch.get('jacket', ch['top']) if ch['outfit'] == 'kaos_jaket' else ch['top']
    topd = ch.get('jacket_d', ch['top_d']) if ch['outfit'] == 'kaos_jaket' else ch['top_d']
    out = []
    if shoulders:
        y0 = cy + 196 * s
        out.append(f'<path d="M{cx-212*s},{cy+700*s} C{cx-214*s},{cy+282*s} {cx-190*s},{cy+242*s} {cx-130*s},{cy+230*s} '
                   f'C{cx-80*s},{cy+220*s} {cx-58*s},{y0:.1f} {cx},{y0:.1f} C{cx+58*s},{y0:.1f} {cx+80*s},{cy+220*s} {cx+130*s},{cy+230*s} '
                   f'C{cx+190*s},{cy+242*s} {cx+214*s},{cy+282*s} {cx+212*s},{cy+700*s} Z" fill="{topc}" stroke="#07090c" stroke-opacity="0.35" stroke-width="{2.5*s}"/>')
        out.append(f'<path d="M{cx+60*s},{cy+216*s} C{cx+100*s},{cy+226*s} {cx+190*s},{cy+238*s} {cx+212*s},{cy+700*s} L{cx+120*s},{cy+700*s} Z" fill="#000" opacity="0.12"/>')
        for sx in (-1, 1):  # lipatan lengan di bahu
            out.append(f'<path d="M{cx+150*sx*s},{cy+260*s} q{14*sx*s},{40*s} {10*sx*s},{86*s}" stroke="{topd}" stroke-width="{4*s}" fill="none" opacity="0.8"/>')
        if ch['outfit'] == 'kaos_jaket':
            out.append(f'<path d="M{cx-62*s},{cy+206*s} L{cx},{cy+700*s} L{cx+62*s},{cy+206*s} Q{cx},{cy+196*s} {cx-62*s},{cy+206*s} Z" fill="{ch["top"]}"/>')
            out.append(f'<path d="M{cx-62*s},{cy+206*s} L{cx-34*s},{cy+700*s} M{cx+62*s},{cy+206*s} L{cx+34*s},{cy+700*s}" stroke="{topd}" stroke-width="{8*s}"/>')
        elif ch['outfit'] == 'kemeja':
            out.append(f'<path d="M{cx-50*s},{cy+202*s} L{cx},{cy+260*s} L{cx+50*s},{cy+202*s} L{cx+34*s},{cy+196*s} L{cx},{cy+238*s} L{cx-34*s},{cy+196*s} Z" fill="{topd}"/>')
        elif ch['outfit'] == 'daster':
            out.append(f'<path d="M{cx-52*s},{cy+204*s} q{52*s},{50*s} {104*s},0" fill="{ch["skin"]}" stroke="{topd}" stroke-width="{3*s}"/>')
    nh = neck_h if neck_h is not None else 112
    out.append(neck(cx, cy + 96 * s, s, ch, h=nh, w=84))
    out.append(head(cx, cy, s, ckey, ekey, turn, tilt, gaze, chin_w=42))
    return ''.join(out)

# ---------------------------------------------------------------- figur berlayer
DEF_POSE = dict(hip_dx=0, torso_ang=0, head_tilt=0, head_turn=0, gaze=(0, 0), sh_tilt=0, shrug=0,
                legL=(0, 0), legR=(0, 0), footL='front', footR='front',
                armL=(-8, -11), armR=(8, 12), wristL=None, wristR=None, bendL=1, bendR=-1,
                handL='relaxed', handR='relaxed', hand_angL=None, hand_angR=None, hand_syL=1.0, hand_syR=1.0,
                hideHandL=False, hideHandR=False, hideLegs=False, seat_y=None, expr='netral', skirt_sway=0, thigh_len=1.0, shin_len=1.0, hand_scale=1.3, order=None, hip_tilt=0, neck_h=58, head_dy=0, head_k=0.56, contact=True, armlenL=(1.0, 1.0), armlenR=(1.0, 1.0))

def _outfit_colors(ch):
    o = ch['outfit']
    if o == 'kaos_jaket': return dict(torso=ch['jacket'], sleeve=ch['jacket'], sleeve_d=ch['jacket_d'], short=False)
    if o == 'daster':     return dict(torso=ch['top'], sleeve=ch['top'], sleeve_d=ch['top_d'], short=True)
    if o == 'gamis':      return dict(torso=ch['top'], sleeve=ch['top_d'], sleeve_d=ch['top_d'], short=False)
    return dict(torso=ch['top'], sleeve=ch['top'], sleeve_d=ch['top_d'], short=False)

def figure(cx, fy, hgt, ckey, pose, pfx=None, shadow=True):
    """Mengembalikan (parts: dict nama->svg, J: dict sendi, order: urutan gambar default).
    Setiap part adalah <g id="{pfx}-{part}" data-pivot="x,y">. Kepala tinggi 150*s (≈5 kepala)."""
    P = dict(DEF_POSE); P.update(pose)
    ch = CHARS[ckey]; pfx = pfx or ckey
    s = hgt / 770.0; hs = P['head_k'] * s   # kepala 0.56 (≈4.6 kepala) — dulu 0.5 (kepala kecil)
    skin, sh = ch['skin'], ch['skin_sh']
    oc = _outfit_colors(ch); dress = ch['outfit'] in ('daster', 'gamis'); fem = ch.get('tua') or dress
    sw = (90 if fem else 100) * s
    # ---- sendi
    H = (cx + P['hip_dx'] * s, (P['seat_y'] - 24 * s) if P['seat_y'] else fy - 346 * s)
    ta = P['torso_ang']
    T0 = (H[0], H[1] - 244 * s)                # pangkal leher (sebelum rotasi)
    T = rot(T0, H, ta)
    SL0 = (H[0] - 80 * s, H[1] - 230 * s + P['sh_tilt'] * s - P['shrug'] * s)
    SR0 = (H[0] + 80 * s, H[1] - 230 * s - P['sh_tilt'] * s - P['shrug'] * s)
    SL, SR = rot(SL0, H, ta), rot(SR0, H, ta)
    arms = {}
    for side, S, a, wr, bend in (('L', SL, P['armL'], P['wristL'], P['bendL']), ('R', SR, P['armR'], P['wristR'], P['bendR'])):
        L1, L2 = 140 * s * P['armlen' + side][0], 120 * s * P['armlen' + side][1]   # dulu 150/130: lengan terlalu panjang
        rc = P.get('reach' + side)
        if rc is not None:  # (dx keluar dalam unit s, ext 0..1): lengan menggantung dari bahu, siku sedikit keluar — bukan "sayap"
            dx_, ext_ = rc; xo = dx_ * s * (-1 if side == 'L' else 1); dd = ext_ * (L1 + L2)
            wr = (S[0] + xo, S[1] + math.sqrt(max(dd * dd - xo * xo, 1)))
        if wr is not None:
            E, Wr = ik2(S, wr, L1, L2, bend)
        else:
            E = (S[0] + L1 * v(a[0])[0], S[1] + L1 * v(a[0])[1])
            Wr = (E[0] + L2 * v(a[1])[0], E[1] + L2 * v(a[1])[1])
        arms[side] = (S, E, Wr)
    HL, HR = (H[0] - 34 * s, H[1] + 4 * s - P['hip_tilt'] * s), (H[0] + 34 * s, H[1] + 4 * s + P['hip_tilt'] * s)
    legs = {}
    for side, HJ, a in (('L', HL, P['legL']), ('R', HR, P['legR'])):
        tl, sl = 170 * s * P['thigh_len'], 160 * s * P['shin_len']
        K = (HJ[0] + tl * v(a[0])[0], HJ[1] + tl * v(a[0])[1])
        A = (K[0] + sl * v(a[1])[0], K[1] + sl * v(a[1])[1])
        legs[side] = (HJ, K, A)
    J = dict(hip=H, neck=T, shL=SL, shR=SR, elL=arms['L'][1], elR=arms['R'][1], wrL=arms['L'][2], wrR=arms['R'][2],
             kneeL=legs['L'][1], kneeR=legs['R'][1], ankL=legs['L'][2], ankR=legs['R'][2], s=s, hs=hs)
    parts = {}
    g = lambda name, piv, body, extra='': f'<g id="{pfx}-{name}" data-part="{name}" data-pivot="{piv[0]:.1f},{piv[1]:.1f}"{extra}>{body}</g>'
    # ---- bayangan lantai
    if shadow and not P['seat_y']:
        parts['shadow'] = g('shadow', (cx, fy), f'<ellipse cx="{cx}" cy="{fy}" rx="{150*s}" ry="{20*s}" fill="#000" opacity="0.4" filter="url(#b14)"/>')
    # ---- bayangan kontak per telapak (kaki tidak melayang)
    if P['contact'] and not P['hideLegs']:
        cs = ''.join(f'<ellipse cx="{legs[sd][2][0]:.1f}" cy="{legs[sd][2][1]+21*s:.1f}" rx="{44*s:.1f}" ry="{9*s:.1f}" fill="#000" opacity="0.55"/>' for sd in ('L', 'R'))
        parts['contact'] = g('contact', (cx, fy), cs)
    # ---- kaki
    bottom = ch['bottom'] if not dress else ch['top']
    for side in ('L', 'R'):
        HJ, K, A = legs[side]
        fdir = P['foot' + side]
        if P['hideLegs']:
            continue
        thigh = capsule(HJ, K, 70 * s if not fem else 64 * s, 56 * s, bottom if not dress else ch['top_d'], 0.12)
        shin_col = bottom if not dress else (skin if ch['outfit'] == 'daster' else ch['top_d'])
        shin = capsule(K, A, 58 * s if not dress else 50 * s, 44 * s if not dress else 38 * s, shin_col, 0.12)
        if dress:
            if fdir == 'front':
                foot = (f'<ellipse cx="{A[0]:.1f}" cy="{A[1]+10*s:.1f}" rx="{36*s}" ry="{13*s}" fill="{skin}"/>'
                        f'<ellipse cx="{A[0]:.1f}" cy="{A[1]+19*s:.1f}" rx="{40*s}" ry="{9*s}" fill="#2a241d"/>'
                        f'<path d="M{A[0]-10*s:.1f},{A[1]+16*s:.1f} L{A[0]:.1f},{A[1]+4*s:.1f} L{A[0]+10*s:.1f},{A[1]+16*s:.1f}" stroke="#4a3b2b" stroke-width="{3*s}" fill="none"/>')
            else:
                d = 1 if fdir == 'right' else -1
                foot = (f'<path d="M{A[0]-18*d*s:.1f},{A[1]:.1f} L{A[0]+44*d*s:.1f},{A[1]+8*s:.1f} L{A[0]+46*d*s:.1f},{A[1]+18*s:.1f} L{A[0]-20*d*s:.1f},{A[1]+18*s:.1f} Z" fill="{skin}"/>'
                        f'<path d="M{A[0]-22*d*s:.1f},{A[1]+16*s:.1f} L{A[0]+48*d*s:.1f},{A[1]+16*s:.1f} L{A[0]+48*d*s:.1f},{A[1]+22*s:.1f} L{A[0]-22*d*s:.1f},{A[1]+22*s:.1f} Z" fill="#2a241d"/>')
        else:
            if fdir == 'front':
                foot = (f'<path d="M{A[0]-26*s:.1f},{A[1]-6*s:.1f} L{A[0]+26*s:.1f},{A[1]-6*s:.1f} Q{A[0]+36*s:.1f},{A[1]+8*s:.1f} {A[0]+30*s:.1f},{A[1]+22*s:.1f} '
                        f'L{A[0]-30*s:.1f},{A[1]+22*s:.1f} Q{A[0]-36*s:.1f},{A[1]+8*s:.1f} {A[0]-26*s:.1f},{A[1]-6*s:.1f} Z" fill="#15171c"/>'
                        f'<path d="M{A[0]-30*s:.1f},{A[1]+17*s:.1f} h{60*s} v{5*s} h{-60*s} Z" fill="#0a0b0e"/>'
                        f'<path d="M{A[0]-14*s:.1f},{A[1]-4*s:.1f} q{14*s},{10*s} {28*s},0" stroke="#2a2e36" stroke-width="{2.5*s}" fill="none"/>')
            else:
                d = 1 if fdir == 'right' else -1
                foot = (f'<path d="M{A[0]-22*d*s:.1f},{A[1]-10*s:.1f} L{A[0]+16*d*s:.1f},{A[1]-10*s:.1f} Q{A[0]+58*d*s:.1f},{A[1]:.1f} {A[0]+62*d*s:.1f},{A[1]+16*s:.1f} '
                        f'L{A[0]-24*d*s:.1f},{A[1]+16*s:.1f} Z" fill="#15171c"/>'
                        f'<path d="M{A[0]-24*d*s:.1f},{A[1]+13*s:.1f} L{A[0]+62*d*s:.1f},{A[1]+13*s:.1f} L{A[0]+62*d*s:.1f},{A[1]+19*s:.1f} L{A[0]-24*d*s:.1f},{A[1]+19*s:.1f} Z" fill="#0a0b0e"/>')
        parts['leg-' + side] = g('leg-' + side, HJ, thigh + g('shin-' + side, K, shin + g('foot-' + side, A, foot)))
    # ---- pangkuan (duduk menghadap kamera): paha terlihat memendek, jembatan panggul->lutut supaya kaki tidak lepas
    if P['seat_y'] and not P['hideLegs'] and not dress:
        kL, kR = legs['L'][1], legs['R'][1]
        top = H[1] - 30 * s; kb = max(kL[1], kR[1]) + 26 * s
        lap = (f'<path d="M{H[0]-64*s:.1f},{top:.1f} L{H[0]+64*s:.1f},{top:.1f} '
               f'C{H[0]+74*s:.1f},{top+20*s:.1f} {kR[0]+34*s:.1f},{kR[1]-30*s:.1f} {kR[0]+30*s:.1f},{kR[1]:.1f} '
               f'Q{kR[0]+26*s:.1f},{kb:.1f} {kR[0]:.1f},{kb:.1f} Q{kR[0]-24*s:.1f},{kb:.1f} {kR[0]-28*s:.1f},{kR[1]:.1f} '
               f'L{H[0]+2*s:.1f},{top+50*s:.1f} L{H[0]-2*s:.1f},{top+50*s:.1f} L{kL[0]+28*s:.1f},{kL[1]:.1f} '
               f'Q{kL[0]+24*s:.1f},{kb:.1f} {kL[0]:.1f},{kb:.1f} Q{kL[0]-26*s:.1f},{kb:.1f} {kL[0]-30*s:.1f},{kL[1]:.1f} '
               f'C{kL[0]-34*s:.1f},{kL[1]-30*s:.1f} {H[0]-74*s:.1f},{top+20*s:.1f} {H[0]-64*s:.1f},{top:.1f} Z" fill="{ch["bottom"]}" stroke="#07090c" stroke-opacity="0.45" stroke-width="{2.5*s:.1f}"/>'
               f'<path d="M{H[0]:.1f},{top+8*s:.1f} L{H[0]:.1f},{top+48*s:.1f}" stroke="#000" stroke-width="{3*s:.1f}" opacity="0.35"/>'
               f'<path d="M{kR[0]-18*s:.1f},{kR[1]-6*s:.1f} q{18*s:.1f},{-10*s:.1f} {36*s:.1f},0 M{kL[0]-18*s:.1f},{kL[1]-6*s:.1f} q{18*s:.1f},{-10*s:.1f} {36*s:.1f},0" stroke="#000" stroke-width="{2.5*s:.1f}" fill="none" opacity="0.18"/>')
        parts['lap'] = g('lap', H, lap)
    # ---- panggul / rok
    if dress:
        hem_y = (fy - 112 * s) if ch['outfit'] == 'daster' else (fy - 18 * s)
        if P['seat_y']: hem_y = P['seat_y'] + 150 * s
        hw = (112 if ch['outfit'] == 'daster' else 126) * s
        sway = P['skirt_sway'] * s
        wx = 66 * s
        skirt = (f'<path d="M{H[0]-wx:.1f},{H[1]-36*s:.1f} C{H[0]-wx-8*s:.1f},{H[1]+60*s:.1f} {H[0]-hw+sway:.1f},{hem_y-120*s:.1f} {H[0]-hw+sway:.1f},{hem_y:.1f} '
                 f'Q{H[0]-hw*0.6+sway:.1f},{hem_y+14*s:.1f} {H[0]-hw*0.25+sway:.1f},{hem_y+2*s:.1f} Q{H[0]+sway*0.5:.1f},{hem_y+16*s:.1f} {H[0]+hw*0.3+sway:.1f},{hem_y+2*s:.1f} '
                 f'Q{H[0]+hw*0.65+sway:.1f},{hem_y+14*s:.1f} {H[0]+hw+sway:.1f},{hem_y:.1f} C{H[0]+hw+sway:.1f},{hem_y-120*s:.1f} {H[0]+wx+8*s:.1f},{H[1]+60*s:.1f} {H[0]+wx:.1f},{H[1]-36*s:.1f} Z" fill="{ch["top"]}"/>')
        # lipatan vertikal
        for fx_, op_ in ((-0.55, 0.9), (-0.12, 0.7), (0.38, 0.8)):
            x0 = H[0] + fx_ * wx; x1 = H[0] + fx_ * hw * 0.92 + sway
            skirt += f'<path d="M{x0:.1f},{H[1]+40*s:.1f} C{x0-4*s:.1f},{H[1]+180*s:.1f} {x1+6*s:.1f},{hem_y-120*s:.1f} {x1:.1f},{hem_y-4*s:.1f}" stroke="{ch["top_d"]}" stroke-width="{4*s}" fill="none" opacity="{op_}" stroke-linecap="round"/>'
        if P['seat_y']:  # duduk: rok membentuk pangkuan (bidang paha terang + tonjolan lutut + bayangan di bawah lutut)
            kL, kR = legs['L'][1], legs['R'][1]
            ky = max(kL[1], kR[1])
            skirt += (f'<path d="M{H[0]-wx:.1f},{H[1]-10*s:.1f} L{H[0]+wx:.1f},{H[1]-10*s:.1f} Q{kR[0]+40*s:.1f},{ky-30*s:.1f} {kR[0]+36*s:.1f},{ky:.1f} '
                      f'Q{H[0]:.1f},{ky+10*s:.1f} {kL[0]-36*s:.1f},{ky:.1f} Q{kL[0]-40*s:.1f},{ky-30*s:.1f} {H[0]-wx:.1f},{H[1]-10*s:.1f} Z" fill="#fff" opacity="0.07"/>'
                      f'<path d="M{kL[0]-38*s:.1f},{ky+4*s:.1f} Q{kL[0]:.1f},{ky-22*s:.1f} {kL[0]+36*s:.1f},{ky+2*s:.1f} M{kR[0]-36*s:.1f},{ky+2*s:.1f} Q{kR[0]:.1f},{ky-22*s:.1f} {kR[0]+38*s:.1f},{ky+4*s:.1f}" '
                      f'stroke="#07090c" stroke-opacity="0.45" stroke-width="{3*s:.1f}" fill="none"/>'
                      f'<path d="M{H[0]-hw+sway:.1f},{ky+12*s:.1f} Q{H[0]:.1f},{ky+30*s:.1f} {H[0]+hw+sway:.1f},{ky+12*s:.1f} L{H[0]+hw+sway:.1f},{hem_y:.1f} L{H[0]-hw+sway:.1f},{hem_y:.1f} Z" fill="#000" opacity="0.22"/>')
        if ch['outfit'] == 'daster':  # motif: garis halus putus-putus + titik kecil
            _cid[0] += 1; cid = f'sk{_cid[0]}'
            skirt_d = re.search(r'<path d="([^"]+)"', skirt).group(1)
            pat = f'<clipPath id="{cid}"><path d="{skirt_d}"/></clipPath>'
            dots = ''
            yy = H[1] - 20 * s; row = 0
            while yy < hem_y + 10 * s:
                xs = H[0] - hw + (10 if row % 2 else 24) * s
                while xs < H[0] + hw:
                    dots += f'<circle cx="{xs:.0f}" cy="{yy:.0f}" r="{2.6*s:.1f}"/>'; xs += 30 * s
                yy += 26 * s; row += 1
            skirt += pat + f'<g clip-path="url(#{cid})" fill="{ch["top_d"]}" opacity="0.75">{dots}</g>'
        skirt += f'<path d="M{H[0]+30*s:.1f},{H[1]-30*s:.1f} L{H[0]+wx:.1f},{H[1]-30*s:.1f} C{H[0]+wx+8*s:.1f},{H[1]+60*s:.1f} {H[0]+hw+sway:.1f},{hem_y-120*s:.1f} {H[0]+hw+sway:.1f},{hem_y:.1f} L{H[0]+hw*0.45+sway:.1f},{hem_y:.1f} Z" fill="#000" opacity="0.10"/>'
        parts['skirt'] = g('skirt', H, skirt, f' transform="rotate({P["hip_tilt"]*0.6:.1f} {H[0]:.1f} {H[1]:.1f})"')
    else:
        pel = rr(H[0] - 60 * s, H[1] - 46 * s, 120 * s, 76 * s, 22 * s, ch['bottom'])
        pel += f'<path d="M{H[0]:.1f},{H[1]-10*s:.1f} v{36*s}" stroke="#000" stroke-width="{3*s}" opacity="0.35"/>'
        parts['pelvis'] = g('pelvis', H, pel, f' transform="rotate({P["hip_tilt"]*0.6:.1f} {H[0]:.1f} {H[1]:.1f})"')
    # ---- badan (digambar tegak lalu diputar sekitar panggul)
    tb = []
    # sendi leher: cakram berpusat di pangkal leher (= pivot kepala). Kolom leher ada di grup kepala dan berakhir di busur cakram yang sama,
    # jadi saat kepala miring/menoleh tidak ada celah atau sudut leher menyembul (dulu kolom kotak statis -> kepala terlihat ditempel)
    NR, NW = 26.5 * s, 25 * s
    tb.append(f'<circle cx="{T0[0]:.1f}" cy="{T0[1]:.1f}" r="{NR:.1f}" fill="{neck_tone(ch) if ch["hairstyle"] != "jilbab" else skin}"/>')
    sy_ = T0[1]  # garis bahu
    hipw = 64 * s if not dress else 68 * s
    body = (f'M{T0[0]-sw:.1f},{sy_+14*s:.1f} Q{T0[0]-sw:.1f},{sy_-6*s:.1f} {T0[0]-sw+34*s:.1f},{sy_-10*s:.1f} '
            f'L{T0[0]+sw-34*s:.1f},{sy_-10*s:.1f} Q{T0[0]+sw:.1f},{sy_-6*s:.1f} {T0[0]+sw:.1f},{sy_+14*s:.1f} '
            f'C{T0[0]+sw+2*s:.1f},{sy_+100*s:.1f} {T0[0]+hipw+4*s:.1f},{H[1]-90*s:.1f} {T0[0]+hipw:.1f},{H[1]-10*s:.1f} '
            f'L{T0[0]-hipw:.1f},{H[1]-10*s:.1f} C{T0[0]-hipw-4*s:.1f},{H[1]-90*s:.1f} {T0[0]-sw-2*s:.1f},{sy_+100*s:.1f} {T0[0]-sw:.1f},{sy_+14*s:.1f} Z')
    tb.append(f'<path d="{body}" fill="{oc["torso"]}"/>')
    o = ch['outfit']
    if o == 'kemeja':
        tb.append(f'<path d="M{T0[0]-28*s:.1f},{sy_-14*s:.1f} L{T0[0]:.1f},{sy_+30*s:.1f} L{T0[0]+28*s:.1f},{sy_-14*s:.1f} L{T0[0]+16*s:.1f},{sy_-18*s:.1f} L{T0[0]:.1f},{sy_+8*s:.1f} L{T0[0]-16*s:.1f},{sy_-18*s:.1f} Z" fill="{ch["top_d"]}"/>')
        tb.append(f'<path d="M{T0[0]-13*s:.1f},{sy_-24*s:.1f} L{T0[0]:.1f},{sy_+2*s:.1f} L{T0[0]+13*s:.1f},{sy_-24*s:.1f} Z" fill="{oc["sleeve_d"]}"/>')
        tb.append(f'<line x1="{T0[0]:.1f}" y1="{sy_+30*s:.1f}" x2="{T0[0]:.1f}" y2="{H[1]-12*s:.1f}" stroke="{ch["top_d"]}" stroke-width="{3*s}"/>')
        for i in range(4):
            tb.append(f'<circle cx="{T0[0]:.1f}" cy="{sy_+(58+i*48)*s:.1f}" r="{4*s}" fill="{ch["top_d"]}"/>')
        tb.append(rr(T0[0] - 56 * s, sy_ + 54 * s, 30 * s, 34 * s, 4 * s, ch['top_d'], 'opacity="0.55"'))
        # kerutan ketiak/pinggang
        tb.append(f'<path d="M{T0[0]-hipw+6*s:.1f},{H[1]-40*s:.1f} q{18*s},{-10*s} {36*s},{-2*s} M{T0[0]+hipw-6*s:.1f},{H[1]-36*s:.1f} q{-14*s},{-8*s} {-30*s},{-2*s}" stroke="{ch["top_d"]}" stroke-width="{3*s}" fill="none" opacity="0.7"/>')
    elif o == 'kaos_jaket':
        tb.append(f'<path d="M{T0[0]-44*s:.1f},{sy_:.1f} L{T0[0]+44*s:.1f},{sy_:.1f} L{T0[0]+40*s:.1f},{H[1]-10*s:.1f} L{T0[0]-40*s:.1f},{H[1]-10*s:.1f} Z" fill="{ch["top"]}"/>')
        tb.append(f'<path d="M{T0[0]-20*s:.1f},{sy_-16*s:.1f} q{20*s},{22*s} {40*s},0" fill="{oc["sleeve_d"]}" opacity="0.9"/>')
        for sx in (-1, 1):
            tb.append(f'<path d="M{T0[0]+30*s*sx:.1f},{sy_-16*s:.1f} L{T0[0]+(sw-2*s)*sx:.1f},{sy_+6*s:.1f} C{T0[0]+(sw+2*s)*sx:.1f},{sy_+100*s:.1f} {T0[0]+(hipw+2*s)*sx:.1f},{H[1]-90*s:.1f} {T0[0]+hipw*sx:.1f},{H[1]-10*s:.1f} L{T0[0]+34*s*sx:.1f},{H[1]-10*s:.1f} L{T0[0]+30*s*sx:.1f},{sy_+40*s:.1f} Z" fill="{ch["jacket"]}"/>')
            tb.append(f'<line x1="{T0[0]+32*s*sx:.1f}" y1="{sy_+40*s:.1f}" x2="{T0[0]+34*s*sx:.1f}" y2="{H[1]-12*s:.1f}" stroke="{ch["jacket_d"]}" stroke-width="{4*s}"/>')
        tb.append(f'<path d="M{T0[0]-30*s:.1f},{sy_-16*s:.1f} L{T0[0]-54*s:.1f},{sy_+10*s:.1f} M{T0[0]+30*s:.1f},{sy_-16*s:.1f} L{T0[0]+54*s:.1f},{sy_+10*s:.1f}" stroke="{ch["jacket_d"]}" stroke-width="{8*s}" stroke-linecap="round"/>')
    elif o == 'daster':
        tb.append(f'<path d="M{T0[0]-30*s:.1f},{sy_-18*s:.1f} q{30*s},{44*s} {60*s},0" fill="{skin}"/>')
        tb.append(f'<path d="M{T0[0]-30*s:.1f},{sy_-18*s:.1f} q{30*s},{44*s} {60*s},0" stroke="{ch["top_d"]}" stroke-width="{3.5*s}" fill="none"/>')
        tb.append(f'<line x1="{T0[0]:.1f}" y1="{sy_+24*s:.1f}" x2="{T0[0]:.1f}" y2="{sy_+130*s:.1f}" stroke="{ch["top_d"]}" stroke-width="{3*s}"/>')
        for i in range(3):
            tb.append(f'<circle cx="{T0[0]:.1f}" cy="{sy_+(44+i*36)*s:.1f}" r="{5*s}" fill="#d9cfb4"/>')
            tb.append(f'<circle cx="{T0[0]:.1f}" cy="{sy_+(44+i*36)*s:.1f}" r="{5*s}" fill="none" stroke="{ch["top_d"]}" stroke-width="{1.5*s}"/>')
        # kerutan di pinggang (kain longgar)
        tb.append(f'<path d="M{T0[0]-hipw+8*s:.1f},{H[1]-30*s:.1f} q{20*s},{-14*s} {44*s},{-4*s} M{T0[0]+hipw-8*s:.1f},{H[1]-30*s:.1f} q{-20*s},{-14*s} {-44*s},{-4*s}" stroke="{ch["top_d"]}" stroke-width="{3*s}" fill="none" opacity="0.8"/>')
    elif o == 'gamis':
        tb.append(f'<path d="M{T0[0]-34*s:.1f},{sy_+10*s:.1f} q{34*s},{12*s} {68*s},0" stroke="{ch["top_d"]}" stroke-width="{3*s}" fill="none" opacity="0.8"/>')
        tb.append(f'<path d="M{T0[0]-hipw+10*s:.1f},{H[1]-26*s:.1f} q{22*s},{-12*s} {48*s},{-4*s}" stroke="{ch["top_d"]}" stroke-width="{3*s}" fill="none" opacity="0.8"/>')
    else:  # hoodie
        tb.append(f'<path d="M{T0[0]-52*s:.1f},{sy_-10*s:.1f} Q{T0[0]:.1f},{sy_+54*s:.1f} {T0[0]+52*s:.1f},{sy_-10*s:.1f} Q{T0[0]:.1f},{sy_+16*s:.1f} {T0[0]-52*s:.1f},{sy_-10*s:.1f} Z" fill="{ch["top_d"]}"/>')
        tb.append(f'<path d="M{T0[0]-52*s:.1f},{sy_-10*s:.1f} Q{T0[0]-70*s:.1f},{sy_-40*s:.1f} {T0[0]-30*s:.1f},{sy_-44*s:.1f} L{T0[0]+30*s:.1f},{sy_-44*s:.1f} Q{T0[0]+70*s:.1f},{sy_-40*s:.1f} {T0[0]+52*s:.1f},{sy_-10*s:.1f} Q{T0[0]:.1f},{sy_+16*s:.1f} {T0[0]-52*s:.1f},{sy_-10*s:.1f} Z" fill="{ch["top_d"]}" opacity="0.9"/>')
        for sx in (-1, 1):
            tb.append(f'<path d="M{T0[0]+14*s*sx:.1f},{sy_+34*s:.1f} q{6*s*sx},{30*s} {4*s*sx},{60*s}" stroke="{ch["top_d"]}" stroke-width="{4*s}" fill="none"/>')
        tb.append(rr(T0[0] - 44 * s, H[1] - 90 * s, 88 * s, 52 * s, 12 * s, ch['top_d'], 'opacity="0.6"'))
    # cel shadow badan sisi kanan
    tb.append(f'<path d="M{T0[0]+40*s:.1f},{sy_-8*s:.1f} L{T0[0]+sw-4*s:.1f},{sy_+30*s:.1f} L{T0[0]+hipw-2*s:.1f},{H[1]-10*s:.1f} L{T0[0]+34*s:.1f},{H[1]-10*s:.1f} Z" fill="#000" opacity="0.11"/>')
    parts['torso'] = g('torso', H, ''.join(tb), f' transform="rotate({ta:.1f} {H[0]:.1f} {H[1]:.1f})"')
    # ---- lengan (berlayer: upper > forearm > hand)
    for side in ('L', 'R'):
        S, E, Wr = arms[side]
        flip = 1 if side == 'L' else -1
        if oc['short']:  # lengan pendek (daster): kulit penuh, lalu lengan baju sampai 60% lengan atas (menggembung)
            up = capsule(S, E, 44 * s, 38 * s, skin, 0.14)
            Ee = (S[0] + (E[0] - S[0]) * 0.6, S[1] + (E[1] - S[1]) * 0.6)
            up += capsule(S, Ee, 54 * s, 50 * s, oc['sleeve'], 0.12)
            Ec = (S[0] + (E[0] - S[0]) * 0.52, S[1] + (E[1] - S[1]) * 0.52)
            up += capsule(Ec, Ee, 50 * s, 46 * s, oc['sleeve_d'], 0)  # manset/karet lengan pendek
            fore = capsule(E, Wr, 36 * s, 28 * s, skin, 0.14)
        else:
            wU = (50 if not fem else 46) * s; wF = (40 if not fem else 37) * s
            up = capsule(S, E, wU, wU * 0.84, oc['sleeve'], 0.14)
            fore = capsule(E, Wr, wF, wF * 0.78, oc['sleeve'], 0.14)
            # manset / pergelangan
            ux, uy = v(ang(E, Wr)); nx_, ny_ = -uy, ux
            cw = wF * 0.78 / 2
            fore += (f'<path d="M{Wr[0]-ux*10*s+nx_*cw:.1f},{Wr[1]-uy*10*s+ny_*cw:.1f} L{Wr[0]-ux*10*s-nx_*cw:.1f},{Wr[1]-uy*10*s-ny_*cw:.1f}" '
                     f'stroke="{oc["sleeve_d"]}" stroke-width="{4*s}" opacity="0.9"/>')
            # lipatan siku
            ex_, ey_ = v(ang(S, E)); fore += f'<path d="M{E[0]-ex_*6*s+nx_*wF*0.25:.1f},{E[1]-ey_*6*s+ny_*wF*0.25:.1f} q{-nx_*wF*0.25:.1f},{-ny_*wF*0.25+6*s:.1f} {-nx_*wF*0.5:.1f},{-ny_*wF*0.5:.1f}" stroke="{oc["sleeve_d"]}" stroke-width="{3*s}" fill="none" opacity="0.7"/>'
        ha = P['hand_ang' + side] if P['hand_ang' + side] is not None else ang(E, Wr)
        hd = '' if P['hideHand' + side] else hand(Wr[0], Wr[1], ha, s * P['hand_scale'], P['hand' + side], skin, sh, flip, P['hand_sy' + side], gid=f'{pfx}-hand-{side}')
        J['hand_svg_' + side] = hd; J['hand_ang_' + side] = ha
        parts['arm-' + side] = g('arm-' + side, S, up + g('forearm-' + side, E, fore + hd))
    # ---- kepala
    # kepala digambar tegak di atas pivot T lalu grup diputar (ta+tilt) di T. Dulu titik pusat sudah diputar (ta) di pinggul lalu diputar LAGI
    # di T -> pada badan condong kepala bergeser ke samping dari leher (p03 ta=20: ~39px, p02 ta=8: ~16px)
    hc = (T[0], T[1] - 40 * s - 150 * hs + 10 * s + P['head_dy'] * s)
    parts['head'] = head(hc[0], hc[1], hs, ckey, P['expr'], P['head_turn'], ta + P['head_tilt'], P['gaze'], gid=f'{pfx}-head', pivot=T,
                         neck=(25 * s, 25.3 * s))   # busur bawah leher DI DALAM cakram sendi (26.5) -> tepi anti-alias jatuh di warna sama, tanpa garis
    J['head'] = rot(hc, T, ta)
    order = P['order'] or ['shadow', 'contact', 'leg-L', 'leg-R', 'pelvis', 'lap', 'skirt', 'torso', 'arm-L', 'arm-R', 'head']
    return parts, J, [k for k in order if k in parts]

def compose(parts, order, before=None, after=None, insert=None):
    """Gabungkan layer. insert = {nama_part: svg_prop_digambar_SEBELUM_part}."""
    out = [before or '']
    for k in order:
        if insert and k in insert: out.append(insert[k])
        out.append(parts[k])
    out.append(after or '')
    return ''.join(out)

# ---------------------------------------------------------------- properti
def phone(cx, cy, s, a=0, glow=True):
    if glow:
        o = (rr(cx - 19 * s, cy - 38 * s, 38 * s, 76 * s, 7 * s, '#0b0e14') + rr(cx - 16 * s, cy - 33 * s, 32 * s, 64 * s, 4 * s, '#243245') +
             rr(cx - 12 * s, cy - 28 * s, 24 * s, 54 * s, 2 * s, '#9fc3e8', 'opacity="0.35"'))
    else:  # ponsel di telinga dilihat dari depan: tampak TEPI (tipis) + sedikit punggung casing
        o = (rr(cx - 11 * s, cy - 38 * s, 22 * s, 76 * s, 6 * s, '#151a22') + rr(cx - 8 * s, cy - 35 * s, 10 * s, 70 * s, 4 * s, '#2a3440') +
             rr(cx - 7 * s, cy - 31 * s, 6 * s, 14 * s, 2 * s, '#0b0e14'))
    return f'<g transform="rotate({a} {cx:.1f} {cy:.1f})">{o}</g>'

def key7(x, y, s=1.0):
    return (f'<circle cx="{x}" cy="{y}" r="{10*s}" fill="none" stroke="#b8a46a" stroke-width="{4*s}"/>'
            f'<path d="M{x+9*s},{y+4*s} L{x+36*s},{y+16*s} l{3*s},{-6*s} M{x+26*s},{y+12*s} l{3*s},{-6*s}" stroke="#b8a46a" stroke-width="{4*s}" fill="none" stroke-linecap="round"/>'
            + rr(x - 14 * s, y + 12 * s, 24 * s, 14 * s, 3 * s, '#8a3b2e'))

def helm(x, y, s=1.0):
    return (f'<path d="M{x-40*s},{y+22*s} C{x-42*s},{y-24*s} {x-18*s},{y-42*s} {x+4*s},{y-42*s} C{x+30*s},{y-42*s} {x+44*s},{y-18*s} {x+42*s},{y+22*s} Z" fill="#2c3a4a"/>'
            f'<path d="M{x-6*s},{y-24*s} C{x+18*s},{y-26*s} {x+36*s},{y-10*s} {x+38*s},{y+8*s} L{x+6*s},{y+8*s} Z" fill="#141c26" opacity="0.9"/>'
            f'<path d="M{x-30*s},{y-18*s} q{18*s},{-18*s} {40*s},{-18*s}" stroke="#8fa6c4" stroke-width="{3*s}" fill="none" opacity="0.6"/>'
            + rr(x - 40 * s, y + 18 * s, 82 * s, 6 * s, 2 * s, '#1a222c'))

# ---------------------------------------------------------------- bingkai tangan (untuk menempelkan properti di tangan)
def hand_frame(Wr, a, flip=1, sy=1.0):
    """Transform SVG dari koordinat lokal tangan (asal=pergelangan, +y=jari, +x=ibu jari) ke dunia."""
    return f'translate({Wr[0]:.1f} {Wr[1]:.1f}) rotate({-a:.1f}) scale({flip} {sy})'

def in_hand(Wr, a, svg_local, flip=1, sy=1.0, gid=None):
    idattr = f' id="{gid}" data-part="prop"' if gid else ''
    return f'<g{idattr} transform="{hand_frame(Wr, a, flip, sy)}">{svg_local}</g>'

def hand_point(Wr, a, lx, ly, flip=1, sy=1.0):
    """Titik lokal tangan -> dunia."""
    x, y = lx * flip, ly * sy
    r = math.radians(-a)
    return (Wr[0] + x * math.cos(r) - y * math.sin(r), Wr[1] + x * math.sin(r) + y * math.cos(r))

def joint_markers(J, color='#d8a94e', r=7):
    """Titik sendi untuk diagram rig."""
    out = []
    for k in ('neck', 'shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'hip', 'kneeL', 'kneeR', 'ankL', 'ankR'):
        if k in J:
            x, y = J[k]
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="none" stroke="{color}" stroke-width="2.5"/>')
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*0.35:.1f}" fill="{color}"/>')
    for a, b in (('shL', 'elL'), ('elL', 'wrL'), ('shR', 'elR'), ('elR', 'wrR'), ('hip', 'neck'), ('hip', 'kneeL'), ('kneeL', 'ankL'), ('hip', 'kneeR'), ('kneeR', 'ankR')):
        if a in J and b in J:
            out.append(f'<line x1="{J[a][0]:.1f}" y1="{J[a][1]:.1f}" x2="{J[b][0]:.1f}" y2="{J[b][1]:.1f}" stroke="{color}" stroke-width="1.5" opacity="0.6" stroke-dasharray="6 5"/>')
    return ''.join(out)
