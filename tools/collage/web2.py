import cv2,numpy as np,os
D='../../sitio/assets/collage/'
def limpia(im,umbral=.7,mayores=1):
    a=im[:,:,3].astype('float32')/255; m=(a>umbral).astype('uint8'); n,l,st,_=cv2.connectedComponentsWithStats(m); o=np.argsort(-st[1:,4])[:mayores]+1; k=np.isin(l,o).astype('uint8')
    k=cv2.dilate(k,np.ones((5,5),np.uint8)); a=np.clip((a-.45)/.45,0,1)*k; im=im.copy(); im[:,:,3]=(a*255).astype('uint8'); return im
def saca(n,im,ancho,q=82,b=None):
    k=ancho/im.shape[1]; im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); b=b or max(4,int(ancho*.01))
    im=cv2.copyMakeBorder(im,b*2,0,b*2,b*2,cv2.BORDER_CONSTANT,value=(0,0,0,0)); a=im[:,:,3].astype('float32')/255
    K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(b*2+1,b*2+1)); e=cv2.GaussianBlur(cv2.dilate((a>.45).astype('float32'),K),(0,0),1.1)
    c=np.array([214,230,238.])*(1-a[...,None])+im[:,:,:3]*a[...,None]; im=np.dstack([c.clip(0,255),np.maximum(e,a)*255]).astype('uint8')
    cv2.imwrite(D+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,im.shape,os.path.getsize(D+n+'.webp')//1024)
R=lambda n:cv2.imread(f'collage/t/{n}.png',-1)
b=R('bar'); h,w=b.shape[:2]; b=b[:int(h*.70),int(w*.12):int(w*.9)]; saca('bar',limpia(b),420)
a=R('armino'); saca('armino',limpia(a[:int(a.shape[0]*.93)],.8),460)
saca('astronomo',limpia(R('astronomo'),.75,2),640)
saca('brazo',limpia(R('brazo'),.8),420)
v=cv2.imread('../../sitio/assets/inspiracion/venus-de-milo.webp'); h,w=v.shape[:2]
m=np.full((h,w),cv2.GC_PR_FGD,np.uint8); hsv=cv2.cvtColor(v,cv2.COLOR_BGR2HSV); m[(hsv[...,1]>165)]=cv2.GC_PR_BGD; m[:int(h*.08)]=0; m[:,:int(w*.03)]=0; m[:int(h*.6),:int(w*.14)]=0; m[:int(h*.6),int(w*.72):]=0; cv2.ellipse(m,(int(w*.4),int(h*.36)),(int(w*.12),int(h*.16)),0,0,360,1,-1)
cv2.grabCut(v,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK); a=np.isin(m,(1,3)).astype('uint8')*255; a=cv2.GaussianBlur(cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)),(0,0),1.2)
ve=limpia(np.dstack([v,a]),.6); saca('venus',ve,720,84)
f=cv2.imread('collage/t/f_noche.png'); f=cv2.resize(f,None,fx=1500/f.shape[1],fy=1500/f.shape[1],interpolation=cv2.INTER_AREA); cv2.imwrite(D+'noche.webp',f,[cv2.IMWRITE_WEBP_QUALITY,62]); print('noche',f.shape,os.path.getsize(D+'noche.webp')//1024)
from PIL import Image
s=Image.new('RGB',(1700,400),(40,90,80)); x=0
for n in ['bar','armino','astronomo','brazo','venus','noche']:
    im=Image.open(D+n+'.webp').convert('RGBA'); im.thumbnail((380,390)); s.paste(im,(x,0),im); x+=im.width+8
s.save('work/_c.jpg')
