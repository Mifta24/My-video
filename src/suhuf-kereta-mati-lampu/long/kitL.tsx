import { Audio } from "@remotion/media";
import type React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SuhufLogo } from "../../brand/SuhufLogo";
import { appear, BigWord, pop, slide, toonFont } from "../../suhuf-bakteri/elements/ToonKit";
import { toon } from "../../suhuf-bakteri/theme";
import { DOLL_H, DOLL_W, PegDoll, walkBob, walkRot } from "../shorts/characters";
import { INK } from "../shorts/kit";
import { clipDuration, clipStart, getScene } from "./timing";

// Kit Long #04 "Kereta Rahasia 1946" (16:9, 1920x1080, 30 fps). Margin aman 90 px.
// Zona: baris label y 92-142 (label kiri-atas, watermark kanan-atas) | kata besar y 150-270 |
// gambar utama y ~280-880 | subtitle kotak putih, tepi bawah y = 990 (satu baris).
export const W = 1920;
export const H = 1080;
export const CX = 960;
export const M = 90;
export const BIG_Y = 168;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = (t: number, a: number, d: number) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const NIGHT_TOP = "#222B72";
export const NIGHT_BOTTOM = "#5E5FB8";
export const DAY_TOP = "#FFF4DE";
export const DAY_BOTTOM = "#FFE2B0";
export type V = { readonly t: number };

// Label "Ilustrasi AI" di semua ilustrasi (naskah V3). Satu sakelar bila Miftah ingin label ini disembunyikan
// (Shorts 14-S draf 3 menghapusnya atas permintaan Miftah; naskah Long V3 memintanya).
export const SHOW_AI_LABEL = false; // draf 2: dihapus atas permintaan Miftah (26 Des 2026)

// Zona aman: isi gambar diperkecil SAFE_K di sekitar poros (CX, SAFE_PY): kaki tokoh (y dunia ~900) naik ke ~858,
// di atas kotak subtitle (tepi atas ~890), dan puncak set (atap/jendela y ~230) turun ke ~296, di bawah kata besar.
// Chip (HTML) di bawah pita atas dipetakan dengan rumus yang sama agar tetap menempel ke objeknya.
export const SAFE_K = 0.84;
export const SAFE_PY = 640;
export const safeX = (x: number) => CX + SAFE_K * (x - CX);
export const safeY = (y: number) => SAFE_PY + SAFE_K * (y - SAFE_PY);
export const Canvas: React.FC<{ readonly children: React.ReactNode; readonly full?: boolean }> = ({ children, full = false }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    {full ? children : <g transform={`translate(${CX} ${SAFE_PY}) scale(${SAFE_K}) translate(${-CX} ${-SAFE_PY})`}>{children}</g>}
  </svg>
);

