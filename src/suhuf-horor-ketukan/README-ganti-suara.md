# Ganti suara — Horor "Jangan Pernah Menjawab Ketukan Pintu Jam 3 Pagi"

Cara kerja singkat: timeline video TIDAK berisi angka durasi suara. `src/suhuf-horor-ketukan/timing.ts` menyusun blok dari
`vo/script.json` (urutan: vo / gap / knock / silence / sfx / title / chat / hold) dan mengambil durasi tiap klip `vo` dari
`vo/durations.json`, yang ditulis oleh `scripts/gen-vo-horor.py` setelah mengukur MP3 yang sebenarnya. Jadi mengganti suara =
menaruh audio baru, jalankan skrip pengukur, render ulang. Tidak ada file TSX yang perlu disentuh; jeda 1,5/3 dtk, ketukan 3 dtk,
dan hening absolut tetap blok terpisah sehingga ikut bergeser otomatis.

## File yang terlibat
- `src/suhuf-horor-ketukan/vo/script.json` — naskah per klip (id, who, text). Teks = naskah V2 Don (disetujui), jangan diubah.
- `src/suhuf-horor-ketukan/vo/durations.json` — detik per klip (otomatis, jangan edit tangan).
- `public/suhuf-horor-ketukan/vo/<id>.mp3` — audio jadi yang dipakai Remotion.
- `public/suhuf-horor-ketukan/vo-human/<id>.wav|mp3` — rekaman manusia (opsional). Kalau ada, MENANG atas TTS untuk id itu.
- `out/horor-ketukan/vo-raw/<id>.wav` — cache TTS mentah (di luar git; hash teks+voice di `manifest.json` di folder yang sama).
- `scripts/gen-vo-horor.py` — TTS (FTS, `~/.local/bin/fts-tts`) + olahan ffmpeg per `who` + tulis durations.json.
- `scripts/gen-sfx-horor.py` — SFX sintesis (tidak perlu diulang saat ganti suara).

## Langkah ganti suara (contoh: baris emosional Scene 4/6/7 direkam manusia)
1. Rekam per baris, satu file per id, nama sama dengan id di script.json, taruh di `public/suhuf-horor-ketukan/vo-human/`,
   mis. `s4_17.wav` (Suara Berat), `s6_18.wav`, `s6_20.wav`, `s6_22.wav`, `s6_29.wav` (Dimas tiruan), `s7_14.wav`.
2. `python3 scripts/gen-vo-horor.py --only s4_17,s6_18,s6_20` (atau tanpa `--only` untuk semua; klip yang hash-nya sama
   memakai cache, tidak memanggil TTS lagi). Treatment ffmpeg (pintu/telepon/rekaman/pitch Suara Berat) tetap diterapkan di atas
   rekaman manusia sesuai `who`; kalau rekaman sudah diolah sendiri, pakai `who` polos di script.json (mis. `nar`) atau tambahkan
   pengecualian di fungsi `treatment()`.
3. Cek `vo/durations.json` berubah; `npx tsc -p tsconfig.json --noEmit` tidak perlu, tapi aman.
4. Render ulang: `bash scripts/render-horor-chunks.sh` (potongan, aman untuk sesi panjang) lalu versi Telegram.

## Ganti voice TTS saja (misal fachrio -> suara lain)
Ubah tabel `who -> (voice FTS, ...)` di `scripts/gen-vo-horor.py` (sekitar baris 60), jalankan `python3 scripts/gen-vo-horor.py --force` (abaikan cache), render ulang.

## Catatan
- Subtitle diambil dari `text` di script.json, jadi teks layar selalu sinkron dengan audio apa pun suaranya.
- Panjang total video ikut durasi suara; tidak ada keheningan yang dipadatkan.

## VO "disutradarai" (draf 4)
FTS tidak punya kontrol emosi, jadi `scripts/direct-vo-horor.py` memecah tiap klip per frasa (`vo/direction.json`),
mengambil beberapa take per frasa, memilih take yang STT-nya benar dan intonasinya paling hidup, lalu merangkai dengan jeda
dramatis + gaya (scream/whisper/shaky/ghost/demon). Pakai python dengan numpy + faster_whisper:
`HF_HUB_OFFLINE=1 ~/projects/autoshortgenAI/.venv/bin/python scripts/direct-vo-horor.py [--only id,id] [--force]`.
Take mentah di `out/horor-ketukan/vo-takes/`, laporan STT di `out/horor-ketukan/vo-direct/report.json`.
SFX hantu CC0: `public/suhuf-horor-ketukan/sfx-cc0/` (sumber + lisensi di CREDITS.txt).
