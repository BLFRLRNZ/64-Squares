# i pezzi incisi piccoli, quelli della scacchiera: 264×311, uno per uno.   python3 piccoli.py b
import sys,os;sys.path.insert(0,'.')
from incidi import *
ZO=dict(k=.955,q=1.04,b=1.03,n=1.10,r=1.11,p=1.16);W=264;CROCE=(.572,.178,.150,.047,.018);FUORI_='f';os.makedirs(FUORI_,exist_ok=True)
for k in sys.argv[1] if len(sys.argv)>1 else 'kqrbnp':
    z=ZO[k];l,a=.90/z,1.06/z;D=dati(k,W*2,9,l,a,a/2-.085/z)
    for nero in(False,True):
        I=incidi(k,W*2,.0385/z,nero,contorno=.022/z,D=D,larg=l,alt=a,croce=CROCE if k=='b' else None);I=alone(I,W*2*.022,'#b3bec4');A=I[...,3:].astype(float)/255;P=np.dstack([I[...,:3]*A,A*255])
        H=round(I.shape[0]/2);Q=[np.array(Image.fromarray(P[...,i].astype('float32')).resize((W,H),Image.LANCZOS)) for i in range(4)];B=np.clip(Q[3],0,255);C=np.stack([np.clip(Q[i]/np.maximum(B/255,1e-3),0,255) for i in range(3)]+[B],-1).astype('uint8');Image.fromarray(C,'RGBA').save(f"{FUORI_}/i-{'b' if nero else 'w'}{k}.webp",quality=92,method=6)
print('ok')
