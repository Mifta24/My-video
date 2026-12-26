import type React from "react";
import { interpolate } from "remotion";
import { SuhufLogo } from "../../brand/SuhufLogo";
import { appear, pop, Sparkle, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { Coach, COACH_W, Rails, Train } from "../shorts/kit";
import { JKT, YOG } from "./javaL";
import { Big, Canvas, Chip, clamp, ease, Fig, INK, lerp, NameTag, QuoteCard, Shots, Sky, toon, type V } from "./kitL";
import { CityDot, JavaMap, NIGHT_BOTTOM, NIGHT_TOP } from "./scenesA";
import { Cam, COAT_SK, fade, Flag, Hall, ICE, ICE_DARK, IceCube, Interior, Paper, RoundTable, RunScape, Station, Wind, Worker, Workshop } from "./sets";
import { cs, cue } from "./timing";

// Long #04 bagian C: V3-17..V3-23 (k17..k23).
const DAY_TOP = "#FFF4DE";
const DAY_BOTTOM = "#FFE2B0";
const cut = (id: string, n: number, d = 0.12) => cs(id, n) - d;
const STEWARD = "#F4F1E8";
const FATMA = "#E98AA8";

// ======================= V3-17 Sjahrir tetap di Jakarta =======================
const TwoCities: React.FC<{ readonly t: number; readonly p: number }> = ({ t, p }) => (
  <JavaMap t={t}>
    <CityDot p={JKT} label="Jakarta" big />
    <CityDot p={YOG} label="Yogyakarta" below big />
    {/* ikon: meja perundingan (Jakarta), gedung pemerintahan (Yogyakarta) */}
    <g transform={`translate(${JKT[0] + 40} ${JKT[1] + 210}) scale(${0.55 * pop(t, 0.3, 0.5)})`}>
      <rect x={-160} y={-20} width={320} height={34} rx={10} fill="#C98A52" stroke={INK} strokeWidth={8} />
      <rect x={-130} y={10} width={24} height={90} fill="#9A6338" stroke={INK} strokeWidth={6} />
      <rect x={106} y={10} width={24} height={90} fill="#9A6338" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={-50} width={120} height={34} rx={6} fill="#FFFDF6" stroke={INK} strokeWidth={6} />
    </g>
    <g transform={`translate(${YOG[0]} ${YOG[1] - 70}) scale(${0.36 * pop(t, 0.5, 0.5)})`}>
      <Hall x={0} y={0} w={420} color="#FFFFFF" roof="#8B91A3" cols={4} />
    </g>
    <g opacity={p}>
      <path d={`M${JKT[0] + 60},${JKT[1] + 40} Q${(JKT[0] + YOG[0]) / 2},${JKT[1] + 300} ${YOG[0] - 60},${YOG[1] - 20}`} fill="none" stroke={toon.orangeDark} strokeWidth={8} strokeDasharray="18 14" />
    </g>
  </JavaMap>
);

const K17: React.FC<V> = ({ t }) => {
  const id = "k17";
  const mid2 = cue(id, "supaya perundingan") - 0.1;
  const mid4 = cue(id, "dan diplomasi") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), mid2, cut(id, 3), cut(id, 4), mid4]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <rect x={-800} y={780} width={3520} height={720} fill="#E2D4B6" />
              <path d="M-800,782 L2720,782" stroke={INK} strokeWidth={6} />
              <Rails y={800} x0={-800} x1={2720} />
              <Train x={lerp(500, 1300, ease(lt, 0.2, 2))} railY={800} k={0.45} t={lt} lamp={0} labels={["", ""]} glass="#CFE6F7" dist={lt * 300} speed={300} smoke />
              <Fig t={lt} x={360} y={880} s={0.72} hat="peci" coat="#3E4A72" glassesOn />
            </Canvas>
            <Big text="TIDAK SEMUA IKUT" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={780} width={3520} height={720} fill="#D6E7B0" />
              <path d="M-800,782 L2720,782" stroke={INK} strokeWidth={6} />
              <Hall x={1260} y={820} w={760} color="#FFF6E4" cols={5} />
              <Fig t={lt} x={520} y={880} s={0.95} hat="peci" coat="#3E4A72" glassesOn />
              <NameTag x={520} y={480} text="Sutan Sjahrir" size={32} op={appear(lt, 0.3, 0.2)} />
            </Canvas>
            <Chip text="Perdana Menteri" t={lt} at={0.4} cx={960} y={300} size={44} color={toon.blue} />
            <Chip text="tetap di Jakarta" t={lt} at={cue(id, "tetap tinggal") - cut(id, 2)} cx={960} y={390} size={40} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FBE6C2" bottom="#FBE6C2" />
            <Canvas>
              <rect x={-800} y={560} width={3520} height={940} fill="#B9864F" />
              <path d="M-800,562 L2720,562" stroke={INK} strokeWidth={6} />
              <Fig t={lt} x={620} y={800} s={0.8} hat="peci" coat="#3E4A72" glassesOn />
              <Fig t={lt} x={1300} y={800} s={0.8} hat="hair" coat="#000" silhouette="#7D6E94" flip phase={1} />
              <RoundTable x={960} y={860} w={700}>
                <g transform="translate(960 702)">
                  <rect x={-140} y={-24} width={130} height={40} rx={6} fill="#FFFDF6" stroke={INK} strokeWidth={4} />
                  <rect x={10} y={-24} width={130} height={40} rx={6} fill="#FFFDF6" stroke={INK} strokeWidth={4} />
                </g>
              </RoundTable>
            </Canvas>
            <Big text="PERUNDINGAN" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <TwoCities t={lt} p={fade(lt, 0.8, 1.4)} />
            </Canvas>
            <Big text="DUA KOTA" t={lt} at={0.2} size={104} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Cam s={1.3} x={1250} y={620}>
                <TwoCities t={lt + 3} p={1} />
              </Cam>
            </Canvas>
            <Chip text="Pemerintahan: Yogyakarta" t={lt} at={0.2} cx={960} y={300} size={42} color={toon.blue} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <TwoCities t={lt + 3} p={1} />
            </Canvas>
            <Big text="PEMERINTAHAN & DIPLOMASI" t={lt} at={0.15} size={80} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-18 Kembali ke balok es =======================
