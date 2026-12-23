import type React from "react";
import { Easing, interpolate } from "remotion";
import { appear, BigWord, pop, Sh, Sparkle, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { toon } from "../../suhuf-bakteri/theme";
import { SuhufLogo } from "../../brand/SuhufLogo";
import type { Cue } from "../elements/Sound";
import { clipEnd, clipStart, cue, sceneSeconds } from "../timing";
import { Camera, HandFan, PegDoll } from "./characters";
import { COACH_W, Coach, CREAM, GREEN, GREEN_DARK, INK, Rails, Sign, Train, WIN_LIT } from "./kit";
import { JAKARTA, JAVA_LAND_D, MAP_BOX, YOGYAKARTA } from "./java";
import { Canvas, DollG, Sky, type V } from "./visualsA";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ICE = "#BFE8FF";
const ICE_DARK = "#7CC6EE";

const IceCube: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly rot?: number }> = ({ x, y, s, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-40} y={-40} width={80} height={80} rx={14} fill={ICE} stroke={INK} strokeWidth={5} />
    <path d="M-26,-22 L-6,-28" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <path d="M-28,-4 L-28,12" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    <path d="M10,30 L28,14" stroke={ICE_DARK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

// Garis angin/udara dingin: kurva bergelombang yang "mengalir" (dash bergerak).
const Wind: React.FC<{ readonly d: string; readonly t: number; readonly color: string; readonly w?: number; readonly phase?: number; readonly op?: number }> = ({ d, t, color, w = 10, phase = 0, op = 1 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="60 36" strokeDashoffset={-(t * 160 + phase * 40)} opacity={op} />
);

// ---------------- S-07 Coba tebak: pendingin? ----------------
const S07: React.FC<V> = ({ t }) => {
  const coolAt = cue("s07", "pendingin") + 0.15;
  const cool = t > coolAt;
  const fanAng = cool ? 150 : 140 + 22 * Math.sin(t * 14);
  const q2 = clipStart("s07", "s07_02") - 0.1;
  const blink = 0.75 + 0.25 * Math.round(0.5 + 0.5 * Math.sin(t * 7));
  return (
    <>
      <Sky top="#F6E2B8" bottom="#FBEBCB" />
      <Canvas>
        {/* dinding dalam gerbong: panel kayu + jendela bertirai */}
        <rect x={-20} y={640} width={1120} height={540} fill="#F4E0B5" />
        <rect x={-20} y={640} width={1120} height={26} fill="#C98A52" stroke={INK} strokeWidth={5} />
        <rect x={-20} y={1010} width={1120} height={170} fill="#C98A52" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${i * 180 - 20},1010 L${i * 180 - 20},1180`} stroke="#9A6338" strokeWidth={5} />
        ))}
        <path d="M-20,1010 L1100,1010" stroke={INK} strokeWidth={5} />
        {[210, 540].map((x) => (
          <g key={x}>
            <rect x={x - 120} y={690} width={240} height={170} rx={22} fill="#BFDDFB" stroke={INK} strokeWidth={6} />
            <path d={`M${x - 112},${700} L${x - 60},700 Q${x - 80},775 ${x - 60},850 L${x - 112},850 Z`} fill="#D6453D" stroke={INK} strokeWidth={4.5} />
            <path d={`M${x + 112},${700} L${x + 60},700 Q${x + 80},775 ${x + 60},850 L${x + 112},850 Z`} fill="#D6453D" stroke={INK} strokeWidth={4.5} />
            <path d={`M${x - 40},${840} L${x + 20},${715}`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
          </g>
        ))}
        {/* tempat tidur (kiri) */}
        <g>
          <rect x={30} y={930} width={360} height={150} rx={20} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
          <rect x={30} y={1010} width={360} height={90} rx={14} fill="#4C9BEA" stroke={INK} strokeWidth={6} />
          <rect x={48} y={948} width={110} height={56} rx={20} fill="#FFF6E4" stroke={INK} strokeWidth={5} />
          <rect x={18} y={880} width={30} height={240} rx={10} fill="#9A6338" stroke={INK} strokeWidth={5} />
          <rect x={30} y={1094} width={360} height={26} rx={8} fill="#9A6338" stroke={INK} strokeWidth={5} />
        </g>
        {/* meja + cangkir (kanan) */}
        <g>
          <rect x={650} y={980} width={250} height={26} rx={10} fill="#C98A52" stroke={INK} strokeWidth={5} />
          <rect x={762} y={1004} width={26} height={120} fill="#9A6338" stroke={INK} strokeWidth={5} />
          <rect x={720} y={1118} width={110} height={18} rx={8} fill="#9A6338" stroke={INK} strokeWidth={5} />
          <path d="M690,940 L730,940 L726,980 L694,980 Z" fill="#fff" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M730,950 q14,6 0,20" fill="none" stroke={INK} strokeWidth={4} />
          <rect x={800} y={950} width={70} height={30} rx={8} fill={toon.yellow} stroke={INK} strokeWidth={4.5} />
        </g>
        {/* kursi berlengan */}
        <g>
          <rect x={920} y={930} width={130} height={200} rx={30} fill="#2F6E50" stroke={INK} strokeWidth={6} />
          <rect x={910} y={1050} width={150} height={70} rx={22} fill="#3E8A64" stroke={INK} strokeWidth={6} />
        </g>
        {/* lantai karpet */}
        <rect x={-20} y={1180} width={1120} height={800} fill="#B24E2F" />
        <path d="M-20,1182 L1100,1182" stroke={INK} strokeWidth={6} />
        <DollG x={515} y={1296} s={0.8}>
          <PegDoll t={t} hat="hair" coat="#FFFFFF" pants="#3B4A78" armL={8} armR={fanAng} mood={cool ? "cool" : "hot"} holdR={<HandFan rot={cool ? 10 : -10 + 14 * Math.sin(t * 14)} />} />
        </DollG>
        {cool
          ? [0, 1, 2].map((i) => (
              <g key={i} opacity={appear(t, coolAt + i * 0.1, 0.2)} transform={`translate(${380 + i * 150} ${1000 - 30 * Math.sin(t * 2 + i)})`}>
                <path d="M0,-22 L0,22 M-19,-11 L19,11 M-19,11 L19,-11" stroke="#4C9BEA" strokeWidth={7} strokeLinecap="round" />
              </g>
            ))
          : null}
      </Canvas>
      {/* tanda tanya besar biru berkedip */}
      <div style={{ position: "absolute", left: 790, top: 650, transform: `scale(${pop(t, 0.2, 0.6) * blink}) rotate(${8 + Math.sin(t * 3) * 5}deg)`, transformOrigin: "50% 60%" }}>
        <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 300, lineHeight: 1, color: toon.blue, WebkitTextStroke: `20px ${INK}`, paintOrder: "stroke fill", textShadow: `0 16px 0 ${INK}` }}>?</div>
      </div>
      {t < q2 ? <BigWord text="COBA TEBAK!" t={t} at={0.1} y={415} size={124} color={toon.yellow} width={1040} /> : null}
      <BigWord text={"DINGINNYA\nDARI MANA?"} t={t} at={q2} y={396} size={100} color={toon.blue} width={1040} pulse={clipEnd("s07", "s07_02") + 0.05} />
    </>
  );
};

// ---------------- S-08 SKEMA: kotak es di gerbong ----------------
const S08: React.FC<V> = ({ t }) => {
  const iceIn = (i: number) => interpolate(t, [0.1 + i * 0.12, 0.45 + i * 0.12], [-120, 0], { ...clamp, easing: Easing.bounce });
  return (
    <>
      <Sky top="#FFF4DE" bottom="#FFE7BE" />
      <Canvas>
        <g transform="translate(540 930) scale(0.9) translate(-540 -930)">
        {/* potongan gerbong (skema): atap, dinding luar tebal, ruang penumpang, kotak es di ujung */}
        <path d="M60,700 Q64,640 130,634 L950,634 Q1016,640 1020,700 Z" fill="#5A6176" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={50} y={694} width={980} height={460} rx={22} fill={GREEN} stroke={INK} strokeWidth={8} />
        <rect x={80} y={722} width={600} height={404} rx={14} fill="#FFF6E4" stroke={INK} strokeWidth={5} />
        {/* dinding pemisah + lubang hembusan */}
        <rect x={680} y={722} width={22} height={404} fill={GREEN_DARK} stroke={INK} strokeWidth={5} />
        <rect x={676} y={760} width={30} height={80} rx={8} fill="#2B2D42" />
        {[778, 800, 822].map((y) => (
          <path key={y} d={`M680,${y} L702,${y}`} stroke="#8B91A3" strokeWidth={5} />
        ))}
        {/* ruang penumpang: kursi + jendela */}
        <rect x={140} y={760} width={170} height={120} rx={16} fill="#BFDDFB" stroke={INK} strokeWidth={5} />
        <rect x={420} y={760} width={170} height={120} rx={16} fill="#BFDDFB" stroke={INK} strokeWidth={5} />
        <rect x={110} y={1000} width={150} height={110} rx={24} fill="#D6453D" stroke={INK} strokeWidth={5} />
        <rect x={110} y={940} width={40} height={170} rx={16} fill="#B23A33" stroke={INK} strokeWidth={5} />
        <DollG x={420} y={1124} s={0.6}>
          <PegDoll t={t} hat="peci" coat="#F1EBDD" pants="#E2D8C3" armL={8} armR={8} mood={t > 0.9 ? "cool" : "smile"} />
        </DollG>
        {/* kotak es */}
        <rect x={720} y={740} width={290} height={380} rx={18} fill="#E6F6FF" stroke={INK} strokeWidth={6} />
        <rect x={732} y={1000} width={266} height={108} rx={12} fill="#9AD4F5" opacity={0.6} />
        <g>
          <IceCube x={800} y={1040 + iceIn(0)} s={1} rot={-4} />
          <IceCube x={920} y={1040 + iceIn(1)} s={1} rot={5} />
          <IceCube x={862} y={960 + iceIn(2)} s={0.95} rot={-8} />
        </g>
        {/* tetesan */}
        {[0, 1].map((i) => {
          const p = ((t + i * 0.55) % 1.1) / 1.1;
          return <path key={i} transform={`translate(${830 + i * 70} ${1000 + p * 90})`} d="M0,-12 Q8,0 0,6 Q-8,0 0,-12 Z" fill={ICE_DARK} stroke={INK} strokeWidth={3} opacity={1 - p} />;
        })}
        {/* udara dingin mengalir ke ruang penumpang */}
        {[0, 1, 2].map((i) => (
          <Wind key={i} d={`M700,${780 + i * 20} C600,${750 + i * 22} 520,${800 + i * 22} 420,${800 + i * 24} S260,${840 + i * 22} 160,${820 + i * 24}`} t={t} color="#4C9BEA" w={9} phase={i} op={appear(t, 0.5 + i * 0.1, 0.3) * 0.9} />
        ))}
        {/* roda (tampak skema, tanpa detail bawah gerbong) */}
        {[190, 330, 750, 890].map((x) => (
          <circle key={x} cx={x} cy={1178} r={26} fill="#D6453D" stroke={INK} strokeWidth={5} />
        ))}
        <Rails y={1206} x0={30} x1={1050} />
        </g>
      </Canvas>
      <div style={{ position: "absolute", left: 702, top: 774, width: 261, display: "flex", justifyContent: "center", transform: `scale(${pop(t, 0.15, 0.5)})` }}>
        <Sign text="KOTAK ES" size={40} color={toon.blue} />
      </div>
      <Sparkle x={930} y={880} t={t} size={44} />
      <BigWord text="BALOK ES!" t={t} at={clipStart("s08", "s08_01") + 0.1} y={415} size={140} color={ICE} width={1040} />
    </>
  );
};

// ---------------- S-09 PERUMPAMAAN: kipas + sebaskom es ----------------
const S09: React.FC<V> = ({ t }) => {
  const blade = t * 900;
  const ahh = clipEnd("s09", "s09_01") - 0.3;
  return (
    <>
      <Sky top="#FFF4DE" bottom="#FFE7BE" />
      <Canvas>
        {/* lantai + meja (tokoh berdiri di lantai, di samping meja) */}
        <rect x={-20} y={1300} width={1120} height={700} fill="#E9CFA0" />
        <path d="M-20,1302 L1100,1302" stroke={INK} strokeWidth={6} />
        <g transform="translate(-40 -50)">
        <rect x={60} y={1170} width={740} height={34} rx={12} fill="#C98A52" stroke={INK} strokeWidth={6} />
        <rect x={100} y={1200} width={30} height={160} fill="#9A6338" stroke={INK} strokeWidth={5} />
        <rect x={730} y={1200} width={30} height={160} fill="#9A6338" stroke={INK} strokeWidth={5} />
        {/* kipas angin meja (menghadap kanan) */}
        <g>
          <path d="M120,1170 Q120,1130 200,1126 Q280,1130 280,1170 Z" fill="#4C9BEA" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={186} y={980} width={28} height={150} rx={12} fill="#4C9BEA" stroke={INK} strokeWidth={5} />
          <g transform="translate(220 940)">
            <ellipse rx={62} ry={130} fill="#E8F3FC" stroke={INK} strokeWidth={6} />
            <g transform={`scale(0.45 1) rotate(${blade})`}>
              {[0, 120, 240].map((a) => (
                <path key={a} transform={`rotate(${a})`} d="M0,0 Q50,-30 110,-14 Q120,10 0,10 Z" fill={toon.orange} stroke={INK} strokeWidth={7} />
              ))}
            </g>
            <circle r={16} fill="#2C6DBE" stroke={INK} strokeWidth={5} />
            {[-90, -45, 0, 45, 90].map((y) => (
              <path key={y} d={`M${-Math.sqrt(Math.max(0, 1 - (y / 130) ** 2)) * 62},${y} L${Math.sqrt(Math.max(0, 1 - (y / 130) ** 2)) * 62},${y}`} stroke={INK} strokeWidth={2.5} opacity={0.4} />
            ))}
          </g>
        </g>
        {/* baskom berisi es */}
        <g transform="translate(560 1170)">
          <path d="M-150,-90 L150,-90 L118,0 L-118,0 Z" fill="#D9DEEA" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <IceCube x={-70} y={-110} s={0.75} rot={-10} />
          <IceCube x={10} y={-118} s={0.8} rot={6} />
          <IceCube x={84} y={-106} s={0.7} rot={14} />
          <rect x={-162} y={-100} width={324} height={24} rx={12} fill="#EEF1F7" stroke={INK} strokeWidth={6} />
        </g>
        </g>
        {/* angin: dari kipas (putih) lewat es lalu jadi biru dingin ke wajah tokoh */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Wind d={`M260,${850 + i * 40} C340,${880 + i * 40} 380,${950 + i * 12} 430,${960 + i * 10}`} t={t} color="#FFFFFF" w={12} phase={i} op={appear(t, 0.1 + i * 0.08, 0.2)} />
            <Wind d={`M430,${960 + i * 10} C520,${970 + i * 6} 640,${1000 + i * 20} 790,${1040 + i * 25}`} t={t} color="#4C9BEA" w={12} phase={i + 1} op={appear(t, 0.35 + i * 0.08, 0.2)} />
          </g>
        ))}
        <DollG x={895} y={1312} s={0.92}>
          <PegDoll t={t} hat="hair" hairWave={appear(t, 0.5, 0.3)} coat="#FF8A3D" armL={8} armR={8} mood={t > 0.8 ? "cool" : "smile"} />
        </DollG>
      </Canvas>
      {t > ahh ? (
        <div style={{ position: "absolute", left: 740, top: 860, transform: `scale(${pop(t, ahh, 0.45)}) rotate(6deg)` }}>
          <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 64, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>ahh...</div>
        </div>
      ) : null}
    </>
  );
};

// ---------------- S-10 Dulu -> kini dipajang di Museum Transportasi TMII ----------------
const PhotoFrame: React.FC<{ readonly t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 120, top: 600, width: 840, height: 560, transform: `rotate(-3deg) scale(${pop(t, 0.05, 0.6)})`, transformOrigin: "50% 50%" }}>
    <div style={{ position: "absolute", inset: 0, background: "#8A5A33", border: `8px solid ${INK}`, borderRadius: 28, boxShadow: `0 12px 0 ${INK}` }} />
    <div style={{ position: "absolute", inset: 34, background: "#EBD9B4", border: `5px solid ${INK}`, borderRadius: 12, overflow: "hidden", filter: "sepia(0.9) saturate(0.75) brightness(1.02)" }}>
      <svg width={762} height={482} viewBox="0 0 762 482" style={{ display: "block" }}>
        <rect width={762} height={482} fill="#F2E6C9" />
        <circle cx={640} cy={110} r={46} fill="#F6D98E" />
        <rect y={360} width={762} height={130} fill="#D8C49A" />
        <Rails y={354} x0={-20} x1={800} />
        <g transform={`translate(26 ${354 - 228 * 1.11}) scale(1.11)`}>
          <Coach lamp={0} glass="#DCE6EE" />
        </g>
        {/* goresan foto tua */}
        <path d="M120,30 L150,190 M560,280 L600,470" stroke="#fff" strokeWidth={3} opacity={0.5} />
      </svg>
    </div>
    {[
      [6, 6],
      [790, 6],
      [6, 510],
      [790, 510],
    ].map(([x, y]) => (
      <div key={`${x}-${y}`} style={{ position: "absolute", left: x, top: y, width: 44, height: 44, background: "#E8B54F", border: `4px solid ${INK}`, borderRadius: 8, transform: "rotate(45deg)" }} />
    ))}
  </div>
);

const S10: React.FC<V> = ({ t }) => {
  const cut = cue("s10", "ini kini dipajang") - 0.12;
  return (
    <>
      <Sh t={t} to={cut}>
        {(lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <PhotoFrame t={lt} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 1216, display: "flex", justifyContent: "center", opacity: appear(lt, 0.45, 0.25) }}>
              <div style={{ fontFamily: toonFont(), fontWeight: 600, fontSize: 34, color: INK, background: "#FFFDF6", border: `4px solid ${INK}`, borderRadius: 20, padding: "6px 24px 8px", boxShadow: `0 5px 0 ${INK}`, whiteSpace: "nowrap" }}>
                Dulu: kereta Gubernur Jenderal Hindia Belanda
              </div>
            </div>
            <BigWord text="DULU" t={lt} at={0.15} y={420} size={128} color={toon.orangeLight} width={1040} />
          </>
        )}
      </Sh>
      <Sh t={t} from={cut}>
        {(lt) => {
          const flash = interpolate(lt, [1.3, 1.6], [0, 1], clamp);
          const flash2 = interpolate(lt, [2.2, 2.5], [0, 1], clamp);
          const kid = (x: number, i: number, hat: "kid" | "kidLong", coat: string, armL: number, armR: number, hold?: React.ReactNode) => (
            <DollG key={i} x={x} y={1310 - Math.abs(Math.sin(lt * 5 + i)) * 10} s={0.44 * Math.min(1, pop(lt, 0.25 + i * 0.1, 0.5))} op={appear(lt, 0.25 + i * 0.1, 0.15)}>
              <PegDoll t={lt} hat={hat} coat={coat} pants="#3B4A78" armL={armL} armR={armR} mood="happy" phase={i} hairColor="#3A2A22" holdR={hold} />
            </DollG>
          );
          return (
            <>
              <Sky top="#FFF4DE" bottom="#FFE7BE" />
              <Canvas>
                {/* kanopi museum */}
                <path d="M30,760 L140,680 L940,680 L1050,760 Z" fill={toon.orange} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <rect x={30} y={756} width={1020} height={26} fill={toon.orangeDark} stroke={INK} strokeWidth={6} />
                {[70, 1010].map((x) => (
                  <rect key={x} x={x - 14} y={780} width={28} height={420} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
                ))}
                <rect x={-20} y={1150} width={1120} height={800} fill="#E2D4B6" />
                <path d="M-20,1152 L1100,1152" stroke={INK} strokeWidth={6} />
                <Rails y={1150} x0={40} x1={1040} />
                <g transform={`translate(${540 - ((COACH_W * 2 + 14) * 0.7) / 2} ${1150 - 228 * 0.7}) scale(0.7)`}>
                  <Coach lamp={0} glass="#BFDDFB" label="IL.7" />
                  <g transform={`translate(${COACH_W + 14} 0)`}>
                    <Coach lamp={0} glass="#BFDDFB" label="IL.8" />
                  </g>
                </g>
                {kid(330, 0, "kidLong", toon.blue, 150 + 14 * Math.sin(lt * 7), 10)}
                {kid(560, 1, "kid", toon.yellow, 155 + 12 * Math.sin(lt * 7 + 1), 155 + 12 * Math.sin(lt * 7 + 2))}
                {kid(820, 2, "kid", "#7BBF73", 10, 150, <Camera flash={Math.max(flash < 1 ? flash : 0, flash2 < 1 ? flash2 : 0)} />)}
              </Canvas>
              <div style={{ position: "absolute", left: 0, right: 0, top: 580, display: "flex", justifyContent: "center", transform: `scale(${pop(lt, 0.1, 0.5)})` }}>
                <Sign text="MUSEUM TRANSPORTASI TMII" size={44} color={toon.blue} />
              </div>
              <BigWord text="MASIH ADA" t={lt} at={0.3} y={410} size={124} color={toon.orange} width={1040} />
              <Sparkle x={150} y={860} t={lt} size={56} />
              <Sparkle x={900} y={840} t={lt} size={50} phase={3} />
            </>
          );
        }}
      </Sh>
    </>
  );
};

// ---------------- S-11 Peta Jawa: Jakarta -> Yogyakarta ----------------
const ROUTE_C: [number, number] = [(JAKARTA[0] + YOGYAKARTA[0]) / 2 - 10, (JAKARTA[1] + YOGYAKARTA[1]) / 2 - 6];
const routeAt = (p: number): [number, number] => {
  const q = 1 - p;
  return [q * q * JAKARTA[0] + 2 * q * p * ROUTE_C[0] + p * p * YOGYAKARTA[0], q * q * JAKARTA[1] + 2 * q * p * ROUTE_C[1] + p * p * YOGYAKARTA[1]];
};

const MiniTrain: React.FC<{ readonly lit?: boolean }> = ({ lit = true }) => (
  <g>
    <rect x={-74} y={-26} width={70} height={36} rx={8} fill={GREEN} stroke={INK} strokeWidth={4.5} />
    {[-62, -42, -22].map((x) => (
      <rect key={x} x={x} y={-18} width={14} height={14} rx={3} fill={lit ? WIN_LIT : "#1D2B5C"} stroke={INK} strokeWidth={2.5} />
    ))}
    <rect x={0} y={-30} width={50} height={40} rx={8} fill="#26553F" stroke={INK} strokeWidth={4.5} />
    <rect x={30} y={-44} width={12} height={18} rx={3} fill="#2E3247" stroke={INK} strokeWidth={3.5} />
    <rect x={-74} y={-26} width={70} height={8} rx={4} fill={CREAM} opacity={0.9} />
    {[-58, -22, 12, 38].map((x) => (
      <circle key={x} cx={x} cy={14} r={8} fill="#D6453D" stroke={INK} strokeWidth={3.5} />
    ))}
  </g>
);

const S11: React.FC<V> = ({ t }) => {
  const p = interpolate(t, [0.35, 2.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const N = 12;
  const head = routeAt(p);
  const ahead = routeAt(Math.min(1, p + 0.02));
  const prev = routeAt(Math.max(0, p - 0.02));
  const ang = (Math.atan2(ahead[1] - prev[1], ahead[0] - prev[0]) * 180) / Math.PI;
  const starAt = 2.65;
  return (
    <>
      <Sky top="#FFF4DE" bottom="#FFE7BE" />
      <Canvas>
        <defs>
          <clipPath id="s11map">
            <rect x={MAP_BOX.x0} y={MAP_BOX.y0} width={MAP_BOX.x1 - MAP_BOX.x0} height={MAP_BOX.y1 - MAP_BOX.y0} rx={44} />
          </clipPath>
        </defs>
        <g clipPath="url(#s11map)">
          <rect x={MAP_BOX.x0} y={MAP_BOX.y0} width={MAP_BOX.x1 - MAP_BOX.x0} height={MAP_BOX.y1 - MAP_BOX.y0} fill="#8CC7EE" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${150 + i * 230},${700 + (i % 2) * 520} q24,-12 48,0 q24,12 48,0`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          ))}
          <path d={JAVA_LAND_D} fill="#8FD18A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
        <rect x={MAP_BOX.x0} y={MAP_BOX.y0} width={MAP_BOX.x1 - MAP_BOX.x0} height={MAP_BOX.y1 - MAP_BOX.y0} rx={44} fill="none" stroke={INK} strokeWidth={8} />
        {/* garis putus-putus yang "digambar" kereta */}
        {Array.from({ length: N }, (_, i) => {
          const a = i / N;
          const b = (i + 0.42) / N;
          if (a > p) {
            return null;
          }
          const s0 = routeAt(a);
          const s1 = routeAt(Math.min(b, p));
          return <line key={i} x1={s0[0]} y1={s0[1]} x2={s1[0]} y2={s1[1]} stroke={toon.orangeDark} strokeWidth={9} strokeLinecap="round" />;
        })}
        {/* titik kota */}
        {[JAKARTA, YOGYAKARTA].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={13} fill="#fff" stroke={INK} strokeWidth={5} />
        ))}
        {p < 1 ? (
          <g transform={`translate(${head[0]} ${head[1] - 18}) rotate(${ang * 0.5}) scale(0.9)`}>
            <MiniTrain />
          </g>
        ) : null}
        {t > starAt ? (
          <g transform={`translate(${YOGYAKARTA[0]} ${YOGYAKARTA[1] - 6}) scale(${pop(t, starAt, 0.6) * 1.15}) rotate(${Math.sin(t * 3) * 6})`}>
            <circle r={78} fill="#FFE9A3" opacity={0.45} />
            <path d="M0,-58 L16,-18 L58,-16 L25,10 L36,52 L0,28 L-36,52 L-25,10 L-58,-16 L-16,-18 Z" fill="#FFC531" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
        ) : null}
      </Canvas>
      <div style={{ position: "absolute", left: JAKARTA[0] - 150, top: JAKARTA[1] - 108, width: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, 0.15, 0.4)})` }}>
        <Sign text="Jakarta" size={38} color="#FFFFFF" textColor={INK} pad="2px 18px 6px" />
      </div>
      <div style={{ position: "absolute", left: YOGYAKARTA[0] - 170, top: YOGYAKARTA[1] + 62, width: 340, display: "flex", justifyContent: "center", transform: `scale(${pop(t, starAt - 0.1, 0.4)})` }}>
        <Sign text="Yogyakarta" size={38} color="#FFFFFF" textColor={INK} pad="2px 18px 6px" />
      </div>
      <div style={{ position: "absolute", left: 740, top: 1176, width: 210, textAlign: "center", opacity: appear(t, 0.2, 0.3), fontFamily: toonFont(), fontWeight: 700, fontSize: 34, color: "#1F4E7A" }}>Pulau Jawa</div>
      <BigWord text={"AWAL IBU KOTA\nDI YOGYAKARTA"} t={t} at={cue("s11", "jadi awal") - 0.1} y={402} size={96} color={toon.orange} width={1040} pulse={starAt} />
    </>
  );
};

// ---------------- S-12 Penutup: logo + @suhufpengetahuan ----------------
const S12: React.FC<V> = ({ t }) => {
  const x = lerp(-640, 1180, interpolate(t, [0.05, sceneSeconds("s12")], [0, 1], clamp));
  return (
    <>
      <Sky top="#FFF4DE" bottom="#FFE7BE" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ transform: `scale(${pop(t, 0.02, 0.6)}) rotate(${(1 - Math.min(1, pop(t, 0.02, 0.9))) * -30}deg)` }}>
          <SuhufLogo size={340} />
        </div>
        <div style={{ opacity: appear(t, 0.2, 0.25), fontFamily: toonFont(), fontWeight: 700, fontSize: 68, color: INK, letterSpacing: 1 }}>@suhufpengetahuan</div>
      </div>
      <Canvas>
        <Rails y={1236} x0={-40} x1={1120} />
        <Train x={x} railY={1236} k={0.3} t={t} lamp={1} dist={x + 640} speed={700} labels={["", ""]} />
      </Canvas>
      <Sparkle x={210} y={600} t={t} size={60} />
      <Sparkle x={830} y={620} t={t} size={52} phase={2} />
    </>
  );
};

export const PART_B: Record<string, React.FC<V>> = { s07: S07, s08: S08, s09: S09, s10: S10, s11: S11, s12: S12 };

const s10Cut = cue("s10", "ini kini dipajang") - 0.12;
export const SFX_B: Record<string, readonly Cue[]> = {
  s07: [
    [0.15, "pop", 0.4],
    [0.25, "swoosh", 0.3],
    [cue("s07", "pendingin") + 0.15, "chime", 0.35],
    [clipStart("s07", "s07_02") - 0.1, "pop", 0.4],
    [clipEnd("s07", "s07_02") + 0.02, "ticktock", 0.75],
  ],
  s08: [
    [0.1, "thud", 0.55],
    [0.3, "crack", 0.6],
    [0.75, "drip", 0.55],
    [1.5, "crack", 0.4],
  ],
  s09: [
    [0, "fan", 0.4, sceneSeconds("s09")],
    [clipEnd("s09", "s09_01") - 0.3, "sigh", 0.6],
  ],
  s10: [
    [0.05, "paper", 0.5],
    [s10Cut, "ding", 0.55],
    [s10Cut + 0.3, "kids", 0.45],
    [s10Cut + 1.3, "click", 0.4],
    [s10Cut + 2.2, "click", 0.35],
  ],
  s11: [
    [0.3, "clack", 0.35, 2.3],
    [0.35, "whistle", 0.25],
    [2.65, "chime", 0.5],
  ],
  s12: [
    [0.02, "chime", 0.55],
    [0.5, "whistle", 0.3],
  ],
};
