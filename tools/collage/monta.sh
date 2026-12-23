#!/bin/sh
# render definitivo + compresion en color estandar (bt709, rango limitado) + musica + ultimo cuadro
# uso: BANDA=ruta/banda.wav sh monta.sh   (con serv.py encendido y las texturas en t/)
cd "$(dirname "$0")" || exit 1; mkdir -p tmp
P=../../sitio/assets/peli
arma() {
  ffmpeg -v error -y -i $1.mp4 -i "$BANDA" -map 0:v -map 1:a -vf "hqdn3d=1.2:1:2:2,scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset slow -crf $2 -maxrate $3 -bufsize $4 -profile:v high -g 72 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 128k -af "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000" -movflags +faststart $P/intro-$1.mp4
  ffmpeg -v error -y -sseof -0.15 -i $1.mp4 -frames:v 1 -update 1 tmp/fin-$1.png
  ffmpeg -v error -y -i tmp/fin-$1.png -c:v libwebp -quality 84 $P/final-$1.webp
  ffprobe -v error -show_entries stream=pix_fmt,color_range,color_space:format=duration,size -of csv=p=0 $P/intro-$1.mp4
}
LIM=280 py corre.py 'n=v.mp4&w=720&h=1280&ss=4'
sleep 2
test -f v.mp4.ok && arma v 28 1500k 3000k
LIM=280 py corre.py 'n=h.mp4&w=1344&h=768&ss=4'
sleep 2
test -f h.mp4.ok && arma h 27 2300k 4600k
echo FIN
