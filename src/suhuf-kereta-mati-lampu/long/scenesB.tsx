import type React from "react";
import { Easing, interpolate, interpolateColors } from "remotion";
import { appear, pop, Sparkle, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { arrive, Coach, DateCalendar, Rails, Train } from "../shorts/kit";
import { CKP, JKT, PWT, YOG } from "./javaL";
import { Big, Canvas, Chip, clamp, DrawArrow, ease, Fig, INK, lerp, NameTag, QuoteCard, Shots, Sky, Tick, toon, type V } from "./kitL";
import { CityDot, JavaMap, MiniTrain, NIGHT_BOTTOM, NIGHT_TOP, Route, routePt } from "./scenesA";
import { BackYard, Cam, CityLine, COAT_HT, COAT_SK, CoachWall, fade, Flag, Hall, IceCube, Interior, LivingRoom, Paper, QMark, RunScape, RY, SIL, StarsW, Station, Worker } from "./sets";
import { cs, cue } from "./timing";

// Long #04 bagian B: V3-09..V3-16 (k09..k16).
const DAY_TOP = "#FFF4DE";
const DAY_BOTTOM = "#FFE2B0";
const cut = (id: string, n: number, d = 0.12) => cs(id, n) - d;
const FATMA = "#E98AA8"; // kebaya Ibu Fatmawati
const STEWARD = "#F4F1E8"; // seragam pelayan kereta (putih)
const POLICE = "#2E3A5E";

// Mobil sederhana (menghadap kanan). (x, y) = tengah bawah.
const Car: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly rot?: number; readonly color?: string }> = ({ x, y, s = 1, rot = 0, color = "#4C9BEA" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-90,-30 L-90,-60 Q-90,-70 -80,-70 L-50,-70 L-26,-104 L40,-104 L66,-70 L84,-70 Q94,-70 94,-60 L94,-30 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-36,-72 L-18,-96 L8,-96 L8,-72 Z M18,-72 L18,-96 L36,-96 L54,-72 Z" fill="#BFDDFB" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-52, 56].map((wx) => (
      <circle key={wx} cx={wx} cy={-26} r={20} fill="#2E3247" stroke={INK} strokeWidth={5} />
    ))}
  </g>
);

