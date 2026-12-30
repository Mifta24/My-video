#!/bin/bash
# Pasca-render draf 1 horor: verifikasi ffprobe, loudness -16 LUFS (2-pass loudnorm pada audio saja, video copy),
# versi Telegram 854x480, dan bukti QA (frame tiap 2 dtk + 6 frame berurutan 0,2 dtk untuk adegan bergerak penting).
# Pakai: scripts/post-horor-draf1.sh [in.mp4]
set -u
cd "$(dirname "$0")/.."
FF=$HOME/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg
FP=$HOME/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffprobe
IN=${1:-out/horor-ketukan/suhuf-horor-ketukan-jam-3-draf1.mp4}
RAW=out/horor-ketukan/_raw-render.mp4
TG=out/horor-ketukan/suhuf-horor-ketukan-jam-3-draf1-tg.mp4
QA=out/horor-ketukan/qa-draf1
PROG=out/horor-ketukan/PROGRES.txt
prog(){ echo "[$(date +%F\ %T)] $*" | tee -a "$PROG"; }
mkdir -p "$QA"

# 1) loudness: normalisasi ke -16 LUFS (ukur dulu, lalu linear), video disalin tanpa encode ulang
if [ ! -f "$RAW" ]; then cp "$IN" "$RAW"; fi
M=$($FF -hide_banner -i "$RAW" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
II=$(echo "$M" | grep input_i | grep -o '[-0-9.]*' | head -1); TP=$(echo "$M" | grep input_tp | grep -o '[-0-9.]*' | head -1)
LRA=$(echo "$M" | grep input_lra | grep -o '[-0-9.]*' | head -1); TH=$(echo "$M" | grep input_thresh | grep -o '[-0-9.]*' | head -1)
OFF=$(echo "$M" | grep target_offset | grep -o '[-0-9.]*' | head -1)
prog "loudness terukur: I=$II LUFS, TP=$TP, LRA=$LRA"
$FF -y -v error -i "$RAW" -map 0:v -map 0:a -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$II:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true" -c:a aac -b:a 192k -movflags +faststart "$IN.tmp.mp4" && mv "$IN.tmp.mp4" "$IN"
$FF -hide_banner -i "$IN" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak" | sed 's/^/  hasil: /'

# 2) ffprobe
$FP -v error -show_entries format=duration,size -show_entries stream=codec_type,codec_name,width,height -of compact "$IN" | tee -a "$PROG"

# 3) versi Telegram 854x480, ~550 kbps video + aac 64k, target <= 45 MB
DUR=$($FP -v error -show_entries format=duration -of csv=p=0 "$IN")
VB=550k
for try in 1 2 3; do
  $FF -y -v error -i "$IN" -vf "scale=854:480:flags=lanczos" -c:v libx264 -preset slow -b:v $VB -maxrate $(( ${VB%k}*3/2 ))k -bufsize $(( ${VB%k}*3 ))k -pix_fmt yuv420p -c:a aac -b:a 64k -movflags +faststart "$TG"
  SZ=$(stat -c %s "$TG"); MB=$((SZ/1024/1024))
  prog "tg: ${MB} MB @ video $VB"
  [ $SZ -le $((45*1024*1024)) ] && break
  VB=$(( ${VB%k}*85/100 ))k
done

# 4) bukti QA dari MP4 final
rm -f "$QA"/every2s-*.png "$QA"/seq-*.png
$FF -y -v error -i "$IN" -vf "fps=1/2,scale=640:-1" "$QA/every2s-%04d.png"
# urutan 6 frame jarak 0,2 dtk: ambil waktu dari timing (node) untuk s1 ketukan, s6 gagang, s6 kebakaran palsu, s7 chat
node -e '
const d=require("./src/suhuf-horor-ketukan/vo/durations.json");const s=require("./src/suhuf-horor-ketukan/vo/script.json");
let base=0;const out=[];for(const sc of s.scenes){let t=0;const m={};for(const b of sc.blocks){if(b.id)m[b.id]=t;t+= b.t==="vo"?d[b.id]:b.t==="knock"?3:b.s;}
 const want={s1:[["knock","s1_knock1",0.3]],s6:[["gagang","s6_21",1.0],["kebakaran","s6_13",0.5]],s7:[["chat","s7_chat2",0.2]]}[sc.id]||[];
 for(const [n,id,o] of want)out.push(n+" "+(base+m[id]+o).toFixed(2)); base+=t+0.6;}
console.log(out.join("\n"));' | while read n t; do
  $FF -y -v error -ss "$t" -i "$IN" -vf "fps=5,scale=640:-1" -frames:v 6 "$QA/seq-$n-%d.png"
done
# lembar kontak urutan
for n in knock gagang kebakaran chat; do
  $FF -y -v error -pattern_type glob -i "$QA/seq-$n-*.png" -vf "tile=3x2" "$QA/seq-$n-sheet.png"
done
ls "$QA" | wc -l | sed 's/^/file QA: /'
prog "POST selesai: $IN ($(stat -c %s "$IN" | awk '{printf "%.1f MB",$1/1048576}'), $DUR s) + $TG"
