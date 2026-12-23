import type React from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { toon } from "../../suhuf-bakteri/theme";
import { toonFont } from "../../suhuf-bakteri/elements/ToonKit";

// Kit gambar Shorts #04 (Kereta Mati Lampu). Semua komponen = grup SVG (<g>) supaya satu adegan
// bisa disusun dalam satu <svg> 1080x1920 dengan urutan lapisan yang jelas.
// Kereta: hijau tua + krem, jendela kuning hangat (lampu menyala) atau biru tua (lampu mati).
// Tidak ada kereta mundur: lokomotif selalu di KANAN dan kereta hanya bergerak ke kanan.

export const INK = toon.ink;
export const GREEN = "#2F6E50";
export const GREEN_DARK = "#1F4D38";
export const CREAM = "#F4E6C2";
export const CREAM_DARK = "#DCC79A";
export const ROOF = "#5A6176";
export const ROOF_DARK = "#3E4458";
export const WIN_LIT = "#FFD45E";
export const WIN_GLOW = "#FFE9A3";
export const WIN_DARK = "#1D2B5C";
export const BRASS = "#E8B54F";
export const WHEEL = "#D6453D";
export const WOOD = "#C98A52";
export const WOOD_DARK = "#9A6338";
export const NIGHT_TINT = "#252B6B";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Campur warna ke biru malam (shade 0 = siang, 1 = malam penuh: 30% biru).
export const tint = (c: string, shade: number) => (shade <= 0 ? c : interpolateColors(shade * 0.3, [0, 1], [c, NIGHT_TINT]));

// ---------------- Langit ----------------
export const SkyFill: React.FC<{ readonly top: string; readonly bottom: string; readonly w?: number; readonly h?: number }> = ({ top, bottom, w = 1080, h = 1920 }) => (
  <>
    <defs>
      <linearGradient id={`sky-${top}-${bottom}`.replace(/[^a-zA-Z0-9-]/g, "")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-40} y={-40} width={w + 80} height={h + 80} fill={`url(#${`sky-${top}-${bottom}`.replace(/[^a-zA-Z0-9-]/g, "")})`} />
  </>
);

// Bintang kuning (posisi deterministik), berkelip pelan. op = 0..1.
export const Stars: React.FC<{ readonly t: number; readonly op: number; readonly seed?: string; readonly y0?: number; readonly y1?: number; readonly n?: number }> = ({ t, op, seed = "st", y0 = 260, y1 = 900, n = 26 }) => {
  if (op <= 0) {
    return null;
  }
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const x = 30 + random(`${seed}x${i}`) * 1020;
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const s = 7 + random(`${seed}s${i}`) * 9;
        const tw = 0.65 + 0.35 * Math.sin(t * (2 + random(`${seed}w${i}`) * 2) + i);
        return (
          <path
            key={i}
            transform={`translate(${x} ${y}) scale(${(s / 9) * tw})`}
            d="M0,-9 Q1.6,-1.6 9,0 Q1.6,1.6 0,9 Q-1.6,1.6 -9,0 Q-1.6,-1.6 0,-9 Z"
            fill={toon.yellow}
          />
        );
      })}
    </g>
  );
};

export const Moon: React.FC<{ readonly x: number; readonly y: number; readonly r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.5} fill="#FFF3C4" opacity={0.12} />
    <circle cx={x} cy={y} r={r} fill="#FFF1B8" stroke={INK} strokeWidth={5} />
    <circle cx={x - r * 0.3} cy={y - r * 0.15} r={r * 0.16} fill="#F2DE95" />
    <circle cx={x + r * 0.28} cy={y + r * 0.3} r={r * 0.11} fill="#F2DE95" />
  </g>
);