// Rumah kampung sederhana (gang).
const Hut: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly c?: string }> = ({ x, y, s = 1, c = "#FFF6E4" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80,-90 L0,-150 L80,-90 Z" fill="#D9663F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-70} y={-92} width={140} height={92} fill={c} stroke={INK} strokeWidth={6} />
    <rect x={-20} y={-56} width={40} height={56} rx={4} fill="#C98A52" stroke={INK} strokeWidth={4} />
  </g>
);

// Mata/pandangan: garis putus dari pengamat ke titik, berhenti di penghalang.
const Sight: React.FC<{ readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number; readonly p: number; readonly blocked?: boolean }> = ({ x0, y0, x1, y1, p, blocked = false }) => (
  <g opacity={p > 0 ? 1 : 0}>
    <path d={`M${x0},${y0} L${lerp(x0, x1, p)},${lerp(y0, y1, p)}`} stroke="#fff" strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" />
    {blocked && p >= 1 ? (
      <g transform={`translate(${x1} ${y1})`}>
        <circle r={34} fill={toon.red} stroke={INK} strokeWidth={5} />
        <path d="M-14,-14 L14,14 M14,-14 L-14,14" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);

// ======================= V3-09 Kereta tidak bisa sembunyi =======================
const Panel: React.FC<{ readonly x: number; readonly title: string; readonly children: React.ReactNode; readonly c?: string }> = ({ x, title, children, c = "#D6E7B0" }) => (
  <g>
    <Paper x={x} y={300} w={800} h={560} color={c}>
      <g>{children}</g>
    </Paper>
    <rect x={x + 250} y={270} width={300} height={66} rx={33} fill="#fff" stroke={INK} strokeWidth={5} />
    <text x={x + 400} y={316} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={INK}>
      {title}
    </text>
  </g>
);

const K09: React.FC<V> = ({ t }) => {
  const id = "k09";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6), cut(id, 7)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <RunScape t={lt} night={0} speed={160} k={0.62} cars={4} trainX={260} seed="k09a" />
            </Canvas>
            <Big text="TIDAK BISA SEMBUNYI" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => {
          // mobil: lurus lalu belok masuk gang (koordinat panel kiri)
          const p = interpolate(lt, [0.3, 2.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          const cx = p < 0.55 ? lerp(90, 420, p / 0.55) : 420;
          const cy = p < 0.55 ? 470 : lerp(470, 170, (p - 0.55) / 0.45);
          const rot = p < 0.5 ? 0 : interpolate(p, [0.5, 0.62], [0, -90], clamp);
          const tx = lerp(-250, 380, ease(lt, 0.3, 2.4));
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <Canvas>
                <Panel x={130} title="mobil">
                  <rect x={0} y={420} width={800} height={110} fill="#B8BCC8" />
                  <rect x={370} y={90} width={110} height={340} fill="#B8BCC8" />
                  <Hut x={210} y={400} s={0.9} />
                  <Hut x={640} y={400} s={0.9} c="#E3F1F8" />
                  <Car x={cx} y={cy + 40} s={0.8} rot={rot} />
                </Panel>
                <Panel x={990} title="kereta">
                  <clipPath id="k09r">
                    <rect x={990} y={300} width={800} height={560} rx={22} />
                  </clipPath>
                  <g clipPath="url(#k09r)">
                    <rect x={1300} y={390} width={110} height={300} fill="#B8BCC8" />
                    <Hut x={1150} y={680} s={0.9} />
                    <Rails y={780} x0={990} x1={1790} />
                    <Train x={990 + tx} railY={780} k={0.42} t={lt} lamp={0} labels={["", ""]} glass="#CFE6F7" dist={tx} speed={200} smoke={false} />
                  </g>
                  <g transform="translate(1355 520)" opacity={appear(lt, 1.6, 0.2)}>
                    <circle r={44} fill={toon.red} stroke={INK} strokeWidth={6} />
                    <path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
                  </g>
                </Panel>
              </Canvas>
              <Big text="TIDAK BISA BELOK" t={lt} at={0.2} size={84} color={toon.yellow} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={640} width={3520} height={860} fill="#B9DE9A" />
              <path d="M-800,642 L2720,642" stroke={INK} strokeWidth={6} />
              <Rails y={760} x0={-800} x1={2720} />
              <path d="M-800,742 L2720,742 M-800,770 L2720,770" stroke={toon.yellow} strokeWidth={10} opacity={0.6 * fade(lt, 0.3, 0.8)} />
              <Train x={lerp(-900, 300, ease(lt, 0, 2.2))} railY={760} k={0.55} t={lt} lamp={0} labels={["", "", ""]} glass="#CFE6F7" dist={lt * 300} speed={lt < 2.2 ? 300 : 0} smoke={lt < 2.2} />
            </Canvas>
            <Big text="HANYA DI ATAS REL" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <CityLine y={600} color="#F2C59A" x0={-200} n={9} />
              <rect x={-800} y={596} width={3520} height={904} fill="#D6E7B0" />
              <Rails y={720} x0={-800} x1={2720} />
              <Train x={120} railY={720} k={0.72} t={lt} lamp={0} labels={["", "", ""]} glass="#CFE6F7" smoke={false} />
              {[0, 1, 2, 3, 4].map((i) => (
                <Fig key={i} t={lt} x={260 + i * 330} y={900} s={0.42} hat={(["peci", "hair", "kid", "pet", "hair"] as const)[i]} coat="#000" silhouette="#7D6E94" phase={i} />
              ))}
            </Canvas>
            <Big text="BESAR & MENCOLOK" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#E2D4B6" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              {[0, 1, 2].map((i) => (
                <Worker key={i} t={lt} x={620 + i * 340} y={860} s={0.75} coat={["#5B8BD0", "#E98A54", "#7BBF73"][i]} tool={(["flag", "lamp", "rag"] as const)[i]} phase={i} />
              ))}
              <Sparkle x={500} y={420} t={lt} size={70} />
              <Sparkle x={1440} y={400} t={lt} size={60} phase={3} />
            </Canvas>
            <Big text="UNTUNGNYA..." t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => {
          // SKEMA: lintasan Manggarai -> Pegangsaan. Gerbong selalu bergerak ke kanan (diulang dari kiri).
          const a: [number, number] = [380, 600];
          const b: [number, number] = [1540, 600];
          const loop = (lt * 0.32) % 1;
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <Canvas>
                <Paper x={180} y={300} w={1560} h={560} color="#FFFDF6">
                  <g />
                </Paper>
                <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#9AA3B5" strokeWidth={18} strokeLinecap="round" />
                <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke="#fff" strokeWidth={6} strokeDasharray="22 18" />
                <g opacity={Math.min(1, loop * 8, (1 - loop) * 8)}>
                  <MiniTrain x={lerp(a[0] + 80, b[0] - 40, loop)} y={a[1] - 30} s={1.4} />
                </g>
                <CityDot p={a} label="Manggarai" below big />
                <CityDot p={b} label="Pegangsaan" below big />
                <DrawArrow d={`M${a[0] + 40},470 L${b[0] - 60},470`} p={ease(lt, 0.4, 1)} color={toon.orange} w={10} head={[b[0] - 50, 470, 0]} />
              </Canvas>
              <Big text="PEKERJAAN SEHARI-HARI" t={lt} at={0.3} size={84} color={toon.orange} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <CityLine y={600} color="#F2C59A" x0={-200} n={9} />
              <rect x={-800} y={596} width={3520} height={904} fill="#D6E7B0" />
              <Rails y={720} x0={-800} x1={2720} />
              <Train x={-500 + lt * 180} railY={720} k={0.6} t={lt} lamp={0} labels={["", "", ""]} glass="#CFE6F7" dist={lt * 180} speed={180} />
              {[0, 1, 2, 3].map((i) => (
                <Fig key={i} t={lt} x={lerp(300 + i * 420, 420 + i * 420, ease(lt, 0, 3))} y={900} s={0.42} hat={(["hair", "peci", "kidLong", "pet"] as const)[i]} coat="#000" silhouette="#7D6E94" walking phase={i} />
              ))}
            </Canvas>
            <Big text="BUKAN PEMANDANGAN ANEH" t={lt} at={0.2} size={80} color={toon.yellow} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-10 Persiapan di rel =======================
const Yard: React.FC<{ readonly t: number; readonly wall: number; readonly hidden?: boolean; readonly children?: React.ReactNode; readonly shade?: number }> = ({ t, wall, hidden = true, children, shade = 0 }) => {
  const k = 0.5;
  return (
    <g>
      <rect x={-800} y={520} width={3520} height={980} fill={interpolateColors(shade, [0, 1], ["#D8C49A", "#8E7E6A"])} />
      <path d="M-800,522 L2720,522" stroke={INK} strokeWidth={6} />
      <Rails y={620} x0={-800} x1={2720} />
      {hidden ? <Train x={260} railY={620} k={k * 0.9} t={t} lamp={0} labels={["", "", ""]} glass="#CFE6F7" smoke={false} /> : null}
      <Rails y={820} x0={-800} x1={2720} />
      {/* gerbong kosong penghalang (barang, tanpa jendela terang) */}
      {[0, 1, 2, 3].map((i) => {
        const x = lerp(-900 - i * 30, 40 + i * 470, Math.min(1, wall * (1 + i * 0.15)));
        return (
          <g key={i} transform={`translate(${x} ${820 - 230})`}>
            <rect x={0} y={20} width={440} height={180} rx={14} fill="#9A6A4A" stroke={INK} strokeWidth={6} />
            {[60, 160, 260, 360].map((lx) => (
              <path key={lx} d={`M${lx},34 L${lx},186`} stroke="#7A4E34" strokeWidth={6} />
            ))}
            <circle cx={90} cy={214} r={22} fill="#2E3247" stroke={INK} strokeWidth={5} />
            <circle cx={350} cy={214} r={22} fill="#2E3247" stroke={INK} strokeWidth={5} />
          </g>
        );
      })}
      {children}
    </g>
  );
};

const K10: React.FC<V> = ({ t }) => {
  const id = "k10";
  const mid2 = cue(id, "supaya persiapan") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), mid2, cut(id, 3), cut(id, 4)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <circle cx={1600} cy={210} r={70} fill={toon.yellow} stroke={INK} strokeWidth={6} />
              <Yard t={lt} wall={0} hidden={false}>
                <Train x={lerp(-700, 200, ease(lt, 0.2, 2.4))} railY={620} k={0.45} t={lt} lamp={0} labels={["", "", ""]} glass="#CFE6F7" dist={lt * 200} speed={lt < 2.6 ? 200 : 0} smoke={false} />
                <Worker t={lt} x={1500} y={900} s={0.62} coat="#E98A54" tool="flag" />
              </Yard>
            </Canvas>
            <Big text="SEJAK SIANG" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <Yard t={lt} wall={ease(lt, 0.2, 2.6)}>
                <Worker t={lt} x={1720} y={900} s={0.55} coat="#5B8BD0" tool="flag" flip />
              </Yard>
            </Canvas>
            <Big text="GERBONG KOSONG" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <Cam s={0.92} x={1000} y={560}>
                <Yard t={lt} wall={1}>
                  {/* pengamat jauh (siluet, tanpa senjata) */}
                  <Fig t={lt} x={1880} y={920} s={0.5} hat="pet" coat="#000" silhouette="#5A5E7A" flip />
                  <Sight x0={1840} y0={850} x1={1560} y1={700} p={ease(lt, 0.3, 0.9)} blocked />
                </Yard>
              </Cam>
            </Canvas>
            <Big text="PANDANGAN TERHALANG" t={lt} at={0.2} size={84} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <Yard t={lt} wall={1}>
                {[0, 1, 2].map((i) => (
                  <Worker key={i} t={lt} x={460 + i * 520} y={930} s={0.55} coat={["#5B8BD0", "#E98A54", "#7BBF73"][i]} tool={(["rag", "hammer", "flag"] as const)[i]} phase={i} />
                ))}
              </Yard>
            </Canvas>
            <Big text="HARI KERJA BIASA" t={lt} at={0.3} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#E2D4B6" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              {[0, 1, 2].map((i) => (
                <Worker key={i} t={lt} x={560 + i * 400} y={880} s={0.72} coat={["#5B8BD0", "#E98A54", "#7BBF73"][i]} tool={(["hammer", "rag", "lamp"] as const)[i]} phase={i} />
              ))}
              <Flag x={1540} y={760} h={360} t={lt} s={pop(lt, 0.6, 0.6)} />
            </Canvas>
            <Big text="MEMBANTU REPUBLIK" t={lt} at={cue(id, "membantu") - cut(id, 4)} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-11 Di belakang rumah Pegangsaan =======================
const K11: React.FC<V> = ({ t }) => {
  const id = "k11";
  const mid1 = cue(id, "sampai di belakang") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[mid1, cut(id, 2), cut(id, 3), cut(id, 4)]}
      shots={[
        (lt) => {
          const tr = arrive(lt, 0, 2.6, -1400, -60);
          return (
            <>
              <Sky top="#2B3480" bottom="#B07AA0" />
              <Canvas>
                <Cam s={0.86} x={960} y={470}>
                  <BackYard t={lt} train={{ x: tr.x, lamp: 1, dist: tr.dist, speed: tr.speed, cars: 3, k: 0.72 }} house={false} seed="k11a" />
                </Cam>
              </Canvas>
              <Big text="MENJELANG MALAM" t={lt} at={0.2} color={toon.yellow} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.0 + 0.01 * lt} x={960} y={560}>
                <BackYard t={lt} train={{ x: -60, lamp: 1, cars: 3, k: 0.72 }} houseX={1060} seed="k11b" />
              </Cam>
            </Canvas>
            <Chip text="Pegangsaan Timur" t={lt} at={0.2} cx={960} y={300} size={44} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.5} x={1200} y={760}>
                <BackYard t={lt} train={{ x: -60, lamp: 1, cars: 3, k: 0.72 }} houseX={1060} seed="k11b" />
                <path d={`M1180,${RY + 20} L1180,${RY + 210}`} stroke={toon.yellow} strokeWidth={8} strokeDasharray="14 10" opacity={fade(lt, 0.3, 0.6)} />
                <path d={`M1160,${RY + 40} L1180,${RY + 20} L1200,${RY + 40} M1160,${RY + 190} L1180,${RY + 210} L1200,${RY + 190}`} fill="none" stroke={toon.yellow} strokeWidth={8} strokeLinecap="round" opacity={fade(lt, 0.3, 0.6)} />
              </Cam>
            </Canvas>
            <Chip text="hanya beberapa meter" t={lt} at={0.6} cx={960} y={300} size={44} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#2A2F66" bottom="#2A2F66" />
            <Canvas>
              <LivingRoom t={lt} night>
                <Fig t={lt} x={620} y={840} s={0.85} hat="peci" coat={COAT_HT} pants="#C7CFDF" glassesOn shade={0.35} />
                {[0, 1, 2, 3].map((i) => (
                  <Fig key={i} t={lt} x={[880, 1080, 1280, 1480][i]} y={860} s={0.72} hat={(["peci", "hair", "peci", "pet"] as const)[i]} coat="#000" silhouette={SIL} phase={i} op={appear(lt, 0.2 + i * 0.2, 0.25)} />
                ))}
                <NameTag x={620} y={490} text="Bung Hatta" dark size={30} />
              </LivingRoom>
            </Canvas>
            <Big text="SUDAH BERKUMPUL" t={lt} at={0.3} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const go = cs(id, 5) - cut(id, 4);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <Paper x={300} y={330} w={620} h={420} rot={-2}>
                  <text x={60} y={110} fontFamily={toonFont()} fontWeight={700} fontSize={48} fill={INK}>
                    Persiapan
                  </text>
                  {[0, 1, 2].map((i) => (
                    <g key={i}>
                      <rect x={60} y={160 + i * 80} width={46} height={46} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
                      <path d={`M${110},${183 + i * 80} L${520},${183 + i * 80}`} stroke="#C9CED8" strokeWidth={12} strokeLinecap="round" />
                    </g>
                  ))}
                </Paper>
                {[0, 1, 2].map((i) => (lt > 0.3 + i * 0.25 ? <Tick key={i} x={395} y={510 + i * 80} s={0.6 * pop(lt, 0.3 + i * 0.25, 0.3)} /> : null))}
                <g transform="translate(1060 380) scale(0.55)" opacity={appear(lt, go, 0.3)}>
                  <Coach lamp={1} shade={0.4} />
                </g>
                <path d="M1030,510 L1440,510" stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={appear(lt, go, 0.3)} />
              </Canvas>
              <Big text={lt > go ? "NAIK KE KERETA" : "SELESAI"} t={lt} at={lt > go ? go : 0.2} color={toon.orange} />
            </>
          );
        },
      ]}
    />
  );
};

