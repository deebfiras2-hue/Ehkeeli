#!/bin/bash
# usage: qa.sh REEL.mp4 CONTACT.jpg [STEMS_PREFIX]  -> audio QA (audio_qa.py) + 12-frame contact sheet + frames 0/0.5/1 s (CONTACT_start.jpg), blackdetect, loudness
set -e; in=$1; out=$2; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in"); tmp=$(mktemp -d)
for i in $(seq 0 11); do t=$(python3 -c "print(round($d*($i+0.5)/12,2))"); ffmpeg -loglevel error -y -ss $t -i "$in" -frames:v 1 -vf "scale=360:640,drawtext=text='$t s':fontcolor=white:fontsize=26:x=10:y=600:box=1:boxcolor=black@0.6" $tmp/c$(printf %02d $i).jpg; done
ffmpeg -loglevel error -y -pattern_type glob -i "$tmp/c*.jpg" -vf tile=6x2 -frames:v 1 -update 1 "$out"
for t in 0 0.5 1; do ffmpeg -loglevel error -y -ss $t -i "$in" -frames:v 1 -vf scale=360:640 $tmp/s$t.jpg; done
ffmpeg -loglevel error -y -i $tmp/s0.jpg -i $tmp/s0.5.jpg -i $tmp/s1.jpg -filter_complex hstack=3 -update 1 "${out%.jpg}_start.jpg"
echo "duration $d"; echo -n "blackdetect: "; ffmpeg -hide_banner -i "$in" -vf blackdetect=d=0.1:pix_th=0.10 -an -f null - 2>&1 | grep -c black_start || true
ffmpeg -hide_banner -nostats -i "$in" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$in"; rm -rf $tmp
# audio QA (owner 28 Dec, zero noise): pass STEMS_PREFIX as 3rd arg, e.g. preview/realfootage-test/stems/ex1
if [ -n "$3" ]; then python3 "$(dirname "$0")/audio_qa.py" "$in" "$3"; fi
