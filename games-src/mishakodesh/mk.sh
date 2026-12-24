set -e; cd "$(dirname "$0")"; python3 join.py; npx esbuild src/_main.js --bundle --minify --charset=utf8 --outfile=out/game.js --log-level=warning; cp index.src.html out/index.html; mkdir -p out/s out/m; cp ../sfx/s/[!t]*.mp3 out/s/; cp ../sfx/s/theme.mp3 ../music/m/*.mp3 out/m/; cp src/music.js out/; mkdir -p out/f out/games; cp ../concept/f/* out/f/; python3 gk.py >/dev/null; ls -la out/game.js | awk '{print $5}'

cp pad.js keys.js joy.js fps.js live.js voice.js mic.js coop.js orbit.js logo.webp out/