// ======================= V3-12 Bukan hanya para pemimpin =======================
const K12: React.FC<V> = ({ t }) => {
  const id = "k12";
  const mid4 = cue(id, "yang sedang menggendong") - 0.1;
  const mid5 = cue(id, "para menteri") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 4), mid4, cut(id, 5), mid5]}
      shots={[
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.1} x={1000} y={640}>
                <BackYard t={lt} train={{ x: 220, lamp: 1, cars: 2, k: 0.8 }} house={false} fence={ease(lt, 1.2, 1.4)} seed="k12a" />
              </Cam>
            </Canvas>
            <Big text="PAGAR KAWAT" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <BackYard
                t={lt}
                train={{ x: 220, lamp: 1, cars: 2, k: 0.8 }}
                house={false}
                fence={1}
                seed="k12b"
                behind={
                  <g>
                    {[0, 1, 2, 3, 4, 5].map((i) => {
                      const hat = (["peci", "hair", "kidLong", "kid", "hair", "peci"] as const)[i];
                      const x = lerp(1500 + i * 120, 1100 + i * 120, ease(lt, 0.2, 3));
                      return <Fig key={i} t={lt} x={x} y={RY + 80} s={hat.startsWith("kid") ? 0.32 : 0.42} hat={hat} coat="#000" silhouette={SIL} walking={lt < 3.2} flip phase={i} />;
                    })}
                  </g>
                }
              />
            </Canvas>
            <Big text={lt > cs(id, 3) - cut(id, 2) ? "KELUARGA IKUT" : "BUKAN CUMA PEJABAT"} t={lt} at={lt > cs(id, 3) - cut(id, 2) ? cs(id, 3) - cut(id, 2) : 0.2} size={84} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const p = ease(lt, 0.2, 3.4);
          const fx = lerp(1500, 1200, p);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <Cam s={1.25} x={1100} y={700}>
                  <BackYard t={lt} train={{ x: 220, lamp: 1, cars: 2, k: 0.8 }} house={false} fence={1} seed="k12c" />
                  <Fig t={lt} x={fx - 130} y={RY + 90} s={0.5} hat="pet" coat={STEWARD} pants="#3B4A6B" walking={p < 1} flip armL={64} shade={0.25} />
                  <Fig t={lt} x={fx + 20} y={RY + 90} s={0.5} hat="hair" coat={FATMA} batik walking={p < 1} flip baby shade={0.25} phase={1} />
                  <NameTag x={fx - 130} y={RY - 110} text="Sapi'ie" dark size={26} op={appear(lt, 0.8, 0.25)} />
                </Cam>
              </Canvas>
              <Chip text="salah satu catatan" t={lt} at={0.2} cx={960} y={300} size={38} dark />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.7} x={1050} y={720}>
                <BackYard t={lt} train={{ x: 220, lamp: 1, cars: 2, k: 0.8 }} house={false} fence={1} seed="k12c" />
                <Fig t={lt} x={lerp(1150, 1000, ease(lt, 0, 3))} y={RY + 90} s={0.5} hat="pet" coat={STEWARD} pants="#3B4A6B" walking flip armL={64} shade={0.25} />
                <Fig t={lt} x={lerp(1300, 1150, ease(lt, 0, 3))} y={RY + 90} s={0.5} hat="hair" coat={FATMA} batik walking flip baby shade={0.25} phase={1} />
              </Cam>
            </Canvas>
            <Chip text="Sapi'ie, pelayan kereta" t={lt} at={0.1} cx={560} y={300} size={36} dark />
            <Chip text="Ibu Fatmawati & Guntur" t={lt} at={0.5} cx={1360} y={300} size={36} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#262E63" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              {[
                ["peci", COAT_SK, false, "Presiden", 0.2],
                ["peci", COAT_HT, true, "Wakil Presiden", cue(id, "Wakil") - cut(id, 5)],
                ["hair", FATMA, false, "keluarga", cue(id, "keluarga") - cut(id, 5)],
              ].map(([hat, coat, gl, label, at], i) => (
                <g key={i} opacity={appear(lt, at as number, 0.25)}>
                  <Fig t={lt} x={480 + i * 480} y={860} s={0.85} hat={hat as "peci"} coat={coat as string} glassesOn={gl as boolean} batik={i === 2} shade={0.3} phase={i} />
                  <NameTag x={480 + i * 480} y={500} text={label as string} dark size={32} />
                </g>
              ))}
            </Canvas>
            <Big text="SIAPA SAJA?" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#262E63" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              {[
                ["peci", "#3E4A72", "para menteri", 0.1],
                ["hair", "#5D7A6B", "staf", cue(id, "staf") - mid5],
                ["pet", POLICE, "polisi pengawal", cue(id, "polisi") - mid5],
              ].map(([hat, coat, label, at], i) => (
                <g key={i} opacity={appear(lt, at as number, 0.25)}>
                  {[-70, 70].map((dx, j) => (
                    <Fig key={j} t={lt} x={480 + i * 480 + dx} y={860} s={0.7} hat={hat as "peci"} coat={coat as string} shade={0.3} phase={i + j} />
                  ))}
                  <NameTag x={480 + i * 480} y={540} text={label as string} dark size={32} />
                </g>
              ))}
            </Canvas>
            <Big text="SATU ROMBONGAN" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-13 Kembali ke adegan pembuka (sudut baru) =======================
