# Recorta al Ángel caído de Cabanel en capas: cielo sin figura (b_bg) y figura con melena fina (b_fg)
import cv2,numpy as np
I=cv2.imread('work/angel2.jpg');H,W=I.shape[:2];e=.36;s=cv2.resize(I,None,fx=e,fy=e,interpolation=cv2.INTER_AREA);h,w=s.shape[:2]
P=lambda p:np.int32([(a*w,b*h) for a,b in p])
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
cv2.fillPoly(m,[P([(0,.75),(0,.45),(.03,.28),(.12,.15),(.18,.15),(.2,.36),(.255,.31),(.25,.2),(.33,.16),(.42,.2),(.46,.26),(.5,.29),(.55,.29),(.59,.42),(.63,.43),(.68,.52),(.69,.75)])],cv2.GC_PR_FGD)
for p in ([(0,0),(.95,0),(.95,.15),(.47,.22),(.44,.2),(.35,.155),(.25,.18),(.24,.3),(.215,.35),(.19,.3),(.175,.14),(.1,.15),(0,.35)],[(.7,0),(1,0),(1,.52),(.7,.52),(.665,.45),(.6,.41),(.575,.34),(.56,.28),(.5,.26)],[(.465,.445),(.525,.43),(.515,.485),(.45,.485)]): cv2.fillPoly(m,[P(p)],cv2.GC_BGD)
for p in ([(.03,.5),(.1,.25),(.16,.19),(.155,.3),(.19,.45),(.2,.62),(.03,.62)],[(.28,.23),(.33,.2),(.39,.24),(.42,.29),(.38,.33),(.3,.29)],[(.21,.43),(.27,.355),(.36,.37),(.5,.365),(.54,.37),(.5,.41),(.42,.43),(.38,.5),(.38,.62),(.21,.62)],[(.565,.36),(.572,.45),(.54,.51),(.53,.5)],[(.57,.56),(.62,.47),(.645,.5),(.66,.62),(.5,.62)],[(.51,.33),(.54,.32),(.55,.35),(.51,.36)],[(.45,.29),(.48,.3),(.47,.33),(.42,.345)]): cv2.fillPoly(m,[P(p)],cv2.GC_FGD)
m[int(.64*h):]=cv2.GC_FGD
cv2.grabCut(s,m,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8)*255
n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(st[1:,4])).astype(np.uint8)*255
n,l,st,_=cv2.connectedComponentsWithStats(255-a)
for i in range(1,n):
    if st[i,4]<h*w*.0005: a[l==i]=255
A=cv2.GaussianBlur(cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.6).astype(np.float32)/255
A=np.clip((A-.35)/.6,0,1)
# melena: el mate sale de lo oscuro y rojizo del pelo frente al cielo claro
x0,x1,y0,y1=[int(v) for v in (.245*W,.475*W,.15*H,.345*H)];R=I[y0:y1,x0:x1].astype(np.float32);lu=R@np.array([.25,.5,.25],np.float32)
cal=(R[...,2]-R[...,0]);t=np.clip((205-lu)/85,0,1)*np.clip((cal+8)/34,0,1)
cerca=cv2.dilate((A[y0:y1,x0:x1]>.5).astype(np.uint8),cv2.getStructuringElement(2,(61,61))).astype(np.float32);cerca=cv2.GaussianBlur(cerca,(0,0),9)
dent=cv2.GaussianBlur(cv2.erode((A[y0:y1,x0:x1]>.9).astype(np.uint8),cv2.getStructuringElement(2,(45,45))).astype(np.float32),(0,0),7)
yy,xx=np.mgrid[y0:y1,x0:x1];pel=np.clip(((.475-xx/W)/.03),0,1)*np.clip((.325-yy/H)/.02,0,1)
ma=np.maximum(t*cerca,dent);A[y0:y1,x0:x1]=A[y0:y1,x0:x1]*(1-pel)+ma*pel
# color limpio en el borde: se arrastra el de dentro
B=(A>.93).astype(np.float32);B=cv2.erode(B,np.ones((5,5)));F=I.astype(np.float32);num=np.zeros_like(F);den=np.zeros((H,W),np.float32)
for sg,k in ((3,1),(9,.03),(26,.001)): num+=k*cv2.GaussianBlur(F*B[...,None],(0,0),sg);den+=k*cv2.GaussianBlur(B,(0,0),sg)
lim=num/np.maximum(den,1e-6)[...,None];u=np.clip((A-.55)/.4,0,1)[...,None];F=F*u+(lim*.6+np.minimum(F,lim)*.4)*(1-u)
cv2.imwrite('render/b_fg.png',np.dstack([F.clip(0,255),A*255]).astype(np.uint8))
# cielo sin figura
q=cv2.resize(I,(680,465),interpolation=cv2.INTER_AREA);hq=(cv2.resize(cv2.dilate((A>.02).astype(np.uint8)*255,np.ones((41,41))),(680,465))>10).astype(np.uint8)*255;hq[int(.5*465):]=255
f=cv2.inpaint(q,hq,7,cv2.INPAINT_TELEA);f=cv2.GaussianBlur(f,(0,0),4);f=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
k=cv2.GaussianBlur(cv2.resize(hq,(W,H)),(0,0),14).astype(np.float32)[...,None]/255;bg=I*(1-k)+f*k;cv2.imwrite('render/b_bg.png',bg.astype(np.uint8))
v=F*A[...,None]+np.array([70,42,26],np.float32)*(1-A[...,None]);v=np.vstack([v[:int(.66*H)],bg[:int(.66*H)]]);cv2.imwrite('f5/capas.jpg',cv2.resize(v.astype(np.uint8),None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA))
