cd /tmp/claude-0/s/724724000626/scratchpad; until grep -q TAILS tail.log; do sleep 3; done
bash stills.sh st1 $(for a in lesson frog rings boss duel heroes; do echo A-$a-print:0; done) Avatar:0 Banner:0
bash stills.sh st2 $(for a in lesson frog rings boss duel heroes; do for k in story post square wide link; do echo A-$a-$k:0; done; done); python3 qr.py | tail -1; echo STILLS
