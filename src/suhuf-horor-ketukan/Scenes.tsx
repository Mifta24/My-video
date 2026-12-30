import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Bed, Black, Camera, DigitalClock, Fade, Grain, Layer, PAL, Rain, RainFull, Rig, Sfx, Subtitle, Vignette, Voice, clamp, sec, textFont, titleFont } from "./kit";
import type { SfxName } from "./kit";
import { at, endOf, placed, sceneSeconds } from "./timing";

// ====================================================================== kerangka adegan
type Shot = { readonly a: number; readonly b: number; readonly el: React.ReactNode; readonly fade?: number };

const Shots: React.FC<{ readonly shots: readonly Shot[] }> = ({ shots }) => (
  <>
    {shots.map((s, i) => {
      const from = sec(s.a);
      const dur = Math.max(1, sec(s.b) - from);
      return (
        <Sequence key={i} from={from} durationInFrames={dur} name={`shot ${i} ${s.a.toFixed(1)}s`}>
          <ShotFade dur={dur} inF={s.fade ?? 0}>{s.el}</ShotFade>
        </Sequence>
      );
    })}
  </>
);

const ShotFade: React.FC<{ readonly dur: number; readonly inF: number; readonly children: React.ReactNode }> = ({ inF, children }) => {
  const f = useCurrentFrame();
  const o = inF > 0 ? interpolate(f, [0, inF], [0, 1], clamp) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

// Audio + subtitle otomatis dari blok script.json
const SceneAudio: React.FC<{ readonly id: string; readonly subs?: boolean }> = ({ id, subs = true }) => (
  <>
    {placed(id).map((p, i) => {
      const b = p.block;
      if (b.t === "vo") {
        return (
          <React.Fragment key={i}>
            <Voice id={b.id} at={p.start} dur={p.end - p.start} volume={b.who === "ibu_tel_small" ? 0.55 : b.who.endsWith("_rec") || b.who === "ibu_rec_jauh" || b.who === "dimas_fake_rec" ? 0.8 : 1} />
            {subs ? (
              <Sequence from={sec(p.start)} durationInFrames={Math.max(1, sec(p.end - p.start) + 4)} name={`sub ${b.id}`}>
                <Subtitle text={b.text} who={b.who} dur={sec(p.end - p.start) + 4} />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      }
      if (b.t === "knock") {
        return <Sfx key={i} name={b.far ? "knock-far" : "knock"} at={p.start} volume={b.far ? 0.5 : 0.85} />;
      }
      if (b.t === "sfx") {
        return <Sfx key={i} name={b.name as SfxName} at={p.start} volume={b.name === "azan" ? 0.16 : b.name === "ring" ? 0.6 : 0.5} />;
      }
      return null;
    })}
  </>
);

const Post: React.FC<{ readonly grain?: number; readonly vig?: number }> = ({ grain = 0.12, vig = 0.7 }) => (
  <>
    <Vignette strength={vig} />
    <Grain amount={grain} />
  </>
);

// ====================================================================== potongan visual yang dipakai ulang
const NAKO = { x: 110, y: 120, w: 320, h: 340 };

const Kamar: React.FC<{
  readonly dur: number;
  readonly pose?: string;
  readonly anim?: Parameters<typeof Rig>[0]["anim"];
  readonly clock?: "0300" | "0259" | "0258" | null;
  readonly shadow?: number; // opacity bayangan di celah
  readonly shadowIn?: number; // frame mulai bayangan muncul (fade 20f)
  readonly rain?: boolean;
  readonly warm?: boolean;
  readonly cam?: Parameters<typeof Camera>[0]["cam"];
  readonly orange?: boolean;
  readonly desat?: boolean;
  readonly extra?: React.ReactNode;
  readonly phoneGlow?: boolean;
}> = ({ dur, pose, anim, clock = "0300", shadow = 0, shadowIn = 0, rain = true, warm = false, cam, orange = false, desat = false, extra, phoneGlow = false }) => {
  const f = useCurrentFrame();
  const sh = shadow * interpolate(f, [shadowIn, shadowIn + 20], [0, 1], clamp);
  const flick = orange ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.9) * Math.sin(f * 0.37)) : 0;
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <Camera cam={cam} dur={dur}>
        <Layer name={warm ? "kamar-hangat" : "kamar"} style={desat ? { filter: "saturate(0.15) brightness(0.75)" } : undefined} />
        {rain ? <Rain x={NAKO.x} y={NAKO.y} w={NAKO.w} h={NAKO.h} density={70} opacity={0.6} /> : null}
        {clock ? <DigitalClock text={clock} /> : null}
        {sh > 0 ? <Layer name="layer-celah-bayangan" opacity={sh} /> : null}
        {orange ? <Layer name="layer-celah-oranye" opacity={flick} /> : null}
        {phoneGlow ? (
          <div style={{ position: "absolute", left: 700, top: 560, width: 320, height: 240, borderRadius: "50%", background: "radial-gradient(circle, rgba(140,170,220,0.45) 0%, rgba(140,170,220,0) 70%)" }} />
        ) : null}
        {pose ? <Rig pose={pose} char="dimas" anim={anim} desat={desat} /> : null}
        {extra}
      </Camera>
      <Post />
    </AbsoluteFill>
  );
};

// Celah bawah pintu (low angle), bayangan dua kaki statis + sedikit "berat badan" bergeser
const Celah: React.FC<{ readonly dur: number; readonly shadow?: boolean; readonly shadowIn?: number; readonly orange?: boolean; readonly cam?: Parameters<typeof Camera>[0]["cam"]; readonly desat?: boolean }> = ({ dur, shadow = true, shadowIn = 0, orange = false, cam, desat = false }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [shadowIn, shadowIn + 18], [0, 1], clamp);
  const sway = Math.sin(f / 37) * 2.5;
  const flick = orange ? 0.5 + 0.5 * Math.abs(Math.sin(f * 0.9) * Math.sin(f * 0.37)) : 0;
  return (
    <AbsoluteFill style={{ background: "#0b0f0a", filter: desat ? "saturate(0.15) brightness(0.8)" : undefined }}>
      <Camera cam={cam ?? { zoom: [1, 1.06] }} dur={dur}>
        <Layer name="insert-celah-bg" />
        {orange ? <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 62%, rgba(255,120,30,0.5), rgba(0,0,0,0) 60%)", opacity: flick }} /> : null}
        {shadow ? <Layer name="insert-celah-bayangan" opacity={o} style={{ transform: `translateX(${sway}px)` }} /> : null}
      </Camera>
      <Post vig={0.8} />
    </AbsoluteFill>
  );
};

// Gagang pintu close-up: tuas + tangan Dimas; angle(t) derajat untuk gerak tuas (dari luar)
const Gagang: React.FC<{ readonly dur: number; readonly hand?: boolean; readonly angle?: (t: number) => number; readonly shiver?: number }> = ({ dur, hand = true, angle, shiver = 0 }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const a = angle ? angle(t) : 0;
  const sh = shiver ? Math.sin(t * 41) * shiver : 0;
  return (
    <AbsoluteFill style={{ background: "#2d3629" }}>
      <Camera cam={{ zoom: [1.0, 1.08], origin: "45% 42%" }} dur={dur}>
        <Layer name="insert-gagang-bg" />
        <Layer name="insert-gagang-tuas" style={{ transform: `rotate(${a}deg)`, transformOrigin: "820px 430px" }} />
        {hand ? <Layer name="insert-gagang-tangan" style={{ transform: `translate(${sh}px, ${sh * 0.6}px) rotate(${a * 0.85}deg)`, transformOrigin: "820px 430px" }} /> : null}
      </Camera>
      <Post vig={0.85} />
    </AbsoluteFill>
  );
};

