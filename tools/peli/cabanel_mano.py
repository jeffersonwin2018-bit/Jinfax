import cv2,numpy as np
f=cv2.imread('render/b_fg.png',-1);H,W=f.shape[:2];y0,y1,x0,x1=int(.315*H),int(.375*H),int(.465*W),int(.512*W);r=f[y0:y1,x0:x1].astype(np.float32);mn=r[...,:3].min(-1)
a=np.clip((205-mn)/45,0,1);a=cv2.GaussianBlur(a,(0,0),1.2);r[...,3]*=a;f[y0:y1,x0:x1]=r.astype(np.uint8);cv2.imwrite('render/b_fg.png',f,[cv2.IMWRITE_PNG_COMPRESSION,1])
