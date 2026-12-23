import { Audio } from "@remotion/media";
import type React from "react";
import { Sequence, staticFile } from "remotion";
import { FPS } from "../timing";

// SFX prosedural #04 (scripts/gen-sfx-kereta-mati-lampu.py). SFX_MASTER rendah: narasi harus dominan.
export const SFX_MASTER = 0.32;

export type SfxName =
  | "crickets" | "whistle-far" | "whistle" | "rumble" | "rub" | "tring" | "steps" | "tak" | "click" | "clack"
  | "birds" | "ticktock" | "crack" | "drip" | "thud" | "fan" | "sigh" | "chime" | "paper" | "swoosh" | "pop"
  | "ding" | "kids";

// [detik mulai, nama, volume, lama loop (detik; opsional = sekali main)]
export type Cue = readonly [at: number, name: SfxName, volume?: number, loopFor?: number];

export const Sfx: React.FC<{ readonly name: SfxName; readonly at: number; readonly volume?: number; readonly loopFor?: number }> = ({ name, at, volume = 0.6, loopFor }) => {
  const src = staticFile(`suhuf-kereta-mati-lampu/sfx/${name}.mp3`);
  if (loopFor !== undefined) {
    const n = Math.max(1, Math.round(loopFor * FPS));
    // loop dengan pudar masuk/keluar 0,25 dtk supaya tidak terpotong kasar
    return (
      <Sequence from={Math.max(0, Math.round(at * FPS))} durationInFrames={n} layout="none" name={`SFX ${name} (loop)`}>
        <Audio src={src} loop volume={(f) => volume * SFX_MASTER * Math.min(1, f / 8, (n - f) / 8)} />
      </Sequence>
    );
  }
  return (
    <Sequence from={Math.max(0, Math.round(at * FPS))} layout="none" name={`SFX ${name}`}>
      <Audio src={src} volume={volume * SFX_MASTER} />
    </Sequence>
  );
};

export const SfxList: React.FC<{ readonly cues: readonly Cue[] }> = ({ cues }) => (
  <>
    {cues.map(([at, name, volume, loopFor], i) => (
      <Sfx key={`${name}-${i}`} name={name} at={at} volume={volume} loopFor={loopFor} />
    ))}
  </>
);

export const MusicBed: React.FC<{ readonly level: (frame: number) => number; readonly file: string; readonly name: string }> = ({ level, file, name }) => (
  <Audio name={name} src={staticFile(`suhuf-kereta-mati-lampu/sfx/${file}.mp3`)} loop loopVolumeCurveBehavior="extend" volume={(f) => level(f)} />
);
