import cv2,numpy as np,re,runpy
src=open('work/piezas.py',encoding='utf8').read(); exec(src[:src.index('# figuras')])
import sys; sys.argv=['x','dios']; r=open('work/recorta.py',encoding='utf8').read().replace("dios=(P%'adan',(.48,0,1,1))","dios=(P%'adan',(.392,0,1,1))"); exec(compile(r,'r','exec'))
d=rd('recorte/dios.png'); h,w=d.shape[:2]; d[:int(h*.30),:int(w*.10)]=0; d[int(h*.62):,:int(w*.12)]=0; pon('dios',d)
a=rd('recorte/adan.png'); h,w=a.shape[:2]; P=(np.array([(.28,.34),(.45,.31),(.60,.30),(.72,.31),(.765,.375),(.765,.43),(.70,.44),(.60,.445),(.50,.465),(.42,.51),(.28,.56)])*[w,h]).astype('int32'); m=np.zeros((h,w),'uint8'); cv2.fillPoly(m,[P],255); X=np.arange(w)/w
a[:,:,3]=(a[:,:,3]/255.*cv2.GaussianBlur(m,(0,0),1.2)*np.clip((X-.31)/.07,0,1)).astype('uint8'); a=recorta(a); pon('brazo',cv2.resize(a,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
a=rd('recorte/astronomo.png'); h,w=a.shape[:2]; Y,X=np.mgrid[:h,:w]; X=X/w;Y=Y/h; a[:,:,3]=np.where(((X<.475)&(Y>.555))|(X<.205),0,a[:,:,3]); pon('astronomo',recorta(a))
t=rd('recorte/babel.png'); t[:,:,3]=np.clip((t[:,:,3].astype(float)-120)*2.4,0,255); t=recorta(t); h,w=t.shape[:2]; Y,X=np.mgrid[:h,:w]; t[:,:,3]=np.where((Y/h>.83)|((X/w>.93)&(Y/h>.6)),0,t[:,:,3]); n,l,s,_=cv2.connectedComponentsWithStats((t[:,:,3]>60).astype('uint8')); k=1+s[1:,4].argmax(); t[:,:,3]=np.where(cv2.dilate((l==k).astype('uint8'),np.ones((5,5)))>0,t[:,:,3],0); pon('babel',recorta(t))
s=rd('recorte/simio.png'); k=1220/390; P=np.array([(128,118),(150,96),(185,86),(240,82),(290,80),(320,76),(352,100),(356,246),(290,252),(150,246),(60,250),(14,251),(8,232),(30,219),(70,211),(120,204),(140,196),(134,150)],float); m=np.zeros(s.shape[:2],'uint8'); cv2.fillPoly(m,[(P*k).astype('int32')],255); m=cv2.GaussianBlur(m,(0,0),1.6)
Y,X=np.mgrid[:s.shape[0],:s.shape[1]]; pierna=(X<152*k)&(Y>192*k); al=np.where(pierna,255,s[:,:,3]); s[:,:,3]=(al/255.*m).astype('uint8'); s=recorta(s); cv2.imwrite(O+'simio.png',s)
o=rd(O+'ola.png'); h,w=o.shape[:2]; o[:int(h*.27),:int(w*.13),3]=0; cv2.imwrite(O+'ola.png',o)
