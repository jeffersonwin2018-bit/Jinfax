import cv2,numpy as np
A='../../sitio/assets/';O='collage/t/'
rd=lambda p:cv2.imread(p,cv2.IMREAD_UNCHANGED)
def cabe(im,m=2048):
    k=min(1,m/max(im.shape[:2])); return cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else im
def sangra(im):  # color del borde hacia afuera: sin halos
    a=im[:,:,3]; m=(a<200).astype('uint8'); c=im[:,:,:3].astype('float32'); w=(a>=200).astype('float32'); 
    for s in (3,9,27,81):
        n=cv2.GaussianBlur(c*w[...,None],(0,0),s); d=cv2.GaussianBlur(w,(0,0),s); q=(m>0)&(d>1e-3); c[q]=(n/np.maximum(d,1e-6)[...,None])[q]; w[q]=1; m[q]=0
    im=im.copy(); im[:,:,:3]=c.clip(0,255); return im
def pon(n,im): im=cabe(im); im=sangra(im) if im.shape[2]==4 else im; cv2.imwrite(O+n+'.png',im); print(n,im.shape[1],im.shape[0])
def recorta(im):
    ys,xs=np.where(im[:,:,3]>20); return im[ys.min():ys.max()+1,xs.min():xs.max()+1]
# figuras
n=rd('recorte/nietzsche.png'); pon('nietzsche',recorta(n))
pon('armino',recorta(rd('recorte/armino.png')))
b=rd('recorte/bar.png'); pon('bar',recorta(b[:int(b.shape[0]*.80)]))
pon('astronomo',recorta(rd('recorte/astronomo.png')))
pon('dios',rd('recorte/dios.png'))
a=rd('recorte/adan.png'); h,w=a.shape[:2]; a[int(h*.52):, :]=0; x=np.arange(w)/w; a[:,:,3]=(a[:,:,3]*np.where(x>.80,0,1)*np.clip((x-.30)/.10,0,1)).astype('uint8'); pon('brazo',recorta(a))
t=rd('recorte/babel.png'); t[:,:,3]=np.clip((t[:,:,3].astype(float)-90)*2,0,255); pon('babel',recorta(t))
s=rd('recorte/simio.png'); k=1220/390; P=np.array([(128,118),(150,96),(185,86),(240,82),(290,80),(320,76),(352,100),(356,246),(290,252),(60,248),(10,252),(8,222),(60,203),(136,200),(134,150)],float)
m=np.zeros(s.shape[:2],'uint8'); cv2.fillPoly(m,[(P*k-5*0).astype(int)],255); m=cv2.GaussianBlur(m,(0,0),2); s[:,:,3]=(s[:,:,3]/255*m).astype('uint8'); pon('simio',recorta(s))
g=rd('render/b_fg.png'); h,w=g.shape[:2]; y=np.arange(h)[:,None]/h; x=np.arange(w)[None]/w; f=np.clip((.66-y)/.13,0,1)*np.clip((.66-x)/.06,0,1); g=g.copy(); g[:,:,3]=(g[:,:,3]*f).astype('uint8'); pon('angel',recorta(g))
for v in 'vh': pon('caminante_'+v,rd(A+f'hero/caminante-{v}.webp'))
c=rd(A+'hero/caminante-v.webp'); pon('hombre',recorta(c[:int(c.shape[0]*.50)]))
# fondos
for n in ('noche','grito','ola','cosmos','laotse','atenas'): pon('f_'+n,rd(f'pinturas/{n}.jpg'))
pon('f_cielo',rd('render/b_bg.png')[:,:,:3]); pon('f_nubes',rd(A+'hero/nubes-h.webp')[:,:,:3]); pon('f_simio',rd(A+'epica/simio.webp')[:,:,:3]); pon('f_marina',rd('arte/ola.jpg'))
e=rd('pinturas/tierra.jpg'); h,w=e.shape[:2]; g=cv2.cvtColor(e,cv2.COLOR_BGR2GRAY); ys,xs=np.where(g>40); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2; r=(xs.max()-xs.min()+ys.max()-ys.min())/4-3; Y,X=np.mgrid[:h,:w]; al=np.clip(r-np.hypot(X-cx,Y-cy),0,2)*127; pon('tierra',recorta(np.dstack([e,al.astype('uint8')])))
# ola recortada
o=rd('pinturas/ola.jpg'); o=cv2.resize(o,(960,645),interpolation=cv2.INTER_AREA); m=np.full(o.shape[:2],cv2.GC_PR_FGD,'uint8')
sky=np.array([(0,0),(0,250),(60,215),(150,120),(250,70),(380,50),(470,75),(570,120),(590,215),(560,300),(510,330),(545,395),(600,400),(700,395),(780,370),(870,290),(960,240),(960,0)]); cv2.fillPoly(m,[sky],cv2.GC_PR_BGD)
cv2.fillPoly(m,[np.array([(600,0),(960,0),(960,200),(800,310),(620,330),(600,200)])],cv2.GC_BGD); m[:40]=cv2.GC_BGD; m[430:]=cv2.GC_FGD; m[cv2.resize(rd('recorte/ola.png')[:,:,3],(960,645))>120]=cv2.GC_FGD
cv2.grabCut(o,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); m=np.isin(m,(1,3)).astype('uint8')*255; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); l,lab,st,_=cv2.connectedComponentsWithStats(m); m=np.where(st[lab][:,:,4]>400,m,0).astype('uint8')
big=rd('pinturas/ola.jpg'); m=cv2.GaussianBlur(cv2.resize(m,(big.shape[1],big.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),1.6); pon('ola',np.dstack([big,m]))
# corrientes: la dirección de la pincelada
for n,s in (('noche',5),('grito',9),('ola',7),('marina',9)):
    g=cv2.cvtColor(cabe(rd('pinturas/%s.jpg'%n if n!='marina' else 'arte/ola.jpg'),700),cv2.COLOR_BGR2GRAY).astype('float32'); gx=cv2.Sobel(g,5,1,0);gy=cv2.Sobel(g,5,0,1); B=lambda q:cv2.GaussianBlur(q,(0,0),s)
    th=.5*np.arctan2(2*B(gx*gy),B(gx*gx)-B(gy*gy))+np.pi/2; vx,vy=np.cos(th),np.sin(th); sg=np.where(vx<0,-1,1); vx,vy=vx*sg,vy*sg; vx,vy=[cv2.GaussianBlur(q,(0,0),4) for q in (vx,vy)]
    coh=np.sqrt((B(gx*gx)-B(gy*gy))**2+4*B(gx*gy)**2)/(B(gx*gx)+B(gy*gy)+1e-3); coh=cv2.GaussianBlur(coh.astype('float32'),(0,0),4)
    cv2.imwrite(O+'c_'+n+'.png',np.dstack([(coh*255),(vy*.5+.5)*255,(vx*.5+.5)*255]).clip(0,255).astype('uint8'))