// Latar PNG penuh + layer karakter PNG opsional + kamera
const Wide: React.FC<{ readonly dur: number; readonly bg: string; readonly layers?: readonly string[]; readonly cam?: Parameters<typeof Camera>[0]["cam"]; readonly rain?: boolean; readonly filter?: string; readonly extra?: React.ReactNode; readonly vig?: number }> = ({ dur, bg, layers = [], cam, rain = false, filter, extra, vig }) => (
  <AbsoluteFill style={{ background: PAL.night }}>
    <Camera cam={cam} dur={dur}>
      <AbsoluteFill style={{ filter }}>
        <Layer name={bg} />
        {layers.map((l) => (
          <Layer key={l} name={l} />
        ))}
      </AbsoluteFill>
      {rain ? <RainFull /> : null}
      {extra}
    </Camera>
    <Post vig={vig} />
  </AbsoluteFill>
);

// Close-up wajah (bust PNG) di atas latar gelap/ blur-ish
const Bust: React.FC<{ readonly dur: number; readonly who: string; readonly bg?: string; readonly shiver?: number; readonly zoom?: readonly [number, number]; readonly dim?: number }> = ({ dur, who, bg = "kamar", shiver = 0, zoom = [1.0, 1.05], dim = 0.65 }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const br = 3 * Math.sin((t / 3.4) * Math.PI * 2);
  const sh = shiver ? Math.sin(t * 43) * Math.sin(t * 11) * shiver : 0;
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <Camera cam={{ zoom, origin: "50% 45%" }} dur={dur}>
        <Layer name={bg} style={{ filter: "brightness(0.55)", transform: "scale(1.08)" }} />
        <AbsoluteFill style={{ background: `rgba(5,7,10,${dim})` }} />
        <Layer name={`bust-${who}`} style={{ transform: `translate(${sh}px, ${-br + sh * 0.5}px)` }} />
      </Camera>
      <Post vig={0.8} />
    </AbsoluteFill>
  );
};

const Ibu: React.FC<{ readonly dur: number; readonly anim?: Parameters<typeof Rig>[0]["anim"] }> = ({ dur, anim }) => (
  <AbsoluteFill style={{ background: "#0d1828" }}>
    <Camera cam={{ zoom: [1.0, 1.06], origin: "40% 45%" }} dur={dur}>
      <Layer name="ibu" />
      <RainFull opacity={0.25} density={140} />
      <Rig pose="pose-06-ibu-memegang-telepon" char="ibu" anim={{ breath: 2, headNod: 0.8, ...anim }} />
    </Camera>
    <Post />
  </AbsoluteFill>
);

const Phone: React.FC<{ readonly dur: number; readonly screen: string; readonly ringing?: boolean }> = ({ dur, screen, ringing = false }) => {
  const f = useCurrentFrame();
  const sh = ringing ? Math.sin(f * 2.6) * 3 : 0;
  return (
    <AbsoluteFill style={{ background: "#06080c" }}>
      <Camera cam={{ zoom: [1.0, 1.04] }} dur={dur}>
        <AbsoluteFill style={{ transform: "scale(0.86)", transformOrigin: "50% 0%" }}>
          <Layer name={screen} style={{ transform: `translate(${sh}px, 0)` }} />
        </AbsoluteFill>
      </Camera>
      <Post vig={0.5} grain={0.08} />
    </AbsoluteFill>
  );
};

// ====================================================================== judul
const Title: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const l1 = interpolate(f, [10, 40], [0, 1], clamp);
  const l2 = interpolate(f, [30, 60], [0, 1], clamp);
  const l3 = interpolate(f, [55, 95], [0, 1], clamp);
  const out = interpolate(f, [dur - 30, dur - 4], [1, 0], clamp);
  const z = interpolate(f, [0, dur], [1, 1.04], clamp);
  const line = (txt: string, o: number, size: number, color: string, y: number) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o, fontFamily: titleFont(), fontWeight: 600, fontSize: size, letterSpacing: size * 0.06, color, textShadow: "0 4px 24px rgba(0,0,0,0.9)", transform: `translateY(${(1 - o) * 14}px)` }}>
      {txt}
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#000", opacity: out }}>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, rgba(226,59,46,${0.12 * l3}) 0%, rgba(0,0,0,0) 55%)` }} />
        {line("JANGAN PERNAH MENJAWAB", l1, 96, PAL.bone, 300)}
        {line("KETUKAN PINTU", l2, 96, PAL.bone, 420)}
        {line("JAM 3 PAGI", l3, 170, PAL.red, 540)}
      </AbsoluteFill>
      <Grain amount={0.14} />
    </AbsoluteFill>
  );
};

const Tamat: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [8, 40], [0, 1], clamp), interpolate(f, [dur - 24, dur - 2], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 460, textAlign: "center", opacity: o, fontFamily: titleFont(), fontWeight: 600, fontSize: 120, letterSpacing: 14, color: PAL.bone }}>TAMAT</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", opacity: o * 0.7, fontFamily: textFont(), fontSize: 30, letterSpacing: 2, color: PAL.fog }}>Fiksi. Nama dan tempat rekaan. — Suhuf Pengetahuan</div>
      <Grain amount={0.1} />
    </AbsoluteFill>
  );
};

