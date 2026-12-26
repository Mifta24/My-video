import type React from "react";
import { interpolate, interpolateColors, random } from "remotion";
import { toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { Coach, COACH_W, CREAM, GREEN, GREEN_DARK, House, INK, Moon, Rails, tint, Train, WIN_LIT } from "../shorts/kit";
import { clamp, Fig, lerp, toon } from "./kitL";

// Set gambar Long #04 (koordinat dunia 1920 x 1080, satu <svg>). Kamera = <Cam> (geser + zoom),
// supaya satu set bisa dipakai untuk beberapa shot dengan komposisi berbeda.
// Aturan: lokomotif selalu di KANAN, kereta hanya bergerak ke kanan (tidak ada kereta mundur);
// setelah lampu dipadamkan, jendela tetap gelap sampai tiba di Yogyakarta.

export const ICE = "#BFE8FF";
export const ICE_DARK = "#7CC6EE";
export const COAT_SK = "#F1EBDD"; // Soekarno: jas putih gading + peci
export const COAT_HT = "#DCE4F2"; // Hatta: jas biru muda + peci + kacamata bundar
export const SIL = "#3A3F86"; // siluet rombongan malam
export const SIL_DAY = "#8C7A9E";

export const Cam: React.FC<{ readonly x?: number; readonly y?: number; readonly s?: number; readonly children: React.ReactNode }> = ({ x = 960, y = 540, s = 1, children }) => (
  <g transform={`translate(960 540) scale(${s}) translate(${-x} ${-y})`}>{children}</g>
);

// Bintang di seluruh lebar 1920.
export const StarsW: React.FC<{ readonly t: number; readonly op?: number; readonly seed: string; readonly y0?: number; readonly y1?: number; readonly n?: number; readonly x0?: number; readonly x1?: number }> = ({
  t,
  op = 1,
  seed,
  y0 = 60,
  y1 = 520,
  n = 46,
  x0 = -100,
  x1 = 2020,
}) => {
  if (op <= 0) {
    return null;
  }
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const s = 6 + random(`${seed}s${i}`) * 9;
        const tw = 0.65 + 0.35 * Math.sin(t * (2 + random(`${seed}w${i}`) * 2) + i);
        return <path key={i} transform={`translate(${x} ${y}) scale(${(s / 9) * tw})`} d="M0,-9 Q1.6,-1.6 9,0 Q1.6,1.6 0,9 Q-1.6,1.6 -9,0 Q-1.6,-1.6 0,-9 Z" fill={toon.yellow} />;
      })}
    </g>
  );
};

// Siluet atap kota (kiri-kanan diulang). y = garis dasar.
export const CityLine: React.FC<{ readonly y: number; readonly color: string; readonly x0?: number; readonly n?: number; readonly winColor?: string }> = ({ y, color, x0 = -200, n = 9, winColor }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + i * 300;
      const h1 = 90 + random(`cl${i}`) * 80;
      const h2 = 60 + random(`cm${i}`) * 70;
      return (
        <g key={i}>
          <path
            d={`M${x},${y} L${x},${y - h1} L${x + 90},${y - h1} L${x + 90},${y - h2 - 30} L${x + 140},${y - h2 - 70} L${x + 190},${y - h2 - 30} L${x + 190},${y - h2} L${x + 300},${y - h2} L${x + 300},${y} Z`}
            fill={color}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {winColor
            ? [0, 1].map((k) => <rect key={k} x={x + 20 + k * 36} y={y - h1 + 24} width={18} height={24} rx={3} fill={winColor} />)
            : null}
        </g>
      );
    })}
  </g>
);

