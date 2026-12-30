import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Watermark } from "./kit";
import { SCENES } from "./Scenes";
import { FPS, at, sceneFrames, sceneFrom, scenes, totalFrames } from "./timing";

// Komposisi utama: semua scene berurutan; watermark muncul setelah judul (Scene 1).
export const HororVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {scenes.map((s) => {
      const C = SCENES[s.id];
      return (
        <Sequence key={s.id} from={sceneFrom(s.id)} durationInFrames={sceneFrames(s.id)} name={`${s.id} ${s.title}`}>
          <C />
        </Sequence>
      );
    })}
    <Watermark hiddenUntil={sceneFrom("s2")} />
  </AbsoluteFill>
);

// Satu scene saja (untuk uji cepat di Studio / render potongan)
export const HororScene: React.FC<{ readonly scene: string }> = ({ scene }) => {
  const C = SCENES[scene];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <C />
      {scene !== "s1" ? <Watermark /> : null}
    </AbsoluteFill>
  );
};

export { FPS, at, sceneFrames, totalFrames };
