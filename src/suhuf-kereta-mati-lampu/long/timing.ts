import durLong from "./vo/durations-long.json";
import specLong from "./vo/spec-long.json";

// Timing Long #04 "Kereta Rahasia 1946" (14-L, naskah V3) dari DURASI AUDIO NYATA (vo/durations-long.json,
// id-ID-ArdiNeural). Durasi segmen = lead + klip + jeda antarklip (+ jeda paragraf, + jeda naskah) + ekor.
// Jeda naskah (pre/post di spec) ada di empat titik: "Buat apa?", "Aku juga tidak.", "gelap sekali", "Sapi'ie".
export const FPS = 30;

export type Clip = { id: string; text: string; say?: string; para?: boolean; pre?: number; post?: number };
export type SceneSpec = { id: string; code: string; title: string; bab: number; babTitle: string; clips: Clip[] };

const dur = durLong as Record<string, number>;

export const clipDuration = (id: string) => {
  const d = dur[id];
  if (d === undefined) {
    throw new Error(`Durasi klip ${id} tidak ada (jalankan scripts/gen-vo-kereta-long.py)`);
  }
  return d;
};

export const GAP = 0.4;
export const PARA_GAP = 0.3; // tambahan di awal paragraf baru
export const LEAD = 0.5;
const TAIL: Record<string, number> = {
  k01: 0.9,
  k02: 0.9,
  k05: 0.9,
  k13: 1.0,
  k15: 0.9,
  k17: 0.9,
  k19: 1.0,
  k20: 0.9,
  k21: 1.0,
  k22: 2.2, // ruang hening setelah "Sapi'ie salah satunya."
  k23: 2.4,
};
const DEFAULT_TAIL = 0.75;

export const scenesLong = specLong.scenes as SceneSpec[];

export const getScene = (sceneId: string): SceneSpec => {
  const s = scenesLong.find((x) => x.id === sceneId);
  if (!s) {
    throw new Error(`Segmen ${sceneId} tidak ada di spec-long`);
  }
  return s;
};

const starts: Record<string, Record<string, number>> = {};
const ends: Record<string, number> = {};
for (const s of scenesLong) {
  let sec = LEAD;
  starts[s.id] = {};
  s.clips.forEach((c, i) => {
    if (i > 0) {
      sec += GAP + (c.para ? PARA_GAP : 0);
    }
    sec += c.pre ?? 0;
    starts[s.id][c.id] = sec;
    sec += clipDuration(c.id) + (c.post ?? 0);
  });
  ends[s.id] = sec;
}

// Detik (relatif awal segmen) saat klip mulai diucapkan.
export const clipStart = (sceneId: string, clipId: string): number => {
  const v = starts[sceneId]?.[clipId];
  if (v === undefined) {
    throw new Error(`Klip ${clipId} tidak ada di segmen ${sceneId}`);
  }
  return v;
};
export const clipEnd = (sceneId: string, clipId: string) => clipStart(sceneId, clipId) + clipDuration(clipId);

// Mulai klip ke-n (1-based) di segmen.
export const cs = (sceneId: string, n: number) => clipStart(sceneId, `${sceneId}_${String(n).padStart(2, "0")}`);
export const ce = (sceneId: string, n: number) => clipEnd(sceneId, `${sceneId}_${String(n).padStart(2, "0")}`);

// Detik saat frasa diucapkan (posisi karakter dibagi rata terhadap durasi klip).
export const cue = (sceneId: string, phrase: string, offset = 0): number => {
  for (const c of getScene(sceneId).clips) {
    const i = c.text.indexOf(phrase);
    if (i >= 0) {
      return clipStart(sceneId, c.id) + clipDuration(c.id) * (i / c.text.length) + offset;
    }
  }
  throw new Error(`Frasa "${phrase}" tidak ada di segmen ${sceneId}`);
};

export const speechEnd = (sceneId: string) => ends[sceneId];
export const sceneSeconds = (sceneId: string) => speechEnd(sceneId) + (TAIL[sceneId] ?? DEFAULT_TAIL);
export const sceneFrames = (sceneId: string) => Math.round(sceneSeconds(sceneId) * FPS);

const from: Record<string, number> = {};
let acc = 0;
for (const s of scenesLong) {
  from[s.id] = acc;
  acc += sceneFrames(s.id);
}
export const sceneFrom = (sceneId: string) => from[sceneId];
export const longTotalFrames = acc;
