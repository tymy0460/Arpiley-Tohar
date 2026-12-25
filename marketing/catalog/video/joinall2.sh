cd /tmp/claude-0/s/724724000626/scratchpad
cat <<L | xargs -P 2 -L1 bash join.sh
Bumper Bumper 90 90 bumper 1 4
BumperW BumperW 90 90 bumper-wide 1 4
Idea Idea 108 102 idea 5.5 4
R-1 rid 180 60 riddle-1 1.2 5
R-2 rid 180 60 riddle-2 1.2 5
R-3 rid 180 60 riddle-3 1.2 5
R-4 rid 180 60 riddle-4 1.2 5
R-5 rid 180 60 riddle-5 1.2 5
R-6 rid 180 60 riddle-6 1.2 5
S-frog S-frog 420 90 short-frog 1 10
S-choose S-choose 480 90 short-choose 1.2 10
S-hero S-hero 360 90 short-hero 1.2 10
S-know S-know 360 90 short-know 1 10
S-boss S-boss 240 90 short-boss 1.5 10
S-chat S-chat 420 90 short-chat 7 10
S-city S-city 420 90 short-city 1.2 10
S-duel S-duel 330 90 short-duel 2.2 10
Play end 720 180 play 1 22
PlayW endw 720 180 play-wide 1 22
Teaser end 1260 240 teaser 1.5 22
Trailer end 1560 330 trailer 13 22
TrailerW endw 1560 330 trailer-wide 16.5 22
L
echo ALLDONE
