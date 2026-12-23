import cv2,numpy as np
D='../../sitio/assets/collage/'
import os; os.makedirs(D,exist_ok=True)
def saca(n,ancho,borde=True,q=80,src=None):
    im=cv2.imread(src or f'collage/t/{n}.png',-1); k=ancho/im.shape[1]; im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    if borde:
        b=max(4,int(ancho*.009)); im=cv2.copyMakeBorder(im,b*2,b*2,b*2,b*2,cv2.BORDER_CONSTANT,value=(0,0,0,0)); a=im[:,:,3].astype('float32')/255
        K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(b*2+1,b*2+1)); e=cv2.GaussianBlur(cv2.dilate((a>.45).astype('float32'),K),(0,0),1.1); r=np.random.default_rng(2); pa=np.array([214,230,238.])*(.96+.05*cv2.GaussianBlur(r.standard_normal(a.shape).astype('float32'),(0,0),1.2)[...,None]*2)
        c=pa*(1-a[...,None])+im[:,:,:3]*a[...,None]; im=np.dstack([c.clip(0,255),np.maximum(e,a)*255]).astype('uint8')
    cv2.imwrite(D+n+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,im.shape[1],im.shape[0],os.path.getsize(D+n+'.webp')//1024,'KB')
for n,w,b in [('dios',760,1),('brazo',420,1),('tierra',620,0),('babel',760,0),('ola',900,1),('nietzsche',560,1),('armino',460,1),('astronomo',640,1),('simio',560,1),('angel',820,0),('bar',440,1)]: saca(n,w,b)
import shutil; saca('laotse',440,1,src='recorte/lao2.png')
