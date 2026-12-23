import sys,numpy as np,cv2,onnxruntime as ort
o=ort.SessionOptions();o.intra_op_num_threads=8
S=ort.InferenceSession('modelo/isnet.onnx',o,providers=['CPUExecutionProvider']);N=S.get_inputs()[0].name
def mascara(im):
    x=cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA)[:,:,::-1].astype('float32')/255-.5
    m=S.run(None,{N:x.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()+1e-6)
    return cv2.resize(m,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)
def saca(n,src,caja=None):
    im=cv2.imread(src); h,w=im.shape[:2]
    if caja: x0,y0,x1,y1=[int(v*(w if i%2==0 else h)) for i,v in enumerate(caja)]; im=im[y0:y1,x0:x1]
    m=mascara(im); g=cv2.ximgproc.guidedFilter(im,m,6,1e-4*255*255) if hasattr(cv2,'ximgproc') else m
    m=np.clip((g-.12)/.76,0,1); cv2.imwrite(f'recorte/{n}.png',np.dstack([im,(m*255).astype('uint8')])); print(n,im.shape[1],im.shape[0],round(float(m.mean()),2),flush=True)
P='pinturas/%s.jpg'
L=dict(laotse=(P%'laotse',(0,.42,1,1)),nietzsche=(P%'nietzsche',),armino=(P%'armino',),bar=(P%'bar',(.2,0,.78,1)),astronomo=(P%'astronomo',),grito=(P%'grito',),atenas=(P%'atenas',(.4,.36,.6,.72)),dios=(P%'adan',(.48,0,1,1)),adan=(P%'adan',(0,.1,.5,1)),babel=(P%'babel',))
A='../../sitio/assets/'
L.update(simio=(A+'epica/simio.webp',),caminante=('arte/caminante_c.jpg',),cipres=(P%'noche',(0,0,.5,1)),ola=(P%'ola',),lao2=(A+'filosofia/lao-tse.webp',))
for n in (sys.argv[1:] or L): saca(n,*L[n])
