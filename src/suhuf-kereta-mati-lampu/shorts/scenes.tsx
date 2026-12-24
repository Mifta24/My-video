import { Interactive, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneTag } from "../elements/Overlay";
import { SfxList } from "../elements/Sound";
import { Voice } from "../elements/Voice";
import { PART_A, SFX_A } from "./visualsA";
import { PART_B, SFX_B } from "./visualsB";

export const VISUALS = { ...PART_A, ...PART_B };
export const SFX = { ...SFX_A, ...SFX_B };

// Draf 3: label "Ilustrasi AI" dihapus dari layar (permintaan Miftah).

const SceneInner = ({ sceneId }: { readonly sceneId: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const Visual = VISUALS[sceneId];
  return (
    <>
      {/* kamera mengambang pelan supaya adegan tetap hidup (label, watermark, caption tidak ikut bergerak) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${Math.sin(t * 0.7) * 6}px, ${Math.cos(t * 0.55) * 7}px) scale(${1.02 + 0.01 * Math.sin(t * 0.8 + 1)})`,
          transformOrigin: "50% 50%",
        }}
      >
        {Visual ? <Visual t={t} /> : null}
      </div>
      {sceneId === "s08" ? <SceneTag text="ILUSTRASI SKEMA" kind="skema" t={t} /> : null}
      {sceneId === "s09" ? <SceneTag text="PERUMPAMAAN - bukan data" kind="analogi" t={t} /> : null}
      <Voice sceneId={sceneId} />
      <SfxList cues={SFX[sceneId] ?? []} />
    </>
  );
};

export const KeretaScene = Interactive.create({
  Component: SceneInner,
  layout: "absolute-fill",
  schema: {
    sceneId: { type: "string", default: "s01", description: "ID adegan (s01..s12)" },
  },
});
