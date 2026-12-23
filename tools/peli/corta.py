import cv2,numpy as np
im=cv2.imread('../film/angel.png');im=cv2.resize(im,(2688,1512),interpolation=cv2.INTER_AREA);k=2688/1360
sm=cv2.resize(im,(1344,756),interpolation=cv2.INTER_AREA);e=1344/1360
P=lambda a:(np.array(a)*e).astype(np.int32)
m=np.full(sm.shape[:2],cv2.GC_BGD,np.uint8)
prob=P([(365,88),(420,88),(560,125),(645,205),(660,175),(700,172),(720,200),(770,170),(885,178),(897,215),(860,250),(745,310),(760,350),(765,460),(700,470),(655,502),(615,498),(620,450),(490,420),(495,360),(590,315),(500,270),(400,190),(365,150)])
cv2.fillPoly(m,[prob],cv2.GC_PR_FGD)
for a in ([(420,110),(540,145),(630,225),(610,290),(560,255),(470,185)],[(735,225),(780,195),(860,195),(850,215),(745,290)],[(640,235),(680,195),(720,235),(730,330),(730,440),(640,470),(650,360),(630,330)],[(530,385),(600,330),(640,340),(640,420),(560,405)]): cv2.fillPoly(m,[P(a)],cv2.GC_FGD)
b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(sm,m,None,b,f,6,cv2.GC_INIT_WITH_MASK)
A=((m==1)|(m==3)).astype(np.uint8)*255
n,l,st,_=cv2.connectedComponentsWithStats(A);A=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
A=cv2.morphologyEx(A,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
# roca: polígono + grabcut
r=np.full(sm.shape[:2],cv2.GC_BGD,np.uint8)
cv2.fillPoly(r,[P([(0,545),(60,535),(230,520),(300,590),(440,535),(480,490),(640,455),(800,430),(815,560),(800,590),(880,768),(0,768)])],cv2.GC_PR_FGD)
cv2.fillPoly(r,[P([(0,600),(200,560),(300,640),(480,560),(620,520),(780,470),(780,600),(830,768),(0,768)])],cv2.GC_FGD);r[A>0]=cv2.GC_BGD
b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(sm,r,None,b,f,4,cv2.GC_INIT_WITH_MASK);Rk=((r==1)|(r==3)).astype(np.uint8)*255
n,l,st,_=cv2.connectedComponentsWithStats(Rk);Rk=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
Rk=cv2.morphologyEx(Rk,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
S2=(2688,1512);up=lambda a,s:cv2.GaussianBlur(cv2.resize(a,S2,interpolation=cv2.INTER_CUBIC),(0,0),s)
Af=up(cv2.erode(A,np.ones((2,2),np.uint8)),1.3);Rf=up(Rk,1.6)
# cielo sin ángel ni roca
hole=cv2.dilate(cv2.max(A,Rk),np.ones((21,21),np.uint8));q=cv2.resize(sm,(448,252),interpolation=cv2.INTER_AREA);hq=(cv2.resize(hole,(448,252))>20).astype(np.uint8)*255
cv2.fillPoly(hq,[(P([(0,440),(330,440),(420,765),(0,765)])/3).astype(np.int32)],255);hole=cv2.max(hole,cv2.resize(hq,(1344,756)));fill=cv2.inpaint(q,hq,9,cv2.INPAINT_TELEA);fill=cv2.GaussianBlur(fill,(0,0),3);fill=cv2.resize(fill,S2,interpolation=cv2.INTER_CUBIC)
w=(up(hole,7)/255.)[...,None];bg=(im*(1-w)+fill*w).astype(np.uint8)
# roca extendida bajo los pies del ángel
rf=cv2.inpaint(q,(cv2.resize(cv2.dilate(A,np.ones((9,9),np.uint8)),(448,252))>20).astype(np.uint8)*255,5,cv2.INPAINT_TELEA)
cv2.imwrite('a_bg.png',bg);cv2.imwrite('a_fg.png',np.dstack([im,Af]));cv2.imwrite('a_rk.png',np.dstack([im,Rf]))
t=np.full_like(im,(200,0,200));v=lambda a:(im*(a[...,None]/255.)+t*(1-a[...,None]/255.)).astype(np.uint8)
cv2.imwrite('a_ver.jpg',cv2.resize(np.vstack([np.hstack([v(Af),v(Rf)]),np.hstack([bg,im])]),(1600,900),interpolation=cv2.INTER_AREA))