const K18: React.FC<V> = ({ t }) => {
  const id = "k18";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={lerp(0.86, 1.2, ease(lt, 0.3, 3))} x={lerp(960, 1460, ease(lt, 0.3, 3))} y={480}>
                <Interior t={lt} lamp={0} />
              </Cam>
            </Canvas>
            <Big text="KEMBALI KE BALOK ES" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={1.4} x={1600} y={480}>
                <Interior t={lt} lamp={0} />
              </Cam>
            </Canvas>
            <Chip text="pendingin ruangan" t={lt} at={0.2} cx={620} y={330} size={44} color={toon.blue} />
            <Chip text="cara kerjanya berbeda?" t={lt} at={0.8} cx={620} y={430} size={38} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F4E0B5" bottom="#F4E0B5" />
            <Canvas>
              <Cam s={1.4} x={1600} y={480}>
                <Interior t={lt} lamp={0} box={ease(lt, 0.3, 0.8)} ice={fade(lt, 0.6, 1.0)} />
              </Cam>
              {lt > 1.0 ? <Sparkle x={1500} y={360} t={lt} size={60} /> : null}
            </Canvas>
            <Big text="PENDINGIN BALOK ES" t={lt} at={0.5} color={ICE} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-19 Cara kerjanya (SKEMA + PERUMPAMAAN) =======================
const IceBoxSchema: React.FC<{ readonly t: number; readonly air: number; readonly melt?: number; readonly ice?: number }> = ({ t, air, melt = 0, ice = 1 }) => {
  const k = 1 - melt * 0.45;
  return (
    <g>
      {/* gerbong dipotong (SKEMA) */}
      <rect x={180} y={300} width={1560} height={560} rx={40} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      <rect x={200} y={320} width={1520} height={30} rx={12} fill={CREAM_L} />
      {/* kotak es */}
      <rect x={340} y={420} width={400} height={360} rx={22} fill="#E6F6FF" stroke={INK} strokeWidth={7} />
      {ice > 0
        ? [
            [440, 700, -4],
            [600, 704, 5],
            [520, 600, -6],
            [660, 590, 4],
          ].map(([x, y, r], i) => <IceCube key={i} x={x} y={y + (1 - k) * 60} s={1.0 * k} rot={r} op={ice} />)
        : null}
      {melt > 0 ? <rect x={356} y={760 - 30 * melt} width={368} height={14 + 30 * melt} rx={6} fill="#8CC7EE" opacity={0.8} /> : null}
      <text x={540} y={474} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={46} fill={INK}>
        kotak es
      </text>
      {/* kipas penghembus */}
      <g transform="translate(262 600)">
        <circle r={52} fill="#fff" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${t * 400 * Math.min(1, air * 2)})`}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M0,0 Q30,-14 40,-40 Q10,-36 0,0" fill={toon.blue} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />
          ))}
        </g>
      </g>
      {/* aliran udara: hangat masuk -> sejuk keluar ke ruangan */}
      <Wind d="M110,600 L320,600" t={t} color={toon.orange} w={12} op={air} />
      <Wind d="M740,520 C900,520 980,460 1160,460 L1640,460" t={t} color={ICE_DARK} w={14} op={air} />
      <Wind d="M740,640 C900,640 980,620 1160,620 L1640,620" t={t} color={ICE_DARK} w={14} phase={2} op={air} />
      <Wind d="M740,760 C900,760 980,760 1160,760 L1640,760" t={t} color={ICE_DARK} w={14} phase={4} op={air} />
      <text x={1300} y={420} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={46} fill={toon.blueDark} opacity={air}>
        udara lebih sejuk
      </text>
      <text x={1300} y={820} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={toon.inkSoft} opacity={air}>
        ruangan gerbong
      </text>
    </g>
  );
};
const CREAM_L = "#F3EBD8";

const K19: React.FC<V> = ({ t }) => {
  const id = "k19";
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6), cut(id, 7)]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <IceBoxSchema t={lt} air={0} ice={0} />
            </Canvas>
            <Big text="CARA KERJANYA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <IceBoxSchema t={lt} air={0} ice={fade(lt, 0.2, 0.6)} />
            </Canvas>
            <Big text="KOTAK KHUSUS" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <IceBoxSchema t={lt} air={fade(lt, 0.2, 0.8)} />
            </Canvas>
            <Big text="UDARA LEWAT ES" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFF1E0" bottom="#FFE6C9" />
            <Canvas>
              {/* PERUMPAMAAN: kipas meja meniup wadah es */}
              <rect x={-800} y={760} width={3520} height={740} fill="#E2C9A0" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              <g transform="translate(560 760)">
                <rect x={-20} y={-200} width={40} height={200} fill="#8B91A3" stroke={INK} strokeWidth={6} />
                <ellipse cx={0} cy={-6} rx={110} ry={22} fill="#8B91A3" stroke={INK} strokeWidth={6} />
                <circle cx={0} cy={-300} r={130} fill="#fff" stroke={INK} strokeWidth={8} />
                <g transform={`translate(0 -300) rotate(${lt * 500})`}>
                  {[0, 120, 240].map((a) => (
                    <path key={a} d="M0,0 Q60,-30 80,-90 Q20,-80 0,0" fill={toon.blue} stroke={INK} strokeWidth={5} transform={`rotate(${a})`} />
                  ))}
                </g>
                <circle cx={0} cy={-300} r={16} fill={INK} />
              </g>
              <g transform="translate(1180 760)">
                <path d="M-170,-170 L170,-170 L140,0 L-140,0 Z" fill="#E6F6FF" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <IceCube x={-70} y={-60} s={0.9} rot={-6} />
                <IceCube x={60} y={-56} s={0.9} rot={5} />
                <IceCube x={0} y={-140} s={0.85} rot={-3} />
              </g>
              <Wind d="M700,-0 M700,460 L990,460" t={lt} color={toon.orange} w={12} />
              <Wind d="M1360,480 L1800,480" t={lt} color={ICE_DARK} w={14} />
              <Wind d="M1360,560 L1800,560" t={lt} color={ICE_DARK} w={14} phase={2} />
            </Canvas>
            <Big text="BAYANGKAN SAJA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <IceBoxSchema t={lt} air={1} melt={ease(lt, 0.1, 2.4)} />
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M${420 + i * 90},${780} q-12,26 0,36 q12,-10 0,-36`} fill="#8CC7EE" stroke={INK} strokeWidth={3} opacity={fade(lt, 0.5 + i * 0.3, 0.8 + i * 0.3)} transform={`translate(0 ${((lt * 40 + i * 20) % 40) - 20})`} />
              ))}
            </Canvas>
            <Big text="LAMA-LAMA MENCAIR" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FFE2B8" bottom="#FFF4DE" />
            <Canvas>
              <Cam s={1.1} x={960} y={512}>
              <Station t={lt} day={1} trainX={-120} lamp={0} />
              <Worker t={lt} x={lerp(1800, 1100, ease(lt, 0.2, 2.2))} y={900} s={0.62} coat="#5B8BD0" tool="none" walking={lt < 2.4} flip />
              <g transform={`translate(${lerp(1800, 1100, ease(lt, 0.2, 2.2)) - 70} 820)`}>
                <IceCube x={0} y={0} s={0.7} />
              </g>
              <Worker t={lt} x={lerp(2000, 1350, ease(lt, 0.6, 2.2))} y={900} s={0.62} coat="#E98A54" tool="none" walking={lt < 2.8} flip phase={1} />
              </Cam>
            </Canvas>
            <Chip raw text="menurut beberapa catatan" t={lt} at={0.2} cx={400} y={74} size={36} />
            <Big text="ES BARU DIMASUKKAN" t={lt} at={0.3} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <IceBoxSchema t={lt} air={1} />
            </Canvas>
            <Big text="SEDERHANA" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-20 Gerbongnya masih ada (ilustrasi museum) =======================
