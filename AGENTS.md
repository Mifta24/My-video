# My-video: catatan untuk agent

Repo Remotion untuk video kanal Suhuf Pengetahuan (Tambora, Bakteri, Pulau Run, dst). Kode tiap video ada di `src/suhuf-*`, komposisi didaftarkan di `src/Root.tsx`. Hasil render ke `out/` (di-ignore git).

## Render di VPS (khusus VPS Linux headless, bukan Mac)

Perintah polos `npx remotion render <id> out/x.mp4` GAGAL di VPS: three.js butuh WebGL dan renderer `angle` dari `remotion.config.ts` tidak jalan tanpa layar. Pakai `--gl=swangle` dan Chromium lokal:

```bash
LD_LIBRARY_PATH=$HOME/.hermes/tools/chromium-libs/root/usr/lib64 \
npx remotion render src/index.ts <ID-Komposisi> out/<folder>/<file>.mp4 \
  --codec=h264 --crf=20 --gl=swangle --concurrency=4 \
  --browser-executable=$HOME/.hermes/tools/chromium-1208/chrome-linux64/chrome \
  --timeout=120000
```

- Potong sebagian saja: tambah `--frames=0-239` (30 fps; 0-239 = 8 detik). Cocok untuk uji cepat.
- Video panjang: render per potongan dengan `scripts/render-long-chunks.sh` (otomatis mengulang potongan yang macet).
- Render 8 detik PulauRun-Long di VPS: sekitar 2 menit.
- Di Mac mini jalur Chromium dan LD_LIBRARY_PATH berbeda/tidak perlu; jangan salin perintah ini mentah-mentah.

## Aturan
- Sebelum mulai kerja: `git pull --rebase origin main` (repo ini juga dikerjakan dari mesin lain; VPS pernah tertinggal 4 commit).
- Jangan menimpa hasil final di `out/suhuf-*`; render uji ke folder lain (mis. `out/_test-*`).
- Skill Remotion bawaan ada di `.agents/skills` (dari remotion-dev/skills); jangan diedit karena tertimpa saat `remotion upgrade`. Catatan khusus repo ditulis di file ini.
- Skill dari luar wajib discan dengan SkillSpector sebelum dipasang.
