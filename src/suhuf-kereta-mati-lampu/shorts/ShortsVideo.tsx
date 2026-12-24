import { AbsoluteFill, interpolate, Track } from "remotion";
import { toon } from "../../suhuf-bakteri/theme";
import { Watermark } from "../elements/Overlay";
import { MusicBed } from "../elements/Sound";
import { cue, FPS, sceneFrames, sceneFrom, shortsTotalFrames } from "../timing";
import { KeretaScene } from "./scenes";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BASE = 0.075; // musik pelan: narasi selalu dominan

// Musik misteri-ceria (S-01..S-05) disilang-pudar ke ceria mulai S-06 (pagi di Yogyakarta).
// S-05 paruh kedua: tipis (kereta gelap). S-11: naik penuh lalu turun hangat di penutup.
const s05Thin = () => sceneFrom("s05") + Math.round((cue("s05", "saat meninggalkan") - 0.1) * FPS);
const shape = (f: number) => {
  const fadeIn = interpolate(f, [0, 20], [0, 1], clamp);
  const s06 = sceneFrom("s06");
  const thin = 1 - 0.45 * interpolate(f, [s05Thin(), s05Thin() + 12, s06 - 6, s06 + 10], [0, 1, 1, 0], clamp);
  const s11 = sceneFrom("s11");
  const s12 = sceneFrom("s12");
  const lift = 1 + 0.3 * interpolate(f, [s11, s11 + 20, s12 - 10, s12], [0, 1, 1, 0], clamp);
  const out = interpolate(f, [s12, shortsTotalFrames - 4], [1, 0], clamp);
  return BASE * fadeIn * thin * lift * out;
};
const xfade = (f: number) => interpolate(f, [sceneFrom("s06") - 6, sceneFrom("s06") + 24], [0, 1], clamp);

const NAMES: Record<string, string> = {
  s01: "S-01 Dari belakang rumah",
  s02: "S-02 Satu lembar",
  s03: "S-03 Tidak aman, diam-diam",
  s04: "S-04 Hatta ikut naik",
  s05: "S-05 Lampu dipadamkan",
  s06: "S-06 Tiba di Yogyakarta",
  s07: "S-07 Coba tebak",
  s08: "S-08 Balok es (SKEMA)",
  s09: "S-09 Perumpamaan",
  s10: "S-10 Masih ada",
  s11: "S-11 Yogyakarta jadi ibu kota",
  s12: "S-12 Penutup",
};

const hidden = [
  [sceneFrom("s02"), sceneFrom("s02") + sceneFrames("s02")],
  [sceneFrom("s12"), shortsTotalFrames + 30],
] as const;

export const ShortsVideo = () => (
  <AbsoluteFill style={{ backgroundColor: toon.bg }}>
    <Track name="Adegan Shorts">
      {Object.keys(NAMES).map((id) => (
        <KeretaScene key={id} name={NAMES[id]} sceneId={id} from={sceneFrom(id)} durationInFrames={sceneFrames(id)} />
      ))}
    </Track>
    <Watermark hidden={hidden} />
    <MusicBed name="Musik misteri" file="bed-misteri" level={(f) => shape(f) * (1 - xfade(f))} />
    <MusicBed name="Musik ceria" file="bed-ceria" level={(f) => shape(f) * xfade(f)} />
  </AbsoluteFill>
);
