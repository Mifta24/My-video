import type React from "react";
import { AbsoluteFill, interpolate, Interactive, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { toon } from "../../suhuf-bakteri/theme";
import { MusicBed, SfxList } from "../elements/Sound";
import type { Cue } from "../elements/Sound";
import { LongVoice, LongWatermark, SHOW_AI_LABEL, TopTag, type TagKind, type V } from "./kitL";
import { PART_A } from "./scenesA";
import { PART_B } from "./scenesB";
import { PART_C } from "./scenesC";
import { cs, cue, FPS, longTotalFrames, sceneFrames, sceneFrom, sceneSeconds, scenesLong } from "./timing";

// Long #04 "Kereta Rahasia 1946" (14-L), 1920x1080, 30 fps. Narasi = naskah V3 (vo/spec-long.json).
const VISUALS: Record<string, React.FC<V>> = { ...PART_A, ...PART_B, ...PART_C };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const cut = (id: string, n: number, d = 0.12) => cs(id, n) - d;
const END = 9999;

// ---------- Label wajib (detik adegan): SKEMA / PERUMPAMAAN; sisanya "Ilustrasi AI" ----------
type Span = readonly [from: number, to: number, kind: TagKind | "none"];
const TAGS: Record<string, readonly Span[]> = {
  k02: [[cut("k02", 2), END, "none"]], // kartu merek: logo, bukan ilustrasi
  k04: [[cut("k04", 4), END, "skema"]], // peta Jakarta -> Yogyakarta
  k08: [[0, cut("k08", 4), "skema"]], // SKEMA interior
  k09: [[cut("k09", 6), cut("k09", 7), "skema"]], // Manggarai -> Pegangsaan
  k13: [[cut("k13", 8), END, "skema"]], // peta awal perjalanan
  k14: [[cut("k14", 2), cut("k14", 3), "skema"]], // peta Cikampek, Purwokerto
  k16: [[0, cut("k16", 2), "skema"]], // peta Yogyakarta
  k17: [[cut("k17", 3), END, "skema"]], // peta dua kota
  k19: [
    [0, cut("k19", 4), "skema"],
    [cut("k19", 4), cut("k19", 5), "analogi"],
    [cut("k19", 5), cut("k19", 6), "skema"],
    [cut("k19", 7), END, "skema"],
  ],
  k23: [[cut("k23", 4), END, "none"]], // logo + subscribe
};
const tagAt = (sceneId: string, t: number): TagKind | "none" => {
  for (const [a, b, k] of TAGS[sceneId] ?? []) {
    if (t >= a && t < b) {
      return k;
    }
  }
  return SHOW_AI_LABEL ? "ai" : "none";
};
const SceneTags: React.FC<{ readonly sceneId: string; readonly t: number }> = ({ sceneId, t }) => {
  const kinds: TagKind[] = ["ai", "skema", "analogi"];
  return (
    <>
      {kinds.map((k) => (
        <TopTag key={k} kind={k} op={tagAt(sceneId, t) === k ? 1 : 0} />
      ))}
    </>
  );
};

// ---------- SFX (baris AUDIO naskah, SFX prosedural Shorts 14-S) ----------
const SFX: Record<string, readonly Cue[]> = {
  k01: [
    [0, "crickets", 0.5, cut("k01", 5)],
    [cut("k01", 2), "rumble", 0.45],
    [cut("k01", 2) + 1.4, "tak", 0.4],
    [cut("k01", 4) + 0.4, "steps", 0.5],
    [cut("k01", 4) + 1.6, "steps", 0.45],
    [cut("k01", 5) + 0.3, "thud", 0.5],
    [cs("k01", 6) + 0.23, "click", 0.8],
    [cut("k01", 7), "clack", 0.45, cut("k01", 9) - cut("k01", 7)],
    [cs("k01", 10) - 0.2, "chime", 0.35],
    [cut("k01", 13), "clack", 0.3, sceneSeconds("k01") - cut("k01", 13)],
  ],
  k02: [
    [0.1, "whistle-far", 0.45],
    [cut("k02", 2), "paper", 0.6],
    [cut("k02", 2) + 0.35, "ding", 0.45],
  ],
  k03: [
    [cut("k03", 4) + 0.2, "whistle-far", 0.3],
    [cut("k03", 6), "ticktock", 0.25],
  ],
  k04: [
    [0.15, "paper", 0.6],
    [0.6, "paper", 0.4],
    [cut("k04", 3) + 1.6, "thud", 0.5],
    [cs("k04", 5), "swoosh", 0.4],
  ],
  k05: [
    [0, "ticktock", 0.22, cut("k05", 6) - 0.3],
    [cue("k05", "kereta api dinilai") + 0.6, "ding", 0.4],
    [cut("k05", 3) + 0.2, "steps", 0.45],
    [cut("k05", 4) + 1.0, "thud", 0.55],
    [cut("k05", 8), "crickets", 0.4, sceneSeconds("k05") - cut("k05", 8)],
  ],
  k06: [
    [0.3, "steps", 0.4],
    [cut("k06", 2) + 0.2, "tak", 0.5],
    [cut("k06", 2) + 0.9, "tak", 0.45],
    [cut("k06", 3) + 0.4, "rub", 0.4],
    [cut("k06", 3) + 2.0, "tak", 0.4],
    [cut("k06", 4) + 0.5, "pop", 0.4],
    [cut("k06", 4) + 1.06, "pop", 0.4],
    [cut("k06", 4) + 1.62, "pop", 0.4],
    [cut("k06", 4) + 2.18, "pop", 0.4],
  ],
  k07: [
    [0.3, "chime", 0.35],
    [cut("k07", 2) + 0.4, "tak", 0.4],
    [cut("k07", 3) + 0.2, "pop", 0.45],
    [cut("k07", 4) + 0.1, "pop", 0.45],
    [cue("k07", "sekarang dipakai"), "swoosh", 0.4],
  ],
  k08: [
    [0.2, "fan", 0.18, cut("k08", 4) - 0.2],
    [cue("k08", "meja"), "pop", 0.35],
    [cue("k08", "kursi"), "pop", 0.35],
    [cue("k08", "tempat tidur"), "pop", 0.35],
    [cue("k08", "kamar mandi"), "pop", 0.35],
    [cut("k08", 4), "crickets", 0.35, sceneSeconds("k08") - cut("k08", 4)],
    [cut("k08", 5) + 0.4, "rumble", 0.35],
  ],
  k09: [
    [0, "clack", 0.35, cut("k09", 2)],
    [cut("k09", 2) + 1.6, "thud", 0.45],
    [cut("k09", 3), "clack", 0.35, cut("k09", 4) - cut("k09", 3)],
    [cut("k09", 6), "clack", 0.25, sceneSeconds("k09") - cut("k09", 6)],
  ],
  k10: [
    [0.3, "clack", 0.3, 2.6],
    [cut("k10", 2) + 0.4, "thud", 0.45],
    [cut("k10", 2) + 1.2, "thud", 0.4],
    [cut("k10", 2) + 2.0, "thud", 0.4],
    [cut("k10", 4) + 0.3, "tak", 0.4],
  ],
  k11: [
    [0, "rumble", 0.35],
    [0.6, "crickets", 0.45, sceneSeconds("k11") - 0.6],
    [cut("k11", 5) + 0.3, "steps", 0.4],
  ],
  k12: [
    [0.9, "rub", 0.3],
    [cut("k12", 2), "steps", 0.45],
    [cut("k12", 2) + 1.1, "steps", 0.4],
    [cut("k12", 4), "steps", 0.4],
    [cut("k12", 4) + 1.2, "steps", 0.4],
    [0, "crickets", 0.3, sceneSeconds("k12")],
  ],
  k13: [
    [0, "crickets", 0.35, cut("k13", 4)],
    [cut("k13", 2) + 0.4, "thud", 0.5],
    [cut("k13", 3) + 0.5, "click", 0.8],
    [cut("k13", 7), "clack", 0.35, sceneSeconds("k13") - cut("k13", 7)],
  ],
  k14: [
    [0, "clack", 0.45, cut("k14", 3)],
    [cut("k14", 3) + 0.2, "whistle", 0.35],
    [cut("k14", 3) + 0.6, "steps", 0.35],
    [cue("k14", "warga di stasiun"), "kids", 0.25],
    [cut("k14", 4) + 0.6, "tring", 0.4],
    [cut("k14", 5), "clack", 0.3, sceneSeconds("k14") - cut("k14", 5)],
  ],
  k15: [
    [0.3, "birds", 0.45],
    [cue("k15", "kereta tiba") - 0.1, "whistle", 0.45],
    [cue("k15", "kereta tiba") + 1.8, "rumble", 0.35],
    [cut("k15", 4) + 0.6, "ding", 0.45],
    [cut("k15", 5), "birds", 0.35],
  ],
  k16: [
    [0.4, "chime", 0.4],
    [cut("k16", 3) + 0.3, "pop", 0.35],
  ],
  k17: [
    [0.2, "whistle-far", 0.35],
    [cut("k17", 3) + 0.2, "paper", 0.5],
    [cut("k17", 4) + 0.3, "pop", 0.35],
    [cut("k17", 4) + 0.5, "pop", 0.35],
  ],
  k18: [
    [cut("k18", 3) + 0.3, "rub", 0.35],
    [cut("k18", 3) + 0.8, "tring", 0.5],
  ],
  k19: [
    [cut("k19", 2) + 0.2, "tring", 0.35],
    [cut("k19", 3) + 0.2, "fan", 0.3, cut("k19", 5) - cut("k19", 3) - 0.2],
    [cut("k19", 5) + 0.5, "drip", 0.45],
    [cut("k19", 5) + 1.4, "drip", 0.4],
    [cut("k19", 6) + 0.3, "steps", 0.35],
    [cut("k19", 7), "fan", 0.2, sceneSeconds("k19") - cut("k19", 7)],
  ],
  k20: [
    [cue("k20", "kabar baiknya") - 0.1, "chime", 0.35],
    [cut("k20", 4) + 0.3, "steps", 0.3],
  ],
  k21: [
    [cue("k21", "mereka sedang membawa") - 0.1, "paper", 0.4],
    [cut("k21", 5) + 0.2, "ding", 0.35],
  ],
  k22: [
    [cut("k22", 3) + 0.4, "tak", 0.4],
    [cut("k22", 4) + 0.3, "clack", 0.25, 2.2],
    [cut("k22", 5) + 0.2, "steps", 0.35],
    [cut("k22", 9) + 0.2, "clack", 0.25, sceneSeconds("k22") - cut("k22", 9) - 0.2],
  ],
  k23: [
    [cut("k23", 3) + 0.3, "pop", 0.4],
    [cue("k23", "subscribe") + 0.3, "click", 0.7],
    [cut("k23", 5), "ding", 0.4],
  ],
};

const LongSceneInner = ({ sceneId }: { readonly sceneId: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const Visual = VISUALS[sceneId];
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: toon.bg }} />
      {/* kamera mengambang pelan (label, watermark, subtitle tidak ikut bergerak) */}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(t * 0.7) * 5}px, ${Math.cos(t * 0.55) * 6}px) scale(${1.012 + 0.008 * Math.sin(t * 0.8 + 1)})`, transformOrigin: "50% 50%" }}>
        {Visual ? <Visual t={t} /> : null}
      </div>
      <SceneTags sceneId={sceneId} t={t} />
      <LongVoice sceneId={sceneId} />
      <SfxList cues={SFX[sceneId] ?? []} />
    </>
  );
};

export const KeretaLongScene = Interactive.create({
  Component: LongSceneInner,
  layout: "absolute-fill",
  schema: { sceneId: { type: "string", default: "k01", description: "ID segmen k01..k23 (= V3-01..V3-23)" } },
});

// ---------- Musik: misteri (k01..k14) -> silang-pudar ke ceria mulai k15 (tiba di Tugu) ----------
const BASE = 0.07;
const F = (id: string, sec = 0) => sceneFrom(id) + Math.round(sec * FPS);
const shape = (f: number) => {
  const fadeIn = interpolate(f, [0, 20], [0, 1], clamp);
  // tipis saat gelap (k13: "gelap sekali") dan saat nama Sapi'ie
  const dark = 1 - 0.5 * interpolate(f, [F("k13", cut("k13", 4)), F("k13", cut("k13", 4)) + 10, F("k13", cut("k13", 7)), F("k13", cut("k13", 7)) + 20], [0, 1, 1, 0], clamp);
  const name = 1 - 0.4 * interpolate(f, [F("k22", cut("k22", 9)) - 10, F("k22", cut("k22", 9)), F("k23") - 10, F("k23")], [0, 1, 1, 0], clamp);
  const out = interpolate(f, [longTotalFrames - 75, longTotalFrames - 4], [1, 0], clamp);
  return BASE * fadeIn * dark * name * out;
};
const xfade = (f: number) => interpolate(f, [sceneFrom("k15") - 10, sceneFrom("k15") + 40], [0, 1], clamp);

const hidden = [
  [F("k02", cut("k02", 2)), sceneFrom("k03")],
  [F("k23", cut("k23", 4)), longTotalFrames + 30],
] as const;

export const KeretaLongVideo = () => (
  <AbsoluteFill style={{ backgroundColor: toon.bg }}>
    <Track name="Adegan Long Kereta Rahasia 1946">
      {scenesLong.map((s) => (
        <KeretaLongScene key={s.id} name={`${s.id.toUpperCase()} ${s.title}`} sceneId={s.id} from={sceneFrom(s.id)} durationInFrames={sceneFrames(s.id)} />
      ))}
    </Track>
    <LongWatermark hidden={hidden} />
    <MusicBed name="Musik misteri" file="bed-misteri" level={(f) => shape(f) * (1 - xfade(f))} />
    <MusicBed name="Musik ceria" file="bed-ceria" level={(f) => shape(f) * xfade(f)} />
  </AbsoluteFill>
);
