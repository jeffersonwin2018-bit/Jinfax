# clip del sabio: tomas nuevas para la película (horizontal h_ y vertical v_)
MI="minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
SN="eq=contrast=1.04:saturation=1.05"
Q="-an -c:v libx264 -crf 13 -preset fast -pix_fmt yuv420p -r 24"
# cita completa
ffmpeg -v error -y -i c1.mp4 -vf "fps=24,eq=gamma=1.12:contrast=1.03" $Q h_c1.mp4 &
ffmpeg -v error -y -i c1.mp4 -vf "fps=24,eq=gamma=1.12:contrast=1.03,crop=432:768:x='if(lt(t,2.79),400+t*12,if(lt(t,5.66),440,if(lt(t,12),410+(t-5.66)*4,500)))':y=0,scale=720:1280:flags=lanczos,unsharp=5:5:.5" $Q v_c1.mp4 &
# el Simio, reflejado y más cerca, con luz de brasa
SI="trim=6.6:11.9,setpts=(PTS-STARTPTS)*1.4339,$MI,hflip,eq=gamma=1.35:contrast=1.12:saturation=1.15,colorbalance=rs=.10:bs=-.04:rm=.06"
ffmpeg -v error -y -i c1.mp4 -vf "$SI,crop=1008:576:x=195:y=70,scale=1344:768:flags=lanczos,unsharp=5:5:.6" -t 7.6 $Q h_si.mp4 &
ffmpeg -v error -y -i c1.mp4 -vf "$SI,crop=400:712:x=440:y=30,scale=720:1280:flags=lanczos,unsharp=5:5:.6" -t 7.6 $Q v_si.mp4 &
wait
# el hombre a mitad de camino + su mirada
H1="trim=0:2.7,setpts=(PTS-STARTPTS)*1.63,$MI,eq=gamma=1.15"
H2="trim=3.0:4.75,setpts=(PTS-STARTPTS)*1.6,$MI,eq=gamma=1.2"
for F in h v; do [ $F = h ] && { A="crop=1120:640:x=90:y=60,scale=1344:768:flags=lanczos"; B="crop=1120:640:x=60:y=40,scale=1344:768:flags=lanczos"; } || { A="crop=432:768:x=400:y=0,scale=720:1280:flags=lanczos"; B="crop=432:768:x=425:y=0,scale=720:1280:flags=lanczos"; }
ffmpeg -v error -y -i c1.mp4 -filter_complex "[0:v]split[a][b];[a]$H1,$A,setsar=1[x];[b]$H2,$B,setsar=1[y];[x][y]concat=n=2:v=1[o]" -map "[o]" -t 7.2 $Q ${F}_ho.mp4 & done; wait
