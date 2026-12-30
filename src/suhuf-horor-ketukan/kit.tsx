import { Audio } from "@remotion/media";
import { loadFont as loadLocalFont } from "@remotion/fonts";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { SuhufLogo } from "../brand/SuhufLogo";
import { FPS } from "./timing";

// ====================================================================== tema (style-guide Dex: vektor sinematik gelap)
export const PAL = {
  night: "#0b1220",
  ink: "#05070a",
  bone: "#e8e2d3",
  amber: "#f0b454",
  red: "#e23b2e",
  fog: "#8fa0b8",
};
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const P = (f: string) => staticFile(`suhuf-horor-ketukan/${f}`);
export const sec = (s: number) => Math.round(s * FPS);

const OSWALD = "HororOswald";
const INTER = "HororInter";
loadLocalFont({ family: OSWALD, url: staticFile("suhuf-horor-ketukan/fonts/Oswald.ttf"), weight: "400 700" });
loadLocalFont({ family: INTER, url: staticFile("suhuf-horor-ketukan/fonts/Inter.ttf"), weight: "400 700" });
export const titleFont = () => `${OSWALD}, "Oswald", Impact, sans-serif`;
export const textFont = () => `${INTER}, "Inter", "Helvetica Neue", Arial, sans-serif`;

// ====================================================================== kamera: push-in / pan pelan pada seluruh adegan
export type Cam = { readonly zoom?: readonly [number, number]; readonly x?: readonly [number, number]; readonly y?: readonly [number, number]; readonly origin?: string };

export const Camera: React.FC<{ readonly cam?: Cam; readonly dur: number; readonly children: React.ReactNode }> = ({ cam, dur, children }) => {
  const f = useCurrentFrame();
  const t = dur > 1 ? Math.min(1, f / (dur - 1)) : 0;
  const z = cam?.zoom ? cam.zoom[0] + (cam.zoom[1] - cam.zoom[0]) * t : 1;
  const x = cam?.x ? cam.x[0] + (cam.x[1] - cam.x[0]) * t : 0;
  const y = cam?.y ? cam.y[0] + (cam.y[1] - cam.y[0]) * t : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: cam?.origin ?? "50% 50%", overflow: "hidden" }}>
      {children}
    </AbsoluteFill>
  );
};

// ====================================================================== layer PNG (public/suhuf-horor-ketukan/bg/*.png, 1920x1080)
export const Layer: React.FC<{ readonly name: string; readonly opacity?: number; readonly style?: React.CSSProperties }> = ({ name, opacity = 1, style }) => (
  <Img src={P(`bg/${name}.png`)} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity, ...style }} />
);

// Pudar masuk/keluar pada rentang frame (relatif sequence)
export const useFade = (inFrames = 12, outAt?: number, outFrames = 12) => {
  const f = useCurrentFrame();
  let o = interpolate(f, [0, inFrames], [0, 1], clamp);
  if (outAt !== undefined) {
    o *= interpolate(f, [outAt, outAt + outFrames], [1, 0], clamp);
  }
  return o;
};