export const Sky: React.FC<{ readonly top: string; readonly bottom: string }> = ({ top, bottom }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 70%, ${bottom} 100%)` }} />
);

// Shot: tampil dari `from` sampai `to` (detik adegan). Shot pertama (from <= 0) langsung penuh;
// shot berikutnya silang-pudar 0,2 dtk. children menerima waktu lokal.
export const Shot: React.FC<{ readonly t: number; readonly from?: number; readonly to?: number; readonly children: (lt: number) => React.ReactNode }> = ({ t, from = 0, to = 9999, children }) => {
  const inn = from <= 0 ? 1 : interpolate(t, [from, from + 0.2], [0, 1], clamp);
  const out = interpolate(t, [to - 0.02, to + 0.18], [1, 0], clamp);
  const o = Math.min(inn, out);
  if (o <= 0 || t < from) {
    return null;
  }
  return <AbsoluteFill style={{ opacity: o }}>{children(t - Math.max(0, from))}</AbsoluteFill>;
};

// Daftar shot berurutan: titik potong (detik) -> render.
export const Shots: React.FC<{ readonly t: number; readonly cuts: readonly number[]; readonly shots: readonly ((lt: number) => React.ReactNode)[] }> = ({ t, cuts, shots }) => (
  <>
    {shots.map((s, i) => (
      <Shot key={i} t={t} from={i === 0 ? 0 : cuts[i - 1]} to={i < cuts.length ? cuts[i] : 9999}>
        {s}
      </Shot>
    ))}
  </>
);

// ---------------- Teks ----------------
export const Big: React.FC<{ readonly text: string; readonly t: number; readonly at?: number; readonly y?: number; readonly size?: number; readonly color?: string; readonly cx?: number; readonly width?: number; readonly pulse?: number }> = ({
  text,
  t,
  at = 0.15,
  y = BIG_Y,
  size = 92,
  color = toon.yellow,
  cx = CX,
  width = 1700,
  pulse,
}) => {
  // auto-fit: baris terpanjang maks ~1250 px (lebar huruf ~0,62 x ukuran) agar tidak menabrak pil kiri/kanan
  const longest = Math.max(...text.split("\n").map((l) => l.length));
  const fit = Math.min(size, Math.floor(1250 / (longest * 0.62)));
  return <BigWord text={text} t={t} at={at} y={y} size={fit} color={color} cx={cx} width={width} pulse={pulse} />;
};

// Pil keterangan (HTML), pusat (cx, y = tepi atas).
export const Chip: React.FC<{
  readonly text: string;
  readonly t: number;
  readonly at?: number;
  readonly cx: number;
  readonly y: number;
  readonly size?: number;
  readonly color?: string;
  readonly dark?: boolean;
  readonly rot?: number;
  readonly raw?: boolean; // true = koordinat layar apa adanya (tidak ikut zona aman Canvas)
}> = ({ text, t, at = 0, cx: cx0, y: y0, size: size0 = 40, color = INK, dark = false, rot = 0, raw = false }) => {
  // draf 2: teks kecil tidak terbaca di HP -> minimal 42 px
  const size = Math.max(42, size0);
  if (t < at) {
    return null;
  }
  // Chip pita atas (y <= 360) = label adegan: naik ke slot kata besar (adegan tanpa <Big>) agar tidak menutup objek.
  // Adegan yang memakai <Big> + chip atas memberi `raw` (posisi layar apa adanya, di bawah kata besar).
  const head = y0 <= 360;
  const cx = raw || head ? cx0 : safeX(cx0);
  const y = raw ? y0 : head ? Math.max(170, y0 - 110) : safeY(y0);
  const s = at <= 0.02 ? 1 : pop(t, at, 0.45);
  return (
    <div style={{ position: "absolute", left: cx - 700, width: 1400, top: y, display: "flex", justifyContent: "center", opacity: at <= 0.02 ? 1 : appear(t, at, 0.12), transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div
        style={{
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: size,
          letterSpacing: 1,
          color: dark ? "#fff" : INK,
          background: dark ? "rgba(20,24,56,0.88)" : "#fff",
          border: `${Math.max(4, size * 0.11)}px solid ${dark ? "#fff" : color}`,
          boxShadow: `0 ${Math.max(4, size * 0.1)}px 0 ${INK}`,
          borderRadius: 999,
          padding: `${size * 0.06}px ${size * 0.6}px ${size * 0.14}px`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Kartu kutipan (kutipan langsung dari naskah, ejaan asli).
export const QuoteCard: React.FC<{
  readonly lines: readonly { readonly text: string; readonly at: number; readonly color?: string }[];
  readonly source?: string;
  readonly t: number;
  readonly cx?: number;
  readonly y?: number;
  readonly w?: number;
  readonly size?: number;
}> = ({ lines, source, t, cx = CX, y = 300, w = 1300, size = 50 }) => (
  <div style={{ position: "absolute", left: cx - w / 2, width: w, top: y, opacity: appear(t, Math.max(0, Math.min(...lines.map((l) => l.at)) - 0.35), 0.25), transform: `scale(${0.92 + 0.08 * slide(t, 0, 0.5)})`, transformOrigin: "50% 0%" }}>
    <div
      style={{
        background: "#FFFDF6",
        border: `7px solid ${INK}`,
        borderRadius: 34,
        boxShadow: `0 12px 0 ${INK}`,
        padding: "34px 60px 30px 96px",
        position: "relative",
        fontFamily: toonFont(),
      }}
    >
      <div style={{ position: "absolute", left: 26, top: -6, fontSize: 150, fontWeight: 700, color: toon.orange, lineHeight: 1 }}>“</div>
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.22, color: l.color ?? INK, opacity: appear(t, l.at, 0.25), translate: `0px ${(1 - slide(t, l.at, 0.5)) * 12}px`, marginTop: i ? 10 : 0 }}>
          {l.text}
        </div>
      ))}
      {source ? <div style={{ marginTop: 18, fontSize: 42, fontWeight: 700, color: toon.inkSoft }}>{source}</div> : null}
    </div>
  </div>
);

// Label wajib kiri-atas: "Ilustrasi AI" (kecil), "SKEMA", "PERUMPAMAAN - bukan data".
export type TagKind = "ai" | "skema" | "analogi";
export const TopTag: React.FC<{ readonly kind: TagKind; readonly op: number }> = ({ kind, op }) => {
  if (op <= 0) {
    return null;
  }
  const big = kind !== "ai";
  const c = kind === "skema" ? toon.blueDark : kind === "analogi" ? toon.orangeDark : toon.inkSoft;
  const text = kind === "skema" ? "SKEMA" : kind === "analogi" ? "PERUMPAMAAN - bukan data" : "Ilustrasi AI";
  return (
    <div style={{ position: "absolute", left: M, top: big ? 92 : 98, opacity: op }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: big ? 12 : 8,
          fontFamily: toonFont(),
          fontWeight: big ? 700 : 600,
          fontSize: big ? 32 : 24,
          letterSpacing: big ? 2 : 1,
          color: INK,
          background: "rgba(255,255,255,0.94)",
          border: `${big ? 5 : 3}px solid ${c}`,
          boxShadow: big ? `0 5px 0 ${INK}` : undefined,
          borderRadius: 999,
          padding: big ? "3px 24px 5px 14px" : "2px 16px 4px 12px",
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ width: big ? 20 : 12, height: big ? 20 : 12, borderRadius: 20, background: c, border: big ? `4px solid ${INK}` : undefined, display: "inline-block" }} />
        {text}
      </div>
    </div>
  );
};

// Watermark kanan-atas: logo atom resmi + wordmark dalam pil krem (terbaca di langit malam maupun latar krem).
export const LongWatermark: React.FC<{ readonly hidden: readonly (readonly [number, number])[] }> = ({ hidden }) => {
  const frame = useCurrentFrame();
  let o = interpolate(frame, [0, 15], [0, 1], clamp);
  for (const [a, b] of hidden) {
    o *= Math.max(interpolate(frame, [a - 10, a], [1, 0], clamp), interpolate(frame, [b, b + 12], [0, 1], clamp));
  }
  if (o <= 0) {
    return null;
  }
  return (
    <div style={{ position: "absolute", right: M, top: 90, opacity: o, pointerEvents: "none" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "3px 22px 3px 4px",
          borderRadius: 999,
          background: "rgba(255,248,232,0.93)",
          border: `3px solid ${INK}`,
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: 4,
          color: INK,
          whiteSpace: "nowrap",
        }}
      >
        <SuhufLogo size={52} />
        SUHUF PENGETAHUAN
      </div>
    </div>
  );
};

// ---------------- Subtitle ----------------
const MAXC = 42;
const DANGLING = new Set(["yang", "apa", "dan", "di", "ke", "dari", "untuk", "dengan", "pada", "atau", "tapi", "para", "si", "seorang", "sebagai", "bahwa", "dalam", "oleh", "sampai"]);
export const splitCaption = (text: string): string[] => {
  const phrases = text.match(/[^.,:?!]+[.,:?!"]*/g) ?? [text];
  const out: string[] = [];
  for (const raw of phrases) {
    const words = raw.trim().split(/\s+/).filter(Boolean);
    let line = "";
    for (const w of words) {
      if (line && (line + " " + w).length > MAXC) {
        out.push(line);
        line = w;
      } else {
        line = line ? line + " " + w : w;
      }
    }
    if (line) {
      const prev = out[out.length - 1];
      if (prev && (prev + " " + line).length <= MAXC && (line.length < 16 || prev.length < 16)) {
        out[out.length - 1] = prev + " " + line;
      } else {
        out.push(line);
      }
    }
  }
  for (let i = 0; i < out.length - 1; i++) {
    const words = out[i].split(" ");
    let next = out[i + 1];
    while (words.length > 2 && DANGLING.has(words[words.length - 1].toLowerCase()) && (words[words.length - 1] + " " + next).length <= MAXC + 4) {
      next = words.pop() + " " + next;
    }
    out[i] = words.join(" ");
    out[i + 1] = next;
  }
  if (out.join(" ") !== text) {
    throw new Error(`Subtitle tidak sama dengan naskah: ${text}`);
  }
  return out;
};

export const CAPTION_BOTTOM = H - 990;
const Caption: React.FC<{ readonly text: string; readonly durationSec: number }> = ({ text, durationSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = splitCaption(text);
  const total = chunks.reduce((a, c) => a + c.length + 6, 0);
  let acc = 0;
  let cur: { text: string; from: number } | null = null;
  for (let i = 0; i < chunks.length; i++) {
    const from = (acc / total) * durationSec;
    acc += chunks[i].length + 6;
    const to = i === chunks.length - 1 ? 9999 : (acc / total) * durationSec;
    if (t >= from && t < to) {
      cur = { text: chunks[i], from };
      break;
    }
  }
  if (!cur) {
    return null;
  }
  const p = interpolate(t, [cur.from, cur.from + 2 / fps], [0.6, 1], clamp);
  return (
    <div style={{ position: "absolute", left: M, right: M, bottom: CAPTION_BOTTOM, display: "flex", justifyContent: "center", opacity: p }}>
      <div
        style={{
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: Math.min(56, Math.floor(1560 / (cur.text.length * 0.58))),
          lineHeight: 1.16,
          color: INK,
          background: "#fff",
          border: `6px solid ${toon.orange}`,
          boxShadow: `0 6px 0 ${INK}`,
          padding: "8px 36px 12px",
          borderRadius: 28,
          maxWidth: W - 2 * M,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {cur.text.split(" ").map((w, i) => (
          <span key={i} style={{ color: /\d/.test(w) ? toon.orangeDark : undefined }}>
            {i > 0 ? " " : ""}
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

// Kartu merek V3-02 sudah memuat "Satu lembar, satu cerita." -> tanpa subtitle dobel.
const NO_CAPTION = new Set(["k02_02"]);

export const LongVoice: React.FC<{ readonly sceneId: string }> = ({ sceneId }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      {getScene(sceneId).clips.map((c) => (
        <Sequence key={c.id} from={Math.round(clipStart(sceneId, c.id) * fps)} durationInFrames={Math.max(1, Math.round(clipDuration(c.id) * fps))} layout="none" name={`VO · ${c.id}`}>
          <Audio src={staticFile(`suhuf-kereta-mati-lampu/vo-long/${c.id}.mp3`)} />
          {NO_CAPTION.has(c.id) ? null : <Caption text={c.text} durationSec={clipDuration(c.id)} />}
        </Sequence>
      ))}
    </>
  );
};

// ---------------- Tokoh ----------------
// Figur mainan TANPA WAJAH (mood "none"). Tokoh sejarah dikenali dari atribut: peci; peci + kacamata bundar.
// Tangan = bola sederhana (bawaan PegDoll), tanpa pose rumit. (x, y) = tengah telapak kaki (koordinat <svg>).
type DollProps = React.ComponentProps<typeof PegDoll>;
export const Fig: React.FC<
  Omit<DollProps, "t" | "mood"> & {
    readonly t: number;
    readonly x: number;
    readonly y: number;
    readonly s: number;
    readonly op?: number;
    readonly walking?: boolean;
    readonly glassesOn?: boolean;
    readonly baby?: boolean;
    readonly flip?: boolean;
  }
> = ({ t, x, y, s, op = 1, walking = false, glassesOn = false, baby = false, flip = false, phase = 0, ...doll }) => {
  if (op <= 0) {
    return null;
  }
  const bob = walkBob(t + phase * 0.3, walking) * 2;
  const rot = walkRot(t + phase * 0.3, walking);
  const swing = walking ? 14 * Math.sin(t * 9 + phase) : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) translate(${(-DOLL_W * s) / 2} ${-DOLL_H * s + bob}) scale(${s})`} opacity={op}>
      <g transform={flip ? `translate(${DOLL_W} 0) scale(-1 1)` : undefined}>
        <PegDoll
          t={t}
          phase={phase}
          mood="none"
          {...doll}
          armL={baby ? -32 : (doll.armL ?? 8) + (doll.armL === undefined || doll.armL < 30 ? swing : 0)}
          armR={baby ? -32 : (doll.armR ?? 8) - (doll.armR === undefined || doll.armR < 30 ? swing : 0)}
        />
        {glassesOn && !doll.silhouette ? (
          <g fill="none" stroke={INK} strokeWidth={4.5}>
            <circle cx={80} cy={96} r={16} fill="#fff" fillOpacity={0.25} />
            <circle cx={120} cy={96} r={16} fill="#fff" fillOpacity={0.25} />
            <path d="M96,94 Q100,90 104,94" />
            <path d="M64,94 L46,90 M136,94 L154,90" />
          </g>
        ) : null}
        {baby ? (
          <g>
            <ellipse cx={100} cy={214} rx={46} ry={30} fill={doll.silhouette ?? "#FFF4DE"} stroke={INK} strokeWidth={5} />
            <circle cx={128} cy={202} r={19} fill={doll.silhouette ?? toon.skin} stroke={INK} strokeWidth={4.5} />
            <path d="M70,206 Q100,224 126,222" fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

// Label nama kecil (koordinat <svg>; x = tengah, y = tepi bawah).
export const NameTag: React.FC<{ readonly x: number; readonly y: number; readonly text: string; readonly op?: number; readonly dark?: boolean; readonly size?: number }> = ({ x, y, text, op = 1, dark = false, size: size0 = 30 }) => {
  if (op <= 0) {
    return null;
  }
  // draf 2: label nama 1,5x lebih besar agar terbaca di HP
  const size = Math.round(size0 * 1.5);
  const w = text.length * size * 0.56 + 36;
  return (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <rect x={-w / 2} y={-size - 16} width={w} height={size + 16} rx={(size + 16) / 2} fill={dark ? "rgba(20,24,56,0.86)" : "#FFFDF6"} stroke={dark ? "#FFFFFF" : INK} strokeWidth={3.5} />
      <text x={0} y={-12} textAnchor="middle" fontFamily={toonFont()} fontWeight={700} fontSize={size} fill={dark ? "#FFFFFF" : INK}>
        {text}
      </text>
    </g>
  );
};

// Panah lengkung tergambar (koordinat <svg>).
export const DrawArrow: React.FC<{ readonly d: string; readonly p: number; readonly color?: string; readonly w?: number; readonly head?: readonly [number, number, number] }> = ({ d, p, color = toon.orange, w = 16, head }) => {
  if (p <= 0) {
    return null;
  }
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.97 ? (
        <g transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`}>
          <path d="M18,0 L-22,-24 L-22,24 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};

// Tanda centang / silang (koordinat <svg>).
export const Tick: React.FC<{ readonly x: number; readonly y: number; readonly s?: number; readonly ok?: boolean }> = ({ x, y, s = 1, ok = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={46} fill={ok ? "#5DBB63" : toon.red} stroke={INK} strokeWidth={7} />
    {ok ? (
      <path d="M-22,2 L-6,18 L24,-16" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M-18,-18 L18,18 M18,-18 L-18,18" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    )}
  </g>
);

export { INK, toon };
