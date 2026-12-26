import type React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { SuhufLogo } from "../../brand/SuhufLogo";
import { appear, pop, Sparkle, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { arrive, Coach, COACH_W, CREAM, DateCalendar, GREEN, Rails, Train } from "../shorts/kit";
import { JAVA_D, JKT, MAPL, YOG } from "./javaL";
import { Big, Canvas, Chip, clamp, DrawArrow, ease, Fig, INK, lerp, NameTag, QuoteCard, Shots, Sky, Tick, toon, type V } from "./kitL";
import {
  BackYard,
  Cam,
  CityLine,
  COAT_HT,
  COAT_SK,
  CoachWall,
  Crowd,
  Envelope,
  fade,
  Flag,
  Hall,
  IceCube,
  Interior,
  LivingRoom,
  Paper,
  QMark,
  RoundTable,
  RunScape,
  RY,
  Sea,
  Ship,
  SIL,
  StarsW,
  Worker,
  Workshop,
} from "./sets";
import { ce, cs, cue } from "./timing";

// Long #04 bagian A: V3-01..V3-08 (k01..k08). Titik potong shot = awal klip VO (detik adegan).
export const NIGHT_TOP = "#222B72";
export const NIGHT_BOTTOM = "#5E5FB8";
const DAY_TOP = "#FFF4DE";
const DAY_BOTTOM = "#FFE2B0";
const cut = (id: string, n: number, d = 0.12) => cs(id, n) - d;

// ---------- Peta Jawa (SKEMA) ----------
export const JavaMap: React.FC<{ readonly t: number; readonly children?: React.ReactNode; readonly dim?: number }> = ({ t, children, dim = 0 }) => (
  <g>
    <clipPath id="javaL">
      <rect x={MAPL.x0} y={MAPL.y0} width={MAPL.x1 - MAPL.x0} height={MAPL.y1 - MAPL.y0} rx={44} />
    </clipPath>
    <g clipPath="url(#javaL)">
      <rect x={MAPL.x0} y={MAPL.y0} width={MAPL.x1 - MAPL.x0} height={MAPL.y1 - MAPL.y0} fill="#8CC7EE" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${260 + i * 250 + Math.sin(t + i) * 8},${330 + (i % 2) * 480} q24,-12 48,0 q24,12 48,0`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      ))}
      <path d={JAVA_D} fill="#8FD18A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {dim > 0 ? <rect x={MAPL.x0} y={MAPL.y0} width={MAPL.x1 - MAPL.x0} height={MAPL.y1 - MAPL.y0} fill="#fff" opacity={dim} /> : null}
    </g>
    <rect x={MAPL.x0} y={MAPL.y0} width={MAPL.x1 - MAPL.x0} height={MAPL.y1 - MAPL.y0} rx={44} fill="none" stroke={INK} strokeWidth={8} />
    <text x={MAPL.x1 - 40} y={MAPL.y1 - 30} textAnchor="end" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill="#1F4E7A">
      Pulau Jawa
    </text>
    {children}
  </g>
);

export const CityDot: React.FC<{ readonly p: readonly [number, number]; readonly label: string; readonly op?: number; readonly below?: boolean; readonly big?: boolean }> = ({ p, label, op = 1, below = false, big = false }) => {
  if (op <= 0) {
    return null;
  }
  const size = big ? 48 : 42;
  const w = label.length * size * 0.56 + 40;
  const ly = below ? p[1] + 34 : p[1] - 34 - size - 14;
  return (
    <g opacity={op}>
      <circle cx={p[0]} cy={p[1]} r={big ? 16 : 13} fill="#fff" stroke={INK} strokeWidth={5} />
      <rect x={p[0] - w / 2} y={ly} width={w} height={size + 14} rx={(size + 14) / 2} fill="#FFFDF6" stroke={INK} strokeWidth={4} />
      <text x={p[0]} y={ly + size} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={size} fill={INK}>
        {label}
      </text>
    </g>
  );
};

// Rute lengkung SKEMA antar dua titik, p = 0..1 digambar.
export const routePt = (a: readonly [number, number], b: readonly [number, number], p: number, bend = -40): [number, number] => {
  const c: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
  const q = 1 - p;
  return [q * q * a[0] + 2 * q * p * c[0] + p * p * b[0], q * q * a[1] + 2 * q * p * c[1] + p * p * b[1]];
};
export const Route: React.FC<{ readonly a: readonly [number, number]; readonly b: readonly [number, number]; readonly p: number; readonly bend?: number; readonly color?: string }> = ({ a, b, p, bend = -40, color = toon.orangeDark }) => {
  const N = 16;
  return (
    <g>
      {Array.from({ length: N }, (_, i) => {
        const s = i / N;
        if (s > p) {
          return null;
        }
        const p0 = routePt(a, b, s, bend);
        const p1 = routePt(a, b, Math.min((i + 0.5) / N, p), bend);
        return <line key={i} x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={color} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const MiniTrain: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-74} y={-26} width={70} height={36} rx={8} fill={GREEN} stroke={INK} strokeWidth={4.5} />
    {[-62, -42, -22].map((wx) => (
      <rect key={wx} x={wx} y={-18} width={14} height={14} rx={3} fill="#1D2B5C" stroke={INK} strokeWidth={2.5} />
    ))}
    <rect x={0} y={-30} width={50} height={40} rx={8} fill="#26553F" stroke={INK} strokeWidth={4.5} />
    <rect x={30} y={-44} width={12} height={18} rx={3} fill="#2E3247" stroke={INK} strokeWidth={3.5} />
    <rect x={-74} y={-26} width={70} height={8} rx={4} fill={CREAM} opacity={0.9} />
    {[-58, -22, 12, 38].map((wx) => (
      <circle key={wx} cx={wx} cy={14} r={8} fill="#D6453D" stroke={INK} strokeWidth={3.5} />
    ))}
  </g>
);

// Buku terbuka (memoar). (x, y) = tengah punggung buku.
export const Book: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly flip?: number; readonly title?: string }> = ({ x, y, s = 1, flip = 0, title }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-420,-230 Q-200,-270 0,-220 L0,230 Q-200,190 -420,230 Z" fill="#FFFDF6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M420,-230 Q200,-270 0,-220 L0,230 Q200,190 420,230 Z" fill="#FFFDF6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-150, -100, -50, 0, 50, 100, 150].map((ly) => (
      <g key={ly}>
        <path d={`M-370,${ly} Q-200,${ly - 20} -50,${ly}`} stroke="#C9CED8" strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d={`M50,${ly} Q200,${ly - 20} 370,${ly}`} stroke="#C9CED8" strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
    ))}
    {flip > 0 && flip < 1 ? <path d={`M0,-220 Q${200 - 400 * flip},-260 ${420 - 840 * flip},-230 L${420 - 840 * flip},230 Q${200 - 400 * flip},190 0,230 Z`} fill="#F3EBD8" stroke={INK} strokeWidth={6} /> : null}
    {title ? (
      <text x={-210} y={-180} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={toon.orangeDark}>
        {title}
      </text>
    ) : null}
  </g>
);

// Koper + kotak perhiasan (simbol harta benda).
export const Suitcase: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly color?: string }> = ({ x, y, s = 1, color = "#B5683F" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40,-150 L-40,-176 Q-40,-190 -26,-190 L26,-190 Q40,-190 40,-176 L40,-150" fill="none" stroke={INK} strokeWidth={10} />
    <rect x={-130} y={-150} width={260} height={150} rx={18} fill={color} stroke={INK} strokeWidth={7} />
    <path d="M-130,-96 L130,-96" stroke={INK} strokeWidth={5} opacity={0.6} />
    {[-80, 80].map((bx) => (
      <rect key={bx} x={bx - 14} y={-110} width={28} height={28} rx={5} fill="#E8B54F" stroke={INK} strokeWidth={4} />
    ))}
  </g>
);
export const Jewel: React.FC<{ readonly x: number; readonly y: number; readonly s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-70} width={160} height={70} rx={10} fill="#7A3E8E" stroke={INK} strokeWidth={6} />
    <path d="M-80,-70 L-60,-120 L60,-120 L80,-70 Z" fill="#94509F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={-30} cy={-130} r={16} fill={toon.yellow} stroke={INK} strokeWidth={4} />
    <circle cx={8} cy={-140} r={12} fill="#BFE8FF" stroke={INK} strokeWidth={4} />
    <circle cx={40} cy={-128} r={14} fill={toon.yellow} stroke={INK} strokeWidth={4} />
  </g>
);

// Mahkota sederhana (lambang kekuasaan kolonial, generik).
export const Crown: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly op?: number }> = ({ x, y, s = 1, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M-80,40 L-90,-40 L-45,0 L0,-60 L45,0 L90,-40 L80,40 Z" fill="#E8B54F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-84} y={36} width={168} height={22} rx={6} fill="#C9962E" stroke={INK} strokeWidth={6} />
    {[-90, 0, 90].map((cx, i) => (
      <circle key={cx} cx={cx} cy={i === 1 ? -66 : -46} r={10} fill={toon.red} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

// Garis waktu dua tanggal.
export const Timeline: React.FC<{ readonly t: number }> = ({ t }) => {
  const p = ease(t, 0.3, 1.6);
  const x0 = 380;
  const x1 = 1540;
  return (
    <g>
      <rect x={x0} y={560} width={x1 - x0} height={22} rx={11} fill="#E7E9F2" stroke={INK} strokeWidth={5} />
      <rect x={x0} y={560} width={(x1 - x0) * p} height={22} rx={11} fill={toon.red} stroke={INK} strokeWidth={5} />
      {[x0, x1].map((x, i) => (
        <g key={x} opacity={i === 0 ? 1 : fade(t, 1.6, 1.9)}>
          <circle cx={x} cy={571} r={26} fill="#fff" stroke={INK} strokeWidth={6} />
          <rect x={x - 190} y={410} width={380} height={96} rx={20} fill="#FFFDF6" stroke={INK} strokeWidth={6} />
          <text x={x} y={474} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={48} fill={INK}>
            {i === 0 ? "17 Agustus 1945" : "3 Januari 1946"}
          </text>
          <text x={x} y={650} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={42} fill={toon.inkSoft}>
            {i === 0 ? "Proklamasi" : "malam keberangkatan"}
          </text>
        </g>
      ))}
      <g opacity={fade(t, 1.9, 2.2)}>
        <rect x={760} y={690} width={400} height={78} rx={39} fill={toon.yellow} stroke={INK} strokeWidth={6} />
        <text x={960} y={743} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={INK}>
          belum genap 5 bulan
        </text>
      </g>
    </g>
  );
};

// ======================= V3-01 Pembuka =======================
const K01: React.FC<V> = ({ t }) => {
  const id = "k01";
  const cuts = [cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 7), cut(id, 8), cut(id, 9), cut(id, 11), cut(id, 13)];
  return (
    <Shots
      t={t}
      cuts={cuts}
      shots={[
        // 1. senja -> malam, kalender
        (lt) => {
          const dusk = interpolate(lt, [0.2, 2.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          return (
            <>
              <Sky top={interpolateColors(dusk, [0, 1], ["#F49A68", NIGHT_TOP])} bottom={interpolateColors(dusk, [0, 1], ["#FFD9A3", NIGHT_BOTTOM])} />
              <Canvas>
                <StarsW t={lt} op={fade(dusk, 0.4, 1)} seed="k01a" y0={60} y1={560} />
                <circle cx={1500} cy={lerp(520, 760, dusk)} r={110} fill="#FFB347" opacity={1 - dusk * 0.9} />
                <CityLine y={800} color={interpolateColors(dusk, [0, 1], ["#C9775A", "#3A3F8A"])} x0={-120} n={8} winColor={interpolateColors(dusk, [0, 1], ["#C9775A", "#FFD45E"])} />
                <rect x={-800} y={796} width={3520} height={704} fill={interpolateColors(dusk, [0, 1], ["#B5684F", "#30357A"])} />
              </Canvas>
              <div style={{ position: "absolute", left: 800, top: 300, transform: `scale(${pop(lt, 0.15, 0.6)}) rotate(${-3 + Math.sin(lt * 2) * 1.5}deg)`, transformOrigin: "50% 60%" }}>
                <DateCalendar w={320} t={lt} flipAt={0.45} day="3" month="JANUARI" year="1946" />
              </div>
              <Big text="3 JANUARI 1946" t={lt} at={0.2} />
            </>
          );
        },
        // 2. kereta berhenti, bukan di stasiun
        (lt) => {
          const tr = arrive(lt, 0, 2.2, -1700, 120);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <BackYard t={lt} house={false} train={{ x: tr.x, lamp: 1, dist: tr.dist, speed: tr.speed, cars: 3, k: 0.72 }} seed="k01b" />
              </Canvas>
              <Chip raw text="bukan di stasiun" t={lt} at={1.6} cx={960} y={330} size={44} dark />
              <Big text="KERETA RAHASIA" t={lt} at={0.15} />
            </>
          );
        },
        // 3. berhenti di belakang rumah Presiden
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1 + 0.012 * lt} x={960} y={600}>
                <BackYard t={lt} train={{ x: -160, lamp: 1, cars: 3, k: 0.8 }} houseX={640} seed="k01c" />
              </Cam>
            </Canvas>
            <Chip text="Rumah Presiden Soekarno" t={lt} at={0.3} cx={1000} y={360} size={40} dark />
          </>
        ),
        // 4. rombongan naik
        (lt) => {
          const doorX = -160 + (COACH_W + 14 + 48) * 0.8;
          const p = interpolate(lt, [0.1, 3.6], [0, 1], clamp);
          const lead = (i: number) => lerp(980 + i * 150, doorX + 20, Math.min(1, interpolate(lt, [0.1 + i * 0.3, 2.4 + i * 0.3], [0, 1], clamp)));
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <Cam s={1.25} x={760} y={620}>
                  <BackYard
                    t={lt}
                    train={{ x: -160, lamp: 1, cars: 3, k: 0.8 }}
                    house={false}
                    seed="k01d"
                    behind={
                      <g>
                        <rect x={doorX - 14} y={RY - 0.8 * 228 + 0.8 * 66} width={30} height={84} rx={5} fill="#FFE9A3" stroke={INK} strokeWidth={3.5} />
                        <Crowd t={lt} p={p * 0.9} doorX={doorX} y={RY + 70} s={0.4} n={5} from={1400} spacing={-120} />
                        {[0, 1].map((i) => {
                          const x = lead(i);
                          const inside = x <= doorX + 24;
                          return (
                            <g key={i}>
                              <Fig t={lt} x={x} y={RY + 70} s={0.42} hat="peci" coat={i === 0 ? COAT_SK : COAT_HT} pants={i === 0 ? "#E2D8C3" : "#C7CFDF"} glassesOn={i === 1} shade={0.45} walking={!inside} flip op={inside ? 0 : 1} phase={i} />
                              <NameTag x={x} y={RY + 70 - 150} text={i === 0 ? "Soekarno" : "Hatta"} dark size={24} op={inside ? 0 : appear(lt, 0.3, 0.2)} />
                            </g>
                          );
                        })}
                      </g>
                    }
                  />
                </Cam>
              </Canvas>
            </>
          );
        },
        // 5. pintu dan jendela ditutup -> lampu dipadamkan
        (lt) => {
          const off = cs(id, 6) - cut(id, 5) + 0.35;
          const lamp = interpolate(lt, [off, off + 0.12], [1, 0], clamp);
          const shut = ease(lt, 0.25, 0.9);
          return (
            <>
              <Sky top="#1E2565" bottom="#2C3478" />
              <Canvas>
                <CoachWall t={lt} lamp={lamp} shut={shut} />
              </Canvas>
              {lt > off ? (
                <div style={{ position: "absolute", left: 1620, top: 330, transform: `scale(${pop(lt, off, 0.4)}) rotate(-8deg)` }}>
                  <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 64, color: toon.yellow, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>klik!</div>
                </div>
              ) : null}
              <Big text={lt > off ? "LAMPU DIPADAMKAN" : "DITUTUP"} t={lt} at={lt > off ? off : 0.2} color={toon.yellow} />
            </>
          );
        },
        // 6. pelan-pelan meninggalkan Jakarta
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#4E52A6" />
            <Canvas>
              <RunScape t={lt} speed={110} lamp={0} city={1} trainX={-200 + lt * 60} seed="k01f" />
            </Canvas>
            <Chip text="meninggalkan Jakarta" t={lt} at={0.6} cx={960} y={300} size={40} dark />
          </>
        ),
        // 7. peninggalan kolonial Belanda
        (lt) => (
          <>
            <Sky top="#2A3278" bottom="#4E52A6" />
            <Canvas>
              <Cam s={1.02 + 0.01 * lt} x={960} y={560}>
                <rect x={-800} y={700} width={3520} height={800} fill="#2C356E" />
                <Rails y={700} x0={-800} x1={2720} shade={1} />
                <g transform={`translate(${260} ${700 - 228 * 1.5}) scale(1.5)`}>
                  <Coach lamp={0} shade={0.8} />
                </g>
                <Crown x={960} y={330} s={0.9 * pop(lt, 0.4, 0.5)} />
              </Cam>
            </Canvas>
            <Chip text="peninggalan kolonial Belanda" t={lt} at={0.7} cx={960} y={760} size={40} dark />
          </>
        ),
        // 8. dua gerbong istimewa + balok es -> "Buat apa?"
        (lt) => {
          const q = cs(id, 10) - cut(id, 9);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <rect x={-800} y={640} width={3520} height={860} fill="#2C356E" />
                <Rails y={640} x0={-800} x1={2720} shade={1} />
                <Train x={-60} railY={640} k={0.86} t={lt} lamp={0} shade={0.8} labels={["", ""]} smoke={false} />
                {/* jendela pemeriksa (lingkaran): kotak es di dalam gerbong */}
                {[0, 1].map((i) => {
                  const cx = -60 + (i * (COACH_W + 14) + 320) * 0.86;
                  const o = appear(lt, 0.4 + i * 0.25, 0.25);
                  return (
                    <g key={i} opacity={o}>
                      <circle cx={cx} cy={360} r={150} fill="#E6F6FF" stroke={INK} strokeWidth={7} />
                      <IceCube x={cx - 50} y={400} s={0.9} rot={-6} />
                      <IceCube x={cx + 50} y={402} s={0.9} rot={5} />
                      <IceCube x={cx} y={318} s={0.85} rot={-3} />
                      <path d={`M${cx - 40},${510} L${cx - 20},${545} L${cx + 20},${545} L${cx + 40},${510}`} fill="#E6F6FF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                    </g>
                  );
                })}
                {lt > q ? <QMark x={1700} y={360} s={pop(lt, q, 0.5)} rot={8 + Math.sin(lt * 3) * 4} /> : null}
              </Canvas>
              <Big text="BALOK ES" t={lt} at={0.35} color="#BFE8FF" />
            </>
          );
        },
        // 9. "Kita jawab nanti" -> pertanyaan yang lebih penting
        (lt) => {
          const sw = cs(id, 12) - cut(id, 11);
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <Canvas>
                <Paper x={460} y={290} w={1000} h={560} rot={-1.5}>
                  <text x={80} y={120} fontFamily={toonFont()} fontWeight={700} fontSize={54} fill={INK} opacity={lt > sw ? 0.35 : 1}>
                    1. Balok es itu buat apa?
                  </text>
                  {lt > sw ? (
                    <text x={80} y={124} fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={toon.orangeDark} transform="translate(780 0) rotate(-6)">
                      nanti!
                    </text>
                  ) : null}
                  <g opacity={appear(lt, sw + 0.2, 0.3)}>
                    <text x={80} y={300} fontFamily={toonFont()} fontWeight={700} fontSize={64} fill={toon.red}>
                      2. Kenapa Presiden
                    </text>
                    <text x={140} y={390} fontFamily={toonFont()} fontWeight={700} fontSize={64} fill={toon.red}>
                      harus pergi?
                    </text>
                  </g>
                </Paper>
              </Canvas>
            </>
          );
        },
        // 10. Kenapa? (Jakarta malam, kereta gelap menjauh)
        (lt) => (
          <>
            <Sky top="#1A2160" bottom="#3E428E" />
            <Canvas>
              <StarsW t={lt} seed="k01j" />
              <CityLine y={760} color="#30357A" x0={-140} n={8} winColor="#252B6B" />
              <rect x={-800} y={756} width={3520} height={744} fill="#262E63" />
              <Rails y={800} x0={-800} x1={2720} shade={1} />
              <Train x={700 + lt * 90} railY={800} k={0.45} t={lt} lamp={0} shade={1} dist={lt * 90} speed={90} labels={["", "", ""]} />
            </Canvas>
            <Big text="KENAPA?" t={lt} at={0.4} size={110} color={toon.orange} pulse={2.5} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-02 Identitas kanal =======================
export const K02_CARD = (): number => cut("k02", 2);
const K02: React.FC<V> = ({ t }) => (
  <Shots
    t={t}
    cuts={[cut("k02", 2)]}
    shots={[
      (lt) => (
        <>
          <Sky top="#1D2566" bottom="#4E52A6" />
          <Canvas>
            <StarsW t={lt} seed="k02" />
            <rect x={-800} y={760} width={3520} height={740} fill="#262E63" />
            <Rails y={760} x0={-800} x1={2720} shade={1} />
            <Train x={-900 + lt * 260} railY={760} k={0.5} t={lt} lamp={0} shade={1} dist={lt * 260} speed={260} labels={["", "", ""]} />
          </Canvas>
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(lt, 0.15, 0.6)})` }}>
            <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 104, lineHeight: 1.05, textAlign: "center", color: toon.yellow, WebkitTextStroke: `11px ${INK}`, paintOrder: "stroke fill", textShadow: `0 7px 0 ${INK}` }}>
              KERETA API
              <br />
              LUAR BIASA
            </div>
          </div>
        </>
      ),
      (lt) => {
        const p = interpolate(lt, [0, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 170,
                width: 800,
                height: 700,
                background: "#FFFDF6",
                border: `8px solid ${INK}`,
                borderRadius: 48,
                boxShadow: `0 14px 0 ${INK}`,
                transformOrigin: "50% 100%",
                transform: `perspective(1600px) rotateX(${(1 - p) * -80}deg) translateY(${(1 - p) * 160}px)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 22,
              }}
            >
              <div style={{ opacity: appear(lt, 0.1, 0.2), transform: `scale(${pop(lt, 0.1, 0.5)}) rotate(${(1 - Math.min(1, pop(lt, 0.1, 0.9))) * -40}deg)` }}>
                <SuhufLogo size={300} />
              </div>
              <div style={{ opacity: appear(lt, 0.2, 0.25), fontFamily: toonFont(), fontWeight: 700, fontSize: 56, letterSpacing: 5, color: INK }}>SUHUF PENGETAHUAN</div>
              <div style={{ opacity: appear(lt, 0.35, 0.25), fontFamily: toonFont(), fontWeight: 600, fontSize: 56, color: toon.orangeDark }}>Satu lembar, satu cerita.</div>
            </div>
            <Sparkle x={460} y={260} t={lt} size={70} />
            <Sparkle x={1460} y={240} t={lt} size={56} phase={3} />
            <Sparkle x={1450} y={800} t={lt} size={60} phase={5} />
          </>
        );
      },
    ]}
  />
);

// ======================= V3-03 Jakarta setelah kemerdekaan =======================
export const JakartaDay: React.FC<{ readonly t: number; readonly gloom?: number; readonly children?: React.ReactNode }> = ({ t, gloom = 0, children }) => (
  <g>
    <CityLine y={760} color={interpolateColors(gloom, [0, 1], ["#F2C59A", "#9AA0B2"])} x0={-200} n={9} />
    <rect x={-800} y={756} width={3520} height={744} fill={interpolateColors(gloom, [0, 1], ["#D6E7B0", "#A9B3A0"])} />
    <path d="M-800,758 L2720,758" stroke={INK} strokeWidth={6} />
    <Hall x={960} y={800} w={760} shade={gloom * 0.4} />
    <Flag x={1420} y={800} t={t} h={330} />
    {children}
  </g>
);
export const Cloudy: React.FC<{ readonly t: number; readonly op: number }> = ({ t, op }) => (
  <g opacity={op}>
    {[
      [300, 260, 1.1, "#8B91A3"],
      [900, 220, 1.3, "#9AA0B2"],
      [1550, 270, 1.15, "#8B91A3"],
      [1250, 330, 0.8, "#A7ADBD"],
    ].map(([x, y, s, c], i) => (
      <g key={i} transform={`translate(${(x as number) + Math.sin(t * 0.6 + i) * 24} ${y as number}) scale(${s as number})`}>
        <path d="M-120,40 Q-150,40 -150,10 Q-150,-22 -112,-24 Q-104,-70 -54,-66 Q-30,-104 20,-90 Q60,-110 86,-66 Q140,-70 146,-20 Q170,6 140,40 Z" fill={c as string} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

const K03: React.FC<V> = ({ t }) => {
  const id = "k03";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6)]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Timeline t={lt} />
            </Canvas>
            <Big text="BARU MERDEKA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <Cam s={1 + 0.015 * lt} x={960} y={560}>
                <JakartaDay t={lt} />
              </Cam>
            </Canvas>
            <Chip text="Jakarta" t={lt} at={0.3} cx={960} y={290} size={48} color={toon.blue} />
          </>
        ),
        (lt) => {
          const g = ease(lt, 0.2, 2);
          return (
            <>
              <Sky top={interpolateColors(g, [0, 1], ["#8CCBF5", "#AEB8CF"])} bottom={interpolateColors(g, [0, 1], ["#FFF1D2", "#E4E8F0"])} />
              <Canvas>
                <Cam s={1.06} x={960} y={600}>
                  <JakartaDay t={lt} gloom={g} />
                </Cam>
                <Cloudy t={lt} op={g} />
              </Canvas>
              <Big text="BELUM TENANG" t={lt} at={0.8} color={toon.yellow} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#AEB8CF" bottom="#E4E8F0" />
            <Canvas>
              <Sea t={lt} y={600} />
              <Ship x={lerp(1500, 1250, ease(lt, 0, 4))} y={640} s={0.85} t={lt} label="SEKUTU" />
              <Ship x={lerp(700, 520, ease(lt, 0.4, 4))} y={720} s={0.95} t={lt + 1} label="NICA" />
            </Canvas>
            <Chip text="Tentara Sekutu" t={lt} at={0.4} cx={1250} y={300} size={38} />
            <Chip text="NICA: pemerintahan sipil Hindia Belanda" t={lt} at={cue(id, "ikut NICA") - cut(id, 4)} cx={620} y={330} size={36} color={toon.red} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#AEB8CF" bottom="#E4E8F0" />
            <Canvas>
              <Cam s={1.35 + 0.02 * lt} x={560} y={600}>
                <Sea t={lt} y={600} />
                <Ship x={520} y={720} s={0.95} t={lt + 1} label="NICA" />
              </Cam>
            </Canvas>
            <Big text="NICA" t={lt} at={0.15} color={toon.red} size={110} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8E98B0" bottom="#C9CFDB" />
            <Canvas>
              <Cam s={1.02 + 0.01 * lt} x={960} y={580}>
                <JakartaDay t={lt} gloom={1} />
              </Cam>
              <Cloudy t={lt} op={1} />
            </Canvas>
            <Big text="MAKIN SULIT" t={lt} at={0.8} color={toon.yellow} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-04 Jakarta mulai tidak aman =======================
const K04: React.FC<V> = ({ t }) => {
  const id = "k04";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <Canvas>
              <Book x={960} y={610} s={0.95} flip={ease(lt, 0.1, 0.7)} title="Memoar" />
            </Canvas>
            <QuoteCard t={lt} lines={[{ text: "Jakarta sudah mulai tidak aman", at: 0.9 }]} source="Bung Hatta, dalam memoarnya" cx={960} y={380} w={1180} size={58} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <Canvas>
              <rect x={-800} y={790} width={3520} height={710} fill="#D8C49A" />
              <path d="M-800,792 L2720,792" stroke={INK} strokeWidth={6} />
              <Fig t={lt} x={820} y={810} s={1.05} hat="peci" coat={COAT_SK} pants="#E2D8C3" />
              <Fig t={lt} x={1100} y={810} s={1.05} hat="peci" coat={COAT_HT} pants="#C7CFDF" glassesOn />
              {/* perisai keselamatan */}
              <g transform={`translate(960 330) scale(${pop(lt, 0.5, 0.5)})`}>
                <path d="M0,-90 L80,-60 Q80,40 0,90 Q-80,40 -80,-60 Z" fill={toon.blue} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                <path d="M-30,0 L-8,22 L34,-22" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <NameTag x={820} y={440} text="Soekarno" size={28} />
              <NameTag x={1100} y={440} text="Hatta" size={28} />
            </Canvas>
            <Big text="LEBIH DARI ITU" t={lt} at={0.4} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FBE6C2" bottom="#F5D9A8" />
            <Canvas>
              {/* meja pemerintahan dengan kertas, pena, stempel */}
              <rect x={260} y={600} width={1400} height={60} rx={18} fill="#C98A52" stroke={INK} strokeWidth={7} />
              <rect x={340} y={656} width={60} height={300} fill="#9A6338" stroke={INK} strokeWidth={6} />
              <rect x={1520} y={656} width={60} height={300} fill="#9A6338" stroke={INK} strokeWidth={6} />
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${560 + i * 260} ${600 - 10 - i * 4}) rotate(${-4 + i * 3})`} opacity={appear(lt, 0.2 + i * 0.35, 0.2)}>
                  <rect x={-100} y={-140} width={200} height={140} rx={10} fill="#FFFDF6" stroke={INK} strokeWidth={5} />
                  {[-110, -80, -50].map((ly) => (
                    <path key={ly} d={`M-70,${ly} L70,${ly}`} stroke="#C9CED8" strokeWidth={8} strokeLinecap="round" />
                  ))}
                </g>
              ))}
              <g transform={`translate(1360 ${600 - 10 - 120 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (lt - 1.6) / 0.6)) * Math.PI))})`}>
                <rect x={-36} y={-110} width={72} height={80} rx={14} fill={toon.red} stroke={INK} strokeWidth={6} />
                <rect x={-60} y={-34} width={120} height={34} rx={8} fill="#9A6338" stroke={INK} strokeWidth={6} />
              </g>
              {lt > 2.2 ? <Tick x={1360} y={420} s={pop(lt, 2.2, 0.4)} /> : null}
            </Canvas>
            <Big text="PEMERINTAHAN TETAP BEKERJA" t={lt} at={0.3} size={80} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const go = cs(id, 5) - cut(id, 4);
          const p = ease(lt, go - 0.2, 1.8);
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <Canvas>
                <JavaMap t={lt}>
                  <Route a={JKT} b={YOG} p={p} bend={-60} />
                  <CityDot p={JKT} label="Jakarta" below />
                  <CityDot p={YOG} label="Yogyakarta" below big op={fade(lt, go + 1.2, go + 1.5)} />
                  {p > 0 && p < 1 ? <MiniTrain x={routePt(JKT, YOG, p, -60)[0]} y={routePt(JKT, YOG, p, -60)[1] - 20} /> : null}
                </JavaMap>
              </Canvas>
              <Big text={lt > go ? "PINDAH KE YOGYAKARTA" : "KEPUTUSAN"} t={lt} at={lt > go ? go : 0.2} size={84} color={toon.orange} />
            </>
          );
        },
      ]}
    />
  );
};