// ====================================================================== chat generik (Scene 7)
type Bubble = { readonly mine: boolean; readonly text: string; readonly meta: string; readonly voice?: boolean; readonly caps?: boolean };
const ChatScreen: React.FC<{ readonly dur: number; readonly bubbles: readonly Bubble[]; readonly shown: number; readonly typing?: string; readonly recording?: boolean; readonly playing?: number; readonly zoomChecks?: boolean }> = ({ dur, bubbles, shown, typing, recording, playing, zoomChecks }) => {
  const f = useCurrentFrame();
  const px = 630;
  const pw = 540;
  let y = 210;
  const els: React.ReactNode[] = [];
  const list = bubbles.slice(0, shown);
  // taruh gelembung dari bawah ke atas (yang terbaru di bawah, di atas area ketik y<820)
  const heights = list.map((b) => (b.voice ? 92 : 44 + Math.ceil(b.text.length / 22) * 34 + 16));
  y = 210;
  list.forEach((b, i) => {
    const h = heights[i];
    const w = b.voice ? 400 : Math.min(420, 90 + b.text.length * 15.5);
    const x = b.mine ? px + pw - 24 - w : px + 24;
    const isLast = i === list.length - 1;
    const pop = isLast ? interpolate(f % 1000, [0, 8], [0.85, 1], clamp) : 1;
    els.push(
      <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 20, background: b.mine ? "#2f4a3a" : "#1e2633", transform: `scale(${pop})`, transformOrigin: b.mine ? "100% 100%" : "0% 100%" }}>
        {b.voice ? (
          <div style={{ position: "absolute", left: 18, top: 22, right: 18, display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: "#5fb1d6", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 0, height: 0, borderTop: "11px solid transparent", borderBottom: "11px solid transparent", borderLeft: "18px solid #0c1016", marginLeft: 5 }} />
            </div>
            <div style={{ flex: 1, height: 36, display: "flex", alignItems: "center", gap: 3 }}>
              {Array.from({ length: 34 }).map((_, k) => {
                const hh = 8 + Math.abs(Math.sin(k * 1.7) * 22);
                const on = playing !== undefined && k / 34 <= playing;
                return <div key={k} style={{ width: 4, height: hh, borderRadius: 2, background: on ? "#9fd8f0" : "#55667c" }} />;
              })}
            </div>
            <div style={{ fontFamily: textFont(), fontSize: 18, color: "#8d9bb3" }}>0:23</div>
          </div>
        ) : (
          <div style={{ position: "absolute", left: 22, top: 14, right: 22, fontFamily: textFont(), fontSize: 28, lineHeight: "34px", color: "#e4e9f1", fontWeight: b.caps ? 700 : 400 }}>{b.text}</div>
        )}
        <div style={{ position: "absolute", right: 18, bottom: 8, fontFamily: textFont(), fontSize: 16, color: "#8d9bb3", display: "flex", gap: 6, alignItems: "center" }}>
          {b.meta}
          {b.mine ? (
            <svg width={30} height={16} viewBox="0 0 30 16" style={{ transform: zoomChecks && isLast ? "scale(1.0)" : undefined }}>
              <path d="M2,8 l5,5 l9,-11" stroke="#9a9a9a" strokeWidth={2.4} fill="none" />
              <path d="M10,8 l5,5 l9,-11" stroke="#9a9a9a" strokeWidth={2.4} fill="none" />
            </svg>
          ) : null}
        </div>
      </div>,
    );
    y += h + 14;
  });
  const zc = zoomChecks ? interpolate(f, [0, 40], [1, 1.9], clamp) : 1;
  return (
    <AbsoluteFill style={{ background: "#06080c" }}>
      <Camera cam={{ zoom: [1, 1.02] }} dur={dur}>
        <AbsoluteFill style={{ transform: `scale(${0.86 * zc})`, transformOrigin: zoomChecks ? "1100px 700px" : "50% 0%" }}>
          <Layer name="chat-ui" />
          {els}
          {recording ? <div style={{ position: "absolute", left: px + 156, top: 150, fontFamily: textFont(), fontSize: 20, color: "#9fd8f0" }}>merekam pesan suara...</div> : null}
          {typing !== undefined ? (
            <div style={{ position: "absolute", left: px + 54, top: 40 + 900 - 68 - 14, width: 360, fontFamily: textFont(), fontSize: 24, color: "#e4e9f1", background: "#141b26", padding: "0 0", height: 30 }}>
              {typing}
              <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span>
            </div>
          ) : null}
        </AbsoluteFill>
      </Camera>
      <Post vig={0.55} grain={0.08} />
    </AbsoluteFill>
  );
};

// ====================================================================== adegan
export const Scene1: React.FC = () => {
  const S = "s1";
  const A = (id: string) => at(S, id);
  const L = sceneSeconds(S);
  const shots: Shot[] = [
    { a: 0, b: A("s1_clock"), el: <Black /> },
    { a: A("s1_clock"), b: A("s1_clock") + 2.2, el: <Wide dur={sec(2.2)} bg="insert-jam-bg" layers={["insert-jam-0259"]} cam={{ zoom: [1.0, 1.03] }} vig={0.6} />, fade: 20 },
    { a: A("s1_clock") + 2.2, b: A("s1_knock1"), el: <Wide dur={sec(1.8)} bg="insert-jam-bg" layers={["insert-jam-0300"]} cam={{ zoom: [1.03, 1.06] }} vig={0.6} /> },
    { a: A("s1_knock1"), b: A("s1_01"), el: <Kamar dur={sec(A("s1_01") - A("s1_knock1"))} pose="pose-03-dimas-berbaring-terbangun" anim={{ breath: 1.5, headTurn: (t) => interpolate(t, [1.2, 2.6], [0, -10], clamp), shiver: 0 }} shadow={1} shadowIn={6} cam={{ zoom: [1.0, 1.05], origin: "70% 60%" }} />, fade: 8 },
    { a: A("s1_01"), b: A("s1_02"), el: <Celah dur={sec(A("s1_02") - A("s1_01"))} /> },
    { a: A("s1_02"), b: A("s1_04"), el: <Kamar dur={sec(A("s1_04") - A("s1_02"))} pose="pose-03-dimas-berbaring-terbangun" anim={{ breath: 2.2, headTurn: () => -8, shiver: 0.6 }} shadow={1} cam={{ zoom: [1.05, 1.12], origin: "48% 58%" }} /> },
    { a: A("s1_04"), b: A("s1_06"), el: <Bust dur={sec(A("s1_06") - A("s1_04"))} who="dimas-takut" shiver={0.8} /> },
    { a: A("s1_06"), b: A("s1_knock2"), el: <Kamar dur={sec(A("s1_knock2") - A("s1_06"))} pose="pose-03-dimas-berbaring-terbangun" anim={{ breath: 2.4, headTurn: () => -8 }} shadow={1} cam={{ zoom: [1.0, 1.1], origin: "78% 62%" }} /> },
    { a: A("s1_knock2"), b: A("s1_title"), el: <Celah dur={sec(A("s1_title") - A("s1_knock2"))} cam={{ zoom: [1.04, 1.12] }} /> },
    { a: A("s1_title"), b: L, el: <Title dur={sec(L - A("s1_title"))} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Sfx name="tick" at={A("s1_clock")} volume={0.35} />
      <Bed name="rain" from={A("s1_clock")} to={A("s1_title") + 1.0} volume={0.28} fade={1.5} />
      <Sfx name="drone" at={A("s1_title") - 0.3} volume={0.55} />
    </AbsoluteFill>
  );
};

export const Scene2: React.FC = () => {
  const S = "s2";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const dimasAnim = { breath: 2, headNod: 0.5 };
  const shots: Shot[] = [
    { a: 0, b: A("s2_02"), el: <Wide dur={sec(A("s2_02"))} bg="kantor" cam={{ zoom: [1.0, 1.06], x: [0, -30] }} filter="brightness(0.95)" />, fade: 20 },
    { a: A("s2_02"), b: A("s2_03"), el: <Wide dur={sec(A("s2_03") - A("s2_02"))} bg="krl" cam={{ zoom: [1.04, 1.0] }} /> },
    { a: A("s2_03"), b: A("s2_04"), el: <Wide dur={sec(A("s2_04") - A("s2_03"))} bg="gang" cam={{ x: [60, -60], zoom: [1.08, 1.08] }} filter="brightness(1.45) saturate(0.8)" /> },
    { a: A("s2_04"), b: A("s2_05"), el: <Wide dur={sec(A("s2_05") - A("s2_04"))} bg="lorong-basah" cam={{ x: [80, -80], zoom: [1.1, 1.1] }} filter="brightness(1.55)" /> },
    { a: A("s2_05"), b: A("s2_07"), el: <Wide dur={sec(A("s2_07") - A("s2_05"))} bg="lorong-basah" layers={["pose-dimas-kunci", "pose-ratna-kunci"]} cam={{ zoom: [1.0, 1.08], origin: "50% 60%" }} filter="brightness(1.6)" /> },
    { a: A("s2_07"), b: A("s2_08"), el: <Bust dur={sec(A("s2_08") - A("s2_07"))} who="ratna-datar" bg="lorong-basah" dim={0.4} /> },
    { a: A("s2_08"), b: A("s2_09"), el: <Bust dur={sec(A("s2_09") - A("s2_08"))} who="dimas-waspada" bg="lorong-basah" dim={0.4} /> },
    { a: A("s2_09"), b: A("s2_10"), el: <Bust dur={sec(A("s2_10") - A("s2_09"))} who="ratna-serius" bg="lorong-basah" dim={0.4} /> },
    { a: A("s2_10"), b: A("s2_12"), el: <Wide dur={sec(A("s2_12") - A("s2_10"))} bg="lorong-basah" layers={["pose-dimas-kunci", "pose-ratna-kunci"]} cam={{ zoom: [1.08, 1.14], origin: "50% 60%" }} filter="brightness(1.6)" /> },
    { a: A("s2_12"), b: A("s2_13"), el: <Bust dur={sec(A("s2_13") - A("s2_12"))} who="ratna-datar" bg="lorong-basah" dim={0.45} zoom={[1.02, 1.06]} /> },
    { a: A("s2_13"), b: L, el: <Bust dur={sec(L - A("s2_13"))} who="ratna-serius" bg="lorong-basah" dim={0.5} zoom={[1.05, 1.12]} /> },
  ];
  void dimasAnim;
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="day" from={0} to={L} volume={0.22} fade={1.2} />
      <Bed name="drip" from={A("s2_04")} to={L} volume={0.18} />
    </AbsoluteFill>
  );
};