export const Fade: React.FC<{ readonly dur: number; readonly inF?: number; readonly outF?: number; readonly children: React.ReactNode }> = ({ dur, inF = 14, outF = 14, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, inF], [0, 1], clamp), interpolate(f, [dur - outF, dur], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// ====================================================================== rig SVG berlayer Dex (pose-*.svg) dengan animasi per bagian
// Setiap <g id="{char}-{part}" data-pivot="x,y"> diputar pada pivotnya. Kita tambahkan rotasi/offset kecil (napas, kepala
// menoleh, lengan) di atas transform asli pose dengan membungkus <g> bagian itu via JS DOM setelah SVG dimuat inline.
export type RigAnim = {
  readonly breath?: number; // amplitudo napas (px) pada torso+head
  readonly headTurn?: (t: number) => number; // derajat tambahan kepala per detik
  readonly headNod?: number;
  readonly armL?: (t: number) => number;
  readonly armR?: (t: number) => number;
  readonly forearmR?: (t: number) => number;
  readonly shiver?: number; // gemetar halus (px)
  readonly period?: number; // detik per siklus napas
};

const svgCache: Record<string, string> = {};

export const Rig: React.FC<{
  readonly pose: string; // nama file tanpa .svg
  readonly char: "dimas" | "ibu";
  readonly anim?: RigAnim;
  readonly x?: number;
  readonly y?: number;
  readonly scale?: number;
  readonly flip?: boolean;
  readonly opacity?: number;
  readonly desat?: boolean;
}> = ({ pose, char, anim = {}, x = 0, y = 0, scale = 1, flip = false, opacity = 1, desat = false }) => {
  const frame = useCurrentFrame();
  const [svg, setSvg] = useState<string | null>(svgCache[pose] ?? null);
  const [handle] = useState(() => (svgCache[pose] ? null : delayRender(`rig ${pose}`)));
  useEffect(() => {
    if (svg) {
      return;
    }
    fetch(P(`pose/${pose}.svg`))
      .then((r) => r.text())
      .then((txt) => {
        svgCache[pose] = txt;
        setSvg(txt);
        if (handle !== null) {
          continueRender(handle);
        }
      })
      .catch(() => {
        if (handle !== null) {
          continueRender(handle);
        }
      });
  }, [svg, pose, handle]);

  if (!svg) {
    return null;
  }
  const t = frame / FPS;
  const period = anim.period ?? 3.6;
  const br = (anim.breath ?? 2.5) * Math.sin((t / period) * Math.PI * 2);
  const shiver = anim.shiver ? anim.shiver * Math.sin(t * 47) * Math.sin(t * 13) : 0;
  const headDeg = (anim.headTurn ? anim.headTurn(t) : 0) + (anim.headNod ?? 0.6) * Math.sin((t / period) * Math.PI * 2 + 0.6);
  const styleTag = `
    #${char}-torso > * { transform-box: view-box; }
    #${char}-torso { transform: translate(0px, ${(-br).toFixed(2)}px) rotate(${(br * 0.15).toFixed(2)}deg); transform-origin: var(--torso-pivot); }
    #${char}-head { transform: translate(${shiver.toFixed(2)}px, ${(-br * 1.3).toFixed(2)}px) rotate(${headDeg.toFixed(2)}deg); transform-origin: var(--head-pivot); }
    #${char}-arm-L { transform: translate(0px, ${(-br * 0.9).toFixed(2)}px) rotate(${(anim.armL ? anim.armL(t) : 0).toFixed(2)}deg); transform-origin: var(--armL-pivot); }
    #${char}-arm-R { transform: translate(0px, ${(-br * 0.9).toFixed(2)}px) rotate(${(anim.armR ? anim.armR(t) : 0).toFixed(2)}deg); transform-origin: var(--armR-pivot); }
    #${char}-forearm-R { transform: rotate(${(anim.forearmR ? anim.forearmR(t) : 0).toFixed(2)}deg); transform-origin: var(--farmR-pivot); }
    #${char}-hand-R-over, #${char}-hand-L-over, #${char}-prop-phone { transform: translate(${shiver.toFixed(2)}px, ${(-br * 0.9).toFixed(2)}px); }
  `;
  // CSS transform pada <g> menimpa atribut transform SVG (pose asli). Karena itu kita gabungkan: baca atribut transform asli,
  // dan gunakan sebagai bagian awal. Dilakukan dengan string-replace pada SVG: transform="rotate(a px py)" -> style var.
  const prepared = prepareSvg(svg, char);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        opacity,
        transform: `translate(${x}px, ${y}px) scale(${flip ? -scale : scale}, ${scale})`,
        transformOrigin: "50% 100%",
        filter: desat ? "saturate(0.2) brightness(0.8)" : undefined,
      }}
    >
      <style>{styleTag}</style>
      <div dangerouslySetInnerHTML={{ __html: prepared }} style={{ width: 1920, height: 1080 }} />
    </div>
  );
};

