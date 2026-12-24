import { Interactive, useCurrentFrame, useVideoConfig } from "remotion";
import { AiLabel, SceneTag } from "../elements/Overlay";
import { SfxList } from "../elements/Sound";
import { Voice } from "../elements/Voice";
import { PART_A, SFX_A } from "./visualsA";
import { PART_B, SFX_B } from "./visualsB";

export const VISUALS = { ...PART_A, ...PART_B };
export const SFX = { ...SFX_A, ...SFX_B };

// Label "Ilustrasi AI" di semua adegan bergambar (bukan kartu logo S-12). Versi gelap untuk adegan malam.
const NO_AI_LABEL = new Set(["s12"]);
const DARK = new Set(["s01", "s04", "s05"]);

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
      {NO_AI_LABEL.has(sceneId) ? null : <AiLabel dark={DARK.has(sceneId)} />}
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
    sceneId: { type: "string", default: "s01", description: "ID adegan (s01, s03..s12; S-02 dihapus di draf 2)" },
  },
});
