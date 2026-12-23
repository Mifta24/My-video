import type React from "react";
import { toon } from "../../suhuf-bakteri/theme";
import { INK, tint } from "./kit";

// Tokoh mainan #04 (gaya figur mainan / peg doll): kepala bulat besar, badan kapsul, kaki pendek.
// Pelajaran dari Pulau Run: TANGAN = bola bulat sederhana yang konsisten (sengaja, bukan jari),
// lengan = kapsul lurus dari bahu; tidak ada pose memeluk/menggenggam rumit.
// Tokoh sejarah hanya dikenali dari atribut (peci; kacamata bundar), wajah mainan generik (titik mata, senyum).
// viewBox 200 x 340, telapak kaki di y 340, pusat x 100.

export type Hat = "peci" | "pet" | "blangkon" | "hair" | "kid" | "kidLong";
export type DollMood = "happy" | "smile" | "oh" | "hot" | "cool" | "none";

export const DOLL_W = 200;
export const DOLL_H = 340;
const SHOULDER_L: [number, number] = [56, 170];
const SHOULDER_R: [number, number] = [144, 170];
const ARM_LEN = 70;

export const handPos = (side: "l" | "r", angle: number): [number, number] => {
  const a = (angle * Math.PI) / 180;
  const s = side === "l" ? SHOULDER_L : SHOULDER_R;
  const dir = side === "l" ? -1 : 1;
  return [s[0] + dir * Math.sin(a) * ARM_LEN, s[1] + Math.cos(a) * ARM_LEN];
};

const ArmG: React.FC<{ readonly side: "l" | "r"; readonly angle: number; readonly sleeve: string; readonly skin: string }> = ({ side, angle, sleeve, skin }) => {
  const s = side === "l" ? SHOULDER_L : SHOULDER_R;
  const h = handPos(side, angle);
  return (
    <g>
      <line x1={s[0]} y1={s[1]} x2={h[0]} y2={h[1]} stroke={INK} strokeWidth={38} strokeLinecap="round" />
      <line x1={s[0]} y1={s[1]} x2={h[0]} y2={h[1]} stroke={sleeve} strokeWidth={26} strokeLinecap="round" />
      <circle cx={h[0]} cy={h[1]} r={18} fill={skin} stroke={INK} strokeWidth={5} />
      <ellipse cx={h[0] - 5} cy={h[1] - 6} rx={5} ry={3.5} fill="#fff" opacity={0.55} />
    </g>
  );
};

