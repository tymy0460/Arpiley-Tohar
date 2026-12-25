# rend.sh conc id...   renders + encodes
cd "$(dirname "$0")/rem"; c=$1; shift; mkdir -p out fin
for i in "$@"; do npx remotion render src/index.ts $i out/$i.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=$c --crf=15 --log=error > out/$i.log 2>&1 || { echo "FAIL $i"; tail -3 out/$i.log; continue; }
ffmpeg -y -v error -i out/$i.mp4 -c:v libx264 -crf 19 -maxrate 12M -bufsize 20M -preset veryfast -vf scale=in_range=full:out_range=tv -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 256k -ar 48000 -movflags +faststart fin/$i.mp4 && echo "ok $i $(date +%T)"; done; echo DONE
