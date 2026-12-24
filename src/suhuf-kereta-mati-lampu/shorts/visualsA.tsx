import type React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors } from "remotion";
import { appear, BigWord, pop, Sh, slide, Sparkle, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { toon } from "../../suhuf-bakteri/theme";
import { SuhufLogo } from "../../brand/SuhufLogo";
import type { Cue } from "../elements/Sound";
import { clipStart, cue, sceneSeconds } from "../timing";
import { DOLL_H, DOLL_W, PegDoll, Rag, walkBob, walkRot } from "./characters";
import { arrive, Cloud, Coach, COACH_W, DateCalendar, House, INK, Moon, Rails, Sign, Stars, tint, Train, Warn } from "./kit";

// Shorts #04 (Kereta Mati Lampu), kanvas 1080x1920.
// Zona aman: watermark y 258-318, teks besar mulai y ~400;
// gambar utama y 560-1340; caption y ~1347-1450; >= 470 px kosong di bawah (UI Shorts 380 px).

export type V = { readonly t: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const Canvas: React.FC<{ readonly children: React.ReactNode; readonly style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

export const Sky: React.FC<{ readonly top: string; readonly bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 62%, ${bottom} 100%)` }} />
);

// Tokoh di dalam <svg>: (x, y) = tengah telapak kaki.
export const DollG: React.FC<{ readonly x: number; readonly y: number; readonly s: number; readonly op?: number; readonly rot?: number; readonly children: React.ReactNode }> = ({ x, y, s, op = 1, rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) translate(${(-DOLL_W * s) / 2} ${-DOLL_H * s}) scale(${s})`} opacity={op}>
    {children}
  </g>
);

// Label nama kecil di atas kepala tokoh (koordinat <svg>; x = tengah, y = tepi bawah label).
export const NameTag: React.FC<{ readonly x: number; readonly y: number; readonly text: string; readonly op?: number; readonly dark?: boolean }> = ({ x, y, text, op = 1, dark = false }) => {
  const size = 30;
  const w = text.length * size * 0.6 + 36;
  return (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <rect x={-w / 2} y={-size - 16} width={w} height={size + 16} rx={(size + 16) / 2} fill={dark ? "rgba(20,24,56,0.82)" : "#FFFDF6"} stroke={dark ? "#FFFFFF" : INK} strokeWidth={3.5} />
      <text x={0} y={-12} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={size} fill={dark ? "#FFFFFF" : INK}>
        {text}
      </text>
    </g>
  );
};

const Note: React.FC<{ readonly text: string; readonly y: number; readonly t: number; readonly at: number; readonly size?: number; readonly w?: number }> = ({ text, y, t, at, size = 32, w = 940 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: appear(t, at, 0.25), translate: `0px ${(1 - slide(t, at, 0.4)) * 16}px` }}>
    <div
      style={{
        maxWidth: w,
        fontFamily: toonFont(),
        fontWeight: 600,
        fontSize: size,
        lineHeight: 1.22,
        whiteSpace: "pre-line",
        color: INK,
        background: "rgba(255,255,255,0.95)",
        border: `4px solid ${INK}`,
        borderRadius: 22,
        padding: "8px 26px 10px",
        textAlign: "center",
        boxShadow: `0 5px 0 ${INK}`,
      }}
    >
      {text}
    </div>
  </div>
);

const NIGHT_TOP = "#27327E";
const NIGHT_BOTTOM = "#6C6CC4";

