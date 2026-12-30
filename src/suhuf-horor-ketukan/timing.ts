import durationsJson from "./vo/durations.json";
import scriptJson from "./vo/script.json";

// Timeline "Jangan Pernah Menjawab Ketukan Pintu Jam 3 Pagi" dibangun dari vo/script.json (blok berurutan) dan
// vo/durations.json (durasi klip suara NYATA dari scripts/gen-vo-horor.py). Ganti suara = regenerasi audio + render
// ulang; timeline ini tidak perlu disentuh karena membaca durasi dari JSON.
export const FPS = 30;
export const KNOCK_SEC = 3.0; // ketukan tok... tok... tok... (sampel sama di seluruh video)

export type Block =
  | { t: "vo"; id: string; who: string; text: string; say?: string }
  | { t: "gap"; s: number }
  | { t: "knock"; id: string; far?: boolean }
  | { t: "silence"; id: string; s: number }
  | { t: "sfx"; id: string; name: string; s: number }
  | { t: "title"; id: string; s: number }
  | { t: "chat"; id: string; who: string; text: string; s: number }
  | { t: "hold"; id: string; s: number };

export type SceneSpec = { id: string; title: string; blocks: Block[] };

const durations = durationsJson as Record<string, number>;
export const scenes = (scriptJson as { scenes: SceneSpec[] }).scenes;

export const clipDuration = (id: string): number => {
  const d = durations[id];
  if (d === undefined) {
    throw new Error(`Durasi klip ${id} tidak ada (jalankan scripts/gen-vo-horor.py)`);
  }
  return d;
};

export const blockSeconds = (b: Block): number => {
  switch (b.t) {
    case "vo":
      return clipDuration(b.id);
    case "knock":
      return KNOCK_SEC;
    default:
      return b.s;
  }
};

export type Placed = { block: Block; start: number; end: number; id?: string };

const placedByScene: Record<string, Placed[]> = {};
const sceneLen: Record<string, number> = {};
const SCENE_TAIL = 0.6; // ruang kecil sebelum potong ke scene berikutnya

for (const s of scenes) {
  let sec = 0;
  const list: Placed[] = [];
  for (const b of s.blocks) {
    const d = blockSeconds(b);
    list.push({ block: b, start: sec, end: sec + d, id: "id" in b ? b.id : undefined });
    sec += d;
  }
  placedByScene[s.id] = list;
  sceneLen[s.id] = sec + SCENE_TAIL;
}

export const getScene = (sceneId: string): SceneSpec => {
  const s = scenes.find((x) => x.id === sceneId);
  if (!s) {
    throw new Error(`Scene ${sceneId} tidak ada`);
  }
  return s;
};

export const placed = (sceneId: string): Placed[] => placedByScene[sceneId];

// Detik (relatif awal scene) saat blok ber-id mulai / selesai.
export const at = (sceneId: string, id: string): number => {
  const p = placedByScene[sceneId]?.find((x) => x.id === id);
  if (!p) {
    throw new Error(`Blok ${id} tidak ada di ${sceneId}`);
  }
  return p.start;
};
export const endOf = (sceneId: string, id: string): number => {
  const p = placedByScene[sceneId]?.find((x) => x.id === id);
  if (!p) {
    throw new Error(`Blok ${id} tidak ada di ${sceneId}`);
  }
  return p.end;
};

export const sceneSeconds = (sceneId: string) => sceneLen[sceneId];
export const sceneFrames = (sceneId: string) => Math.round(sceneSeconds(sceneId) * FPS);

const from: Record<string, number> = {};
let acc = 0;
for (const s of scenes) {
  from[s.id] = acc;
  acc += sceneFrames(s.id);
}
export const sceneFrom = (sceneId: string) => from[sceneId];
export const totalFrames = acc;