const DarkCabin: React.FC<{ readonly t: number; readonly n?: number }> = ({ t, n = 5 }) => (
  <g>
    <Interior t={t} lamp={0} dark={1} />
    {Array.from({ length: n }, (_, i) => (
      <Fig key={i} t={t} x={260 + i * 330} y={860} s={0.62} hat={(["peci", "hair", "peci", "kidLong", "pet"] as const)[i % 5]} coat="#000" silhouette="#1A1F4E" phase={i} />
    ))}
  </g>
);

const K13: React.FC<V> = ({ t }) => {
  const id = "k13";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6), cut(id, 7), cut(id, 8)]}
      shots={[
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.0 + 0.02 * lt} x={1100} y={600}>
                <BackYard t={lt} train={{ x: 620, lamp: 1, cars: 2, k: 0.7 }} houseX={40} seed="k13a" />
              </Cam>
            </Canvas>
            <div style={{ position: "absolute", left: 1500, top: 300, transform: `scale(${pop(lt, 0.1, 0.5)}) rotate(4deg)` }}>
              <DateCalendar w={230} t={lt} flipAt={99} day="3" month="JANUARI" year="1946" />
            </div>
            <Big text="KEMBALI KE MALAM ITU" t={lt} at={0.2} size={84} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1E2565" bottom="#2C3478" />
            <Canvas>
              <CoachWall t={lt} lamp={1} shut={ease(lt, 0.1, 0.9)} windows={1} />
            </Canvas>
            <Big text="DITUTUP" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const off = 0.5;
          return (
            <>
              <Sky top="#1E2565" bottom="#2C3478" />
              <Canvas>
                <BackYard t={lt} train={{ x: 120, lamp: interpolate(lt, [off, off + 0.12], [1, 0], clamp), cars: 3, k: 0.72 }} house={false} seed="k13c" />
              </Canvas>
              <Big text="LAMPU DIPADAMKAN" t={lt} at={off} color={toon.yellow} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#0E1238" bottom="#0E1238" />
            <Canvas>
              <Cam s={0.95} x={960} y={500}>
                <DarkCabin t={lt} />
              </Cam>
            </Canvas>
            <Chip raw text="kesaksian pengawal Presiden" t={lt} at={0.3} cx={960} y={300} size={38} dark />
            <Big text="GELAP SEKALI" t={lt} at={cue(id, "gelap sekali") - cut(id, 4)} size={104} color="#BFC6F2" />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#262E63" />
              <Rails y={780} x0={-800} x1={2720} shade={1} />
              <g transform={`translate(380 ${780 - 228 * 1.3}) scale(1.3)`}>
                <Coach lamp={0} shade={0.8} />
              </g>
            </Canvas>
            <QuoteCard t={lt} lines={[{ text: "...mengira gerbong itu kosong", at: 0.4 }]} source="dikenang Bung Karno (Cindy Adams)" cx={960} y={290} w={1100} size={52} />
            <Big text="NICA" t={lt} at={0.15} size={84} color={toon.red} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#0E1238" bottom="#0E1238" />
            <Canvas>
              <Cam s={1.15} x={900} y={560}>
                <DarkCabin t={lt} n={6} />
              </Cam>
            </Canvas>
            <Big text="PADAHAL..." t={lt} at={0.2} color={toon.yellow} />
            <Chip raw text="rombongan pemerintah Republik" t={lt} at={cue(id, "rombongan pemerintah") - cut(id, 6)} cx={960} y={300} size={40} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#4E52A6" />
            <Canvas>
              <RunScape t={lt} speed={70} lamp={0} city={1} trainX={-120 + lt * 40} seed="k13g" />
            </Canvas>
            <Big text="BERGERAK, PELAN" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <JavaMap t={lt} dim={0.35}>
                <Route a={JKT} b={YOG} p={ease(lt, 0.2, 1.6) * 0.18} bend={-60} />
                <CityDot p={JKT} label="Jakarta" below />
                <CityDot p={YOG} label="Yogyakarta" below big />
                <MiniTrain x={routePt(JKT, YOG, ease(lt, 0.2, 1.6) * 0.18, -60)[0]} y={routePt(JKT, YOG, ease(lt, 0.2, 1.6) * 0.18, -60)[1] - 20} />
              </JavaMap>
            </Canvas>
            <Big text="KE YOGYAKARTA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-14 Perjalanan semalam =======================
const K14: React.FC<V> = ({ t }) => {
  const id = "k14";
  const mid3 = cue(id, "warga di stasiun") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), mid3, cut(id, 4), cut(id, 5)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#4E52A6" />
            <Canvas>
              <RunScape t={lt} speed={lerp(120, 700, ease(lt, 0, 2.5))} lamp={0} trainX={300} cars={4} seed="k14a" />
            </Canvas>
            <Big text="DIPACU LEBIH CEPAT" t={lt} at={0.3} color={toon.yellow} />
          </>
        ),
        (lt) => {
          const p = ease(lt, 0.2, 4.2);
          const leg = (a: readonly [number, number], b: readonly [number, number], q: number) => <Route a={a} b={b} p={q} bend={-30} />;
          const p1 = Math.min(1, p / 0.33);
          const p2 = Math.max(0, Math.min(1, (p - 0.33) / 0.47));
          const p3 = Math.max(0, Math.min(1, (p - 0.8) / 0.2)) * 0.6;
          const pos = p < 0.33 ? routePt(JKT, CKP, p1, -30) : p < 0.8 ? routePt(CKP, PWT, p2, -30) : routePt(PWT, YOG, p3, -30);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <JavaMap t={lt} dim={0.35}>
                  {leg(JKT, CKP, p1)}
                  {leg(CKP, PWT, p2)}
                  {leg(PWT, YOG, p3)}
                  <CityDot p={JKT} label="Jakarta" below />
                  <CityDot p={CKP} label="Cikampek" op={fade(lt, cue(id, "Cikampek") - cut(id, 2) - 0.2, cue(id, "Cikampek") - cut(id, 2))} />
                  <CityDot p={PWT} label="Purwokerto" below op={fade(lt, cue(id, "Purwokerto") - cut(id, 2) - 0.2, cue(id, "Purwokerto") - cut(id, 2))} />
                  <CityDot p={YOG} label="Yogyakarta" below />
                  <MiniTrain x={pos[0]} y={pos[1] - 20} />
                </JavaMap>
              </Canvas>
              <Chip text="singgah di beberapa stasiun" t={lt} at={0.3} cx={960} y={180} size={40} dark />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#3E428E" />
            <Canvas>
              <Cam s={1 + 0.025 * lt} x={960} y={230 + 310 / (1 + 0.025 * lt)}>
                <Station t={lt} day={0} name="STASIUN" trainX={-180} lamp={0} />
                <Worker t={lt} x={lerp(1900, 1480, ease(lt, 0.2, 2))} y={900} s={0.62} coat="#5B8BD0" tool="lamp" walking={lt < 2.2} flip />
                <Worker t={lt} x={lerp(1260, 1700, ease(lt, 1.2, 2.2))} y={900} s={0.62} coat="#E98A54" tool="lamp" walking={lt > 1.2 && lt < 3.4} phase={1} />
              </Cam>
            </Canvas>
            <Big text="BERGANTIAN MENGAWAL" t={lt} at={0.2} size={84} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#3E428E" />
            <Canvas>
              <Station
                t={lt}
                day={0}
                trainX={-180}
                lamp={0}
                crowd={
                  <g>
                    {Array.from({ length: 7 }, (_, i) => (
                      <Fig key={i} t={lt} x={240 + i * 240} y={900} s={0.5} hat={(["peci", "hair", "kid", "blangkon", "hair", "peci", "kidLong"] as const)[i]} coat="#000" silhouette="#3A3F86" armR={60 + 50 * Math.max(0, Math.sin(lt * 5 + i))} phase={i} />
                    ))}
                  </g>
                }
              />
            </Canvas>
            <Big text="DISAMBUT HANGAT" t={lt} at={0.2} color={toon.orange} />
            <Chip raw text="menurut catatan sejarah" t={lt} at={0.4} cx={400} y={74} size={36} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#0E1238" bottom="#0E1238" />
            <Canvas>
              <Cam s={1.25} x={1500} y={500}>
                <Interior t={lt} lamp={0} dark={0.8} box={ease(lt, 0.6, 0.8) * 0.35} ice={fade(lt, 0.8, 1.2)} />
              </Cam>
            </Canvas>
            <Big text="BALOK ES IKUT" t={lt} at={0.3} color="#BFE8FF" />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#4E52A6" />
            <Canvas>
              <IceCube x={760} y={560} s={2.2} rot={-8} />
              <QMark x={1180} y={520} s={1.1 * pop(lt, 0.3, 0.5)} rot={8} />
            </Canvas>
            <Big text="SEBENTAR LAGI" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-15 Tiba di Stasiun Tugu =======================
const SkyIcon: React.FC<{ readonly x: number; readonly y: number; readonly dawn: boolean }> = ({ x, y, dawn }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-150} width={340} height={260} rx={30} fill={dawn ? "#6E6FBF" : "#8CCBF5"} stroke={INK} strokeWidth={7} />
    <clipPath id={`skyi${x}`}>
      <rect x={-170} y={-150} width={340} height={260} rx={30} />
    </clipPath>
    <g clipPath={`url(#skyi${x})`}>
      <circle cx={0} cy={dawn ? 60 : -40} r={60} fill={dawn ? "#FFB347" : toon.yellow} stroke={INK} strokeWidth={6} />
      <rect x={-170} y={50} width={340} height={70} fill={dawn ? "#3A3F86" : "#9FD39A"} stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

const K15: React.FC<V> = ({ t }) => {
  const id = "k15";
  const mid1 = cue(id, "kereta tiba") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[mid1, cut(id, 2), cut(id, 4), cut(id, 5), cut(id, 6)]}
      shots={[
        (lt) => {
          const d = ease(lt, 0.2, 2.4);
          return (
            <>
              <Sky top={interpolateColors(d, [0, 1], [NIGHT_TOP, "#F7B58A"])} bottom={interpolateColors(d, [0, 1], [NIGHT_BOTTOM, "#FFE7B8"])} />
              <Canvas>
                <StarsW t={lt} op={1 - d} seed="k15a" />
                <circle cx={1500} cy={lerp(900, 640, d)} r={90} fill="#FFB347" stroke={INK} strokeWidth={6} />
                <rect x={-800} y={720} width={3520} height={780} fill={interpolateColors(d, [0, 1], ["#2C356E", "#9FCB84"])} />
                <path d="M-800,722 L2720,722" stroke={INK} strokeWidth={6} />
              </Canvas>
              <div style={{ position: "absolute", left: 790, top: 300, transform: `scale(${pop(lt, 0.1, 0.5)})` }}>
                <DateCalendar w={340} t={lt} flipAt={0.9} day="4" month="JANUARI" year="1946" prev={{ day: "3", month: "JANUARI", year: "1946" }} />
              </div>
              <Big text="KEESOKAN HARINYA" t={lt} at={0.2} color={toon.orange} />
            </>
          );
        },
        (lt) => {
          const tr = arrive(lt, 0, 2.4, -1500, -120);
          return (
            <>
              <Sky top="#FFE2B8" bottom="#FFF4DE" />
              <Canvas>
                <Station t={lt} day={1} name="TUGU" trainX={tr.x} dist={tr.dist} speed={tr.speed} lamp={0} />
              </Canvas>
              <Big text="STASIUN TUGU, YOGYAKARTA" t={lt} at={0.2} size={80} color={toon.orange} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <g opacity={appear(lt, cue(id, "menjelang subuh") - cut(id, 2) - 0.2, 0.25)}>
                <SkyIcon x={620} y={560} dawn />
                <text x={620} y={760} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={48} fill={INK}>
                  menjelang subuh
                </text>
              </g>
              <g opacity={appear(lt, cue(id, "pagi hari") - cut(id, 2) - 0.2, 0.25)}>
                <SkyIcon x={1300} y={560} dawn={false} />
                <text x={1300} y={760} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={48} fill={INK}>
                  pagi hari
                </text>
              </g>
              <text x={960} y={590} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={64} fill={toon.inkSoft} opacity={appear(lt, 1.2, 0.3)}>
                atau
              </text>
            </Canvas>
            <Chip text="Catatan jam tiba berbeda" t={lt} at={0.1} cx={960} y={300} size={44} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <div style={{ position: "absolute", left: 790, top: 300 }}>
              <DateCalendar w={340} t={lt} flipAt={-1} day="4" month="JANUARI" year="1946" />
            </div>
            <Canvas>{lt > 0.6 ? <Tick x={1180} y={340} s={1.3 * pop(lt, 0.6, 0.4)} /> : null}</Canvas>
            <Big text="TANGGALNYA SEPAKAT" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFE2B8" bottom="#FFF4DE" />
            <Canvas>
              <Station t={lt} day={1} name="TUGU" trainX={-120} lamp={0} />
              {[0, 1].map((i) => (
                <g key={i}>
                  <Fig t={lt} x={1180 + i * 300} y={900} s={0.72} hat="blangkon" beskap batik coat={i === 0 ? "#2E3A5E" : "#F1EBDD"} armR={40 + 20 * Math.max(0, Math.sin(lt * 3 + i))} phase={i} flip />
                </g>
              ))}
              <Fig t={lt} x={700} y={900} s={0.72} hat="peci" coat={COAT_SK} pants="#E2D8C3" />
              <Fig t={lt} x={900} y={900} s={0.72} hat="peci" coat={COAT_HT} pants="#C7CFDF" glassesOn phase={1} />
              {/* draf 2: label nama menempel di atas tokohnya (dulu chip mengambang) */}
              <NameTag x={1180} y={618} text="Sri Sultan HB IX" size={28} op={appear(lt, cue(id, "Sri Sultan") - cut(id, 5), 0.25)} />
              <NameTag x={1480} y={618} text="Sri Paku Alam VIII" size={28} op={appear(lt, cue(id, "Sri Paku") - cut(id, 5), 0.25)} />
            </Canvas>
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFE2B8" bottom="#FFF4DE" />
            <Canvas>
              <Cam s={1.6 + 0.03 * lt} x={960} y={420}>
                <Station t={lt} day={1} name="TUGU" trainX={-120} lamp={0} />
              </Cam>
              <Sparkle x={420} y={300} t={lt} size={60} />
              <Sparkle x={1500} y={330} t={lt} size={52} phase={2} />
            </Canvas>
            <Big text="SAMPAI DI TUJUAN" t={lt} at={0.3} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-16 Yogyakarta menjadi ibu kota =======================
const K16: React.FC<V> = ({ t }) => {
  const id = "k16";
  const mid2 = cue(id, "lalu pindah") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), mid2, cut(id, 3)]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <JavaMap t={lt}>
                <CityDot p={JKT} label="Jakarta" op={0.55} />
                <g transform={`translate(${YOG[0]} ${YOG[1] - 70}) scale(${pop(lt, 0.4, 0.5)})`}>
                  <path d="M0,-44 L13,-14 L44,-12 L20,8 L28,40 L0,22 L-28,40 L-20,8 L-44,-12 L-13,-14 Z" fill={toon.yellow} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                </g>
                <CityDot p={YOG} label="Yogyakarta" below big />
              </JavaMap>
            </Canvas>
            <Big text="IBU KOTA REPUBLIK" t={lt} at={0.3} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={780} width={3520} height={720} fill="#D6E7B0" />
              <path d="M-800,782 L2720,782" stroke={INK} strokeWidth={6} />
              <Hall x={960} y={820} w={820} color="#FFF1D6" roof="#7A5A3A" cols={4} />
            </Canvas>
            <Chip text="Pura Pakualaman" t={lt} at={0.2} cx={960} y={300} size={46} color={toon.blue} />
            <Chip raw text="tinggal sementara" t={lt} at={0.7} cx={960} y={272} size={36} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={780} width={3520} height={720} fill="#D6E7B0" />
              <path d="M-800,782 L2720,782" stroke={INK} strokeWidth={6} />
              <Hall x={960} y={820} w={900} color="#FFFFFF" roof="#8B91A3" cols={6} />
            </Canvas>
            <Chip text="Gedung Agung" t={lt} at={0.2} cx={960} y={300} size={46} color={toon.blue} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <Cam s={1.0 + 0.015 * lt} x={960} y={600}>
                <rect x={-800} y={780} width={3520} height={720} fill="#D6E7B0" />
                <path d="M-800,782 L2720,782" stroke={INK} strokeWidth={6} />
                <Hall x={960} y={820} w={900} color="#FFFFFF" roof="#8B91A3" cols={6} />
                <Flag x={960} y={520} h={200} t={lt} s={pop(lt, 0.3, 0.5)} />
                <Fig t={lt} x={560} y={880} s={0.6} hat="peci" coat="#000" silhouette="#7D6E94" />
                <Fig t={lt} x={1380} y={880} s={0.6} hat="hair" coat="#000" silhouette="#7D6E94" phase={1} />
              </Cam>
            </Canvas>
            <Big text="ISTANA KEPRESIDENAN" t={lt} at={0.3} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

export const PART_B: Record<string, React.FC<V>> = { k09: K09, k10: K10, k11: K11, k12: K12, k13: K13, k14: K14, k15: K15, k16: K16 };