const prepCache: Record<string, string> = {};
// Ubah transform="rotate(a px py)" pada bagian yang kita animasikan menjadi: group luar (pose asli) + group dalam (animasi),
// sehingga animasi CSS ditumpuk di atas pose asli. Pivot disimpan sebagai CSS var pada group dalam.
function prepareSvg(svg: string, char: string): string {
  const key = `${char}:${svg.length}:${svg.slice(0, 80)}`;
  if (prepCache[key]) {
    return prepCache[key];
  }
  const parts: Record<string, string> = { torso: "torso", head: "head", "arm-L": "armL", "arm-R": "armR", "forearm-R": "farmR" };
  let out = svg;
  for (const [part, v] of Object.entries(parts)) {
    const id = `${char}-${part}`;
    const re = new RegExp(`<g id="${id}"([^>]*?)data-pivot="([0-9.\\-]+),([0-9.\\-]+)"([^>]*?)>`);
    const m = out.match(re);
    if (!m) {
      continue;
    }
    const px = m[2];
    const py = m[3];
    // group luar menjaga transform asli (ada di m[1] atau m[4]); group dalam = id untuk CSS animasi
    const openOuter = `<g data-outer="${id}"${m[1]}data-pivot="${px},${py}"${m[4]}>`;
    const openInner = `<g id="${id}" style="--${v}-pivot:${px}px ${py}px;transform-box:view-box">`;
    out = out.replace(m[0], openOuter + openInner);
    // tutup: cari penutup group yang sesuai — karena struktur bersarang (arm > forearm > hand), kita sisipkan penutup
    // tambahan tepat sebelum penutup group luar. Cari dengan penghitungan kedalaman.
    const start = out.indexOf(openInner) + openInner.length;
    let depth = 1;
    let i = start;
    while (i < out.length && depth > 0) {
      const nextOpen = out.indexOf("<g", i);
      const nextClose = out.indexOf("</g>", i);
      if (nextClose < 0) {
        break;
      }
      if (nextOpen >= 0 && nextOpen < nextClose) {
        depth += 1;
        i = nextOpen + 2;
      } else {
        depth -= 1;
        i = nextClose + 4;
        if (depth === 0) {
          out = out.slice(0, nextClose) + "</g>" + out.slice(nextClose);
        }
      }
    }
  }
  // hapus 'id=' ganda pada group luar supaya CSS hanya kena group dalam (sudah: luar pakai data-outer)
  prepCache[key] = out;
  return out;
}

// ====================================================================== overlay: hujan, grain, vignette, kedip
export const Rain: React.FC<{ readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly density?: number; readonly opacity?: number; readonly speed?: number; readonly seed?: number }> = ({ x, y, w, h, density = 60, opacity = 0.55, speed = 900, seed = 1 }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < density; i++) {
    const rx = random(`rx${seed}-${i}`);
    const ry = random(`ry${seed}-${i}`);
    const len = 18 + random(`rl${seed}-${i}`) * 26;
    const sp = speed * (0.8 + random(`rs${seed}-${i}`) * 0.5);
    const yy = ((ry * h + t * sp) % (h + len)) - len;
    drops.push(<line key={i} x1={x + rx * w} y1={y + yy} x2={x + rx * w - 3} y2={y + yy + len} stroke="#bcd3ee" strokeWidth={1.6} opacity={0.35 + random(`ro${seed}-${i}`) * 0.5} />);
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity, pointerEvents: "none" }}>
      <clipPath id={`rainclip${seed}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#rainclip${seed})`}>{drops}</g>
    </svg>
  );
};

// Hujan di seluruh layar (adegan luar / gang)
export const RainFull: React.FC<{ readonly opacity?: number; readonly density?: number }> = ({ opacity = 0.5, density = 220 }) => (
  <Rain x={0} y={0} w={1920} h={1080} density={density} opacity={opacity} speed={1500} seed={7} />
);