const Museum: React.FC<{ readonly t: number; readonly cam?: number }> = ({ t }) => (
  <g>
    <rect x={-800} y={-400} width={3520} height={1900} fill="#EFE6D6" />
    {/* rangka atap museum */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M${-60 + i * 400},120 L${140 + i * 400},40 L${340 + i * 400},120`} fill="none" stroke="#B8A88C" strokeWidth={10} />
    ))}
    <path d="M-800,120 L2720,120" stroke="#B8A88C" strokeWidth={10} />
    <rect x={-800} y={760} width={3520} height={740} fill="#C9B99A" />
    <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
    <Rails y={780} x0={-800} x1={2720} />
    {/* tali pembatas */}
    {[160, 560, 960, 1360, 1760].map((x) => (
      <g key={x}>
        <rect x={x - 8} y={820} width={16} height={110} rx={6} fill="#C9962E" stroke={INK} strokeWidth={4} />
        <circle cx={x} cy={818} r={14} fill="#E8B54F" stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M160,840 Q360,880 560,840 Q760,880 960,840 Q1160,880 1360,840 Q1560,880 1760,840" fill="none" stroke={toon.red} strokeWidth={9} />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${170 + i * (COACH_W + 40) * 0.82} ${780 - 228 * 0.82}) scale(0.82)`}>
        <Coach lamp={0} glass="#CFE6F7" label={i === 0 ? "IL.7" : "IL.8"} />
      </g>
    ))}
    <Sparkle x={300} y={250} t={t} size={44} />
  </g>
);