// ======================= V3-05 Keputusan yang harus dirahasiakan =======================
export const Meeting: React.FC<{ readonly t: number; readonly extra?: React.ReactNode; readonly night?: boolean }> = ({ t, extra, night = false }) => {
  const sh = night ? 0.6 : 0;
  return (
    <LivingRoom t={t} night={night}>
      <Fig t={t} x={560} y={800} s={0.78} hat="peci" coat={COAT_SK} pants="#E2D8C3" shade={sh} armR={40 + 8 * Math.sin(t * 2)} />
      <Fig t={t} x={760} y={800} s={0.78} hat="peci" coat={COAT_HT} pants="#C7CFDF" glassesOn shade={sh} phase={1} />
      <Fig t={t} x={1160} y={800} s={0.78} hat="hair" coat="#000" silhouette={night ? SIL : "#7D6E94"} phase={2} />
      <Fig t={t} x={1360} y={800} s={0.78} hat="peci" coat="#000" silhouette={night ? SIL : "#7D6E94"} phase={3} />
      <RoundTable x={960} y={860} w={620} sh={sh}>
        <g transform="translate(960 702) rotate(-4)">
          <rect x={-150} y={-24} width={300} height={40} rx={6} fill="#D6E7B0" stroke={INK} strokeWidth={4} />
          <path d="M-120,-4 Q-40,-20 30,-6 Q90,6 130,-10" fill="none" stroke={toon.orangeDark} strokeWidth={5} strokeDasharray="10 8" />
        </g>
      </RoundTable>
      {extra}
    </LivingRoom>
  );
};

