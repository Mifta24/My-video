import type React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SuhufLogo } from "../../brand/SuhufLogo";
import { toon } from "../../suhuf-bakteri/theme";
import { toonFont } from "../../suhuf-bakteri/elements/ToonKit";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Watermark #04: lencana atom resmi + wordmark di dalam pil krem (terbaca di atas langit malam MAUPUN latar krem).
// Posisi y 258-318: di bawah zona UI atas Shorts (250 px). Disembunyikan saat logo besar tampil (S-02, S-12).
export const WM_TOP = 258;
export const Watermark: React.FC<{ readonly hidden: readonly (readonly [number, number])[] }> = ({ hidden }) => {
  const frame = useCurrentFrame();
  let o = interpolate(frame, [0, 12], [0, 1], clamp);
  for (const [a, b] of hidden) {
    o *= Math.max(interpolate(frame, [a - 8, a], [1, 0], clamp), interpolate(frame, [b, b + 10], [0, 1], clamp));
  }
  if (o <= 0) {
    return null;
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: WM_TOP, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: o }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "4px 24px 4px 6px",
          borderRadius: 999,
          background: "rgba(255,248,232,0.92)",
          border: `3px solid ${toon.ink}`,
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: 27,
          letterSpacing: 6,
          color: toon.ink,
          whiteSpace: "nowrap",
        }}
      >
        <SuhufLogo size={50} />
        SUHUF PENGETAHUAN
      </div>
    </div>
  );
};

// Label kecil "Ilustrasi AI" (gaya visual naskah: semua ilustrasi AI diberi label). Kiri, di bawah watermark.
export const AiLabel: React.FC<{ readonly dark?: boolean }> = ({ dark = false }) => (
  <div
    style={{
      position: "absolute",
      left: 44,
      top: 340,
      fontFamily: toonFont(),
      fontWeight: 600,
      fontSize: 25,
      letterSpacing: 1,
      color: dark ? "#fff" : toon.ink,
      background: dark ? "rgba(20,24,56,0.72)" : "rgba(255,255,255,0.88)",
      border: `2.5px solid ${dark ? "rgba(255,255,255,0.8)" : toon.ink}`,
      borderRadius: 999,
      padding: "3px 16px 5px",
      whiteSpace: "nowrap",
    }}
  >
    Ilustrasi AI
  </div>
);

// Label wajib naskah: "SKEMA" (S-08) dan "PERUMPAMAAN - bukan data" (S-09). Tengah, sebaris dengan label AI.
export const SceneTag: React.FC<{ readonly text: string; readonly kind: "skema" | "analogi"; readonly t: number }> = ({ text, kind, t }) => {
  const p = interpolate(t, [0.05, 0.4], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 334, display: "flex", justifyContent: "center", opacity: p, translate: `0px ${(1 - p) * -14}px` }}>
      <div
        style={{
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: kind === "analogi" ? 32 : 36,
          letterSpacing: 2,
          color: "#fff",
          background: kind === "skema" ? toon.blue : toon.orange,
          border: `4px solid ${toon.ink}`,
          boxShadow: `0 4px 0 ${toon.ink}`,
          borderRadius: 999,
          padding: "4px 26px 7px",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};
