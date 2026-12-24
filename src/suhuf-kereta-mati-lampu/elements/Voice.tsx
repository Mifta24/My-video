import { Audio } from "@remotion/media";
import type React from "react";
import { Sequence, staticFile, useVideoConfig } from "remotion";
import { Caption } from "./Caption";
import { clipDuration, clipStart, getScene } from "../timing";

// S-02: kartu merek sudah memuat teksnya, jadi tanpa caption (hindari teks dobel).
const NO_CAPTION = new Set(["s02_01"]);

// Narasi satu adegan: satu <Audio> per kalimat + caption. Posisi dari durasi audio nyata (timing.ts).
export const Voice: React.FC<{ readonly sceneId: string }> = ({ sceneId }) => {
  const { fps } = useVideoConfig();
  const scene = getScene(sceneId);
  return (
    <>
      {scene.clips.map((clip) => (
        <Sequence
          key={clip.id}
          from={Math.round(clipStart(sceneId, clip.id) * fps)}
          durationInFrames={Math.max(1, Math.round(clipDuration(clip.id) * fps))}
          layout="none"
          name={`VO · ${clip.id}`}
        >
          <Audio src={staticFile(`suhuf-kereta-mati-lampu/vo/${clip.id}.mp3`)} />
          {NO_CAPTION.has(clip.id) ? null : <Caption clipId={clip.id} text={clip.text} durationSec={clipDuration(clip.id)} />}
        </Sequence>
      ))}
    </>
  );
};