const VehicleCard: React.FC<{ readonly x: number; readonly t: number; readonly at: number; readonly train?: boolean; readonly ok?: boolean }> = ({ x, t, at, train = false, ok = false }) => {
  const s = pop(t, at, 0.5);
  if (t < at) {
    return null;
  }
  return (
    <g transform={`translate(${x} 560) scale(${s})`}>
      <rect x={-210} y={-230} width={420} height={420} rx={36} fill={train ? "#FFFDF6" : "#E7E9F2"} stroke={INK} strokeWidth={8} />
      {train ? (
        <g transform="translate(-170 -20) scale(0.53)">
          <Coach lamp={0} glass="#BFDDFB" />
        </g>
      ) : (
        <QMark x={0} y={-10} s={0.75} color="#A7ADBD" />
      )}
      <text x={0} y={150} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={INK}>
        {train ? "kereta api" : "pilihan lain"}
      </text>
      {ok ? <Tick x={170} y={-190} s={1} /> : null}
    </g>
  );
};

const K05: React.FC<V> = ({ t }) => {
  const id = "k05";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6), cut(id, 8)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#FBE6C2" bottom="#FBE6C2" />
            <Canvas>
              <Cam s={1.0 + 0.012 * lt}>
                <Meeting t={lt} />
              </Cam>
            </Canvas>
            <Chip text="Rumah Presiden" t={lt} at={0.3} cx={960} y={430} size={40} />
          </>
        ),
        (lt) => {
          const okAt = cue(id, "kereta api dinilai") - cut(id, 2);
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <Canvas>
                <VehicleCard x={480} t={lt} at={0.2} />
                <VehicleCard x={960} t={lt} at={0.45} />
                <VehicleCard x={1440} t={lt} at={okAt} train ok={lt > okAt + 0.6} />
              </Canvas>
              <Big text="LEBIH AMAN" t={lt} at={okAt + 0.6} color={toon.orange} />
            </>
          );
        },
        (lt) => {
          const p = ease(lt, 0.1, 1.4);
          return (
            <>
              <Sky top="#FBE6C2" bottom="#FBE6C2" />
              <Canvas>
                <Cam s={1.05} x={960} y={560}>
                  <Meeting
                    t={lt}
                    extra={
                      <g>
                        <Worker t={lt} x={lerp(2050, 1640, p)} y={800} s={0.78} coat="#2F5E8E" tool="none" walking={p < 1} flip />
                        <NameTag x={lerp(2050, 1640, p)} y={500} text="Pimpinan kereta api" size={28} op={fade(lt, 1.2, 1.5)} />
                      </g>
                    }
                  />
                </Cam>
              </Canvas>
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <Canvas>
              <Envelope x={960} y={560} s={1.5 * pop(lt, 0.05, 0.5)} stamp={fade(lt, 1.0, 1.25)} />
              <g transform="translate(1440 470)" opacity={appear(lt, 1.4, 0.3)}>
                <circle r={84} fill="#fff" stroke={INK} strokeWidth={7} />
                <text x={0} y={22} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={64} fill={INK}>
                  sst
                </text>
              </g>
            </Canvas>
            <Big text="DIRAHASIAKAN" t={lt} at={0.3} color={toon.red} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FBE6C2" bottom="#FBE6C2" />
            <Canvas>
              <LivingRoom t={lt}>
                <Fig t={lt} x={960} y={820} s={0.95} hat="peci" coat={COAT_SK} pants="#E2D8C3" armR={60 + 10 * Math.sin(lt * 3)} />
                {[0, 1, 2, 3].map((i) => (
                  <Fig key={i} t={lt} x={[440, 620, 1300, 1480][i]} y={860} s={0.7} hat={(["peci", "hair", "kidLong", "pet"] as const)[i]} coat="#000" silhouette="#7D6E94" phase={i} />
                ))}
                <NameTag x={960} y={500} text="Bung Karno" size={30} op={appear(lt, 0.3, 0.2)} />
              </LivingRoom>
            </Canvas>
            <Big text="PESAN UNTUK ROMBONGAN" t={lt} at={0.3} size={80} color={toon.orange} />
          </>
        ),
        (lt) => {
          const l2 = cs(id, 7) - cut(id, 6);
          return (
            <>
              <Sky top="#E9D4A9" bottom="#F5E6C6" />
              <Canvas>
                <g opacity={0.95}>
                  <Suitcase x={360} y={860} s={0.9} />
                  <Jewel x={1580} y={860} s={0.9} />
                  {lt > l2 ? (
                    <g>
                      <path d="M220,640 L500,880 M500,640 L220,880" stroke={toon.red} strokeWidth={16} strokeLinecap="round" opacity={appear(lt, l2, 0.2)} />
                      <path d="M1450,640 L1710,880 M1710,640 L1450,880" stroke={toon.red} strokeWidth={16} strokeLinecap="round" opacity={appear(lt, l2, 0.2)} />
                    </g>
                  ) : null}
                </g>
              </Canvas>
              <QuoteCard
                t={lt}
                lines={[
                  { text: "Tidak ada seorang pun dari saudara", at: 0.5 },
                  { text: "boleh membawa harta benda.", at: 1.6 },
                  { text: "Aku juga tidak.", at: l2, color: toon.red },
                ]}
                source="Bung Karno, kepada Cindy Adams"
                cx={960}
                y={230}
                w={1060}
                size={54}
              />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.28 + 0.01 * lt} x={1240} y={700}>
              <BackYard
                t={lt}
                train={{ x: 120, lamp: 1, cars: 2, k: 0.8 }}
                house={false}
                seed="k05g"
                behind={<Crowd t={lt} p={ease(lt, 0.2, 4)} doorX={120 + (COACH_W + 14 + 48) * 0.8} y={RY + 70} s={0.42} n={5} from={1800} spacing={-130} />}
                front={<Suitcase x={1640} y={RY + 200} s={0.6} />}
              />
              </Cam>
            </Canvas>
            <Big text="YANG PENTING: ORANGNYA" t={lt} at={cue(id, "Yang harus") - cut(id, 8)} size={80} color={toon.yellow} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-06 Para pekerja kereta api =======================
const K06: React.FC<V> = ({ t }) => {
  const id = "k06";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#EBD7AE" />
            <Canvas>
              <Workshop t={lt} cars={2} trainX={300}>
                {[0, 1, 2].map((i) => (
                  <Worker key={i} t={lt} x={lerp(-200 - i * 160, 520 + i * 300, ease(lt, 0.1 + i * 0.2, 2.2))} y={880} s={0.62} coat={["#5B8BD0", "#E98A54", "#7BBF73"][i]} tool="none" walking={lt < 2.4 + i * 0.2} phase={i} />
                ))}
              </Workshop>
            </Canvas>
            <Big text="PARA PEKERJA KERETA API" t={lt} at={0.3} size={80} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#EBD7AE" />
            <Canvas>
              <Cam s={1.5} x={900} y={640}>
                <Workshop t={lt} cars={2} trainX={300}>
                  <Worker t={lt} x={640} y={820} s={0.6} coat="#5B8BD0" tool="rag" />
                  <Worker t={lt} x={1000} y={820} s={0.6} coat="#E98A54" tool="hammer" phase={1} />
                  <Worker t={lt} x={1300} y={820} s={0.6} coat="#7BBF73" tool="lamp" phase={2} flip />
                </Workshop>
              </Cam>
            </Canvas>
          </>
        ),
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#EBD7AE" />
            <Canvas>
              <Cam s={1.0 + 0.012 * lt} x={960} y={560}>
                <Workshop t={lt} cars={3} trainX={40}>
                  {[0, 1, 2, 3].map((i) => (
                    <Worker key={i} t={lt} x={280 + i * 430} y={860} s={0.55} coat={["#5B8BD0", "#E98A54", "#7BBF73", "#C77DBB"][i]} tool={(["rag", "hammer", "rag", "lamp"] as const)[i]} phase={i} />
                  ))}
                </Workshop>
              </Cam>
            </Canvas>
            <Chip text="Bengkel kereta Manggarai" t={lt} at={0.3} cx={960} y={300} size={42} color={toon.blue} />
          </>
        ),
        (lt) => {
          const k = 0.3;
          const n = 8;
          const w = (COACH_W + 14) * k;
          const x0 = 960 - (n * w + 380 * k) / 2;
          return (
            <>
              <Sky top="#EBD7AE" bottom="#F5E6C6" />
              <Canvas>
                <rect x={-800} y={640} width={3520} height={860} fill="#C8AE84" />
                <path d="M-800,642 L2720,642" stroke={INK} strokeWidth={6} />
                <Rails y={680} x0={-800} x1={2720} />
                <Train x={x0} railY={680} k={k} t={lt} lamp={0} labels={Array.from({ length: n }, () => "")} smoke={false} glass="#CFE6F7" />
                {Array.from({ length: n }, (_, i) => {
                  const at = 0.5 + i * 0.28;
                  return lt > at ? (
                    <g key={i} transform={`translate(${x0 + i * w + (COACH_W * k) / 2} 520) scale(${pop(lt, at, 0.4)})`}>
                      <circle r={36} fill={toon.yellow} stroke={INK} strokeWidth={6} />
                      <text y={16} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={INK}>
                        {i + 1}
                      </text>
                    </g>
                  ) : null;
                })}
              </Canvas>
              <Chip raw text="menurut beberapa catatan" t={lt} at={0.2} cx={960} y={300} size={36} />
              <Big text="8 GERBONG" t={lt} at={cue(id, "delapan") - cut(id, 4)} size={110} color={toon.orange} />
            </>
          );
        },
      ]}
    />
  );
};