// ---------------- S-01 Hook: kalender 3 Januari 1946 -> kereta di belakang rumah ----------------
const S01: React.FC<V> = ({ t }) => {
  const cut = clipStart("s01", "s01_02") - 0.08;
  return (
    <>
      <Sh t={t} to={cut}>
        {(lt) => {
          const dusk = interpolate(lt, [0.2, 2.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
          const top = interpolateColors(dusk, [0, 1], ["#F49A68", NIGHT_TOP]);
          const bottom = interpolateColors(dusk, [0, 1], ["#FFD9A3", NIGHT_BOTTOM]);
          const sunY = lerp(1000, 1210, dusk);
          return (
            <>
              <Sky top={top} bottom={bottom} />
              <Canvas>
                <Stars t={lt} op={interpolate(dusk, [0.45, 1], [0, 1], clamp)} seed="s01a" y0={380} y1={1150} n={30} />
                <circle cx={880} cy={sunY} r={110} fill="#FFB347" opacity={1 - dusk * 0.9} />
                {/* deretan atap kota (siluet lembut) */}
                <path transform="translate(0 -70)" d="M-20,1340 L-20,1230 L80,1230 L130,1180 L180,1230 L260,1230 L260,1190 L330,1190 L330,1230 L420,1230 L470,1170 L520,1230 L640,1230 L640,1200 L720,1200 L720,1230 L800,1230 L860,1176 L920,1230 L1100,1230 L1100,1340 Z" fill={interpolateColors(dusk, [0, 1], ["#C9775A", "#3A3F8A"])} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                <rect x={-20} y={1268} width={1120} height={700} fill={interpolateColors(dusk, [0, 1], ["#B5684F", "#30357A"])} />
              </Canvas>
              <div style={{ position: "absolute", left: 330, top: 560, transform: `scale(${pop(lt, 0.15, 0.6)}) rotate(${-3 + Math.sin(lt * 2) * 1.5}deg)`, transformOrigin: "50% 60%" }}>
                <DateCalendar w={420} t={lt} flipAt={0.45} day="3" month="JANUARI" year="1946" />
              </div>
              <Sparkle x={250} y={560} t={lt} size={56} />
              <Sparkle x={800} y={1000} t={lt} size={50} phase={2} />
              <BigWord text="KERETA RAHASIA" t={lt} at={0.1} y={405} size={108} color={toon.yellow} width={1040} />
            </>
          );
        }}
      </Sh>
      <Sh t={t} from={cut}>
        {(lt) => {
          const cam = interpolate(lt, [0, 0.9], [-220, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
          // dua gerbong + lokomotif (sama dengan S-05/S-06); gerbong pertama berhenti di balik rumah
          const tr = arrive(lt, 0.0, 1.8, -1900, -230);
          const walkFrom = 1.25;
          const walkP = interpolate(lt, [walkFrom, walkFrom + 1.0], [0, 1], clamp);
          const moving = lt > walkFrom && lt < walkFrom + 1.0;
          const dollX = lerp(470, 704, walkP);
          const step = interpolate(lt, [walkFrom + 1.0, walkFrom + 1.3], [0, 1], clamp);
          const gone = interpolate(lt, [walkFrom + 1.3, walkFrom + 1.55], [1, 0], clamp);
          const doorOpen = interpolate(lt, [walkFrom + 0.6, walkFrom + 0.9], [0, 1], clamp);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <g transform={`translate(0 ${cam})`}>
                  <Stars t={lt} op={1} seed="s01b" y0={660} y1={880} n={16} />
                  <Moon x={930} y={760} r={44} />
                  {/* tanah di belakang rumah */}
                  <rect x={-40} y={1086} width={1160} height={900} fill={tint("#8FCB84", 1)} />
                  <path d="M-40,1086 L1120,1086" stroke={INK} strokeWidth={6} />
                  <Rails y={1080} shade={1} />
                  <Train x={tr.x} railY={1080} k={0.75} t={lt} lamp={1} shade={0.6} dist={tr.dist} speed={tr.speed} labels={["", ""]} />
                  {/* pintu gerbong kedua terbuka (ruang dalam yang terang) */}
                  <rect x={-230 + 0.75 * (654 + 572) + 2} y={1080 - 0.75 * 228 + 0.75 * 64 + 2} width={0.75 * 40 - 4} height={0.75 * 112 - 4} rx={5} fill="#FFE9A3" stroke={INK} strokeWidth={3.5} opacity={doorOpen} />
                  <DollG x={dollX} y={1100 - step * 18} s={0.36} rot={walkRot(lt, moving)} op={gone}>
                    <g transform={`translate(0 ${walkBob(lt, moving) * 2})`}>
                      <PegDoll t={lt} hat="peci" coat="#F1EBDD" pants="#E2D8C3" armL={moving ? 10 + 14 * Math.sin(lt * 9) : 8} armR={step > 0 ? 150 : moving ? 10 - 14 * Math.sin(lt * 9) : 8} mood="smile" shade={0.5} />
                    </g>
                  </DollG>
                  {/* rumah di depan (rel ada di belakangnya) */}
                  <g transform="translate(20 818) scale(0.9)">
                    <House shade={1} glow={1} />
                  </g>
                  <NameTag x={dollX} y={958 - step * 18} text="Soekarno" dark op={appear(lt, walkFrom - 0.2, 0.2) * gone} />
                  {/* rumput depan */}
                  <rect x={-40} y={1240} width={1160} height={700} fill={tint("#79B86F", 1)} />
                  <path d="M-40,1242 L1120,1242" stroke={INK} strokeWidth={6} />
                </g>
              </Canvas>
              <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(0px, ${cam}px)` }}>
                <div style={{ position: "absolute", left: 92, top: 987, width: 380, display: "flex", justifyContent: "center", opacity: appear(lt, 0.7, 0.3) }}>
                  <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 27, color: INK, background: "#FFF6E4", border: `3.5px solid ${INK}`, borderRadius: 12, padding: "1px 12px 3px", whiteSpace: "nowrap" }}>
                    Pegangsaan Timur 56
                  </div>
                </div>
              </div>
              <BigWord text={"DARI BELAKANG\nRUMAH"} t={lt} at={0.35} y={405} size={112} color={toon.orange} width={1040} />
            </>
          );
        }}
      </Sh>
    </>
  );
};

// ---------------- S-02 Satu lembar, satu cerita (dibacakan narator, draf 3) ----------------
const S02: React.FC<V> = ({ t }) => {
  const p = slide(t, 0.02, 0.6);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 170,
          top: 520,
          width: 740,
          height: 760,
          background: "#FFFDF6",
          border: `8px solid ${INK}`,
          borderRadius: 48,
          boxShadow: `0 14px 0 ${INK}`,
          transformOrigin: "50% 100%",
          transform: `perspective(1600px) rotateX(${(1 - p) * -80}deg) translateY(${(1 - p) * 160}px)`,
          opacity: appear(t, 0, 0.12),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
        }}
      >
        <div style={{ opacity: appear(t, 0.1, 0.2), transform: `scale(${pop(t, 0.1, 0.5)}) rotate(${(1 - slide(t, 0.1, 0.9)) * -40}deg)` }}>
          <SuhufLogo size={300} />
        </div>
        <div style={{ opacity: appear(t, 0.2, 0.25), fontFamily: toonFont(), fontWeight: 700, fontSize: 52, letterSpacing: 5, color: INK }}>SUHUF PENGETAHUAN</div>
        <div style={{ opacity: appear(t, 0.35, 0.25), fontFamily: toonFont(), fontWeight: 600, fontSize: 54, color: toon.orangeDark }}>Satu lembar, satu cerita.</div>
      </div>
      <Sparkle x={140} y={560} t={t} size={70} />
      <Sparkle x={880} y={500} t={t} size={56} phase={3} />
      <Sparkle x={860} y={1250} t={t} size={60} phase={5} />
    </>
  );
};

// ---------------- S-03 Jakarta tidak aman -> bengkel, diam-diam ----------------
const CityMap: React.FC<{ readonly t: number }> = ({ t }) => (
  <g>
    <defs>
      <clipPath id="s03map">
        <rect x={70} y={620} width={940} height={690} rx={44} />
      </clipPath>
    </defs>
    <g clipPath="url(#s03map)">
      <rect x={70} y={620} width={940} height={690} fill="#D6E7B0" />
      {/* laut di utara */}
      <path d={`M60,620 L1020,620 L1020,760 Q930,${790 + Math.sin(t * 2) * 6} 840,760 Q750,730 660,770 Q560,810 470,766 Q380,724 290,770 Q200,812 60,770 Z`} fill="#8CC7EE" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${170 + i * 300},${690 + (i % 2) * 22} q24,-12 48,0 q24,12 48,0`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      ))}
      {/* sungai */}
      <path d="M520,770 Q470,880 560,960 Q660,1050 590,1150 Q540,1230 600,1320" fill="none" stroke="#6FB4E6" strokeWidth={26} strokeLinecap="round" />
      {/* jalan */}
      {["M70,1000 L1010,950", "M300,760 Q320,1000 260,1310", "M800,770 Q760,1020 840,1310", "M70,1190 Q500,1150 1010,1210"].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d={d} fill="none" stroke="#FFF8E8" strokeWidth={20} strokeLinecap="round" />
        </g>
      ))}
      {/* blok rumah kecil */}
      {[
        [130, 850, "#F7B9A0"], [190, 900, "#FFE08A"], [380, 830, "#BFD6F7"], [430, 890, "#F7B9A0"], [660, 830, "#FFE08A"], [700, 890, "#BFD6F7"],
        [900, 830, "#F7B9A0"], [140, 1060, "#BFD6F7"], [380, 1050, "#FFE08A"], [680, 1060, "#F7B9A0"], [900, 1040, "#FFE08A"], [430, 1240, "#BFD6F7"], [700, 1250, "#FFE08A"],
      ].map(([x, y, c]) => (
        <g key={`${x}-${y}`}>
          <rect x={x as number} y={y as number} width={58} height={44} rx={8} fill={c as string} stroke={INK} strokeWidth={4.5} />
          <path d={`M${(x as number) - 4},${y as number} L${(x as number) + 29},${(y as number) - 22} L${(x as number) + 62},${y as number} Z`} fill="#D9663F" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        </g>
      ))}
      {/* bayangan mendung di atas peta */}
      <rect x={70} y={620} width={940} height={690} fill="#4E5872" opacity={0.2} />
    </g>
    <rect x={70} y={620} width={940} height={690} rx={44} fill="none" stroke={INK} strokeWidth={8} />
  </g>
);

const Shh: React.FC<{ readonly t: number }> = ({ t }) => (
  <g transform={`translate(880 700) rotate(${Math.sin(t * 2.4) * 4}) scale(${pop(t, 0.5)})`}>
    <circle r={84} fill="#fff" stroke={INK} strokeWidth={7} />
    <circle r={60} fill={toon.skin} stroke={INK} strokeWidth={5} />
    <path d="M-28,-12 q8,-7 16,0 M12,-12 q8,-7 16,0" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={0} cy={22} rx={14} ry={6} fill="#7A2E2E" stroke={INK} strokeWidth={3.5} />
    {/* jari telunjuk di depan bibir: kapsul sederhana + tangan bulat */}
    <rect x={-9} y={-6} width={18} height={50} rx={9} fill={toon.skin} stroke={INK} strokeWidth={4.5} />
    <circle cx={0} cy={58} r={20} fill={toon.skin} stroke={INK} strokeWidth={4.5} />
    <text x={0} y={128} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={40} fill={INK}>
      sst...
    </text>
  </g>
);

const S03: React.FC<V> = ({ t }) => {
  const cut = clipStart("s03", "s03_02") - 0.06;
  return (
    <>
      <Sh t={t} to={cut}>
        {(lt) => (
          <>
            <Sky top="#AEB8CF" bottom="#E4E8F0" />
            <Canvas>
              <CityMap t={lt} />
              <Cloud x={250 + Math.sin(lt * 0.9) * 20 + lt * 14} y={740} s={0.95} />
              <Cloud x={820 - lt * 12} y={720} s={1.0} color="#9AA0B2" />
              <Cloud x={560 + lt * 8} y={800} s={0.72} color="#B4B9C7" />
              <Warn x={540} y={980} s={1.25 * pop(lt, 0.35, 0.5)} />
            </Canvas>
            <div style={{ position: "absolute", left: 380, top: 1110, width: 320, display: "flex", justifyContent: "center", opacity: appear(lt, 0.2, 0.2) }}>
              <Sign text="JAKARTA" size={50} color={toon.blue} />
            </div>
            <BigWord text="TIDAK AMAN" t={lt} at={0.15} y={415} size={130} color={toon.yellow} width={1040} />
          </>
        )}
      </Sh>
      <Sh t={t} from={cut}>
        {(lt) => {
          const rub = (ph: number) => 140 + 18 * Math.sin(lt * 7 + ph);
          return (
            <>
              <Sky top="#E9D4A9" bottom="#F5E6C6" />
              <Canvas>
                {/* bengkel: dinding papan, jendela tinggi, rangka atap */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <path key={i} d={`M${i * 135},600 L${i * 135},1010`} stroke="#D6BD8C" strokeWidth={6} />
                ))}
                {[180, 520].map((x) => (
                  <g key={x}>
                    <rect x={x - 90} y={610} width={180} height={150} rx={14} fill="#CFE6F7" stroke={INK} strokeWidth={6} />
                    <path d={`M${x},610 L${x},760 M${x - 90},685 L${x + 90},685`} stroke={INK} strokeWidth={5} />
                    <path d={`M${x - 80},770 L${x - 150},1010 L${x + 150},1010 L${x + 80},770 Z`} fill="#FFF6D8" opacity={0.35} />
                  </g>
                ))}
                <path d="M-20,580 L1100,580" stroke={tint("#9A6338", 0)} strokeWidth={22} />
                <rect x={-20} y={950} width={1120} height={1000} fill="#C8AE84" />
                <path d="M-20,952 L1100,952" stroke={INK} strokeWidth={6} />
                {/* jalur belakang: IL.7 */}
                <Rails y={960} x0={-20} x1={1100} />
                <g transform={`translate(330 ${960 - 228 * 0.7}) scale(0.7)`}>
                  <Coach lamp={0.35} label="IL.7" />
                </g>
                <DollG x={410} y={1012} s={0.5}>
                  <PegDoll t={lt} hat="pet" coat="#5B8BD0" overall armR={rub(0)} armL={10} mood="happy" phase={0.3} holdR={<Rag />} />
                </DollG>
                <DollG x={720} y={1012} s={0.5}>
                  <PegDoll t={lt} hat="pet" coat="#E98A54" overall armL={rub(1.6)} armR={12} mood="smile" phase={1.1} holdL={<Rag />} />
                </DollG>
                {/* jalur depan: IL.8 */}
                <Rails y={1290} x0={-20} x1={1100} />
                <g transform={`translate(70 ${1290 - 228 * 0.82}) scale(0.82)`}>
                  <Coach lamp={0.35} label="IL.8" />
                </g>
                <DollG x={612} y={1300} s={0.52}>
                  <PegDoll t={lt} hat="pet" coat="#7BBF73" overall armL={rub(3.1)} armR={14} mood="happy" phase={2.2} holdL={<Rag />} />
                </DollG>
                <Shh t={lt} />
              </Canvas>
              {lt > 1.2 ? <Sparkle x={520} y={800} t={lt} size={66} /> : null}
              {lt > 2.6 ? <Sparkle x={250} y={1100} t={lt} size={62} phase={2} /> : null}
              {lt > 2.9 ? <Sparkle x={700} y={830} t={lt} size={48} phase={4} /> : null}
              <BigWord text="DIAM-DIAM" t={lt} at={0.2} y={415} size={130} color={toon.orange} width={1040} />
            </>
          );
        }}
      </Sh>
    </>
  );
};

