# monta.sh h|v : une las tomas con su número exacto de cuadros
F=$1; R=../render; L="${F}_c1.mp4:362 $R/${F}_va.mp4:206 ${F}_si.mp4:182 $R/${F}_ca.mp4:197 $R/${F}_a1.mp4:154 $R/${F}_a2.mp4:199 $R/${F}_a3.mp4:110 ${F}_ho.mp4:172 $R/${F}_ro.mp4:94 $R/${F}_sb.mp4:451"
I=""; G=""; C=""; n=0; [ $F = h ] && W=1344:768 || W=720:1280
for x in $L; do f=${x%:*}; k=${x##*:}; I="$I -i $f"; E=""; [ $k = 451 ] && { k=531; E="tpad=stop_mode=clone:stop=80,"; }
 case $n in 0) D="fade=t=in:n=0:s=0:d=1";; 1|4|9) D="fade=t=in:s=0:n=14";; *) D="null";; esac
 G="$G[$n:v]fps=24,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=12,${E}trim=end_frame=$k,scale=$W,setsar=1,format=yuv420p,${D/fade=t=in:n=0:s=0:d=1/fade=t=in:s=0:n=12}[x$n];"; C="$C[x$n]"; n=$((n+1)); done
ffmpeg -v error -y $I -filter_complex "$G${C}concat=n=$n:v=1:a=0,hqdn3d=1.5:1.2:4:4[o]" -map "[o]" -c:v libx264 -profile:v high -level 4.0 -preset slow -crf ${CRF:-26} -maxrate ${MX:-2000}k -bufsize ${BF:-4000}k -g 48 -pix_fmt yuv420p mudo-$F.mp4