// ======================= V3-07 Dua gerbong istimewa =======================
const SpecialPair: React.FC<{ readonly t: number; readonly hl: number; readonly labels?: readonly string[]; readonly k?: number; readonly x?: number }> = ({ t, hl, labels = ["", ""], k = 0.62, x }) => {
  const n = 5;
  const w = (COACH_W + 14) * k;
  const x0 = x ?? 960 - (n * w + 380 * k) / 2;
  return (
    <g>
      <rect x={-800} y={700} width={3520} height={800} fill="#C8AE84" />
      <path d="M-800,702 L2720,702" stroke={INK} strokeWidth={6} />
      <Rails y={740} x0={-800} x1={2720} />
      <g transform={`translate(${x0} ${740 - 228 * k}) scale(${k})`}>
        {Array.from({ length: n }, (_, i) => {
          const special = i === 1 || i === 2;
          return (
            <g key={i} transform={`translate(${i * (COACH_W + 14)} ${special ? -30 * hl : 0})`} opacity={special ? 1 : 1 - 0.55 * hl}>
              {special && hl > 0 ? <rect x={-10} y={0} width={COACH_W + 20} height={236} rx={24} fill={toon.yellow} opacity={0.35 * hl} /> : null}
              <Coach lamp={0} glass="#CFE6F7" label={special ? labels[i - 1] : ""} />
            </g>
          );
        })}
      </g>
      {hl > 0 ? <Sparkle x={x0 + 1.5 * w} y={420} t={t} size={60} /> : null}
    </g>
  );
};

