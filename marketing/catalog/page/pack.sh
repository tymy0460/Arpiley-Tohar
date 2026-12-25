# pack.sh src dst posterSec maxMB
i=rem/fin/$1.mp4; o=kit/v/$2.mp4; sz=$(stat -c %s $i); mx=$(( ${4:-24}*1000000 ))
if [ $sz -gt $mx ]; then d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $i); br=$(python3 -c "print(int($mx*8/$d*.965-192000))"); ffmpeg -y -v error -i $i -c:v libx264 -preset medium -b:v $br -maxrate $((br*3/2)) -bufsize $((br*2)) -c:a aac -b:a 192k -movflags +faststart $o; else cp $i $o; fi
ffmpeg -y -v error -ss $3 -i $i -frames:v 1 -vf "scale='if(gt(iw,ih),960,540)':-2" -q:v 3 kit/v/$2.jpg; echo "$2 $sz -> $(stat -c %s $o)"