// ---------------- Rel (tampak samping) ----------------
export const Rails: React.FC<{ readonly y: number; readonly shade?: number; readonly x0?: number; readonly x1?: number; readonly scroll?: number }> = ({ y, shade = 0, x0 = -40, x1 = 1120, scroll = 0 }) => {
  const sleepers = [];
  const off = ((scroll % 46) + 46) % 46;
  for (let x = x0 - 46 + off; x < x1; x += 46) {
    sleepers.push(<rect key={x} x={x} y={y + 6} width={24} height={14} rx={3} fill={tint(WOOD_DARK, shade)} />);
  }
  return (
    <g>
      <rect x={x0} y={y + 2} width={x1 - x0} height={26} fill={tint("#9C8F86", shade)} />
      <rect x={x0} y={y + 22} width={x1 - x0} height={8} fill={tint("#7D7069", shade)} />
      {sleepers}
      <rect x={x0} y={y - 6} width={x1 - x0} height={10} fill={tint("#C9CED8", shade)} stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- Roda ----------------
const Wheel: React.FC<{ readonly cx: number; readonly cy: number; readonly r: number; readonly angle: number; readonly shade: number }> = ({ cx, cy, r, angle, shade }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r} fill={tint(WHEEL, shade)} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${angle})`}>
      {[0, 60, 120].map((a) => (
        <line key={a} x1={-(r - 5) * Math.cos((a * Math.PI) / 180)} y1={-(r - 5) * Math.sin((a * Math.PI) / 180)} x2={(r - 5) * Math.cos((a * Math.PI) / 180)} y2={(r - 5) * Math.sin((a * Math.PI) / 180)} stroke={INK} strokeWidth={3.5} />
      ))}
    </g>
    <circle r={r * 0.28} fill={tint(BRASS, shade)} stroke={INK} strokeWidth={3.5} />
  </g>
);

// ---------------- Gerbong (viewBox 640 x 236; bagian atas rel di y 228) ----------------
export const COACH_W = 640;
export const RAIL_Y = 228;
export const COACH_WINDOWS = [110, 180, 250, 320, 390, 460, 530];
export const Coach: React.FC<{
  readonly lamp: number; // 1 = jendela kuning menyala, 0 = biru tua
  readonly shade?: number;
  readonly label?: string;
  readonly wheel?: number; // sudut roda (derajat)
  readonly glass?: string; // warna kaca siang (menimpa warna lampu)
}> = ({ lamp, shade = 0, label, wheel = 0, glass }) => {
  const win = glass ?? interpolateColors(lamp, [0, 1], [WIN_DARK, WIN_LIT]);
  const g = tint(GREEN, shade);
  const gd = tint(GREEN_DARK, shade);
  const cr = tint(CREAM, shade);
  const window = (x: number, y: number, w: number, h: number, key: string) => (
    <g key={key}>
      {lamp > 0 ? <rect x={x - 7} y={y - 7} width={w + 14} height={h + 14} rx={12} fill={WIN_GLOW} opacity={0.55 * lamp} /> : null}
      <rect x={x} y={y} width={w} height={h} rx={8} fill={win} stroke={INK} strokeWidth={4.5} />
      {/* tirai kecil di kiri-kanan (terlihat saat menyala) */}
      <path d={`M${x + 3},${y + 3} L${x + 13},${y + 3} Q${x + 9},${y + h / 2} ${x + 13},${y + h - 3} L${x + 3},${y + h - 3} Z`} fill="#E9925B" opacity={0.85 * lamp} />
      <path d={`M${x + w - 3},${y + 3} L${x + w - 13},${y + 3} Q${x + w - 9},${y + h / 2} ${x + w - 13},${y + h - 3} L${x + w - 3},${y + h - 3} Z`} fill="#E9925B" opacity={0.85 * lamp} />
      {/* kilap kaca (terlihat saat gelap) */}
      <path d={`M${x + 10},${y + h - 10} L${x + w * 0.55},${y + 9}`} stroke={glass ? "#fff" : "#4B62A8"} strokeWidth={5} strokeLinecap="round" opacity={glass ? 0.6 : 1 - lamp} />
    </g>
  );
  return (
    <g>
      {/* atap */}
      <path d="M24,60 Q26,26 72,22 L568,22 Q614,26 616,60 Z" fill={tint(ROOF, shade)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M80,32 L560,32" stroke={tint("#7D859C", shade)} strokeWidth={6} strokeLinecap="round" />
      {[150, 320, 490].map((x) => (
        <rect key={x} x={x - 20} y={10} width={40} height={14} rx={5} fill={tint(ROOF_DARK, shade)} stroke={INK} strokeWidth={4} />
      ))}
      {/* penyangga & bogie */}
      <rect x={42} y={178} width={556} height={16} rx={4} fill={tint("#3A3F52", shade)} stroke={INK} strokeWidth={4} />
      {[150, 490].map((c) => (
        <g key={c}>
          <rect x={c - 66} y={188} width={132} height={18} rx={6} fill={tint("#4A5066", shade)} stroke={INK} strokeWidth={4} />
          <Wheel cx={c - 36} cy={208} r={20} angle={wheel} shade={shade} />
          <Wheel cx={c + 36} cy={208} r={20} angle={wheel} shade={shade} />
        </g>
      ))}
      {/* penyangga ujung */}
      <rect x={4} y={150} width={18} height={18} rx={4} fill={tint("#3A3F52", shade)} stroke={INK} strokeWidth={4} />
      <rect x={618} y={150} width={18} height={18} rx={4} fill={tint("#3A3F52", shade)} stroke={INK} strokeWidth={4} />
      {/* badan */}
      <rect x={18} y={56} width={604} height={126} rx={12} fill={g} stroke={INK} strokeWidth={6} />
      <rect x={76} y={66} width={488} height={64} rx={8} fill={cr} />
      <path d="M30,140 L610,140" stroke={cr} strokeWidth={5} strokeLinecap="round" />
      <path d="M30,170 L610,170" stroke={gd} strokeWidth={6} strokeLinecap="round" />
      {COACH_WINDOWS.map((cx) => window(cx - 28, 76, 56, 44, `w${cx}`))}
      {/* pintu di kedua ujung */}
      {[28, 572].map((x) => (
        <g key={x}>
          <rect x={x} y={64} width={40} height={112} rx={7} fill={gd} stroke={INK} strokeWidth={4.5} />
          {window(x + 7, 74, 26, 30, `d${x}`)}
          <circle cx={x + (x < 100 ? 32 : 8)} cy={126} r={3.5} fill={tint(BRASS, shade)} />
          {/* tangga */}
          <rect x={x + 4} y={182} width={32} height={8} rx={2} fill={tint("#3A3F52", shade)} stroke={INK} strokeWidth={3} />
          <rect x={x + 4} y={196} width={32} height={8} rx={2} fill={tint("#3A3F52", shade)} stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {label ? (
        <g>
          <rect x={232} y={124} width={176} height={54} rx={10} fill={cr} stroke={INK} strokeWidth={4.5} />
          <text x={320} y={164} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={INK} letterSpacing={2}>
            {label}
          </text>
        </g>
      ) : null}
      <path d="M86,72 L300,72" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
    </g>
  );
};

// ---------------- Lokomotif uap (viewBox 380 x 236, menghadap KANAN) ----------------
export const LOCO_W = 380;
export const Loco: React.FC<{ readonly lamp: number; readonly shade?: number; readonly wheel?: number }> = ({ lamp, shade = 0, wheel = 0 }) => {
  const a = (wheel * Math.PI) / 180;
  const pin = (cx: number) => [cx + 15 * Math.cos(a), 200 + 15 * Math.sin(a)] as const;
  const p1 = pin(150);
  const p3 = pin(278);
  const body = tint("#26553F", shade);
  const dark = tint("#2E3247", shade);
  return (
    <g>
      {/* sorot lampu depan */}
      {lamp > 0 ? <path d="M352,80 L520,40 L520,124 Z" fill={WIN_GLOW} opacity={0.3 * lamp} /> : null}
      {/* kabin */}
      <rect x={6} y={38} width={124} height={18} rx={6} fill={dark} stroke={INK} strokeWidth={5} />
      <rect x={16} y={52} width={104} height={134} rx={8} fill={body} stroke={INK} strokeWidth={6} />
      <rect x={34} y={70} width={66} height={46} rx={8} fill={interpolateColors(lamp, [0, 1], [WIN_DARK, WIN_LIT])} stroke={INK} strokeWidth={4.5} />
      <path d="M20,150 L116,150" stroke={tint(CREAM, shade)} strokeWidth={5} />
      {/* ketel */}
      <rect x={112} y={96} width={226} height={76} rx={32} fill={body} stroke={INK} strokeWidth={6} />
      {[176, 236, 296].map((x) => (
        <rect key={x} x={x - 5} y={96} width={10} height={76} fill={tint(BRASS, shade)} stroke={INK} strokeWidth={3} />
      ))}
      <path d="M130,112 L320,112" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
      <rect x={318} y={90} width={30} height={86} rx={12} fill={dark} stroke={INK} strokeWidth={5} />
      {/* kubah & cerobong */}
      <path d="M206,98 Q206,72 230,72 Q254,72 254,98 Z" fill={tint(BRASS, shade)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M298,98 L302,52 L322,52 L326,98 Z" fill={dark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={290} y={40} width={44} height={16} rx={6} fill={dark} stroke={INK} strokeWidth={5} />
      {/* lampu depan */}
      <rect x={326} y={66} width={22} height={24} rx={5} fill={dark} stroke={INK} strokeWidth={4} />
      <circle cx={352} cy={78} r={8} fill={interpolateColors(lamp, [0, 1], [WIN_DARK, WIN_LIT])} stroke={INK} strokeWidth={3.5} />
      {/* papan jalan, bantalan, penghalau */}
      <rect x={104} y={170} width={252} height={12} rx={4} fill={tint(WHEEL, shade)} stroke={INK} strokeWidth={4} />
      <path d="M346,182 L378,222 L340,222 Z" fill={tint("#4A5066", shade)} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <rect x={350} y={150} width={18} height={18} rx={4} fill={dark} stroke={INK} strokeWidth={4} />
      {/* roda */}
      <Wheel cx={70} cy={212} r={16} angle={wheel * 1.75} shade={shade} />
      <Wheel cx={330} cy={212} r={16} angle={wheel * 1.75} shade={shade} />
      {[150, 214, 278].map((cx) => (
        <Wheel key={cx} cx={cx} cy={200} r={28} angle={wheel} shade={shade} />
      ))}
      <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <line x1={p1[0]} y1={p1[1]} x2={p3[0]} y2={p3[1]} stroke={tint("#C9CED8", shade)} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

// Asap: kepulan muncul dari cerobong, naik dan tertinggal ke belakang (kiri) saat kereta melaju.
const Puffs: React.FC<{ readonly t: number; readonly speed: number; readonly k: number; readonly shade: number }> = ({ t, speed, k, shade }) => {
  const every = 0.13;
  const life = 1.5;
  const out = [];
  const first = Math.floor((t - life) / every);
  for (let i = Math.max(first, -20); i <= Math.floor(t / every); i++) {
    const born = i * every;
    const age = t - born;
    if (age < 0 || age > life) {
      continue;
    }
    const p = age / life;
    const x = 312 - ((speed * age) / k) * 0.4 - 46 * age;
    const y = 36 - 120 * p - 14 * Math.sin(i * 1.7);
    const r = 14 + 30 * p;
    out.push(<circle key={i} cx={x} cy={y} r={r} fill={tint("#F1F2F6", shade)} stroke={INK} strokeWidth={4} opacity={(1 - p) * 0.85} />);
  }
  return <g>{out}</g>;
};

// Rangkaian: gerbong (kiri) ... lokomotif (kanan). (x, railY) = ujung kiri gerbong pertama, rel di railY.
// dist = jarak tempuh (px layar) untuk memutar roda; speed (px/dtk) untuk asap.
export const Train: React.FC<{
  readonly x: number;
  readonly railY: number;
  readonly k: number;
  readonly t: number;
  readonly lamp: number;
  readonly shade?: number;
  readonly dist?: number;
  readonly speed?: number;
  readonly labels?: readonly string[];
  readonly smoke?: boolean;
  readonly glass?: string;
}> = ({ x, railY, k, t, lamp, shade = 0, dist = 0, speed = 0, labels = ["", ""], smoke = true, glass }) => {
  const wheel = ((dist / k / 20) * 180) / Math.PI;
  const n = labels.length;
  const shake = speed > 5 ? Math.sin(t * 22) * 1.2 : 0;
  return (
    <g transform={`translate(${x} ${railY - RAIL_Y * k + shake}) scale(${k})`}>
      {labels.map((l, i) => (
        <g key={i} transform={`translate(${i * (COACH_W + 14)} 0)`}>
          <Coach lamp={lamp} shade={shade} label={l} wheel={wheel} glass={glass} />
        </g>
      ))}
      <g transform={`translate(${n * (COACH_W + 14)} 0)`}>
        {smoke ? <Puffs t={t} speed={speed} k={k} shade={shade} /> : null}
        <Loco lamp={lamp} shade={shade} wheel={wheel * (20 / 28)} />
      </g>
    </g>
  );
};
export const trainLength = (cars: number, k: number) => (cars * (COACH_W + 14) + LOCO_W) * k;

// Posisi kereta yang melambat sampai berhenti: x(t) dari a ke b dalam [t0, t1] (ease-out kuadrat).
export const arrive = (t: number, t0: number, t1: number, a: number, b: number) => {
  const p = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  const e = 1 - (1 - p) * (1 - p);
  const v = p >= 1 || t < t0 ? 0 : ((2 * (1 - p)) / (t1 - t0)) * (b - a);
  return { x: a + (b - a) * e, dist: (b - a) * e, speed: v };
};

// ---------------- Rumah (viewBox 560 x 470, dasar di y 470) ----------------
export const House: React.FC<{ readonly shade: number; readonly glow: number }> = ({ shade, glow }) => {
  const wall = tint("#FFF6E4", shade);
  const roof = tint("#D9663F", shade);
  const roofD = tint("#B24E2F", shade);
  const win = interpolateColors(glow, [0, 1], [WIN_DARK, WIN_LIT]);
  const w = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x - 6} y={y - 6} width={72} height={92} rx={10} fill={WIN_GLOW} opacity={0.4 * glow} />
      <rect x={x} y={y} width={60} height={80} rx={8} fill={win} stroke={INK} strokeWidth={5} />
      <path d={`M${x + 30},${y} L${x + 30},${y + 80} M${x},${y + 40} L${x + 60},${y + 40}`} stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <g>
      {/* atap */}
      <path d="M10,186 L92,64 L468,64 L550,186 Z" fill={roof} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[96, 126, 156].map((y) => (
        <path key={y} d={`M${92 - (y - 64) * 0.66},${y} L${468 + (y - 64) * 0.66},${y}`} stroke={roofD} strokeWidth={5} />
      ))}
      <rect x={380} y={26} width={36} height={52} rx={4} fill={tint("#E9DCC4", shade)} stroke={INK} strokeWidth={5} />
      {/* dinding */}
      <rect x={40} y={182} width={480} height={286} rx={6} fill={wall} stroke={INK} strokeWidth={7} />
      {/* serambi depan: atap kecil + tiang */}
      <path d="M150,262 L410,262 L430,232 L130,232 Z" fill={roofD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[166, 230, 330, 394].map((x) => (
        <rect key={x} x={x - 9} y={262} width={18} height={196} fill={tint("#FFFFFF", shade)} stroke={INK} strokeWidth={4.5} />
      ))}
      {/* pintu */}
      <rect x={244} y={318} width={72} height={140} rx={8} fill={tint(WOOD, shade)} stroke={INK} strokeWidth={5} />
      <circle cx={302} cy={392} r={5} fill={tint(BRASS, shade)} />
      {w(66, 300)}
      {w(434, 300)}
      {/* tangga */}
      <rect x={130} y={456} width={300} height={14} rx={3} fill={tint("#D8CFC0", shade)} stroke={INK} strokeWidth={4} />
    </g>
  );
};

// ---------------- Kalender sobek (HTML) ----------------
export const DateCalendar: React.FC<{
  readonly w: number;
  readonly t: number;
  readonly flipAt: number;
  readonly day: string;
  readonly month: string;
  readonly year?: string;
  readonly prev?: { readonly day: string; readonly month: string; readonly year?: string };
}> = ({ w, t, flipAt, day, month, year, prev }) => {
  const h = w * 1.02;
  const p = interpolate(t, [flipAt, flipAt + 0.45], [0, 1], clamp);
  const face = (d: string | null, m: string | null, y?: string) => (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: toonFont(), color: INK }}>
      <div style={{ width: "100%", height: h * 0.22, background: toon.red, borderBottom: `${w * 0.02}px solid ${INK}`, borderRadius: `${w * 0.08}px ${w * 0.08}px 0 0` }} />
      {d ? (
        <>
          <div style={{ fontWeight: 700, fontSize: w * 0.4, lineHeight: 1.05, marginTop: h * 0.02 }}>{d}</div>
          <div style={{ fontWeight: 700, fontSize: w * 0.15, letterSpacing: w * 0.008, color: toon.orangeDark, lineHeight: 1 }}>{m}</div>
          {y ? <div style={{ fontWeight: 600, fontSize: w * 0.12, lineHeight: 1.25 }}>{y}</div> : null}
        </>
      ) : (
        <>
          <div style={{ width: "66%", height: h * 0.07, borderRadius: 99, background: "#E7E9F2", marginTop: h * 0.18 }} />
          <div style={{ width: "46%", height: h * 0.07, borderRadius: 99, background: "#E7E9F2", marginTop: h * 0.07 }} />
        </>
      )}
    </div>
  );
  const card: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    background: "#fff",
    border: `${w * 0.025}px solid ${INK}`,
    borderRadius: w * 0.1,
    overflow: "hidden",
    boxSizing: "border-box",
  };
  return (
    <div style={{ position: "relative", width: w, height: h, perspective: w * 2.4, filter: "drop-shadow(0 10px 0 rgba(30,34,70,0.25))" }}>
      <div style={card}>{face(day, month, year)}</div>
      {p < 1 ? (
        <div style={{ ...card, transformOrigin: "50% 0%", transform: `rotateX(${p * 170}deg)`, opacity: p > 0.5 ? 0 : 1, background: "#FFFDF6" }}>
          {prev ? face(prev.day, prev.month, prev.year) : face(null, null)}
        </div>
      ) : null}
      {[0.22, 0.5, 0.78].map((x) => (
        <div key={x} style={{ position: "absolute", left: w * x - w * 0.035, top: -w * 0.06, width: w * 0.07, height: w * 0.15, borderRadius: 99, background: "#E7E9F2", border: `${w * 0.015}px solid ${INK}`, boxSizing: "border-box" }} />
      ))}
    </div>
  );
};

// ---------------- Awan mendung dan ikon tanda seru ----------------
export const Cloud: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly color?: string }> = ({ x, y, s, color = "#A7ADBD" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120,40 Q-150,40 -150,10 Q-150,-22 -112,-24 Q-104,-70 -54,-66 Q-30,-104 20,-90 Q60,-110 86,-66 Q140,-70 146,-20 Q170,6 140,40 Z" fill={color} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-96,-18 Q-80,-46 -50,-44" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.5} />
    <path d="M-130,38 L136,38" stroke="#8B91A3" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Warn: React.FC<{ readonly x: number; readonly y: number; readonly s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-66 Q8,-66 13,-57 L66,40 Q70,52 58,54 L-58,54 Q-70,52 -66,40 L-13,-57 Q-8,-66 0,-66 Z" fill={toon.yellow} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-8} y={-34} width={16} height={52} rx={8} fill={INK} />
    <circle cx={0} cy={36} r={9} fill={INK} />
  </g>
);

// ---------------- Papan nama (HTML) ----------------
export const Sign: React.FC<{ readonly text: string; readonly size: number; readonly color: string; readonly textColor?: string; readonly pad?: string }> = ({ text, size, color, textColor = "#fff", pad = "6px 30px 10px" }) => (
  <div
    style={{
      display: "inline-block",
      fontFamily: toonFont(),
      fontWeight: 700,
      fontSize: size,
      letterSpacing: 2,
      color: textColor,
      WebkitTextStroke: textColor === "#fff" ? `${Math.max(5, size * 0.12)}px ${INK}` : undefined,
      paintOrder: "stroke fill",
      background: color,
      border: `6px solid ${INK}`,
      boxShadow: `0 7px 0 ${INK}`,
      borderRadius: 22,
      padding: pad,
      whiteSpace: "nowrap",
      textAlign: "center",
      lineHeight: 1.1,
    }}
  >
    {text}
  </div>
);
