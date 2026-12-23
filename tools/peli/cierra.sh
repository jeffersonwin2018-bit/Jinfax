# cierra.sh h|v : monta, mezcla la banda y saca el último cuadro
F=$1; P=C:/Users/Lenovo/Desktop/jinfax-proyecto/sitio/assets/peli
bash monta.sh $F && ffmpeg -v error -y -i mudo-$F.mp4 -i banda2.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 112k -af loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000 -movflags +faststart -shortest nuevo-$F.mp4 && cp nuevo-$F.mp4 $P/intro-$F.mp4 && ffmpeg -v error -y -sseof -0.2 -i nuevo-$F.mp4 -frames:v 1 -c:v libwebp -quality 80 $P/final-$F.webp && ls -la $P/*-$F.* && ffprobe -v error -show_entries format=duration,bit_rate -of csv=p=0 nuevo-$F.mp4
