#!/usr/bin/env bash
# One-command build: serve -> render frames -> music -> MP4.  Run from the project root.
set -e
cd "$(dirname "$0")/.."
python3 -m http.server 8765 >/dev/null 2>&1 & SERVER=$!
trap "kill $SERVER 2>/dev/null" EXIT
sleep 1
python3 video/render.py 0 1080
(cd video && python3 make_music.py && ffmpeg -y -framerate 30 -i frames/f%05d.jpg -i music.wav \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart nova_reel1.mp4)
echo "Done -> video/nova_reel1.mp4"