export const Scene3: React.FC = () => {
  const S = "s3";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const d01 = (A("s3_02") - A("s3_01")) / 3;
  const shots: Shot[] = [
    { a: 0, b: d01, el: <Wide dur={sec(d01)} bg="krl" cam={{ zoom: [1.0, 1.05] }} />, fade: 16 },
    { a: d01, b: 2 * d01, el: <Wide dur={sec(d01)} bg="kantor" cam={{ x: [40, -40], zoom: [1.06, 1.06] }} /> },
    { a: 2 * d01, b: A("s3_02"), el: <Wide dur={sec(d01)} bg="nasi" cam={{ zoom: [1.0, 1.06] }} /> },
    { a: A("s3_02"), b: A("s3_03"), el: <Bust dur={sec(A("s3_03") - A("s3_02"))} who="rian-ramah" bg="lorong-basah" dim={0.35} /> },
    { a: A("s3_03"), b: A("s3_04"), el: <Kamar dur={sec(A("s3_04") - A("s3_03"))} pose="pose-04-dimas-bawah-selimut" anim={{ breath: 2.5, headNod: 0.3, period: 4.5 }} clock={null} shadow={0} cam={{ zoom: [1.0, 1.04], origin: "30% 40%" }} /> },
    { a: A("s3_04"), b: A("s3_05"), el: <Kamar dur={sec(A("s3_05") - A("s3_04"))} pose="pose-03-dimas-berbaring-terbangun" anim={{ breath: 1.6, headTurn: (t) => interpolate(t, [0.5, 1.6], [0, -9], clamp) }} clock={null} shadow={1} shadowIn={sec(A("s3_knock") - A("s3_04")) + 10} cam={{ zoom: [1.0, 1.06], origin: "72% 60%" }} /> },
    { a: A("s3_05"), b: A("s3_07"), el: <Kamar dur={sec(A("s3_07") - A("s3_05"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 2, headNod: 0.4 }} clock={null} shadow={1} phoneGlow cam={{ zoom: [1.05, 1.12], origin: "44% 58%" }} /> },
    { a: A("s3_07"), b: A("s3_08"), el: <Celah dur={sec(A("s3_08") - A("s3_07"))} /> },
    { a: A("s3_08"), b: A("s3_09"), el: <Kamar dur={sec(A("s3_09") - A("s3_08"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 2, headTurn: () => 10 }} clock={null} shadow={1} phoneGlow cam={{ zoom: [1.1, 1.16], origin: "48% 58%" }} /> },
    { a: A("s3_09"), b: A("s3_11"), el: <Bust dur={sec(A("s3_11") - A("s3_09"))} who="dimas-waspada" shiver={0.5} /> },
    { a: A("s3_11"), b: A("s3_12"), el: <KamarShadowFade dur={sec(A("s3_12") - A("s3_11"))} /> },
    { a: A("s3_12"), b: A("s3_13"), el: <Wide dur={sec(A("s3_13") - A("s3_12"))} bg="lorong-basah" layers={["pose-dimas-lorong", "pose-rian-helm"]} cam={{ zoom: [1.0, 1.06], origin: "50% 60%" }} filter="brightness(1.75) saturate(0.75)" />, fade: 14 },
    { a: A("s3_13"), b: A("s3_14"), el: <Bust dur={sec(A("s3_14") - A("s3_13"))} who="dimas-waspada" bg="lorong-basah" dim={0.3} /> },
    { a: A("s3_14"), b: A("s3_15"), el: <Bust dur={sec(A("s3_15") - A("s3_14"))} who="rian-bingung" bg="lorong-basah" dim={0.3} /> },
    { a: A("s3_15"), b: A("s3_16"), el: <Bust dur={sec(A("s3_16") - A("s3_15"))} who="dimas-waspada" bg="lorong-basah" dim={0.3} zoom={[1.03, 1.06]} /> },
    { a: A("s3_16"), b: A("s3_17"), el: <Bust dur={sec(A("s3_17") - A("s3_16"))} who="rian-bingung" bg="lorong-basah" dim={0.3} zoom={[1.02, 1.08]} /> },
    { a: A("s3_17"), b: L, el: <Wide dur={sec(L - A("s3_17"))} bg="lorong-basah" layers={["pose-dimas-lorong", "pose-rian-helm"]} cam={{ zoom: [1.5, 1.7], origin: "68% 66%" }} filter="brightness(1.75) saturate(0.75)" /> },
  ];
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="day" from={0} to={A("s3_03")} volume={0.2} />
      <Bed name="rain-heavy" from={A("s3_03") - 0.5} to={A("s3_12")} volume={0.32} fade={1.5} />
      <Bed name="morning" from={A("s3_12") - 0.5} to={L} volume={0.22} />
      <Bed name="drip" from={A("s3_12")} to={L} volume={0.14} />
    </AbsoluteFill>
  );
};

// Kamar; bayangan di celah memudar di sepertiga akhir ("sampai ketukannya berhenti")
const KamarShadowFade: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sh = interpolate(f, [dur * 0.55, dur * 0.85], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <Camera cam={{ zoom: [1.0, 1.08], origin: "76% 60%" }} dur={dur}>
        <Layer name="kamar" />
        <Rain x={NAKO.x} y={NAKO.y} w={NAKO.w} h={NAKO.h} density={70} opacity={0.6} />
        <Layer name="layer-celah-bayangan" opacity={sh} />
        <Rig pose="pose-01-dimas-duduk-kasur" char="dimas" anim={{ breath: 2.2, headTurn: () => 8, shiver: 0.4 }} />
      </Camera>
      <Post />
    </AbsoluteFill>
  );
};