const K20: React.FC<V> = ({ t }) => {
  const id = "k20";
  const mid1 = cue(id, "kabar baiknya") - 0.1;
  const mid3 = cue(id, "itu sekarang") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[mid1, cut(id, 2), cut(id, 3), mid3, cut(id, 4)]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <g opacity={0.9}>
                {[0, 1].map((i) => (
                  <g key={i} transform={`translate(${250 + i * 720} 420) scale(0.62)`}>
                    <Coach lamp={0} glass="#CFE6F7" label={i === 0 ? "IL.7" : "IL.8"} />
                  </g>
                ))}
              </g>
              <circle cx={1660} cy={520} r={90} fill="#fff" stroke={INK} strokeWidth={7} />
              <text x={1660} y={556} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={100} fill={toon.blue}>
                ?
              </text>
            </Canvas>
            <Big text="SEPERTI APA?" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Cam s={1.0 + 0.01 * lt} x={960} y={560}>
                <Museum t={lt} />
              </Cam>
            </Canvas>
            <Big text="MASIH ADA" t={lt} at={0.2} size={104} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Cam s={1.06} x={960} y={600}>
                <Museum t={lt} />
              </Cam>
            </Canvas>
            <Chip text="Museum Transportasi TMII" t={lt} at={0.2} cx={960} y={300} size={46} color={toon.blue} />
            <Chip text="Taman Mini Indonesia Indah, Jakarta" t={lt} at={1.4} cx={960} y={390} size={34} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.4} x={760} y={650}>
                <RunScape t={lt} speed={200} lamp={0} trainX={200} cars={3} labels={["IL.8", "IL.7", ""]} seed="k20d" />
              </Cam>
            </Canvas>
            <Chip text="dulu: diam-diam keluar Jakarta" t={lt} at={0.3} cx={960} y={300} size={40} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Cam s={1.25} x={760} y={560}>
                <Museum t={lt} />
              </Cam>
            </Canvas>
            <Chip text="kini: koleksi museum" t={lt} at={0.2} cx={960} y={300} size={44} color={toon.blue} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <Museum t={lt} />
              {[0, 1, 2].map((i) => (
                <Fig key={i} t={lt} x={lerp(1900 + i * 160, 1100 + i * 180, ease(lt, 0.1, 2.4))} y={900} s={0.5} hat={(["hair", "kid", "peci"] as const)[i]} coat={["#E98A54", "#7BBF73", "#5B8BD0"][i]} walking={lt < 2.5} flip phase={i} />
              ))}
            </Canvas>
            <Big text="LIHAT LANGSUNG" t={lt} at={0.3} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-21 Bayi Republik =======================
