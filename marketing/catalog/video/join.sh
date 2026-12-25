# join.sh id tailfile startFrame lenFrames outName poster maxMB
cd /tmp/claude-0/s/724724000626/scratchpad
i=rem/out/$1.mp4; t=rem/tail/$2.mp4; o=kit/v/$5.mp4; n=$(($3+$4)); d=$(python3 -c "print($n/30)"); mx=${7:-22}
br=$(python3 -c "print(int(min(12e6,$mx*8e6/$d*.96-192000)))")
A="-af loudnorm=I=-14:TP=-1.5"; [ $1 = Idea ] && A=""
ffmpeg -y -v error -i $i -i $t -filter_complex "[0:v]trim=end_frame=$3,setpts=PTS-STARTPTS[a];[1:v]trim=end_frame=$4,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,scale=in_range=full:out_range=tv,format=yuv420p[v]" -map "[v]" -map 0:a? $A -c:v libx264 -preset ${PS:-medium} -crf 19 -maxrate $br -bufsize $((br*2)) -r 30 -c:a aac -b:a 192k -ar 48000 -t $d -movflags +faststart $o
ffmpeg -y -v error -ss $6 -i $o -frames:v 1 -vf "scale='if(gt(iw,ih),960,540)':-2" -q:v 3 kit/v/$5.jpg
echo "$5 $(stat -c %s $o) $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,pix_fmt -of csv=p=0 $o) want $n"