// ---------------- S-04 Hatta ikut naik, menuju Yogyakarta ----------------
const S04: React.FC<V> = ({ t }) => {
  const doorX = 200 + 48; // tengah pintu kiri gerbong (k = 1)
  const arriveP = interpolate(t, [0.15, 1.35], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const moving = t > 0.15 && t < 1.35;
  const hx = lerp(-90, doorX, arriveP);
  const up = interpolate(t, [1.45, 1.75], [0, 1], clamp);
  const inside = interpolate(t, [1.85, 2.15], [1, 0], clamp);
  const crowd = [
    { d: 130, hat: "peci" as const },
    { d: 240, hat: "hair" as const },
  ];
  const arrowP = interpolate(t, [1.9, 2.6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const second = interpolate(t, [2.3, 3.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <>
      <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
      <Canvas>
        <Stars t={t} op={1} seed="s04" y0={300} y1={980} n={26} />
        <rect x={-40} y={1186} width={1160} height={800} fill={tint("#C8B79A", 1)} />
        <path d="M-40,1188 L1120,1188" stroke={INK} strokeWidth={6} />
        <Rails y={1180} shade={1} />
        <g transform={`translate(200 ${1180 - 228})`}>
          <Coach lamp={1} shade={0.6} />
        </g>
        {/* pintu terbuka saat rombongan naik */}
        <rect x={230} y={1018} width={36} height={104} rx={6} fill="#FFE9A3" stroke={INK} strokeWidth={4} opacity={interpolate(t, [1.1, 1.35], [0, 1], clamp)} />
        <g transform={`translate(${200 + COACH_W + 14} ${1180 - 228})`}>
          <Coach lamp={1} shade={0.6} />
        </g>
        {/* rombongan: siluet di belakang Hatta */}
        {crowd.map((c, i) => {
          const base = hx - c.d;
          const x = base + second * (i === 0 ? doorX - (hx - c.d) : 150);
          const enter = i === 0 ? interpolate(t, [3.2, 3.5], [1, 0], clamp) : 1;
          const mv = moving || (second > 0 && second < 1);
          return (
            <DollG key={i} x={x} y={1202 - (i === 0 ? interpolate(t, [3.05, 3.25], [0, 14], clamp) : 0)} s={0.5} op={enter * appear(x, 30, 60)} rot={walkRot(t + i, mv)}>
              <g transform={`translate(0 ${walkBob(t + i * 0.4, mv) * 2})`}>
                <PegDoll t={t} hat={c.hat} coat="#000" silhouette="#3A3F86" armL={mv ? 10 + 14 * Math.sin(t * 9 + i) : 8} armR={mv ? 10 - 14 * Math.sin(t * 9 + i) : 8} />
              </g>
            </DollG>
          );
        })}
        {/* Hatta: peci + kacamata bundar */}
        <DollG x={hx} y={1202 - up * 18} s={0.52} rot={walkRot(t, moving)} op={inside}>
          <g transform={`translate(0 ${walkBob(t, moving) * 2})`}>
            <PegDoll t={t} hat="peci" glasses coat="#DCE4F2" pants="#C7CFDF" armL={moving ? 10 + 14 * Math.sin(t * 9) : 8} armR={up > 0 ? 150 : moving ? 10 - 14 * Math.sin(t * 9) : 8} mood="smile" shade={0.45} />
          </g>
        </DollG>
        <NameTag x={hx} y={1000 - up * 18} text="Hatta" dark op={inside * appear(t, 0.35, 0.2)} />
        {/* tiang papan di peron depan (berdiri di tanah, di depan kereta) */}
        <rect x={699} y={660} width={22} height={640} fill={tint("#9A6338", 1)} stroke={INK} strokeWidth={5} />
        <ellipse cx={710} cy={1300} rx={40} ry={10} fill={tint("#8C7C66", 1)} stroke={INK} strokeWidth={4} />
        {/* panah keluar dari kereta menuju papan */}
        {arrowP > 0 ? (
          <g>
            <path d="M420,930 Q440,770 590,712" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrowP} />
            <path d="M420,930 Q440,770 590,712" fill="none" stroke={toon.orange} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrowP} />
            {arrowP > 0.95 ? <path d="M626,698 L582,736 L566,690 Z" fill={toon.orange} stroke={INK} strokeWidth={6} strokeLinejoin="round" /> : null}
          </g>
        ) : null}
      </Canvas>
      <div style={{ position: "absolute", left: 460, top: 560, width: 500, display: "flex", justifyContent: "center", transform: `scale(${pop(t, 0.3, 0.6)}) rotate(${Math.sin(t * 2.2) * 1.5}deg)`, transformOrigin: "50% 100%" }}>
        <Sign text="YOGYAKARTA" size={58} color={toon.orange} />
      </div>
      {arrowP > 0.95 ? <Sparkle x={900} y={520} t={t} size={60} /> : null}
    </>
  );
};

// ---------------- S-05 Lampu dimatikan -> kereta gelap melaju ----------------
const S05: React.FC<V> = ({ t }) => {
  const clickAt = cue("s05", "dimatikan") - 0.05;
  const cut = cue("s05", "saat meninggalkan") - 0.1;
  return (
    <>
      <Sh t={t} to={cut}>
        {(lt) => {
          const lamp = interpolate(lt, [clickAt, clickAt + 0.12], [1, 0], clamp);
          const lever = interpolate(lt, [clickAt - 0.06, clickAt + 0.04], [0, 1], clamp);
          return (
            <>
              <Sky top="#1E2565" bottom="#2C3478" />
              <Canvas>
                {/* dinding gerbong dari dekat */}
                <rect x={-40} y={560} width={1160} height={760} fill="#2F6E50" stroke={INK} strokeWidth={8} />
                <rect x={-40} y={590} width={1160} height={560} fill="#F4E6C2" />
                <rect x={-40} y={1180} width={1160} height={22} fill="#1F4D38" />
                {[80, 1000].map((x) => (
                  <circle key={x} cx={x} cy={1250} r={12} fill="#E8B54F" stroke={INK} strokeWidth={4} />
                ))}
                {/* jendela besar */}
                <rect x={124} y={644} width={632} height={452} rx={34} fill="#FFE9A3" opacity={0.6 * lamp} />
                <rect x={140} y={660} width={600} height={420} rx={28} fill={interpolateColors(lamp, [0, 1], ["#1D2B5C", "#FFD45E"])} stroke={INK} strokeWidth={9} />
                {/* tirai */}
                <path d="M150,668 L250,668 Q214,870 250,1072 L150,1072 Z" fill="#E9925B" stroke={INK} strokeWidth={5} opacity={0.5 + 0.5 * lamp} />
                <path d="M730,668 L630,668 Q666,870 630,1072 L730,1072 Z" fill="#E9925B" stroke={INK} strokeWidth={5} opacity={0.5 + 0.5 * lamp} />
                {/* lampu gantung di dalam */}
                <path d="M440,668 L440,730" stroke={INK} strokeWidth={5} />
                <path d="M400,770 Q440,712 480,770 Z" fill="#E8B54F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <circle cx={440} cy={784} r={16} fill={interpolateColors(lamp, [0, 1], ["#4B62A8", "#FFF7D1"])} stroke={INK} strokeWidth={4} />
                {lamp > 0 ? <circle cx={440} cy={784} r={70} fill="#FFF7D1" opacity={0.35 * lamp} /> : null}
                <path d="M190,1040 L250,950 M230,1050 L270,990" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.2 + 0.2 * (1 - lamp)} />
                {/* saklar */}
                <g transform="translate(900 860)">
                  <rect x={-66} y={-110} width={132} height={220} rx={26} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
                  <rect x={-24} y={-62} width={48} height={124} rx={20} fill="#D9DEEA" stroke={INK} strokeWidth={5} />
                  <rect x={-20} y={lerp(-58, 4, lever)} width={40} height={54} rx={16} fill={toon.orange} stroke={INK} strokeWidth={5} />
                  <circle cx={0} cy={-90} r={6} fill={INK} opacity={0.5} />
                  <circle cx={0} cy={90} r={6} fill={INK} opacity={0.5} />
                </g>
              </Canvas>
              {lt > clickAt ? (
                <div style={{ position: "absolute", left: 790, top: 650, transform: `scale(${pop(lt, clickAt, 0.4)}) rotate(-8deg)` }}>
                  <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 64, color: toon.yellow, WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke fill" }}>klik!</div>
                </div>
              ) : null}
            </>
          );
        }}
      </Sh>
      <Sh t={t} from={cut}>
        {(lt) => {
          // kamera diam: kereta (lampu mati) maju ke KANAN meninggalkan siluet kota di kiri
          const speed = 380;
          const x = -700 + speed * lt;
          return (
            <>
              <Sky top="#1D2566" bottom="#4E52A6" />
              <Canvas>
                <Stars t={lt} op={1} seed="s05" y0={600} y1={1000} n={28} />
                <Moon x={860} y={720} r={46} />
                {/* siluet kota yang ditinggalkan (bergeser ke kiri) */}
                <g>
                  <path d="M-200,1120 L-200,960 L-110,960 L-110,900 L-30,900 L-30,990 L40,990 L40,930 L120,880 L200,930 L200,1000 L280,1000 L280,950 L360,950 L360,1040 L430,1040 L430,1120 Z" fill="#30357A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  {[[-150, 990], [-70, 930], [80, 960], [150, 960], [310, 980]].map(([wx, wy]) => (
                    <rect key={`${wx}`} x={wx} y={wy} width={18} height={22} rx={3} fill="#252B6B" />
                  ))}
                </g>
                <rect x={-40} y={1166} width={1160} height={800} fill="#2C356E" />
                <path d="M-40,1168 L1120,1168" stroke={INK} strokeWidth={6} />
                {/* semak gelap di sisi rel */}
                {[60, 420, 780].map((bx) => (
                  <path key={bx} d={`M${bx},1166 q30,-60 70,-30 q30,-50 70,0 q30,-10 40,30 Z`} fill="#323C80" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                ))}
                <Rails y={1160} shade={1} />
                <Train x={x} railY={1160} k={0.52} t={lt} lamp={0} shade={1} dist={speed * lt} speed={speed} labels={["", ""]} />
              </Canvas>
              <BigWord text="LAMPU DIPADAMKAN" t={lt} at={0.05} y={420} size={96} color={toon.yellow} width={1040} />
            </>
          );
        }}
      </Sh>
    </>
  );
};