const Podium: React.FC<{ readonly t: number; readonly listeners?: number }> = ({ t, listeners = 1 }) => (
  <g>
    <rect x={-800} y={-400} width={3520} height={1900} fill="#F2D9B0" />
    <rect x={560} y={110} width={800} height={140} rx={20} fill={toon.red} stroke={INK} strokeWidth={7} />
    <rect x={560} y={180} width={800} height={70} rx={0} fill="#fff" stroke={INK} strokeWidth={7} />
    <rect x={-800} y={560} width={3520} height={940} fill="#C98A52" />
    <path d="M-800,562 L2720,562" stroke={INK} strokeWidth={6} />
    <Fig t={t} x={960} y={600} s={0.78} hat="peci" coat={COAT_SK} pants="#E2D8C3" armR={50 + 15 * Math.sin(t * 2.5)} />
    <path d="M880,600 L900,470 L1020,470 L1040,600 Z" fill="#9A6338" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <NameTag x={960} y={330} text="Bung Karno" size={30} />
    <g opacity={listeners}>
      {Array.from({ length: 8 }, (_, i) => (
        <Fig key={i} t={t} x={180 + i * 222} y={940} s={0.5} hat="pet" coat="#2F5E8E" overall phase={i} />
      ))}
    </g>
  </g>
);

