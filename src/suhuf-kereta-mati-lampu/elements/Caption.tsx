import type React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { toon } from "../../suhuf-bakteri/theme";
import { toonFont } from "../../suhuf-bakteri/elements/ToonKit";

// Caption Shorts #04: kotak putih, teks tinta, tepi oranye (sama dengan #03).
// Tepi bawah kotak di y = 1920 - CAPTION_BOTTOM = 1450: di atas zona UI bawah Shorts (380 px).
// Potongan caption DITULIS MANUAL (CHUNKS) supaya tidak berakhir di kata sambung; digabung dengan spasi
// harus sama persis dengan teks naskah (dicek, error bila beda).
export const CAPTION_BOTTOM = 470;

const CHUNKS: Record<string, string[]> = {
  s01_01: ["Menjelang malam,", "3 Januari 1946."],
  s01_02: ["Presiden Soekarno naik kereta", "dari belakang rumahnya."],
  s03_01: ["Jakarta sedang tidak aman."],
  s03_02: ["Diam-diam, pekerja kereta api", "menyiapkan kereta istimewa."],
  s04_01: ["Wakil Presiden Hatta ikut naik,", "menuju Yogyakarta."],
  s05_01: ["Lampu kereta dimatikan", "saat meninggalkan Jakarta,", "supaya tidak ketahuan."],
  s06_01: ["Esok harinya, 4 Januari,", "mereka tiba di Yogyakarta."],
  s07_01: ["Coba tebak:", "kereta ini punya pendingin."],
  s07_02: ["Dari mana dinginnya?"],
  s08_01: ["Dari balok es!"],
  s09_01: ["Mirip kipas angin", "yang meniup lewat sebaskom es."],
  s10_01: ["Gerbong bekas", "Gubernur Jenderal Hindia Belanda", "ini kini dipajang", "di Museum Transportasi TMII."],
  s11_01: ["Perjalanan diam-diam itu", "jadi awal Yogyakarta", "menjadi ibu kota Republik."],
  s12_01: ["Ikuti @suhufpengetahuan."],
};

export const captionChunks = (clipId: string, text: string): string[] => {
  const c = CHUNKS[clipId] ?? [text];
  if (c.join(" ") !== text) {
    throw new Error(`Caption ${clipId} tidak sama dengan naskah: "${c.join(" ")}" != "${text}"`);
  }
  return c;
};

const Words: React.FC<{ readonly text: string }> = ({ text }) => (
  <>
    {text.split(" ").map((w, i) => {
      const hot = /\d/.test(w);
      return (
        <span key={i} style={{ color: hot ? toon.orangeDark : undefined }}>
          {i > 0 ? " " : ""}
          {w}
        </span>
      );
    })}
  </>
);

export const Caption: React.FC<{ readonly clipId: string; readonly text: string; readonly durationSec: number }> = ({ clipId, text, durationSec }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = captionChunks(clipId, text);
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  let current: { text: string; from: number } | null = null;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const from = (acc / total) * durationSec;
    acc += c.length;
    const to = i === chunks.length - 1 ? 9999 : (acc / total) * durationSec;
    if (t >= from && t < to) {
      current = { text: c, from };
      break;
    }
  }
  if (!current) {
    return null;
  }
  const p = interpolate(t, [current.from, current.from + 2 / fps], [0.55, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: CAPTION_BOTTOM, display: "flex", justifyContent: "center", opacity: p }}>
      <div
        style={{
          fontFamily: toonFont(),
          fontWeight: 700,
          fontSize: Math.min(58, Math.floor(860 / (current.text.length * 0.56))),
          lineHeight: 1.16,
          color: toon.ink,
          background: "#fff",
          border: `6px solid ${toon.orange}`,
          boxShadow: `0 7px 0 ${toon.ink}`,
          padding: "10px 32px 14px",
          borderRadius: 30,
          maxWidth: 960,
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        <Words text={current.text} />
      </div>
    </div>
  );
};