export const PegDoll: React.FC<{
  readonly t: number;
  readonly hat: Hat;
  readonly coat: string;
  readonly pants?: string;
  readonly glasses?: boolean;
  readonly batik?: boolean; // bawahan jarik batik (busana Jawa)
  readonly beskap?: boolean; // kancing samping (busana Jawa)
  readonly overall?: boolean; // baju kerja (tali + saku dada)
  readonly armL?: number;
  readonly armR?: number;
  readonly mood?: DollMood;
  readonly phase?: number;
  readonly shade?: number;
  readonly silhouette?: string; // isi satu warna, tanpa wajah (rombongan di belakang)
  readonly holdR?: React.ReactNode; // digambar di tangan kanan (koordinat lokal: (0,0) = pusat tangan)
  readonly holdL?: React.ReactNode;
  readonly hairWave?: number; // 0..1 rambut berkibar (S-09)
  readonly hairColor?: string;
  readonly skin?: string;
}> = ({
  t,
  hat,
  coat,
  pants = "#3B4A78",
  glasses = false,
  batik = false,
  beskap = false,
  overall = false,
  armL = 8,
  armR = 8,
  mood = "smile",
  phase = 0,
  shade = 0,
  silhouette,
  holdR,
  holdL,
  hairWave = 0,
  hairColor = "#2E2A33",
  skin = toon.skin,
}) => {
  const sil = silhouette;
  const c = (x: string) => (sil ? sil : tint(x, shade));
  const sk = c(skin);
  const blink = (t * 0.8 + phase) % 3.1 > 3.0 ? 0.15 : 1;
  const hl = handPos("l", armL);
  const hr = handPos("r", armR);
  const hairC = c(hairColor);
  return (
    <svg width={DOLL_W} height={DOLL_H} viewBox={`0 0 ${DOLL_W} ${DOLL_H}`} style={{ overflow: "visible", display: "block" }}>
      {/* kaki + sepatu */}
      {batik ? (
        <>
          <ellipse cx={78} cy={334} rx={22} ry={9} fill={c("#3A2A22")} stroke={INK} strokeWidth={4} />
          <ellipse cx={122} cy={334} rx={22} ry={9} fill={c("#3A2A22")} stroke={INK} strokeWidth={4} />
        </>
      ) : (
        <>
          <rect x={64} y={280} width={30} height={50} rx={12} fill={c(pants)} stroke={INK} strokeWidth={5} />
          <rect x={106} y={280} width={30} height={50} rx={12} fill={c(pants)} stroke={INK} strokeWidth={5} />
          <ellipse cx={76} cy={332} rx={22} ry={10} fill={c("#2B2D42")} stroke={INK} strokeWidth={4} />
          <ellipse cx={124} cy={332} rx={22} ry={10} fill={c("#2B2D42")} stroke={INK} strokeWidth={4} />
        </>
      )}
      {/* lengan di belakang badan */}
      <ArmG side="l" angle={armL} sleeve={c(coat)} skin={sk} />
      <ArmG side="r" angle={armR} sleeve={c(coat)} skin={sk} />
      {/* badan */}
      <path d="M50,172 Q50,148 76,146 L124,146 Q150,148 150,172 L156,282 Q156,294 144,294 L56,294 Q44,294 44,282 Z" fill={c(coat)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {batik ? (
        <g>
          <path d="M48,240 L152,240 L158,326 Q158,332 150,332 L50,332 Q42,332 42,326 Z" fill={c("#8A5A33")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {sil
            ? null
            : [0, 1, 2].map((r) =>
                [0, 1, 2, 3].map((k) => (
                  <path key={`${r}-${k}`} d={`M${58 + k * 26 + (r % 2) * 13},${256 + r * 24} q6,-8 12,0 q-6,8 -12,0 Z`} fill={tint("#F1D29A", shade)} opacity={0.9} />
                )),
              )}
          <path d="M120,240 L132,332" stroke={INK} strokeWidth={4} opacity={0.7} />
          <path d="M48,240 L152,240" stroke={INK} strokeWidth={6} />
        </g>
      ) : null}
      {sil ? null : (
        <g>
          {overall ? (
            <>
              <path d="M70,150 L80,214 L120,214 L130,150" fill="none" stroke={tint("#22477F", shade)} strokeWidth={8} strokeLinejoin="round" />
              <rect x={80} y={190} width={40} height={34} rx={6} fill={tint("#3E6DB5", shade)} stroke={INK} strokeWidth={4} />
            </>
          ) : beskap ? (
            <>
              <path d="M82,148 Q100,166 118,148" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
              {[178, 200, 222].map((y) => (
                <circle key={y} cx={128} cy={y} r={4.5} fill={tint(toon.yellow, shade)} stroke={INK} strokeWidth={2} />
              ))}
              <path d="M100,160 Q114,196 124,236" fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
            </>
          ) : (
            <>
              {/* kerah + kancing jas */}
              <path d="M80,147 L100,170 L120,147" fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
              {[186, 212, 238, 264].map((y) => (
                <circle key={y} cx={100} cy={y} r={4.5} fill={tint("#C9A35B", shade)} stroke={INK} strokeWidth={2} />
              ))}
              <rect x={62} y={190} width={26} height={18} rx={4} fill="none" stroke={INK} strokeWidth={3.5} opacity={0.55} />
              <rect x={112} y={190} width={26} height={18} rx={4} fill="none" stroke={INK} strokeWidth={3.5} opacity={0.55} />
            </>
          )}
          <path d="M60,168 Q58,226 62,280" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.3} />
        </g>
      )}
      {/* kepala */}
      <g>
        {hat === "kidLong" || hat === "hair" ? null : null}
        <circle cx={100} cy={88} r={58} fill={sk} stroke={INK} strokeWidth={6} />
        <circle cx={42} cy={94} r={10} fill={sk} stroke={INK} strokeWidth={4.5} />
        <circle cx={158} cy={94} r={10} fill={sk} stroke={INK} strokeWidth={4.5} />
        {/* penutup kepala / rambut */}
        {hat === "peci" ? (
          <g>
            <path d="M46,66 Q46,52 52,30 Q100,16 148,30 Q154,52 154,66 Q100,56 46,66 Z" fill={c("#1E1E26")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {sil ? null : <path d="M58,36 Q100,26 142,36" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.35} />}
          </g>
        ) : null}
        {hat === "pet" ? (
          <g>
            <path d="M44,64 Q44,26 100,24 Q152,26 156,58 Q100,52 44,64 Z" fill={c("#5B4636")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M120,58 Q170,52 186,66 Q160,74 124,68 Z" fill={c("#4A382B")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={100} cy={26} r={6} fill={c("#4A382B")} stroke={INK} strokeWidth={3} />
          </g>
        ) : null}
        {hat === "blangkon" ? (
          <g>
            {/* mondolan (tonjolan belakang) mengintip di sisi kiri */}
            <ellipse cx={42} cy={64} rx={18} ry={14} fill={c("#3D2A20")} stroke={INK} strokeWidth={4.5} />
            <path d="M44,74 Q42,30 100,26 Q158,30 156,74 Q100,60 44,74 Z" fill={c("#5A3A26")} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {sil ? null : (
              <>
                <path d="M50,62 Q100,48 150,62" fill="none" stroke={tint("#E2B66A", shade)} strokeWidth={5} strokeLinecap="round" />
                {[70, 100, 130].map((x) => (
                  <circle key={x} cx={x} cy={40} r={4} fill={tint("#E2B66A", shade)} />
                ))}
              </>
            )}
          </g>
        ) : null}
        {hat === "hair" ? (
          <g transform={`rotate(${hairWave * 6 * Math.sin(t * 14)} 100 60)`}>
            <path d="M42,80 Q36,30 96,28 Q160,26 158,80 Q150,54 120,50 Q96,62 56,56 Q46,64 42,80 Z" fill={hairC} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M96,30 Q104,46 120,50" fill="none" stroke={INK} strokeWidth={3.5} opacity={0.6} />
          </g>
        ) : null}
        {hat === "kid" || hat === "kidLong" ? (
          <g>
            {hat === "kidLong" ? <path d="M44,80 Q34,140 58,150 L66,110 Z M156,80 Q166,140 142,150 L134,110 Z" fill={hairC} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /> : null}
            <path d="M42,82 Q36,28 100,28 Q164,28 158,82 Q140,58 100,60 Q60,58 42,82 Z" fill={hairC} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        ) : null}
        {/* rambut berkibar (helai di sisi kiri, tertiup angin dari kiri ke kanan) */}
        {hairWave > 0 && !sil ? (
          <g>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M${150 + i * 2},${40 + i * 14} q${18 + 8 * Math.sin(t * 16 + i)},${-6 + 6 * Math.sin(t * 13 + i * 2)} ${34 + 6 * Math.sin(t * 11 + i)},${4 * Math.sin(t * 15 + i)}`}
                fill="none"
                stroke={hairC}
                strokeWidth={9}
                strokeLinecap="round"
                opacity={hairWave}
              />
            ))}
          </g>
        ) : null}
        {/* wajah mainan */}
        {sil || mood === "none" ? null : (
          <g>
            <ellipse cx={72} cy={110} rx={9} ry={6} fill="#FF8FA3" opacity={0.5} />
            <ellipse cx={128} cy={110} rx={9} ry={6} fill="#FF8FA3" opacity={0.5} />
            {mood === "cool" ? (
              <>
                <path d="M72,92 Q80,84 88,92" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
                <path d="M112,92 Q120,84 128,92" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={80} cy={92} rx={6.5} ry={8.5 * blink} fill={INK} />
                <ellipse cx={120} cy={92} rx={6.5} ry={8.5 * blink} fill={INK} />
                {blink > 0.5 ? (
                  <>
                    <circle cx={82} cy={89} r={2.2} fill="#fff" />
                    <circle cx={122} cy={89} r={2.2} fill="#fff" />
                  </>
                ) : null}
              </>
            )}
            {glasses ? (
              <g fill="none" stroke={INK} strokeWidth={4.5}>
                <circle cx={80} cy={92} r={17} fill="#fff" fillOpacity={0.18} />
                <circle cx={120} cy={92} r={17} fill="#fff" fillOpacity={0.18} />
                <path d="M97,90 Q100,86 103,90" />
                <path d="M63,90 L46,86 M137,90 L154,86" />
              </g>
            ) : null}
            {mood === "happy" || mood === "cool" ? <path d="M84,116 Q100,132 116,116" fill="#7A2E2E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /> : null}
            {mood === "smile" ? <path d="M86,118 Q100,128 114,118" fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /> : null}
            {mood === "oh" || mood === "hot" ? <ellipse cx={100} cy={121} rx={6} ry={7.5} fill="#7A2E2E" stroke={INK} strokeWidth={3.5} /> : null}
            {mood === "hot" ? <path d="M150,52 Q160,66 156,74 Q148,80 144,70 Q144,62 150,52 Z" fill="#8FD0FF" stroke={INK} strokeWidth={3} /> : null}
          </g>
        )}
      </g>
      {/* benda di tangan */}
      {holdR ? <g transform={`translate(${hr[0]} ${hr[1]})`}>{holdR}</g> : null}
      {holdL ? <g transform={`translate(${hl[0]} ${hl[1]})`}>{holdL}</g> : null}
    </svg>
  );
};

// Penempatan tokoh: (x, y) = titik tengah telapak kaki di layar; s = skala.
export const DollAt: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly op?: number; readonly rot?: number; readonly children: React.ReactNode }> = ({ x, y, s, op = 1, rot = 0, children }) => (
  <div
    style={{
      position: "absolute",
      left: x - (DOLL_W * s) / 2,
      top: y - DOLL_H * s,
      width: DOLL_W * s,
      height: DOLL_H * s,
      opacity: op,
      transform: `rotate(${rot}deg)`,
      transformOrigin: "50% 100%",
    }}
  >
    <div style={{ transform: `scale(${s})`, transformOrigin: "0 0", width: DOLL_W, height: DOLL_H }}>{children}</div>
  </div>
);

// Langkah mainan: memantul kecil + bergoyang.
export const walkBob = (t: number, moving: boolean) => (moving ? -Math.abs(Math.sin(t * 9)) * 10 : 0);
export const walkRot = (t: number, moving: boolean) => (moving ? Math.sin(t * 9) * 4 : 0);

// ---------------- Benda kecil ----------------
export const Rag: React.FC = () => <path d="M-6,-22 Q16,-30 30,-14 Q34,6 20,20 Q2,24 -8,8 Z" fill="#FFF2C9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;

export const HandFan: React.FC<{ readonly rot?: number }> = ({ rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <path d="M0,0 L-34,-58 Q0,-78 34,-58 Z" fill="#FFB25E" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {[-22, -8, 8, 22].map((x) => (
      <line key={x} x1={0} y1={0} x2={x} y2={-64} stroke={INK} strokeWidth={2.5} opacity={0.6} />
    ))}
  </g>
);

export const Camera: React.FC<{ readonly flash?: number }> = ({ flash = 0 }) => (
  <g transform="translate(-6 -40)">
    {flash > 0 ? <circle cx={20} cy={8} r={30 + 40 * flash} fill="#FFF6B0" opacity={0.7 * (1 - flash)} /> : null}
    <rect x={-26} y={-8} width={56} height={38} rx={8} fill="#3B4A78" stroke={INK} strokeWidth={4} />
    <rect x={-14} y={-16} width={20} height={10} rx={3} fill="#3B4A78" stroke={INK} strokeWidth={3.5} />
    <circle cx={4} cy={11} r={11} fill="#BFDDFB" stroke={INK} strokeWidth={4} />
    <circle cx={22} cy={0} r={3.5} fill={toon.yellow} />
  </g>
);