const K21: React.FC<V> = ({ t }) => {
  const id = "k21";
  const mid4 = cue(id, "mereka sedang membawa") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), mid4, cut(id, 5), cut(id, 6)]}
      shots={[
        (lt) => (
          <>
            <Sky top="#F2D9B0" bottom="#F2D9B0" />
            <Canvas>
              <Cam s={0.9 + 0.01 * lt} x={960} y={560}>
                <Podium t={lt} />
              </Cam>
            </Canvas>
            <Chip raw text="para pegawai kereta api" t={lt} at={1.2} cx={960} y={662} size={38} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F2D9B0" bottom="#F2D9B0" />
            <Canvas>
              <Cam s={1.25} x={1500} y={440}>
                <Podium t={lt} listeners={0} />
              </Cam>
            </Canvas>
            <QuoteCard
              t={lt}
              lines={[
                { text: "menyelamatkan Presiden,", at: cue(id, "menyelamatkan Presiden") - cut(id, 2) },
                { text: "sekaligus menyelamatkan negara", at: cue(id, "sekaligus") - cut(id, 2), color: toon.red },
              ]}
              cx={1360}
              y={370}
              w={1000}
              size={48}
            />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={0.88} x={960} y={500}>
                <RunScape t={lt} speed={240} lamp={0} trainX={240} cars={3} seed="k21c" />
              </Cam>
            </Canvas>
            <Big text="ISTILAHNYA SENDIRI" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#E9D4A9" bottom="#F5E6C6" />
            <Canvas>
              <g transform="translate(0 40)">
                <Paper x={360} y={560} w={1200} h={300} rot={-1}>
                  {[70, 130, 190, 250].map((ly) => (
                    <path key={ly} d={`M80,${ly} L1120,${ly}`} stroke="#C9CED8" strokeWidth={12} strokeLinecap="round" />
                  ))}
                </Paper>
              </g>
            </Canvas>
            <Chip text="kepada Cindy Adams" t={lt} at={0.2} cx={960} y={300} size={44} color={toon.blue} />
          </>
        ),
        (lt) => {
          const grow = ease(lt, 0.2, 2.6);
          return (
            <>
              <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
              <Canvas>
                <RunScape t={lt} speed={260} lamp={0} trainX={140} cars={3} seed="k21e" />
                {/* simbol halus: tunas kecil merah-putih tumbuh di atas kereta (bukan bayi literal) */}
                <g transform={`translate(1500 330) scale(${0.4 + 0.6 * grow})`} opacity={fade(lt, 0.2, 0.6)}>
                  <circle r={120} fill="#FFF7D1" opacity={0.25} />
                  <path d="M0,80 L0,-20" stroke="#5FAE5A" strokeWidth={14} strokeLinecap="round" />
                  <path d="M0,10 Q-60,-10 -70,-70 Q-10,-60 0,10" fill="#7BCB6F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  <path d="M0,-10 Q60,-30 70,-90 Q10,-80 0,-10" fill="#7BCB6F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                  <g transform="translate(-30 -150)">
                    <rect x={0} y={0} width={60} height={20} fill={toon.red} stroke={INK} strokeWidth={4} />
                    <rect x={0} y={20} width={60} height={20} fill="#fff" stroke={INK} strokeWidth={4} />
                  </g>
                </g>
              </Canvas>
              <QuoteCard t={lt} lines={[{ text: "bayi Republik Indonesia", at: 0.1, color: toon.red }]} source="Bung Karno, kepada Cindy Adams" cx={760} y={290} w={940} size={56} />
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <g transform="translate(960 620)">
                <rect x={-260} y={-170} width={520} height={340} rx={36} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
                <text x={0} y={-40} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={70} fill={toon.red}>
                  PAS!
                </text>
                <text x={0} y={60} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={44} fill={INK}>
                  Republik masih bayi
                </text>
              </g>
            </Canvas>
            <Big text="PAS SEKALI" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              <rect x={380} y={560} width={1160} height={22} rx={11} fill="#E7E9F2" stroke={INK} strokeWidth={5} />
              <rect x={380} y={560} width={1160 * ease(lt, 0.2, 1.2)} height={22} rx={11} fill={toon.red} stroke={INK} strokeWidth={5} />
              {[380, 1540].map((x, i) => (
                <g key={x}>
                  <circle cx={x} cy={571} r={24} fill="#fff" stroke={INK} strokeWidth={6} />
                  <text x={x} y={660} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={42} fill={INK}>
                    {i === 0 ? "17 Agustus 1945" : "Januari 1946"}
                  </text>
                </g>
              ))}
              <Flag x={1540} y={530} h={180} t={lt} s={pop(lt, 1.2, 0.5)} />
            </Canvas>
            <Big text="BARU BEBERAPA BULAN" t={lt} at={0.2} size={84} color={toon.orange} />
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-22 Penutup — nama-nama yang jarang kita dengar =======================
const K22: React.FC<V> = ({ t }) => {
  const id = "k22";
  const nameAt = cs(id, 9);
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), cut(id, 3), cut(id, 4), cut(id, 5), cut(id, 6), cut(id, 7), cut(id, 8), nameAt - 0.25]}
      shots={[
        (lt) => (
          <>
            <Sky top="#F2D9B0" bottom="#F2D9B0" />
            <Canvas>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(${440 + i * 520} 560) rotate(${-3 + i * 3})`}>
                  <rect x={-200} y={-150} width={400} height={300} rx={20} fill="#FFFDF6" stroke={INK} strokeWidth={7} />
                  <Fig t={lt} x={0} y={110} s={0.55} hat={i === 1 ? "peci" : "peci"} coat={i === 0 ? COAT_SK : i === 1 ? "#3E4A72" : "#DCE4F2"} glassesOn={i !== 0} phase={i} />
                </g>
              ))}
            </Canvas>
            <Big text="NAMA PARA PEMIMPIN" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.5 - 0.03 * lt} x={1100} y={640}>
                <RunScape t={lt} speed={80} lamp={0} trainX={300} cars={3} seed="k22b" />
              </Cam>
            </Canvas>
            <Big text="LIHAT LAGI" t={lt} at={0.2} color={toon.yellow} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#EBD7AE" bottom="#EBD7AE" />
            <Canvas>
              <Workshop t={lt} cars={1} trainX={640} k={0.9}>
                <Worker t={lt} x={520} y={880} s={0.6} coat="#5B8BD0" tool="hammer" />
                <Worker t={lt} x={1420} y={880} s={0.6} coat="#E98A54" tool="rag" phase={1} flip />
              </Workshop>
            </Canvas>
            <Chip text="pekerja bengkel" t={lt} at={0.2} cx={960} y={300} size={46} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#8CCBF5" bottom="#FFF1D2" />
            <Canvas>
              <rect x={-800} y={560} width={3520} height={940} fill="#D8C49A" />
              <path d="M-800,562 L2720,562" stroke={INK} strokeWidth={6} />
              <Rails y={760} x0={-800} x1={2720} />
              <Train x={lerp(-600, 200, ease(lt, 0.1, 2.4))} railY={760} k={0.5} t={lt} lamp={0} labels={["", "", ""]} glass="#CFE6F7" dist={lt * 200} speed={lt < 2.5 ? 200 : 0} smoke={false} />
              <Worker t={lt} x={1600} y={900} s={0.62} coat="#E98A54" tool="flag" />
            </Canvas>
            <Chip text="petugas langsir" t={lt} at={0.2} cx={960} y={300} size={46} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#262E63" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              <Fig t={lt} x={lerp(1200, 860, ease(lt, 0.1, 3))} y={880} s={0.85} hat="pet" coat={STEWARD} pants="#3B4A6B" walking flip armL={64} shade={0.25} />
              <Fig t={lt} x={lerp(1420, 1080, ease(lt, 0.1, 3))} y={880} s={0.85} hat="hair" coat={FATMA} batik walking flip baby shade={0.25} phase={1} />
            </Canvas>
            <Chip text="pelayan kereta" t={lt} at={0.2} cx={960} y={300} size={46} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#3E428E" />
            <Canvas>
              <Cam s={1.14 - 0.025 * lt} x={960} y={230 + 310 / (1.14 - 0.025 * lt)}>
                <Station t={lt} day={0} trainX={-180} lamp={0} />
                <Worker t={lt} x={1400} y={900} s={0.62} coat="#5B8BD0" tool="lamp" />
                <Worker t={lt} x={1640} y={900} s={0.62} coat="#7BBF73" tool="lamp" phase={1} flip />
              </Cam>
            </Canvas>
            <Chip text="pengawal sepanjang jalan" t={lt} at={0.2} cx={960} y={160} size={44} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#FBE6C2" bottom="#FBE6C2" />
            <Canvas>
              <rect x={-800} y={560} width={3520} height={940} fill="#B9864F" />
              <path d="M-800,562 L2720,562" stroke={INK} strokeWidth={6} />
              <Fig t={lt} x={760} y={820} s={0.85} hat="peci" coat={COAT_SK} pants="#E2D8C3" />
              <Fig t={lt} x={1160} y={820} s={0.85} hat="peci" coat="#DCE4F2" glassesOn phase={1} />
            </Canvas>
            <Big text="KEPUTUSAN PARA PEMIMPIN" t={lt} at={0.2} size={80} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#F2D9B0" bottom="#F2D9B0" />
            <Canvas>
              <rect x={-800} y={760} width={3520} height={740} fill="#D8C49A" />
              <path d="M-800,762 L2720,762" stroke={INK} strokeWidth={6} />
              {Array.from({ length: 7 }, (_, i) => (
                <Fig
                  key={i}
                  t={lt}
                  x={240 + i * 240}
                  y={880}
                  s={0.62}
                  hat={(["pet", "pet", "pet", "pet", "pet", "pet", "pet"] as const)[i]}
                  coat={[STEWARD, "#5B8BD0", "#E98A54", "#7BBF73", "#C77DBB", "#5B8BD0", "#E98A54"][i]}
                  overall={i > 0}
                  pants={i === 0 ? "#3B4A6B" : undefined}
                  phase={i}
                  op={appear(lt, 0.15 + i * 0.18, 0.25)}
                />
              ))}
            </Canvas>
            <Big text="KERJA BANYAK ORANG" t={lt} at={0.4} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#1D2566" bottom="#3E428E" />
            <Canvas>
              <RunScape t={lt} speed={120} lamp={0} trainX={-260 + lt * 50} cars={3} seed="k22i" />
            </Canvas>
            <div style={{ position: "absolute", left: 0, right: 0, top: 270, display: "flex", justifyContent: "center", opacity: appear(lt, 0.2, 0.5), transform: `scale(${0.96 + 0.04 * appear(lt, 0.2, 0.8)})` }}>
              <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 150, color: "#FFFDF6", WebkitTextStroke: `12px ${INK}`, paintOrder: "stroke fill", textShadow: `0 8px 0 ${INK}`, letterSpacing: 4 }}>Sapi&apos;ie</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: appear(lt, 0.9, 0.5) }}>
              <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 40, color: "#fff", background: "rgba(20,24,56,0.85)", borderRadius: 999, padding: "4px 34px 8px", border: "4px solid #fff" }}>pelayan kereta, 1946</div>
            </div>
          </>
        ),
      ]}
    />
  );
};

// ======================= V3-23 CTA dan outro =======================
const K23: React.FC<V> = ({ t }) => {
  const id = "k23";
  const mid2 = cue(id, "atau AC") - 0.1;
  return (
    <Shots
      t={t}
      cuts={[cut(id, 2), mid2, cut(id, 3), cut(id, 4), cut(id, 5)]}
      shots={[
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <Canvas>
              {[0, 1].map((i) => (
                <g key={i} transform={`translate(${500 + i * 920} 600) rotate(${i ? 3 : -3}) scale(${pop(lt, 0.2 + i * 0.3, 0.5)})`}>
                  <rect x={-300} y={-220} width={600} height={440} rx={34} fill={i ? "#E6F6FF" : "#2A3278"} stroke={INK} strokeWidth={8} />
                  {i ? (
                    <g>
                      <IceCube x={-60} y={40} s={1.4} rot={-6} />
                      <IceCube x={90} y={46} s={1.4} rot={6} />
                    </g>
                  ) : (
                    <g transform="translate(-280 -80) scale(0.55)">
                      <Coach lamp={0} shade={0.8} />
                    </g>
                  )}
                </g>
              ))}
              <g opacity={appear(lt, 0.6, 0.2)}>
                <circle cx={960} cy={600} r={62} fill="#fff" stroke={INK} strokeWidth={7} />
                <text x={960} y={622} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={60} fill={INK}>
                  vs
                </text>
              </g>
            </Canvas>
            <Big text="MANA YANG BIKIN KAGET?" t={lt} at={0.2} size={84} color={toon.orange} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={NIGHT_TOP} bottom={NIGHT_BOTTOM} />
            <Canvas>
              <Cam s={1.3} x={900} y={640}>
                <RunScape t={lt} speed={160} lamp={0} trainX={260} cars={3} seed="k23b" />
              </Cam>
            </Canvas>
            <Chip text="kereta tanpa lampu" t={lt} at={0.2} cx={960} y={300} size={46} dark />
          </>
        ),
        (lt) => (
          <>
            <Sky top="#E6F6FF" bottom="#FFF4DE" />
            <Canvas>
              <IceCube x={760} y={600} s={2.4} rot={-8} />
              <IceCube x={1160} y={610} s={2.2} rot={6} />
            </Canvas>
            <Chip text="AC balok es" t={lt} at={0.1} cx={960} y={300} size={50} color={toon.blue} />
          </>
        ),
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <div style={{ position: "absolute", left: 560, top: 330, width: 800, height: 420, background: "#fff", border: `8px solid ${INK}`, borderRadius: 36, boxShadow: `0 12px 0 ${INK}`, padding: 40, boxSizing: "border-box", fontFamily: toonFont() }}>
              <div style={{ fontSize: 36, fontWeight: 700, color: toon.inkSoft }}>Komentar</div>
              <div style={{ marginTop: 24, height: 70, borderRadius: 20, border: `5px solid ${toon.blue}`, display: "flex", alignItems: "center", paddingLeft: 24, fontSize: 40, fontWeight: 700, color: INK }}>
                {"Yang bikin kaget...".slice(0, Math.floor(interpolate(lt, [0.3, 1.6], [0, 19], clamp)))}
              </div>
              <div style={{ marginTop: 30, display: "flex", gap: 16 }}>
                {[0, 1].map((i) => (
                  <div key={i} style={{ width: 160, height: 26, borderRadius: 99, background: "#E7E9F2" }} />
                ))}
              </div>
            </div>
            <Big text="TULIS DI KOMENTAR" t={lt} at={0.2} color={toon.orange} />
          </>
        ),
        (lt) => {
          const press = cue(id, "subscribe") - cut(id, 4);
          const pressed = lt > press + 0.3;
          return (
            <>
              <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
                <div style={{ transform: `scale(${pop(lt, 0.1, 0.5)})` }}>
                  <SuhufLogo size={230} />
                </div>
                <div
                  style={{
                    fontFamily: toonFont(),
                    fontWeight: 700,
                    fontSize: 56,
                    letterSpacing: 3,
                    color: "#fff",
                    background: pressed ? "#8B91A3" : toon.red,
                    border: `7px solid ${INK}`,
                    boxShadow: `0 ${pressed ? 3 : 10}px 0 ${INK}`,
                    transform: `translateY(${pressed ? 7 : 0}px) scale(${pop(lt, 0.4, 0.5)})`,
                    borderRadius: 26,
                    padding: "10px 60px 16px",
                  }}
                >
                  {pressed ? "SUBSCRIBED" : "SUBSCRIBE"}
                </div>
              </div>
            </>
          );
        },
        (lt) => (
          <>
            <Sky top={DAY_TOP} bottom={DAY_BOTTOM} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: appear(lt, 0, 0.3) }}>
              <SuhufLogo size={300} />
              <div style={{ fontFamily: toonFont(), fontWeight: 700, fontSize: 58, letterSpacing: 6, color: INK }}>SUHUF PENGETAHUAN</div>
              <div style={{ fontFamily: toonFont(), fontWeight: 600, fontSize: 50, color: toon.orangeDark }}>Sampai jumpa di lembar berikutnya.</div>
            </div>
          </>
        ),
      ]}
    />
  );
};

export const PART_C: Record<string, React.FC<V>> = { k17: K17, k18: K18, k19: K19, k20: K20, k21: K21, k22: K22, k23: K23 };
export const K23_LOGO_FROM = () => cut("k23", 4);