// ---------------- S-06 Esok harinya, 4 Januari: Stasiun Tugu ----------------
const S06: React.FC<V> = ({ t }) => {
  const day = interpolate(t, [0, 1.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const tr = arrive(t, 0, 1.7, -1300, 40);
  const welcomeAt = 1.9;
  const wave = (ph: number) => (t > welcomeAt + 0.3 ? 150 + 16 * Math.sin(t * 8 + ph) : 10);
  return (
    <>
      <Sky top={interpolateColors(day, [0, 1], [NIGHT_TOP, "#8CCBF5"])} bottom={interpolateColors(day, [0, 1], [NIGHT_BOTTOM, "#FFF1D2"])} />
      <Canvas>
        <Stars t={t} op={1 - day} seed="s06" y0={300} y1={900} n={20} />
        <circle cx={180} cy={lerp(760, 500, day)} r={60} fill="#FFD166" stroke={INK} strokeWidth={6} opacity={day} />
        {/* stasiun kartun (tanpa jam) */}
        <path d="M100,660 L170,580 L910,580 L980,660 Z" fill="#D9663F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={130} y={656} width={820} height={330} fill="#FFF6E4" stroke={INK} strokeWidth={7} />
        {[220, 380, 700, 860].map((x) => (
          <path key={x} d={`M${x - 46},${960} L${x - 46},${850} Q${x - 46},${800} ${x},${800} Q${x + 46},${800} ${x + 46},${850} L${x + 46},${960} Z`} fill="#BFDDFB" stroke={INK} strokeWidth={5.5} />
        ))}
        <rect x={-40} y={986} width={1160} height={900} fill="#D9CDB6" />
        <Rails y={980} />
        <Train x={tr.x} railY={980} k={0.6} t={t} lamp={0} dist={tr.dist} speed={tr.speed} labels={["", ""]} />
        {/* peron */}
        <rect x={-40} y={1002} width={1160} height={40} fill="#C7C2B8" stroke={INK} strokeWidth={6} />
        <path d="M-40,1046 L1120,1046" stroke="#F2C14E" strokeWidth={8} strokeDasharray="40 24" />
        <rect x={-40} y={1050} width={1160} height={900} fill="#E7DFCF" />
        {/* penyambut berbusana Jawa (kiri) */}
        {[0, 1].map((i) => (
          <DollG key={i} x={i === 0 ? 190 : 360} y={1186} s={0.52 * Math.min(1, pop(t, welcomeAt + i * 0.12, 0.5))} op={appear(t, welcomeAt + i * 0.12, 0.15)}>
            <PegDoll t={t} hat="blangkon" beskap batik coat={i === 0 ? "#2E3A5E" : "#F1EBDD"} armL={10} armR={wave(i)} mood="happy" phase={i * 0.9} />
          </DollG>
        ))}
        {/* rombongan tiba: berpeci (Soekarno) dan berpeci + kacamata bundar (Hatta) turun ke peron (kanan) */}
        {[0, 1].map((i) => (
          <DollG key={`r${i}`} x={i === 0 ? 690 : 860} y={1186} s={0.52 * Math.min(1, pop(t, welcomeAt - 0.25 + i * 0.12, 0.5))} op={appear(t, welcomeAt - 0.25 + i * 0.12, 0.15)}>
            <PegDoll t={t} hat="peci" glasses={i === 1} coat={i === 0 ? "#F1EBDD" : "#DCE4F2"} pants={i === 0 ? "#E2D8C3" : "#C7CFDF"} armL={i === 0 ? wave(2) : 10} armR={10} mood="smile" phase={1.7 + i} />
          </DollG>
        ))}
        {[0, 1].map((i) => (
          <NameTag key={`n${i}`} x={i === 0 ? 690 : 860} y={1016} text={i === 0 ? "Soekarno" : "Hatta"} op={appear(t, welcomeAt + 0.1 + i * 0.12, 0.2)} />
        ))}
      </Canvas>
      <div style={{ position: "absolute", left: 290, top: 600, width: 500, display: "flex", justifyContent: "center", transform: `scale(${pop(t, 0.2, 0.5)})` }}>
        <Sign text="STASIUN TUGU" size={54} color={toon.blue} />
      </div>
      <div style={{ position: "absolute", left: 830, top: 410, transform: `rotate(4deg) scale(${pop(t, 0.05, 0.5)})`, transformOrigin: "50% 50%" }}>
        <DateCalendar w={190} t={t} flipAt={0.4} day="4" month="JANUARI" prev={{ day: "3", month: "JANUARI" }} />
      </div>
      <Note text={"Disambut Sri Sultan Hamengku Buwono IX\ndan Paku Alam VIII"} y={1218} t={t} at={welcomeAt + 0.35} size={40} w={980} />
    </>
  );
};

export const PART_A: Record<string, React.FC<V>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

const s01Cut = clipStart("s01", "s01_02") - 0.08;
const s03Cut = clipStart("s03", "s03_02") - 0.06;
const s05Cut = cue("s05", "saat meninggalkan") - 0.1;
export const SFX_A: Record<string, readonly Cue[]> = {
  s01: [
    [0, "crickets", 0.55, sceneSeconds("s01")],
    [0.2, "pop", 0.4],
    [0.45, "paper", 0.5],
    [s01Cut + 0.15, "whistle-far", 0.55],
    [s01Cut + 0.2, "clack", 0.35, 1.7],
  ],
  s02: [
    [0.02, "paper", 0.7],
    [0.15, "chime", 0.55],
  ],
  s03: [
    [0.05, "rumble", 0.7],
    [0.4, "pop", 0.4],
    [s03Cut + 0.05, "swoosh", 0.35],
    [s03Cut + 0.5, "rub", 0.55],
    [s03Cut + 1.25, "tring", 0.45],
    [s03Cut + 2.0, "rub", 0.45],
    [s03Cut + 2.75, "tring", 0.4],
  ],
  s04: [
    [0.2, "steps", 0.6],
    [1.45, "steps", 0.4],
    [2.0, "pop", 0.35],
    [3.3, "tak", 0.6],
  ],
  s05: [
    [cue("s05", "dimatikan") - 0.05, "click", 0.9],
    [s05Cut, "clack", 0.55, sceneSeconds("s05") - s05Cut],
  ],
  s06: [
    [0.1, "birds", 0.45],
    [1.6, "whistle", 0.35],
    [0.4, "paper", 0.45],
    [2.0, "pop", 0.4],
  ],
};