const K07: React.FC<V> = ({ t }) => {
  const id = "k07";
  const ironyCut = cue(id, "sekarang dipakai") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), ironyCut]}
      shots={[
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#F5E6C6" />
            <Canvas>
              <SpecialPair t={lt} hl={ease(lt, 0.3, 0.6)} />
            </Canvas>
            <Big text="DUA YANG ISTIMEWA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#EBD7AE" />
            <Canvas>
              <Workshop t={lt} cars={2} trainX={500} k={0.66}>
                <Worker t={lt} x={380} y={880} s={0.6} coat="#5B8BD0" tool="hammer" />
                <Worker t={lt} x={1560} y={880} s={0.6} coat="#E98A54" tool="rag" phase={1} flip />
              </Workshop>
            </Canvas>
            <Chip text="Bengkel di Bandung" t={lt} at={0.3} cx={960} y={300} size={44} color={toon.blue} />
            <Chip raw text="kereta inspeksi untuk Gubernur Jenderal Hindia Belanda" t={lt} at={cue(id, "Gubernur") - cut(id, 2) - 0.6} cx={960} y={268} size={34} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFF4DE" bottom="#FFE2B0" />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#E2D4B6" />
              <Rails y={780} x0={-800} x1={2720} />
              <g transform={`translate(260 ${780 - 228 * 1.25}) scale(1.25)`}>
                <Coach lamp={0} glass="#CFE6F7" label="IL.8" />
              </g>
              <Fig t={lt} x={1500} y={820} s={0.9} hat="peci" coat={COAT_SK} pants="#E2D8C3" op={appear(lt, 0.6, 0.3)} />
              <NameTag x={1500} y={480} text="Presiden" size={32} op={appear(lt, 0.8, 0.2)} />
            </Canvas>
            <Big text="IL.8" t={lt} at={0.2} size={110} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFF4DE" bottom="#FFE2B0" />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#E2D4B6" />
              <Rails y={780} x0={-800} x1={2720} />
              <g transform={`translate(860 ${780 - 228 * 1.25}) scale(1.25)`}>
                <Coach lamp={0} glass="#CFE6F7" label="IL.7" />
              </g>
              <Fig t={lt} x={420} y={820} s={0.9} hat="peci" coat={COAT_HT} pants="#C7CFDF" glassesOn op={appear(lt, 0.3, 0.3)} />
              <NameTag x={420} y={480} text="Wakil Presiden" size={32} op={appear(lt, 0.5, 0.2)} />
            </Canvas>
            <Big text="IL.7" t={lt} at={0.1} size={110} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#D8C49A" />
              <Rails y={780} x0={-800} x1={2720} />
              <g transform={`translate(420 ${780 - 228 * 1.6}) scale(1.6)`}>
                <Coach lamp={0} glass="#CFE6F7" />
              </g>
              <Crown x={960} y={330} s={1.1 * pop(lt, 0.3, 0.5)} />
            </Canvas>
            <Chip text="dibuat untuk penguasa kolonial" t={lt} at={0.6} cx={960} y={830} size={38} />
            <Big text="IRONI" t={lt} at={0.15} size={110} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#D6E7B0" />
              <Rails y={780} x0={-800} x1={2720} />
              <g transform={`translate(420 ${780 - 228 * 1.6}) scale(1.6)`}>
                <Coach lamp={0} glass="#CFE6F7" />
              </g>
              <Crown x={960} y={330} s={1.1} op={1 - fade(lt, 0.2, 0.6)} />
              <g opacity={fade(lt, 0.4, 0.8)}>
                <Flag x={880} y={470} h={220} t={lt} s={1} />
              </g>
            </Canvas>
            <Chip text="kini membawa pemimpin negara merdeka" t={lt} at={0.9} cx={960} y={830} size={38} color={toon.red} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-08 Isi gerbong (SKEMA interior) =======================
const Pointer: React.FC<{ readonly x: number; readonly y: number; readonly lx: number; readonly ly: number; readonly text: string; readonly t: number; readonly at: number }> = ({ x, y, lx, ly, text, t, at }) => {
  if (t < at) {
    return null;
  }
  const o = appear(t, at, 0.2);
  const w = text.length * 52 * 0.56 + 44;
  return (
    <g opacity={o}>
      <path d={`M${x},${y} L${lx},${ly}`} stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
      <circle cx={x} cy={y} r={10} fill={toon.orange} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${lx} ${ly}) scale(${pop(t, at, 0.4)})`}>
        <rect x={-w / 2} y={-38} width={w} height={72} rx={36} fill="#fff" stroke={toon.orange} strokeWidth={5} />
        <text y={16} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={52} fill={INK}>
          {text}
        </text>
      </g>
    </g>
  );
};

const K08: React.FC<V> = ({ t }) => {
  const id = "k08";
  const o = (p: string) => cue(id, p) - cut(id, 2);
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={0.9 + 0.01 * lt} x={960} y={470}>
                <Interior t={lt} lamp={0} />
              </Cam>
            </Canvas>
            <Big text="ISINYA?" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={0.86} x={960} y={500}>
                <Interior t={lt} lamp={0} />
                <Pointer x={700} y={540} lx={700} ly={300} text="meja" t={lt} at={o("meja")} />
                <Pointer x={945} y={560} lx={960} ly={420} text="kursi" t={lt} at={o("kursi")} />
                <Pointer x={260} y={560} lx={260} ly={340} text="tempat tidur" t={lt} at={o("tempat tidur")} />
                <Pointer x={1245} y={600} lx={1245} ly={330} text="bak berendam" t={lt} at={o("kamar mandi")} />
              </Cam>
            </Canvas>
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={1.5} x={1500} y={480}>
                <Interior t={lt} lamp={0} />
                <QMark x={1680} y={300} s={0.7 * pop(lt, 0.8, 0.5)} rot={6} />
              </Cam>
            </Canvas>
            <Chip text="pendingin ruangan" t={lt} at={0.3} cx={700} y={330} size={44} color={toon.blue} />
            <Chip text="bukan AC seperti sekarang" t={lt} at={cue(id, "AC") - cut(id, 3) - 0.3} cx={700} y={440} size={36} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.45 - 0.02 * lt} x={760} y={640}>
                <BackYard t={lt} house={false} train={{ x: -320 - lt * 20, lamp: 0, cars: 4, k: 0.62 }} seed="k08d" />
              </Cam>
            </Canvas>
            <Big text="BUKAN SOAL MEWAH" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const k = 0.36;
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <StarsW t={lt} seed="k08e" />
                <CityLine y={740} color="#30357A" x0={-160} n={8} winColor="#FFD45E" />
                <rect x={-800} y={736} width={3520} height={764} fill="#262E63" />
                <Rails y={780} x0={-800} x1={2720} shade={1} />
                <Train x={40} railY={780} k={k} t={lt} lamp={0} shade={1} labels={Array.from({ length: 7 }, () => "")} smoke={false} />
                <DrawArrow d="M60,560 L1820,560" p={ease(lt, 0.4, 1.4)} color={toon.yellow} w={12} head={[1830, 560, 0]} />
                <QMark x={1700} y={380} s={0.7 * pop(lt, 3.0, 0.5)} />
              </Canvas>
              <Big text="TANPA ADA YANG CURIGA?" t={lt} at={cue(id, "tanpa ada") - cut(id, 5)} size={82} color={toon.orange} />
            </>
          );
        },
      ]}
    />
  );
};

export const PART_A: Record<string, React.FC<V>> = { k01: K01, k02: K02, k03: K03, k04: K04, k05: K05, k06: K06, k07: K07, k08: K08 };
export { ce };