// Grain: tile PNG 512px (4 variasi, bergantian tiap frame) — feTurbulence per frame terlalu berat di swangle (render macet).
export const Grain: React.FC<{ readonly amount?: number }> = ({ amount = 0.1 }) => {
  const f = useCurrentFrame();
  const i = f % 4;
  const ox = (f * 97) % 512;
  const oy = (f * 61) % 512;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${P(`bg/grain-${i}.png`)})`,
        backgroundRepeat: "repeat",
        backgroundPosition: `${ox}px ${oy}px`,
        opacity: amount * 0.6,
        pointerEvents: "none",
      }}
    />
  );
};

export const Vignette: React.FC<{ readonly strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 62% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: "none" }} />
);

export const Black: React.FC<{ readonly opacity?: number }> = ({ opacity = 1 }) => <AbsoluteFill style={{ background: "#000", opacity }} />;

// Kedip jam digital: titik dua mati 0,25 dtk tiap detik (ganti layer PNG)
export const DigitalClock: React.FC<{ readonly text: "0300" | "0259" | "0258"; readonly blink?: boolean; readonly opacity?: number }> = ({ text, blink = true, opacity = 1 }) => {
  const f = useCurrentFrame();
  const on = !blink || f % FPS < Math.round(FPS * 0.72);
  const flick = 0.92 + 0.08 * Math.sin(f * 1.7);
  if (text !== "0300") {
    return <Layer name={`layer-jam-${text}`} opacity={opacity * flick} />;
  }
  return <Layer name={on ? "layer-jam-0300" : "layer-jam-0300-nocolon"} opacity={opacity * flick} />;
};

// ====================================================================== teks layar
// Subtitle: Inter, putih tulang, bayangan, aman di bawah (y ~ 900-1000); maks 2 baris, dibungkus otomatis.
export const Subtitle: React.FC<{ readonly text: string; readonly who?: string; readonly dur: number }> = ({ text, who, dur }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 6], [0, 1], clamp), interpolate(f, [dur - 6, dur], [1, 0], clamp));
  const isNar = !who || who.startsWith("nar");
  const color = isNar ? PAL.bone : who.startsWith("berat") ? "#f0a090" : "#ffe6b0";
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 72, display: "flex", justifyContent: "center", opacity: o }}>
      <div
        style={{
          fontFamily: textFont(),
          fontWeight: 500,
          fontSize: 46,
          lineHeight: 1.3,
          color,
          textAlign: "center",
          textShadow: "0 2px 4px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.8)",
          background: "rgba(0,0,0,0.42)",
          padding: "10px 28px",
          borderRadius: 10,
          maxWidth: 1500,
          fontStyle: isNar ? "normal" : "italic",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// Watermark kecil kanan-atas: logo atom + wordmark (pil gelap transparan supaya tidak mengganggu adegan gelap)
export const Watermark: React.FC<{ readonly hiddenUntil?: number }> = ({ hiddenUntil = 0 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [hiddenUntil, hiddenUntil + 20], [0, 0.78], clamp);
  return (
    <div style={{ position: "absolute", right: 56, top: 48, opacity: o, pointerEvents: "none" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "3px 16px 3px 4px",
          borderRadius: 999,
          background: "rgba(10,12,18,0.55)",
          border: "1.5px solid rgba(232,226,211,0.35)",
          fontFamily: titleFont(),
          fontWeight: 500,
          fontSize: 22,
          letterSpacing: 3,
          color: PAL.bone,
          whiteSpace: "nowrap",
        }}
      >
        <SuhufLogo size={38} />
        SUHUF PENGETAHUAN
      </div>
    </div>
  );
};

// ====================================================================== audio
export const VOICE_GAIN = 1.0;
export const Voice: React.FC<{ readonly id: string; readonly at: number; readonly dur: number; readonly volume?: number }> = ({ id, at, dur, volume = VOICE_GAIN }) => (
  <Sequence from={sec(at)} durationInFrames={Math.max(1, sec(dur) + 6)} layout="none" name={`VO ${id}`}>
    <Audio src={P(`vo/${id}.mp3`)} volume={volume} />
  </Sequence>
);

export type SfxName =
  | "rain" | "rain-heavy" | "rain-distant" | "room" | "day" | "morning" | "hallway" | "knock" | "knock-far" | "drone" | "heartbeat"
  | "dial" | "ring" | "hangup" | "steps" | "keydoor" | "chaos" | "azan" | "breath" | "laugh" | "vibrate" | "typing" | "msg" | "tick" | "drip" | "water";

// Sekali main
export const Sfx: React.FC<{ readonly name: SfxName; readonly at: number; readonly volume?: number }> = ({ name, at, volume = 0.5 }) => (
  <Sequence from={sec(at)} layout="none" name={`SFX ${name}`}>
    <Audio src={P(`sfx/${name}.mp3`)} volume={volume} />
  </Sequence>
);

// Bed berulang dengan pudar masuk/keluar (detik)
export const Bed: React.FC<{ readonly name: SfxName; readonly from: number; readonly to: number; readonly volume?: number; readonly fade?: number; readonly duck?: readonly (readonly [number, number, number])[] }> = ({ name, from, to, volume = 0.3, fade = 1.0, duck }) => {
  const n = Math.max(1, sec(to - from));
  const fd = Math.max(1, sec(fade));
  return (
    <Sequence from={sec(from)} durationInFrames={n} layout="none" name={`BED ${name}`}>
      <Audio
        src={P(`sfx/${name}.mp3`)}
        loop
        loopVolumeCurveBehavior="extend"
        volume={(f) => {
          let v = volume * Math.min(1, f / fd, (n - f) / fd);
          if (duck) {
            for (const [a, b, lvl] of duck) {
              const fa = sec(a - from);
              const fb = sec(b - from);
              if (f >= fa - 6 && f <= fb + 12) {
                const k = Math.min(interpolate(f, [fa - 6, fa], [1, lvl], clamp), interpolate(f, [fb, fb + 12], [lvl, 1], clamp));
                v *= k;
              }
            }
          }
          return Math.max(0, v);
        }}
      />
    </Sequence>
  );
};