// Pagar kawat: tiang kayu + tiga kawat. gap = 0..1 bagian tengah terbuka (x gapX).
export const WireFence: React.FC<{ readonly y: number; readonly x0: number; readonly x1: number; readonly shade?: number; readonly gapX?: number; readonly gap?: number }> = ({ y, x0, x1, shade = 1, gapX = 0, gap = 0 }) => {
  const posts = [];
  for (let x = x0; x <= x1; x += 150) {
    posts.push(x);
  }
  const half = 70 * gap;
  const wire = (yy: number, k: number) => {
    if (gap <= 0) {
      return <path key={k} d={`M${x0},${yy} L${x1},${yy}`} stroke={tint("#9AA3B5", shade)} strokeWidth={4} />;
    }
    return (
      <g key={k}>
        <path d={`M${x0},${yy} L${gapX - half},${yy}`} stroke={tint("#9AA3B5", shade)} strokeWidth={4} />
        <path d={`M${gapX + half},${yy} L${x1},${yy}`} stroke={tint("#9AA3B5", shade)} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      {[0, 1, 2].map((k) => wire(y - 30 - k * 28, k))}
      {posts
        .filter((x) => gap <= 0 || Math.abs(x - gapX) > half + 10)
        .map((x) => (
          <g key={x}>
            <rect x={x - 8} y={y - 110} width={16} height={112} rx={4} fill={tint("#8A5A33", shade)} stroke={INK} strokeWidth={4} />
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M${x - 12},${y - 34 - k * 28} l8,-6 m-4,0 l8,6`} stroke={tint("#C9CED8", shade)} strokeWidth={2.5} />
            ))}
          </g>
        ))}
    </g>
  );
};

// ---------------- Set: rel di belakang rumah Pegangsaan (malam) ----------------
export const RY = 700; // atas rel
export const BackYard: React.FC<{
  readonly t: number;
  readonly train?: { readonly x: number; readonly lamp: number; readonly dist?: number; readonly speed?: number; readonly cars?: number; readonly k?: number; readonly labels?: readonly string[] };
  readonly house?: boolean;
  readonly houseX?: number;
  readonly houseGlow?: number;
  readonly fence?: number; // -1 = tanpa pagar, 0..1 = celah pagar terbuka
  readonly city?: boolean;
  readonly behind?: React.ReactNode; // di antara rel dan rumah (rombongan, pintu)
  readonly front?: React.ReactNode;
  readonly seed?: string;
}> = ({ t, train, house = true, houseX = 260, houseGlow = 1, fence = -1, city = true, behind, front, seed = "by" }) => {
  const k = train?.k ?? 0.8;
  const cars = train?.cars ?? 3;
  return (
    <g>
      <StarsW t={t} seed={seed} y0={40} y1={430} />
      <Moon x={1730} y={300} r={50} />
      {city ? <CityLine y={600} color="#343A84" x0={-260} n={9} winColor="#252B6B" /> : null}
      <rect x={-600} y={596} width={3200} height={904} fill={tint("#8FCB84", 1)} />
      <path d={`M-900,598 L2820,598`} stroke={INK} strokeWidth={6} />
      <Rails y={RY} x0={-600} x1={2600} shade={1} />
      {train ? (
        <Train x={train.x} railY={RY} k={k} t={t} lamp={train.lamp} shade={0.6} dist={train.dist ?? 0} speed={train.speed ?? 0} labels={train.labels ?? Array.from({ length: cars }, () => "")} smoke={(train.speed ?? 0) > 0} />
      ) : null}
      <rect x={-600} y={RY + 30} width={3200} height={600} fill={tint("#7FB874", 1)} />
      <path d={`M-600,${RY + 31} L2600,${RY + 31}`} stroke={INK} strokeWidth={5} />
      {behind}
      {fence >= 0 ? <WireFence y={RY + 96} x0={-300} x1={2300} gapX={1060} gap={fence} /> : null}
      {house ? (
        <g transform={`translate(${houseX} ${RY + 170 - 470 * 0.92}) scale(0.92)`}>
          <House shade={1} glow={houseGlow} />
        </g>
      ) : null}
      {front}
    </g>
  );
};

// Jejak rombongan menuju pintu: siluet berpeci/rambut. p = 0..1 maju ke pintu (x doorX).
export const Crowd: React.FC<{ readonly t: number; readonly p: number; readonly doorX: number; readonly y: number; readonly s: number; readonly n?: number; readonly from?: number; readonly spacing?: number; readonly color?: string }> = ({
  t,
  p,
  doorX,
  y,
  s,
  n = 5,
  from = -200,
  spacing = 110,
  color = SIL,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x0 = from - i * spacing;
      const fromRight = from > doorX;
      const x = lerp(x0, doorX + (fromRight ? -40 : 40), Math.min(1, p * (1 + i * 0.12)));
      const inside = fromRight ? x <= doorX : x >= doorX;
      const hat = (["peci", "hair", "peci", "kidLong", "pet"] as const)[i % 5];
      return <Fig key={i} t={t} x={inside ? doorX : x} y={y} s={s * (hat === "kidLong" ? 0.8 : 1)} hat={hat} coat="#000" silhouette={color} walking={!inside && p > 0 && p < 1} phase={i} op={inside ? 0 : 1} />;
    })}
  </g>
);

// ---------------- Set: dinding gerbong dari dekat (jendela besar, tirai, lampu) ----------------
export const CoachWall: React.FC<{ readonly t: number; readonly lamp: number; readonly shut: number; readonly night?: boolean; readonly shake?: number; readonly windows?: number }> = ({ t, lamp, shut, night = true, shake = 0, windows = 2 }) => {
  const dy = shake * Math.sin(t * 24) * 2;
  const xs = windows === 2 ? [330, 1010] : [560];
  return (
    <g transform={`translate(0 ${dy})`}>
      <rect x={-800} y={220} width={3520} height={760} fill={night ? tint(GREEN, 0.6) : GREEN} stroke={INK} strokeWidth={8} />
      <rect x={-800} y={262} width={3520} height={560} fill={night ? tint(CREAM, 0.6) : CREAM} />
      <rect x={-800} y={846} width={3520} height={26} fill={GREEN_DARK} />
      {xs.map((x) => (
        <g key={x}>
          {lamp > 0 ? <rect x={x - 16} y={304} width={612} height={472} rx={34} fill="#FFE9A3" opacity={0.55 * lamp} /> : null}
          <rect x={x} y={320} width={580} height={440} rx={28} fill={interpolateColors(lamp, [0, 1], ["#1D2B5C", WIN_LIT])} stroke={INK} strokeWidth={9} />
          {/* lampu gantung di dalam */}
          <path d={`M${x + 290},320 L${x + 290},392`} stroke={INK} strokeWidth={5} />
          <path d={`M${x + 250},432 Q${x + 290},374 ${x + 330},432 Z`} fill="#E8B54F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={x + 290} cy={446} r={16} fill={interpolateColors(lamp, [0, 1], ["#4B62A8", "#FFF7D1"])} stroke={INK} strokeWidth={4} />
          {/* daun jendela kayu turun menutup (shut 0..1) */}
          <clipPath id={`cw${x}`}>
            <rect x={x} y={320} width={580} height={440} rx={28} />
          </clipPath>
          <g clipPath={`url(#cw${x})`}>
            <rect x={x} y={320 - 440 + 440 * shut} width={580} height={440} fill={tint("#9A6338", night ? 0.6 : 0)} stroke={INK} strokeWidth={6} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path key={i} d={`M${x},${320 - 440 + 440 * shut + 30 + i * 60} L${x + 580},${320 - 440 + 440 * shut + 30 + i * 60}`} stroke={INK} strokeWidth={4} opacity={0.5} />
            ))}
          </g>
          <rect x={x} y={320} width={580} height={440} rx={28} fill="none" stroke={INK} strokeWidth={9} />
          <path d={`M${x + 40},${720} L${x + 140},${560}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={(0.2 + 0.2 * (1 - lamp)) * (1 - shut)} />
        </g>
      ))}
      {[40, 1880].map((x) => (
        <circle key={x} cx={x} cy={910} r={12} fill="#E8B54F" stroke={INK} strokeWidth={4} />
      ))}
    </g>
  );
};

// ---------------- Set: lanskap perjalanan (kereta bergerak ke kanan, kamera ikut) ----------------
export const RunScape: React.FC<{
  readonly t: number;
  readonly night?: number; // 1 = malam, 0 = siang
  readonly speed: number; // px/dtk
  readonly lamp?: number;
  readonly k?: number;
  readonly cars?: number;
  readonly trainX?: number; // posisi layar ujung kiri gerbong pertama
  readonly city?: number; // 0..1 siluet kota (bergeser keluar kiri)
  readonly seed?: string;
  readonly railY?: number;
  readonly labels?: readonly string[];
}> = ({ t, night = 1, speed, lamp = 0, k = 0.62, cars = 3, trainX = 120, city = 0, seed = "run", railY = 720, labels }) => {
  const sh = night;
  const scroll = speed * t;
  const hillX = -((scroll * 0.25) % 900);
  const bushX = -((scroll * 0.9) % 640);
  return (
    <g>
      <StarsW t={t} op={night} seed={seed} y0={40} y1={420} />
      {night > 0.5 ? <Moon x={1730} y={300} r={46} /> : <circle cx={1730} cy={300} r={60} fill={toon.yellow} stroke={INK} strokeWidth={6} />}
      {/* bukit jauh (parallax lambat) */}
      {[-1, 0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${hillX + i * 900 - 100},${railY - 60} Q${hillX + i * 900 + 160},${railY - 300} ${hillX + i * 900 + 420},${railY - 120} Q${hillX + i * 900 + 620},${railY - 250} ${hillX + i * 900 + 900},${railY - 60} Z`}
          fill={interpolateColors(sh, [0, 1], ["#9FD39A", "#323C80"])}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      ))}
      {city > 0 ? (
        <g transform={`translate(${-scroll * 0.4} 0)`} opacity={city}>
          <CityLine y={railY - 40} color="#30357A" x0={-200} n={4} winColor="#252B6B" />
        </g>
      ) : null}
      <rect x={-800} y={railY - 64} width={3520} height={600} fill={interpolateColors(sh, [0, 1], ["#B9DE9A", "#2C356E"])} />
      <path d={`M-800,${railY - 62} L2720,${railY - 62}`} stroke={INK} strokeWidth={6} />
      <Rails y={railY} x0={-800} x1={2720} shade={sh} scroll={-scroll} />
      <Train x={trainX} railY={railY} k={k} t={t} lamp={lamp} shade={sh * 0.9} dist={scroll} speed={speed} labels={labels ?? Array.from({ length: cars }, () => "")} />
      <rect x={-800} y={railY + 30} width={3520} height={600} fill={interpolateColors(sh, [0, 1], ["#A4D08A", "#262E63"])} />
      {[0, 1, 2, 3, 4].map((i) => {
        const bx = bushX + i * 640 - 200;
        return <path key={i} d={`M${bx},${railY + 120} q40,-80 90,-40 q40,-70 92,0 q40,-14 54,40 Z`} fill={interpolateColors(sh, [0, 1], ["#6FB667", "#323C80"])} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
      })}
    </g>
  );
};