export const Scene4: React.FC = () => {
  const S = "s4";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const half02 = (A("s4_03") - A("s4_02")) / 2;
  const clockDur = A("s4_knock") - A("s4_clock");
  const shots: Shot[] = [
    { a: 0, b: A("s4_02"), el: <Kamar dur={sec(A("s4_02"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 2.4, headNod: 0.6 }} warm rain={false} clock={null} shadow={0} cam={{ zoom: [1.0, 1.06], origin: "45% 55%" }} />, fade: 16 },
    { a: A("s4_02"), b: A("s4_02") + half02, el: <Bust dur={sec(half02)} who="dimas-waspada" bg="kamar-hangat" dim={0.3} zoom={[1.0, 1.05]} /> },
    { a: A("s4_02") + half02, b: A("s4_03"), el: <Ibu dur={sec(half02)} /> },
    { a: A("s4_03"), b: A("s4_clock"), el: <Kamar dur={sec(A("s4_clock") - A("s4_03"))} pose="pose-04-dimas-bawah-selimut" anim={{ breath: 2.6, headNod: 0.3, period: 4.8 }} clock="0300" shadow={0} rain cam={{ zoom: [1.0, 1.03], origin: "40% 45%" }} /> },
    { a: A("s4_clock"), b: A("s4_clock") + clockDur / 2, el: <Wide dur={sec(clockDur / 2)} bg="insert-jam-bg" layers={["insert-jam-0259"]} cam={{ zoom: [1.0, 1.02] }} vig={0.6} />, fade: 10 },
    { a: A("s4_clock") + clockDur / 2, b: A("s4_knock"), el: <Wide dur={sec(clockDur / 2)} bg="insert-jam-bg" layers={["insert-jam-0300"]} cam={{ zoom: [1.02, 1.05] }} vig={0.6} /> },
    { a: A("s4_knock"), b: A("s4_04"), el: <Kamar dur={sec(A("s4_04") - A("s4_knock"))} pose="pose-03-dimas-berbaring-terbangun" anim={{ breath: 1.6, headTurn: (t) => interpolate(t, [0.8, 2.2], [0, -10], clamp) }} shadow={1} shadowIn={8} cam={{ zoom: [1.0, 1.06], origin: "70% 60%" }} />, fade: 6 },
    { a: A("s4_04"), b: A("s4_05"), el: <Celah dur={sec(A("s4_05") - A("s4_04"))} /> },
    { a: A("s4_05"), b: A("s4_06"), el: <Kamar dur={sec(A("s4_06") - A("s4_05"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 3, headTurn: () => 9, shiver: 0.5 }} shadow={1} cam={{ zoom: [1.08, 1.14], origin: "46% 58%" }} /> },
    { a: A("s4_06"), b: A("s4_07"), el: <Celah dur={sec(A("s4_07") - A("s4_06"))} cam={{ zoom: [1.06, 1.1] }} /> },
    { a: A("s4_07"), b: A("s4_08"), el: <Bust dur={sec(A("s4_08") - A("s4_07"))} who="dimas-takut" shiver={1.0} /> },
    { a: A("s4_08"), b: A("s4_09"), el: <Celah dur={sec(A("s4_09") - A("s4_08"))} cam={{ zoom: [1.1, 1.14] }} /> },
    { a: A("s4_09"), b: A("s4_dial") + 2.0, el: <Kamar dur={sec(A("s4_dial") + 2.0 - A("s4_09"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 2.6, shiver: 1.2, headNod: 0.4 }} shadow={1} phoneGlow cam={{ zoom: [1.06, 1.14], origin: "44% 58%" }} /> },
    { a: A("s4_dial") + 2.0, b: A("s4_10"), el: <Phone dur={sec(A("s4_10") - A("s4_dial") - 2.0)} screen="dialing-ibu" />, fade: 8 },
    { a: A("s4_10"), b: A("s4_11"), el: <Ibu dur={sec(A("s4_11") - A("s4_10"))} anim={{ headTurn: () => 3 }} /> },
    { a: A("s4_11"), b: A("s4_12"), el: <Bust dur={sec(A("s4_12") - A("s4_11"))} who="dimas-takut" shiver={0.6} zoom={[1.04, 1.08]} /> },
    { a: A("s4_12"), b: A("s4_13"), el: <Kamar dur={sec(A("s4_13") - A("s4_12"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 2.2, shiver: 1.0 }} shadow={1} phoneGlow cam={{ zoom: [1.14, 1.2], origin: "44% 58%" }} /> },
    { a: A("s4_13"), b: A("s4_14"), el: <Ibu dur={sec(A("s4_14") - A("s4_13"))} /> },
    { a: A("s4_14"), b: A("s4_15"), el: <Kamar dur={sec(A("s4_15") - A("s4_14"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 2.2, headTurn: (t) => interpolate(t, [0.2, 1.2], [0, 10], clamp), shiver: 0.8 }} shadow={1} phoneGlow cam={{ zoom: [1.0, 1.1], origin: "72% 60%" }} /> },
    { a: A("s4_15"), b: A("s4_16"), el: <Celah dur={sec(A("s4_16") - A("s4_15"))} cam={{ zoom: [1.12, 1.18] }} /> },
    { a: A("s4_16"), b: A("s4_17"), el: <Bust dur={sec(A("s4_17") - A("s4_16"))} who="dimas-takut" shiver={1.4} zoom={[1.06, 1.14]} /> },
    { a: A("s4_17"), b: A("s4_18"), el: <Celah dur={sec(A("s4_18") - A("s4_17"))} cam={{ zoom: [1.2, 1.3] }} /> },
    { a: A("s4_18"), b: A("s4_20"), el: <Kamar dur={sec(A("s4_20") - A("s4_18"))} pose="pose-04-dimas-bawah-selimut" anim={{ breath: 3.2, shiver: 1.2, headNod: 0.2, period: 2.2 }} shadow={1} phoneGlow cam={{ zoom: [1.1, 1.04], origin: "42% 55%" }} /> },
    { a: A("s4_20"), b: L, el: <KamarDawn dur={sec(L - A("s4_20"))} azanAt={sec(A("s4_azan") - A("s4_20"))} /> },
  ];
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="room" from={0} to={A("s4_03")} volume={0.12} />
      <Bed name="rain" from={A("s4_03") - 0.5} to={L} volume={0.3} fade={1.5} duck={[[A("s4_10"), E("s4_10"), 0.5], [A("s4_13"), E("s4_13"), 0.5], [A("s4_20"), L, 0.6]]} />
      <Bed name="rain-distant" from={A("s4_10")} to={E("s4_10")} volume={0.2} fade={0.3} />
      <Bed name="rain-distant" from={A("s4_13")} to={E("s4_13")} volume={0.2} fade={0.3} />
    </AbsoluteFill>
  );
};

// Scene 4 akhir: bawah selimut, kamera menjauh pelan, cahaya subuh kebiruan masuk pelan; bayangan hilang saat azan
const KamarDawn: React.FC<{ readonly dur: number; readonly azanAt: number }> = ({ dur, azanAt }) => {
  const f = useCurrentFrame();
  const dawn = interpolate(f, [azanAt, dur], [0, 0.22], clamp);
  const sh = interpolate(f, [azanAt - 10, azanAt + 30], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <Camera cam={{ zoom: [1.1, 1.0], origin: "42% 55%" }} dur={dur}>
        <Layer name="kamar" />
        <Rain x={NAKO.x} y={NAKO.y} w={NAKO.w} h={NAKO.h} density={50} opacity={0.5} />
        <DigitalClock text="0300" />
        <Layer name="layer-celah-bayangan" opacity={sh} />
        <Rig pose="pose-04-dimas-bawah-selimut" char="dimas" anim={{ breath: 3, shiver: 0.8, period: 2.6 }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(120,150,200,0.9) 0%, rgba(120,150,200,0) 50%)", opacity: dawn }} />
      </Camera>
      <Post />
    </AbsoluteFill>
  );
};

export const Scene5: React.FC = () => {
  const S = "s5";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const ratnaWide = (a: number, b: number, z: readonly [number, number]) => <Wide dur={sec(b - a)} bg="ratna" cam={{ zoom: z, origin: "50% 55%" }} />;
  const shots: Shot[] = [
    { a: 0, b: A("s5_02"), el: <Wide dur={sec(A("s5_02"))} bg="lorong-basah" cam={{ x: [120, -40], zoom: [1.12, 1.12] }} filter="brightness(1.7) saturate(0.75)" />, fade: 16 },
    { a: A("s5_02"), b: A("s5_03"), el: <Wide dur={sec(A("s5_03") - A("s5_02"))} bg="lorong" cam={{ zoom: [1.12, 1.6], origin: "16% 92%" }} filter="brightness(1.7) saturate(0.75)" /> },
    { a: A("s5_03"), b: A("s5_04"), el: <Wide dur={sec(A("s5_04") - A("s5_03"))} bg="insert-kering" cam={{ zoom: [1.0, 1.1], origin: "50% 40%" }} />, fade: 8 },
    { a: A("s5_04"), b: A("s5_05"), el: ratnaWide(A("s5_04"), A("s5_05"), [1.0, 1.06]), fade: 14 },
    { a: A("s5_05"), b: A("s5_06"), el: <Bust dur={sec(A("s5_06") - A("s5_05"))} who="ratna-serius" bg="ratna" dim={0.35} /> },
    { a: A("s5_06"), b: A("s5_07"), el: <Bust dur={sec(A("s5_07") - A("s5_06"))} who="dimas-waspada" bg="ratna" dim={0.35} /> },
    { a: A("s5_07"), b: A("s5_09"), el: <Bust dur={sec(A("s5_09") - A("s5_07"))} who="ratna-datar" bg="ratna" dim={0.35} zoom={[1.0, 1.06]} /> },
    { a: A("s5_09"), b: A("s5_11"), el: <Kamar dur={sec(A("s5_11") - A("s5_09"))} clock={null} shadow={1} rain={false} desat cam={{ zoom: [1.0, 1.08], origin: "74% 60%" }} />, fade: 14 },
    { a: A("s5_11"), b: A("s5_13"), el: <Wide dur={sec(A("s5_13") - A("s5_11"))} bg="kamar" layers={["pose-fajar-duduk"]} cam={{ zoom: [1.06, 1.3], origin: "44% 66%" }} filter="saturate(0.1) brightness(0.8)" vig={0.85} /> },
    { a: A("s5_13"), b: A("s5_14"), el: <Celah dur={sec(A("s5_14") - A("s5_13"))} desat cam={{ zoom: [1.0, 1.08] }} /> },
    { a: A("s5_14"), b: A("s5_15"), el: <Bust dur={sec(A("s5_15") - A("s5_14"))} who="ratna-datar" bg="ratna" dim={0.35} />, fade: 10 },
    { a: A("s5_15"), b: A("s5_16"), el: <Bust dur={sec(A("s5_16") - A("s5_15"))} who="dimas-takut" bg="ratna" dim={0.35} /> },
    { a: A("s5_16"), b: A("s5_17"), el: <Bust dur={sec(A("s5_17") - A("s5_16"))} who="ratna-serius" bg="ratna" dim={0.35} zoom={[1.0, 1.05]} /> },
    { a: A("s5_17"), b: A("s5_18"), el: ratnaWide(A("s5_17"), A("s5_18"), [1.06, 1.12]) },
    { a: A("s5_18"), b: L, el: <Bust dur={sec(L - A("s5_18"))} who="ratna-serius" bg="ratna" dim={0.45} zoom={[1.06, 1.18]} /> },
  ];
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="morning" from={0} to={A("s5_04")} volume={0.22} />
      <Bed name="drip" from={0} to={A("s5_04")} volume={0.16} />
      <Bed name="day" from={A("s5_04") - 0.5} to={L} volume={0.14} />
      <Bed name="room" from={A("s5_09")} to={A("s5_14")} volume={0.1} />
    </AbsoluteFill>
  );
};

export const Scene6: React.FC = () => {
  const S = "s6";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const sit = { breath: 2.4, headNod: 0.5 };
  const shots: Shot[] = [
    { a: 0, b: A("s6_02"), el: <Kamar dur={sec(A("s6_02"))} pose="pose-01-dimas-duduk-kasur" anim={sit} warm rain={false} clock={null} shadow={0} cam={{ zoom: [1.0, 1.05], origin: "45% 55%" }} />, fade: 16 },
    { a: A("s6_02"), b: A("s6_03"), el: <Wide dur={sec(A("s6_03") - A("s6_02"))} bg="gang" rain cam={{ zoom: [1.0, 1.08], x: [30, -30] }} /> },
    { a: A("s6_03"), b: A("s6_04"), el: <Wide dur={sec(A("s6_04") - A("s6_03"))} bg="lorong-basah" cam={{ x: [-60, 60], zoom: [1.1, 1.1] }} /> },
    { a: A("s6_04"), b: A("s6_06"), el: <Kamar dur={sec(A("s6_06") - A("s6_04"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 2.6, headTurn: () => 10, headNod: 0.4 }} clock="0258" shadow={0} cam={{ zoom: [1.0, 1.08], origin: "48% 58%" }} /> },
    { a: A("s6_06"), b: A("s6_07"), el: <Kamar dur={sec(A("s6_07") - A("s6_06"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 2.6, headTurn: () => 10 }} clock="0258" shadow={0} cam={{ zoom: [1.3, 1.5], origin: "14% 58%" }} /> },
    { a: A("s6_07"), b: A("s6_08"), el: <KamarRainStop dur={sec(A("s6_08") - A("s6_07"))} /> },
    { a: A("s6_08"), b: A("s6_knock"), el: <Wide dur={sec(A("s6_knock") - A("s6_08"))} bg="insert-jam-bg" layers={["insert-jam-0300"]} cam={{ zoom: [1.0, 1.04] }} vig={0.6} />, fade: 6 },
    { a: A("s6_knock"), b: A("s6_09"), el: <Kamar dur={sec(A("s6_09") - A("s6_knock"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 1.8, headTurn: () => 12, shiver: 0.5 }} clock="0300" rain={false} shadow={1} shadowIn={10} cam={{ zoom: [1.0, 1.1], origin: "72% 60%" }} />, fade: 4 },
    { a: A("s6_09"), b: A("s6_10"), el: <Celah dur={sec(A("s6_10") - A("s6_09"))} /> },
    { a: A("s6_10"), b: A("s6_11"), el: <Bust dur={sec(A("s6_11") - A("s6_10"))} who="dimas-waspada" shiver={0.4} /> },
    { a: A("s6_11"), b: A("s6_12"), el: <Celah dur={sec(A("s6_12") - A("s6_11"))} cam={{ zoom: [1.06, 1.14] }} /> },
    { a: A("s6_12"), b: A("s6_13"), el: <Bust dur={sec(A("s6_13") - A("s6_12"))} who="dimas-waspada" shiver={0.6} zoom={[1.04, 1.08]} /> },
    { a: A("s6_13"), b: A("s6_15"), el: <Kamar dur={sec(A("s6_15") - A("s6_13"))} pose="pose-01-dimas-duduk-kasur" anim={{ breath: 3, headTurn: () => 12, shiver: 0.8, period: 2.4 }} clock="0300" rain={false} shadow={1} orange cam={{ zoom: [1.08, 1.16], origin: "70% 60%" }} /> },
    { a: A("s6_15"), b: A("s6_16"), el: <Bust dur={sec(A("s6_16") - A("s6_15"))} who="dimas-takut" shiver={0.8} zoom={[1.06, 1.12]} /> },
    { a: A("s6_16"), b: A("s6_silence"), el: <Kamar dur={sec(A("s6_silence") - A("s6_16"))} pose="pose-02-dimas-tangan-gagang" anim={{ breath: 2.6, shiver: 1.0, period: 2.6 }} clock="0300" rain={false} shadow={1} orange cam={{ zoom: [1.0, 1.16], origin: "74% 50%" }} /> },
    { a: A("s6_silence"), b: A("s6_17"), el: <Gagang dur={sec(A("s6_17") - A("s6_silence"))} shiver={1.2} /> },
    { a: A("s6_17"), b: A("s6_18"), el: <Gagang dur={sec(A("s6_18") - A("s6_17"))} shiver={1.0} /> },
    { a: A("s6_18"), b: A("s6_19"), el: <Celah dur={sec(A("s6_19") - A("s6_18"))} cam={{ zoom: [1.14, 1.2] }} /> },
    { a: A("s6_19"), b: A("s6_20"), el: <Bust dur={sec(A("s6_20") - A("s6_19"))} who="dimas-takut" shiver={1.6} zoom={[1.1, 1.14]} /> },
    { a: A("s6_20"), b: A("s6_21"), el: <Gagang dur={sec(A("s6_21") - A("s6_20"))} shiver={1.4} /> },
    { a: A("s6_21"), b: A("s6_22"), el: <Gagang dur={sec(A("s6_22") - A("s6_21"))} shiver={1.6} angle={(t) => interpolate(t, [0.4, 2.4, 3.4], [0, 14, 12], clamp)} /> },
    { a: A("s6_22"), b: A("s6_ring"), el: <Celah dur={sec(A("s6_ring") - A("s6_22"))} cam={{ zoom: [1.2, 1.26] }} /> },
    { a: A("s6_ring"), b: A("s6_24"), el: <Phone dur={sec(A("s6_24") - A("s6_ring"))} screen="call-ibu" ringing /> },
    { a: A("s6_24"), b: A("s6_25"), el: <Bust dur={sec(A("s6_25") - A("s6_24"))} who="dimas-takut" shiver={1.2} zoom={[1.1, 1.16]} /> },
    { a: A("s6_25"), b: A("s6_27"), el: <Kamar dur={sec(A("s6_27") - A("s6_25"))} pose="pose-05-dimas-memegang-ponsel" anim={{ breath: 3, shiver: 1.6, period: 2.0 }} clock="0300" rain={false} shadow={1} phoneGlow cam={{ zoom: [1.1, 1.2], origin: "44% 58%" }} /> },
    { a: A("s6_27"), b: A("s6_28"), el: <Bust dur={sec(A("s6_28") - A("s6_27"))} who="dimas-panik" shiver={1.0} zoom={[1.12, 1.18]} /> },
    { a: A("s6_28"), b: A("s6_hangup"), el: <Celah dur={sec(A("s6_hangup") - A("s6_28"))} cam={{ zoom: [1.24, 1.34] }} /> },
    { a: A("s6_hangup"), b: A("s6_30"), el: <Phone dur={sec(A("s6_30") - A("s6_hangup"))} screen="reject-ibu" /> },
    { a: A("s6_30"), b: A("s6_31"), el: <Bust dur={sec(A("s6_31") - A("s6_30"))} who="dimas-panik" shiver={1.2} zoom={[1.14, 1.3]} /> },
    { a: A("s6_31"), b: L, el: <EchoRatna dur={sec(L - A("s6_31"))} />, fade: 24 },
  ];
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="room" from={0} to={A("s6_02")} volume={0.12} />
      <Bed name="rain-heavy" from={A("s6_02") - 0.4} to={A("s6_03")} volume={0.36} fade={0.8} />
      <Sfx name="water" at={A("s6_02")} volume={0.35} />
      <Bed name="hallway" from={A("s6_03") - 0.3} to={A("s6_04")} volume={0.14} />
      <Bed name="rain" from={A("s6_04") - 0.5} to={A("s6_07") + 1.2} volume={0.28} fade={1.4} />
      {/* hujan berhenti -> room tone sampai hening absolut (blok s6_silence: TANPA audio) */}
      <Bed name="room" from={A("s6_07") + 0.6} to={A("s6_silence")} volume={0.14} fade={1.0} />
      <Sfx name="chaos" at={A("s6_13") - 0.2} volume={0.42} />
      {/* detak jantung hanya di bagian gagang pintu */}
      <Bed name="heartbeat" from={E("s6_silence")} to={E("s6_22")} volume={0.45} fade={0.8} />
      <Bed name="room" from={E("s6_silence")} to={A("s6_30")} volume={0.1} fade={1.0} />
      <Sfx name="breath" at={A("s6_27") + 0.2} volume={0.5} />
      <Sfx name="laugh" at={A("s6_28") + 0.9} volume={0.5} />
    </AbsoluteFill>
  );
};

// hujan di nako berhenti, bayangan belum ada
const KamarRainStop: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, dur * 0.5], [0.6, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAL.night }}>
      <Camera cam={{ zoom: [1.0, 1.06], origin: "20% 40%" }} dur={dur}>
        <Layer name="kamar" />
        <Rain x={NAKO.x} y={NAKO.y} w={NAKO.w} h={NAKO.h} density={70} opacity={r} />
        <DigitalClock text="0259" />
        <Rig pose="pose-01-dimas-duduk-kasur" char="dimas" anim={{ breath: 2.4, headTurn: () => 10 }} />
      </Camera>
      <Post />
    </AbsoluteFill>
  );
};

// Scene 6 akhir: hitam, gema Bu Ratna samar
const EchoRatna: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [10, 50], [0, 0.28], clamp), interpolate(f, [dur - 40, dur - 4], [0.28, 0], clamp));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Layer name="bust-ratna-serius" opacity={o} style={{ filter: "blur(2px) saturate(0.3)" }} />
      <Grain amount={0.1} />
    </AbsoluteFill>
  );
};

