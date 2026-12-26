cd /tmp/claude-0/s/724724000626/scratchpad/rem
until grep -q DONE ../rend3.log; do sleep 3; done
X=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion bundle src/index.ts --out-dir ../bnd --log=error >/dev/null 2>&1
r(){ npx remotion render ../bnd $1 tail/$2.mp4 --frames=$3 --muted --browser-executable=$X --concurrency=2 --crf=15 --log=error || echo "FAIL $1"; echo "tail $2"; }; export -f r; export X
printf '%s\n' "Trailer end 1560-1889" "TrailerW endw 1560-1889" "S-frog S-frog 420-509" "S-choose S-choose 480-569" "S-hero S-hero 360-449" "S-know S-know 360-449" "S-boss S-boss 240-329" "S-chat S-chat 420-509" "S-city S-city 420-509" "S-duel S-duel 330-419" "R-1 rid 180-239" "Bumper Bumper 90-179" "BumperW BumperW 90-179" "Idea Idea 108-209" | xargs -P 2 -L1 bash -c 'r $0 $1 $2'
echo TAILS