// ---------------- Set: bengkel Manggarai (siang) ----------------
export const Workshop: React.FC<{ readonly t: number; readonly children?: React.ReactNode; readonly labels?: readonly string[]; readonly cars?: number; readonly k?: number; readonly trainX?: number }> = ({ t, children, labels, cars = 3, k = 0.78, trainX = 140 }) => (
  <g>
    {/* dinding papan, jendela tinggi, rangka atap */}
    <rect x={-900} y={-400} width={3720} height={1900} fill="#EBD7AE" />
    {Array.from({ length: 17 }, (_, i) => (
      <path key={i} d={`M${i * 125 - 60},80 L${i * 125 - 60},700`} stroke="#D6BD8C" strokeWidth={6} />
    ))}
    {[260, 760, 1260, 1760].map((x) => (
      <g key={x}>
        <rect x={x - 120} y={300} width={240} height={170} rx={16} fill="#CFE6F7" stroke={INK} strokeWidth={6} />
        <path d={`M${x},300 L${x},470 M${x - 120},385 L${x + 120},385`} stroke={INK} strokeWidth={5} />
        <path d={`M${x - 110},480 L${x - 220},720 L${x + 220},720 L${x + 110},480 Z`} fill="#FFF6D8" opacity={0.3} />
      </g>
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${i * 400 - 200},60 L${i * 400},4 L${i * 400 + 200},60`} fill="none" stroke="#9A6338" strokeWidth={14} />
    ))}
    <path d="M-900,60 L2820,60" stroke="#9A6338" strokeWidth={22} />
    <rect x={-900} y={700} width={3720} height={800} fill="#C8AE84" />
    <path d="M-900,702 L2820,702" stroke={INK} strokeWidth={6} />
    <Rails y={760} x0={-900} x1={2820} />
    <g transform={`translate(${trainX} ${760 - 228 * k}) scale(${k})`}>
      {(labels ?? Array.from({ length: cars }, () => "")).map((l, i) => (
        <g key={i} transform={`translate(${i * (COACH_W + 14)} 0)`}>
          <Coach lamp={0} glass="#CFE6F7" label={l} wheel={Math.sin(t * 0.5) * 4} />
        </g>
      ))}
    </g>
    {children}
  </g>
);

// Pekerja bengkel (topi pet, baju kerja) dengan gerak menggosok/memeriksa.
export const Worker: React.FC<{ readonly t: number; readonly x: number; readonly y: number; readonly s?: number; readonly coat?: string; readonly phase?: number; readonly flip?: boolean; readonly tool?: "rag" | "hammer" | "lamp" | "flag" | "none"; readonly walking?: boolean }> = ({
  t,
  x,
  y,
  s = 0.5,
  coat = "#5B8BD0",
  phase = 0,
  flip = false,
  tool = "rag",
  walking = false,
}) => {
  const rub = 130 + 22 * Math.sin(t * 6 + phase);
  const hold =
    tool === "rag" ? (
      <path d="M-6,-22 Q16,-30 30,-14 Q34,6 20,20 Q2,24 -8,8 Z" fill="#FFF2C9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    ) : tool === "hammer" ? (
      <g transform="rotate(-30)">
        <rect x={-5} y={-60} width={10} height={64} rx={4} fill="#9A6338" stroke={INK} strokeWidth={3.5} />
        <rect x={-22} y={-74} width={44} height={20} rx={5} fill="#8B91A3" stroke={INK} strokeWidth={3.5} />
      </g>
    ) : tool === "lamp" ? (
      <g>
        <path d="M0,0 L0,14" stroke={INK} strokeWidth={4} />
        <rect x={-14} y={14} width={28} height={34} rx={6} fill="#FFE08A" stroke={INK} strokeWidth={4} />
      </g>
    ) : tool === "flag" ? (
      <g>
        <rect x={-4} y={-90} width={8} height={100} rx={3} fill="#9A6338" stroke={INK} strokeWidth={3} />
        <path d="M4,-88 L60,-74 L4,-58 Z" fill={toon.yellow} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    ) : null;
  const armR = tool === "none" ? 8 : tool === "rag" ? rub : tool === "hammer" ? 110 + 30 * Math.max(0, Math.sin(t * 5 + phase)) : 60;
  return <Fig t={t} x={x} y={y} s={s} hat="pet" coat={coat} overall armR={armR} armL={10} phase={phase} flip={flip} holdR={hold} walking={walking} />;
};

// ---------------- Set: interior gerbong istimewa ----------------
export const Interior: React.FC<{ readonly t: number; readonly lamp?: number; readonly box?: number; readonly ice?: number; readonly dark?: number; readonly children?: React.ReactNode }> = ({ lamp = 1, box = 0, ice = 0, dark = 0, children }) => {
  const sh = dark;
  return (
    <g>
      <rect x={-900} y={-400} width={3720} height={1900} fill={tint("#F4E0B5", sh * 2)} />
      <rect x={-900} y={150} width={3720} height={28} fill={tint("#C98A52", sh * 2)} stroke={INK} strokeWidth={5} />
      <rect x={-900} y={560} width={3720} height={200} fill={tint("#C98A52", sh * 2)} />
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M${i * 180 - 100},560 L${i * 180 - 100},760`} stroke={tint("#9A6338", sh * 2)} strokeWidth={5} />
      ))}
      <path d="M-900,560 L2820,560" stroke={INK} strokeWidth={5} />
      {[300, 720].map((x) => (
        <g key={x}>
          <rect x={x - 130} y={210} width={260} height={190} rx={22} fill={dark > 0.5 ? "#1D2B5C" : "#BFDDFB"} stroke={INK} strokeWidth={6} />
          <path d={`M${x - 122},220 L${x - 66},220 Q${x - 86},305 ${x - 66},390 L${x - 122},390 Z`} fill={tint("#D6453D", sh * 2)} stroke={INK} strokeWidth={4.5} />
          <path d={`M${x + 122},220 L${x + 66},220 Q${x + 86},305 ${x + 66},390 L${x + 122},390 Z`} fill={tint("#D6453D", sh * 2)} stroke={INK} strokeWidth={4.5} />
        </g>
      ))}
      {/* tempat tidur */}
      <g>
        <rect x={60} y={470} width={400} height={150} rx={20} fill={tint("#FFFFFF", sh * 2)} stroke={INK} strokeWidth={6} />
        <rect x={60} y={550} width={400} height={90} rx={14} fill={tint("#4C9BEA", sh * 2)} stroke={INK} strokeWidth={6} />
        <rect x={80} y={488} width={120} height={56} rx={20} fill={tint("#FFF6E4", sh * 2)} stroke={INK} strokeWidth={5} />
        <rect x={46} y={420} width={30} height={240} rx={10} fill={tint("#9A6338", sh * 2)} stroke={INK} strokeWidth={5} />
      </g>
      {/* meja + kursi */}
      <g>
        <rect x={560} y={540} width={280} height={26} rx={10} fill={tint("#C98A52", sh * 2)} stroke={INK} strokeWidth={5} />
        <rect x={686} y={564} width={28} height={130} fill={tint("#9A6338", sh * 2)} stroke={INK} strokeWidth={5} />
        <rect x={640} y={690} width={120} height={18} rx={8} fill={tint("#9A6338", sh * 2)} stroke={INK} strokeWidth={5} />
        <path d="M600,500 L640,500 L636,540 L604,540 Z" fill={tint("#fff", sh * 2)} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <rect x={880} y={480} width={130} height={200} rx={30} fill={tint(GREEN, sh * 2)} stroke={INK} strokeWidth={6} />
        <rect x={870} y={600} width={150} height={70} rx={22} fill={tint("#3E8A64", sh * 2)} stroke={INK} strokeWidth={6} />
      </g>
      {/* kamar mandi dengan bak berendam (pintu terbuka) */}
      <g>
        <rect x={1080} y={200} width={330} height={500} rx={14} fill={tint("#E3F1F8", sh * 2)} stroke={INK} strokeWidth={6} />
        <path d="M1110,560 L1380,560 Q1380,660 1300,668 L1190,668 Q1110,660 1110,560 Z" fill="#fff" stroke={INK} strokeWidth={6} />
        <path d="M1120,580 L1370,580" stroke="#8CC7EE" strokeWidth={14} strokeLinecap="round" />
        <path d="M1350,500 L1350,470 Q1350,456 1336,456 L1316,456" fill="none" stroke="#8B91A3" strokeWidth={8} strokeLinecap="round" />
      </g>
      {/* kotak pendingin (box 0 = tertutup, 1 = terbuka) */}
      <g>
        <rect x={1500} y={260} width={360} height={440} rx={18} fill="#E6F6FF" stroke={INK} strokeWidth={7} />
        <clipPath id="iceBox">
          <rect x={1514} y={300} width={332} height={386} rx={12} />
        </clipPath>
        <g clipPath="url(#iceBox)">
          <rect x={1514} y={300} width={332} height={386} fill="#9AD4F5" opacity={0.5} />
          {ice > 0
            ? [
                [1590, 610, -4],
                [1720, 612, 5],
                [1655, 520, -8],
                [1590, 430, 6],
                [1735, 440, -5],
              ].map(([x, y, r], i) => <IceCube key={i} x={x} y={y + (1 - ice) * 30} s={1.05} rot={r} op={ice} />)
            : null}
          {/* pintu kotak (berengsel di kiri, membuka) */}
          <g transform={`translate(1514 300) scale(${1 - box * 0.92} 1)`}>
            <rect x={0} y={0} width={332} height={386} fill={tint("#7D859C", sh * 2)} stroke={INK} strokeWidth={6} />
            {[60, 110, 160].map((y) => (
              <path key={y} d={`M40,${y} L292,${y}`} stroke="#5A6176" strokeWidth={10} strokeLinecap="round" />
            ))}
            <circle cx={296} cy={220} r={14} fill="#E8B54F" stroke={INK} strokeWidth={4} />
          </g>
        </g>
        <rect x={1500} y={260} width={360} height={440} rx={18} fill="none" stroke={INK} strokeWidth={7} />
      </g>
      <rect x={-900} y={760} width={3720} height={740} fill={tint("#B24E2F", sh * 2)} />
      <path d="M-900,762 L2820,762" stroke={INK} strokeWidth={6} />
      {/* lampu dinding di antara jendela (draf 2: lampu gantung dihapus, kabelnya menabrak judul) */}
      <rect x={498} y={262} width={24} height={40} rx={6} fill="#9A6338" stroke={INK} strokeWidth={4} />
      <path d="M484,262 Q510,214 536,262 Z" fill="#E8B54F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={510} cy={272} r={10} fill={interpolateColors(lamp, [0, 1], ["#4B62A8", "#FFF7D1"])} stroke={INK} strokeWidth={4} />
      {lamp > 0 ? <circle cx={510} cy={262} r={44} fill="#FFF7D1" opacity={0.3 * lamp} /> : null}
      {children}
      {dark > 0 ? <rect x={-900} y={-400} width={3720} height={1900} fill="#0E1238" opacity={dark * 0.62} /> : null}
    </g>
  );
};

