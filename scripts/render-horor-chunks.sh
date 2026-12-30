#!/bin/bash
# Render Long Horor "Ketukan Jam 3 Pagi" (HororKetukan-Long) per potongan (tahan macet): video bisu per potongan (diulang bila
# timeout), audio penuh terpisah (AAC), lalu digabung tanpa encode ulang.
# Pakai: scripts/render-horor-chunks.sh <out.mp4>   (env: STEP=150 CONC=4 FIRST_TIMEOUT=180 CHUNK_TIMEOUT=2700 PREBUNDLE=1 PARTS=...)
# Potongan yang sudah ada dilewati (aman dilanjutkan setelah terputus).
set -u
cd "$(dirname "$0")/.."
export LD_LIBRARY_PATH=$HOME/.hermes/tools/chromium-libs/root/usr/lib64
EXE=$HOME/.hermes/tools/chromium-1208/chrome-linux64/chrome
FF=$HOME/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg
COMP=HororKetukan-Long
FINAL=${1:?path output .mp4}
PARTS=${PARTS:-out/_parts-horor}
mkdir -p "$PARTS" "$(dirname "$FINAL")"
PROG=out/horor-ketukan/PROGRES.txt
prog(){ echo "[$(date +%F\ %T)] $*" | tee -a "$PROG"; }
TOTAL=$(npx remotion compositions src/index.ts --browser-executable=$EXE --gl=swangle 2>/dev/null | awk -v c=$COMP '$1==c {print $4}')
[ -n "$TOTAL" ] || { echo "durasi komposisi tidak terbaca"; exit 1; }
prog "RENDER mulai: total frame $TOTAL, STEP=${STEP:-300}, parts=$PARTS"
# Bundle sekali (bukan per potongan); dibuat ulang tiap kali skrip dijalankan agar selalu sesuai kode terbaru.
SRC=src/index.ts
if [ "${PREBUNDLE:-1}" = 1 ]; then
  rm -rf "$PARTS/bundle"
  npx remotion bundle src/index.ts --out-dir "$PARTS/bundle" > "$PARTS/log_bundle.txt" 2>&1 && SRC=$PARTS/bundle || echo "bundle gagal, pakai src/index.ts"
elif [ -f "$PARTS/bundle/index.html" ]; then
  SRC=$PARTS/bundle # PREBUNDLE=0: lanjutkan dengan bundle yang sudah ada (kode tidak berubah)
fi
STEP=${STEP:-300}
a=0
: > "$PARTS/list.txt"
while [ $a -lt $TOTAL ]; do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=$PARTS/v_$(printf %05d $a).mp4
  tries=0
  while [ ! -s $f ] && [ $tries -lt 6 ]; do
    tries=$((tries+1))
    # percobaan ulang pakai concurrency lebih kecil (render paralel swangle kadang macet saat mesin sibuk)
    # percobaan pertama dibatasi FIRST_TIMEOUT (potongan normal 40-80 dtk) supaya macet cepat terdeteksi
    c=${CONC:-2}; tmo=${FIRST_TIMEOUT:-300}; [ $tries -gt 3 ] && { c=1; tmo=${CHUNK_TIMEOUT:-2700}; }
    echo "[$(date +%T)] video $a-$b (coba $tries, conc $c)"
    timeout -k 15 $tmo npx remotion render $SRC $COMP $f --frames=$a-$b --muted --codec=h264 --crf=18 --gl=swangle --concurrency=$c --browser-executable=$EXE --timeout=120000 > $PARTS/log_$a.txt 2>&1 &
    rp=$!; last=""; stale=0
    # stall-detector: tab Chrome swangle kadang hang acak; bila "Rendered N" tidak berubah STALL dtk, bunuh dan ulang
    while kill -0 $rp 2>/dev/null; do
      sleep 5
      cur=$(grep -o "Rendered [0-9]*/" $PARTS/log_$a.txt 2>/dev/null | tail -1)
      if [ "$cur" = "$last" ]; then stale=$((stale+5)); else stale=0; last=$cur; fi
      if [ $stale -ge ${STALL:-75} ]; then echo "[$(date +%T)] MACET $a di $cur (${stale}s tanpa kemajuan), bunuh"; pkill -P $rp 2>/dev/null; kill $rp 2>/dev/null; sleep 2; pkill -u $USER -f "chrome-linux64/chrome --" 2>/dev/null; break; fi
    done
    wait $rp 2>/dev/null; rc=$?
    [ $rc -eq 0 ] && [ -s $f ] || { echo "GAGAL/timeout $a (rc $rc)"; rm -f $f; sleep 3; }
  done
  [ -s $f ] || { prog "RENDER MENYERAH di potongan $a (lihat $PARTS/log_$a.txt)"; exit 1; }
  echo "file '$(basename $f)'" >> "$PARTS/list.txt"
  prog "potongan $a-$b jadi ($(( (b+1)*100/TOTAL ))%)"
  a=$((b+1))
done
A=$PARTS/audio.aac
tries=0
while [ ! -s $A ] && [ $tries -lt 3 ]; do
  tries=$((tries+1))
  echo "[$(date +%T)] audio (coba $tries)"
  timeout -k 15 ${CHUNK_TIMEOUT:-2700} npx remotion render $SRC $COMP $A --codec=aac --audio-bitrate=192k --gl=swangle --browser-executable=$EXE --timeout=120000 > $PARTS/log_audio.txt 2>&1 || { echo "GAGAL audio"; rm -f $A; sleep 3; }
done
[ -s $A ] || { prog "RENDER MENYERAH di audio"; exit 1; }
$FF -y -v error -f concat -safe 0 -i "$PARTS/list.txt" -i $A -map 0:v -map 1:a -c copy -movflags +faststart "$FINAL"
prog "RENDER selesai: $FINAL"