export const Scene7: React.FC = () => {
  const S = "s7";
  const A = (id: string) => at(S, id);
  const E = (id: string) => endOf(S, id);
  const L = sceneSeconds(S);
  const bubbles: Bubble[] = [
    { mine: false, text: "Mas, kamu pulang?", meta: "03.00" },
    { mine: true, text: "Enggak, Bu. Aku masih di Jakarta.", meta: "03.00" },
    { mine: false, text: "Lho, terus yang di depan rumah siapa?", meta: "03.01" },
    { mine: false, text: "", meta: "03.01", voice: true },
    { mine: true, text: "BU JANGAN DIJAWAB", meta: "03.02", caps: true },
  ];
  const typingSteps = ["B", "BU", "BU J", "BU JA", "BU JAN", "BU JANH", "BU JAN", "BU JANG", "BU JANGA", "BU JANGAN", "BU JANGAN D", "BU JANGAN DI", "BU JANGAN DIJ", "BU JANGAN DIJA", "BU JANGAN DIJS", "BU JANGAN DIJA", "BU JANGAN DIJAW", "BU JANGAN DIJAWA", "BU JANGAN DIJAWAB"];
  const Typing: React.FC<{ readonly dur: number; readonly recording: boolean }> = ({ dur, recording }) => {
    const f = useCurrentFrame();
    const i = Math.min(typingSteps.length - 1, Math.floor((f / dur) * typingSteps.length));
    return <ChatScreen dur={dur} bubbles={bubbles} shown={3} typing={typingSteps[i]} recording={recording} />;
  };
  const Playing: React.FC<{ readonly dur: number }> = ({ dur }) => {
    const f = useCurrentFrame();
    return (
      <AbsoluteFill>
        <ChatScreen dur={dur} bubbles={bubbles} shown={5} playing={f / dur} />
        <AbsoluteFill style={{ background: `rgba(0,0,0,${interpolate(f, [0, dur], [0.15, 0.6], clamp)})` }} />
      </AbsoluteFill>
    );
  };
  const recStart = A("s7_13");
  const recEnd = A("s7_black");
  const shots: Shot[] = [
    { a: 0, b: A("s7_02"), el: <Wide dur={sec(A("s7_02"))} bg="gang" layers={["pose-dimas-tas"]} cam={{ zoom: [1.0, 1.06], x: [0, -40] }} filter="brightness(1.7) saturate(0.7) sepia(0.15)" />, fade: 20 },
    { a: A("s7_02"), b: A("s7_03"), el: <Bust dur={sec(A("s7_03") - A("s7_02"))} who="dimas-waspada" bg="dokter" dim={0.3} /> },
    { a: A("s7_03"), b: A("s7_04"), el: <Wide dur={sec(A("s7_04") - A("s7_03"))} bg="kamar-lain" layers={[]} cam={{ zoom: [1.0, 1.06], origin: "40% 60%" }} extra={<Rig pose="pose-05-dimas-memegang-ponsel" char="dimas" anim={{ breath: 2.2 }} x={-300} y={20} scale={0.98} />} /> },
    { a: A("s7_04"), b: A("s7_05"), el: <Phone dur={sec(A("s7_05") - A("s7_04"))} screen="reject-ibu" /> },
    { a: A("s7_05"), b: A("s7_07"), el: <Wide dur={sec(A("s7_07") - A("s7_05"))} bg="kamar-lain" cam={{ zoom: [1.0, 1.1], origin: "35% 70%" }} extra={<Rig pose="pose-04-dimas-bawah-selimut" char="dimas" anim={{ breath: 2.6, period: 4.6 }} x={-300} y={20} scale={0.98} />} /> },
    { a: A("s7_07"), b: A("s7_chat1"), el: <Wide dur={sec(A("s7_chat1") - A("s7_07"))} bg="kamar-lain" cam={{ zoom: [1.1, 1.2], origin: "35% 70%" }} extra={<Rig pose="pose-05-dimas-memegang-ponsel" char="dimas" anim={{ breath: 2.2, shiver: 0.6 }} x={-300} y={20} scale={0.98} />} /> },
    { a: A("s7_chat1"), b: A("s7_chat2"), el: <ChatScreen dur={sec(A("s7_chat2") - A("s7_chat1"))} bubbles={bubbles} shown={1} />, fade: 10 },
    { a: A("s7_chat2"), b: A("s7_chat3"), el: <ChatScreen dur={sec(A("s7_chat3") - A("s7_chat2"))} bubbles={bubbles} shown={2} /> },
    { a: A("s7_chat3"), b: A("s7_08"), el: <ChatScreen dur={sec(A("s7_08") - A("s7_chat3"))} bubbles={bubbles} shown={3} /> },
    { a: A("s7_08"), b: A("s7_09"), el: <Typing dur={sec(A("s7_09") - A("s7_08"))} recording /> },
    { a: A("s7_09"), b: A("s7_10"), el: <ChatScreen dur={sec(A("s7_10") - A("s7_09"))} bubbles={bubbles} shown={4} typing="BU JANGAN DIJAWAB" /> },
    { a: A("s7_10"), b: A("s7_11"), el: <ChatScreen dur={sec(A("s7_11") - A("s7_10"))} bubbles={bubbles} shown={5} /> },
    { a: A("s7_11"), b: A("s7_12"), el: <ChatScreen dur={sec(A("s7_12") - A("s7_11"))} bubbles={bubbles} shown={5} zoomChecks /> },
    { a: A("s7_12"), b: recStart, el: <ChatScreen dur={sec(recStart - A("s7_12"))} bubbles={bubbles} shown={5} /> },
    { a: recStart, b: recEnd, el: <Playing dur={sec(recEnd - recStart)} /> },
    { a: recEnd, b: L, el: <Black /> },
  ];
  void E;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
      <Bed name="day" from={0} to={A("s7_03")} volume={0.2} />
      <Bed name="room" from={A("s7_03") - 0.3} to={recStart} volume={0.12} />
      <Sfx name="vibrate" at={A("s7_07") + 0.6} volume={0.5} />
      <Sfx name="msg" at={A("s7_chat1")} volume={0.35} />
      <Sfx name="msg" at={A("s7_chat3")} volume={0.35} />
      <Sfx name="typing" at={A("s7_08")} volume={0.35} />
      <Sfx name="msg" at={A("s7_09") + 0.6} volume={0.35} />
      <Bed name="rain-distant" from={recStart} to={recEnd} volume={0.26} fade={0.4} />
    </AbsoluteFill>
  );
};

export const Scene8: React.FC = () => {
  const S = "s8";
  const A = (id: string) => at(S, id);
  const L = sceneSeconds(S);
  const shots: Shot[] = [
    { a: 0, b: A("s8_tamat"), el: <Black /> },
    { a: A("s8_tamat"), b: L, el: <Tamat dur={sec(L - A("s8_tamat"))} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shots shots={shots} />
      <SceneAudio id={S} />
    </AbsoluteFill>
  );
};

export const SCENES: Record<string, React.FC> = { s1: Scene1, s2: Scene2, s3: Scene3, s4: Scene4, s5: Scene5, s6: Scene6, s7: Scene7, s8: Scene8 };
void Fade;