export const IceCube: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly rot?: number; readonly op?: number }> = ({ x, y, s, rot = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <rect x={-44} y={-40} width={88} height={80} rx={14} fill={ICE} stroke={INK} strokeWidth={5} />
    <path d="M-28,-22 L-8,-28" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <path d="M-30,-4 L-30,12" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    <path d="M12,30 L30,14" stroke={ICE_DARK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Wind: React.FC<{ readonly d: string; readonly t: number; readonly color: string; readonly w?: number; readonly phase?: number; readonly op?: number }> = ({ d, t, color, w = 10, phase = 0, op = 1 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="60 36" strokeDashoffset={-(t * 160 + phase * 40)} opacity={op} />
);

// ---------------- Set: stasiun (peron, atap, papan) ----------------
export const Station: React.FC<{ readonly t: number; readonly day: number; readonly name?: string; readonly trainX?: number; readonly dist?: number; readonly speed?: number; readonly children?: React.ReactNode; readonly lamp?: number; readonly crowd?: React.ReactNode }> = ({
  t,
  day,
  name,
  trainX,
  dist = 0,
  speed = 0,
  children,
  lamp = 0,
  crowd,
}) => {
  const sh = 1 - day;
  return (
    <g>
      <StarsW t={t} op={sh} seed={`st${name}`} y0={40} y1={300} />
      {/* bangunan stasiun */}
      <path d="M180,330 L280,230 L1640,230 L1740,330 Z" fill={tint("#D9663F", sh)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={220} y={326} width={1480} height={300} fill={tint("#FFF6E4", sh)} stroke={INK} strokeWidth={7} />
      {[340, 560, 1360, 1580].map((x) => (
        <path key={x} d={`M${x - 56},600 L${x - 56},470 Q${x - 56},410 ${x},410 Q${x + 56},410 ${x + 56},470 L${x + 56},600 Z`} fill={day > 0.4 ? "#BFDDFB" : "#FFE08A"} stroke={INK} strokeWidth={5.5} />
      ))}
      {name ? (
        <g>
          <rect x={760} y={360} width={400} height={86} rx={14} fill={tint(toon.blue, sh * 0.5)} stroke={INK} strokeWidth={6} />
          <text x={960} y={420} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={50} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" letterSpacing={2}>
            {name}
          </text>
        </g>
      ) : null}
      <rect x={-800} y={620} width={3520} height={880} fill={tint("#D9CDB6", sh)} />
      <Rails y={660} x0={-800} x1={2720} shade={sh} />
      {trainX !== undefined ? <Train x={trainX} railY={660} k={0.6} t={t} lamp={lamp} shade={sh * 0.8} dist={dist} speed={speed} labels={["", "", ""]} smoke={speed > 1} /> : null}
      <rect x={-800} y={690} width={3520} height={46} fill={tint("#C7C2B8", sh)} stroke={INK} strokeWidth={6} />
      <path d="M-800,740 L2720,740" stroke="#F2C14E" strokeWidth={8} strokeDasharray="40 24" />
      <rect x={-800} y={744} width={3520} height={756} fill={tint("#E7DFCF", sh)} />
      {crowd}
      {children}
    </g>
  );
};

// Bendera merah putih (tiang di x, dasar y).
export const Flag: React.FC<{ readonly x: number; readonly y: number; readonly h?: number; readonly t: number; readonly s?: number }> = ({ x, y, h = 260, t, s = 1 }) => {
  const w = (k: number) => 6 * Math.sin(t * 4 + k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-6} y={-h} width={12} height={h} rx={5} fill="#E7E9F2" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-h - 6} r={10} fill={toon.yellow} stroke={INK} strokeWidth={4} />
      <path d={`M6,${-h + 4} Q50,${-h + 4 + w(0)} 96,${-h + 4} Q140,${-h + 4 - w(1)} 180,${-h + 4} L180,${-h + 54} Q140,${-h + 54 - w(1)} 96,${-h + 54} Q50,${-h + 54 + w(0)} 6,${-h + 54} Z`} fill={toon.red} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M6,${-h + 54} Q50,${-h + 54 + w(0)} 96,${-h + 54} Q140,${-h + 54 - w(1)} 180,${-h + 54} L180,${-h + 104} Q140,${-h + 104 - w(1)} 96,${-h + 104} Q50,${-h + 104 + w(0)} 6,${-h + 104} Z`} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

// Gedung pemerintahan kolonial bergaya sederhana (tiang + atap segitiga). (x, y) = tengah dasar; w lebar.
export const Hall: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly color?: string; readonly roof?: string; readonly cols?: number; readonly shade?: number }> = ({ x, y, w = 620, color = "#FFF6E4", roof = "#D9663F", cols = 6, shade = 0 }) => {
  const h = w * 0.42;
  return (
    <g transform={`translate(${x - w / 2} ${y - h})`}>
      <path d={`M${-20},${h * 0.32} L${w / 2},${-h * 0.2} L${w + 20},${h * 0.32} Z`} fill={tint(roof, shade)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={0} y={h * 0.3} width={w} height={h * 0.7} fill={tint(color, shade)} stroke={INK} strokeWidth={7} />
      {Array.from({ length: cols }, (_, i) => {
        const cx = (w / (cols + 1)) * (i + 1);
        return <rect key={i} x={cx - 12} y={h * 0.38} width={24} height={h * 0.58} fill={tint("#FFFFFF", shade)} stroke={INK} strokeWidth={4.5} />;
      })}
      <rect x={w / 2 - 40} y={h * 0.62} width={80} height={h * 0.38} rx={8} fill={tint("#C98A52", shade)} stroke={INK} strokeWidth={5} />
      <rect x={-30} y={h - 14} width={w + 60} height={20} rx={4} fill={tint("#D8CFC0", shade)} stroke={INK} strokeWidth={5} />
    </g>
  );
};

// Kapal (ilustrasi) dengan papan label. (x, y) = garis air tengah.
export const Ship: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly label?: string; readonly t: number }> = ({ x, y, s = 1, label, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 5}) rotate(${Math.sin(t * 1.2) * 1.2}) scale(${s})`}>
    <path d="M-330,-70 L330,-70 L270,40 L-290,40 Z" fill="#5A6176" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-320,-50 L320,-50" stroke="#fff" strokeWidth={8} opacity={0.6} />
    <rect x={-170} y={-170} width={300} height={100} rx={10} fill="#E7E9F2" stroke={INK} strokeWidth={7} />
    {[-130, -70, -10, 50].map((wx) => (
      <circle key={wx} cx={wx + 20} cy={-120} r={16} fill="#BFDDFB" stroke={INK} strokeWidth={4.5} />
    ))}
    <rect x={150} y={-240} width={56} height={170} rx={8} fill="#D6453D" stroke={INK} strokeWidth={7} />
    <rect x={150} y={-250} width={56} height={30} rx={6} fill="#2B2D42" />
    {label ? (
      <g>
        <rect x={-300} y={-42} width={220} height={64} rx={12} fill="#FFFDF6" stroke={INK} strokeWidth={6} />
        <text x={-190} y={4} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={INK} letterSpacing={3}>
          {label}
        </text>
      </g>
    ) : null}
  </g>
);

// Laut + gelombang (untuk shot pelabuhan).
export const Sea: React.FC<{ readonly t: number; readonly y: number }> = ({ t, y }) => (
  <g>
    <rect x={-800} y={y} width={3520} height={700} fill="#8CC7EE" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${(i * 260 + t * 30) % 2100 - 100},${y + 50 + (i % 3) * 60} q30,-14 60,0 q30,14 60,0`} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
    ))}
  </g>
);

// Lembar kertas besar (HTML tidak dipakai: semua SVG). (x, y) = kiri-atas.
export const Paper: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly rot?: number; readonly children?: React.ReactNode; readonly color?: string }> = ({ x, y, w, h, rot = 0, children, color = "#FFFDF6" }) => (
  <g transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${rot}) translate(${-w / 2} ${-h / 2})`}>
    <rect x={8} y={14} width={w} height={h} rx={22} fill={INK} />
    <rect x={0} y={0} width={w} height={h} rx={22} fill={color} stroke={INK} strokeWidth={7} />
    {children}
  </g>
);

// Amplop bertanda RAHASIA.
export const Envelope: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly stamp?: number }> = ({ x, y, s = 1, stamp = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-110} width={340} height={220} rx={16} fill="#F6E7C4" stroke={INK} strokeWidth={7} />
    <path d="M-170,-104 L0,20 L170,-104" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform={`rotate(-12) scale(${0.6 + 0.4 * stamp})`} opacity={stamp}>
      <rect x={-130} y={34} width={260} height={64} rx={10} fill="none" stroke={toon.red} strokeWidth={7} />
      <text x={0} y={82} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={toon.red} letterSpacing={6}>
        RAHASIA
      </text>
    </g>
  </g>
);

// Tanda tanya besar (SVG).
export const QMark: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly color?: string; readonly rot?: number }> = ({ x, y, s = 1, color = toon.blue, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <text x={0} y={0} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={260} fill={color} stroke={INK} strokeWidth={18} paintOrder="stroke" dominantBaseline="middle">
      ?
    </text>
  </g>
);

// Rumah Pegangsaan tampak dalam: ruang tamu dengan meja bundar dan para pemimpin (tanpa wajah).
export const LivingRoom: React.FC<{ readonly t: number; readonly night?: boolean; readonly children?: React.ReactNode; readonly lampGlow?: number }> = ({ t, night = false, children, lampGlow = 1 }) => {
  const sh = night ? 0.7 : 0;
  return (
    <g>
      <rect x={-900} y={-400} width={3720} height={1900} fill={tint("#FBE6C2", sh)} />
      <rect x={-900} y={560} width={3720} height={30} fill={tint("#C98A52", sh)} stroke={INK} strokeWidth={5} />
      {[360, 1560].map((x) => (
        <g key={x}>
          <rect x={x - 150} y={250} width={300} height={220} rx={16} fill={night ? "#28306E" : "#BFDDFB"} stroke={INK} strokeWidth={7} />
          <path d={`M${x},250 L${x},470 M${x - 150},360 L${x + 150},360`} stroke={INK} strokeWidth={5} />
          {night ? <StarsW t={t} seed={`lr${x}`} x0={x - 140} x1={x + 140} y0={265} y1={460} n={5} /> : null}
        </g>
      ))}
      {/* lukisan/peta di dinding */}
      <rect x={810} y={240} width={300} height={150} rx={10} fill={tint("#C98A52", sh)} stroke={INK} strokeWidth={7} />
      <rect x={826} y={256} width={268} height={118} rx={6} fill={tint("#D6E7B0", sh)} stroke={INK} strokeWidth={4} />
      <path d="M842,340 Q900,306 960,326 Q1020,346 1078,316" fill="none" stroke={tint("#8FD18A", sh)} strokeWidth={28} strokeLinecap="round" />
      <rect x={-900} y={590} width={3720} height={910} fill={tint("#B9864F", sh)} />
      <path d="M-900,592 L2820,592" stroke={INK} strokeWidth={6} />
      {/* lampu dinding hangat (draf 2: lampu gantung dihapus, menabrak judul) */}
      {[620, 1300].map((x) => (
        <g key={x}>
          <circle cx={x} cy={300} r={64} fill="#FFF7D1" opacity={0.25 * lampGlow} />
          <rect x={x - 10} y={300} width={20} height={36} rx={6} fill="#9A6338" stroke={INK} strokeWidth={4} />
          <path d={`M${x - 30},302 Q${x},254 ${x + 30},302 Z`} fill="#E8B54F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={x} cy={308} r={11} fill="#FFF7D1" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      {children}
    </g>
  );
};

// Meja bundar (tampak samping), dasar di y.
export const RoundTable: React.FC<{ readonly x: number; readonly y: number; readonly w?: number; readonly sh?: number; readonly children?: React.ReactNode }> = ({ x, y, w = 560, sh = 0, children }) => (
  <g>
    <rect x={x - 22} y={y - 150} width={44} height={150} fill={tint("#9A6338", sh)} stroke={INK} strokeWidth={5} />
    <rect x={x - 90} y={y - 14} width={180} height={18} rx={8} fill={tint("#9A6338", sh)} stroke={INK} strokeWidth={5} />
    <ellipse cx={x} cy={y - 156} rx={w / 2} ry={34} fill={tint("#C98A52", sh)} stroke={INK} strokeWidth={6} />
    {children}
  </g>
);

export const fade = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], clamp);
