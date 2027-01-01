# le scacchiere nuove: marmo (una fotografia dipinta, 1000×1000) e prato a pixel (32×32, due case per due)
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as sf
rng=np.random.default_rng(21);h=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def onda(n,s):
    r=sf(rng.standard_normal((n,n)),s);return r/r.std()
def lastra(n,chiara):
    # una lastra grande, da cui si tagliano le case: nuvole, vene larghe e vene sottili
    S=n/1000;y,x=np.mgrid[0:n,0:n]/n;a=onda(n,70*S)*.55+onda(n,26*S)*.28;b=onda(n,44*S)*.6+onda(n,15*S)*.25;u=(x*1.0+y*.62)*5.2+a*.95;v=(x*.5-y*1.0)*7.5+b*1.1
    v1=np.clip(1-np.abs(np.sin(u*np.pi))/.085,0,1)**1.5;v2=np.clip(1-np.abs(np.sin(v*np.pi))/.050,0,1)**1.7;nu=np.clip(.5+.28*onda(n,60*S)+.12*onda(n,14*S),0,1)[...,None];g=onda(n,1.0)[...,None]
    if chiara:C=h('#ece4d4')*(1-nu)+h('#dccfb8')*nu;C=C+(h('#b39a77')-C)*(v1*.50)[...,None];C=C+(h('#fbf7ee')-C)*(v2*.55)[...,None]
    else:C=h('#3f6a5c')*(1-nu)+h('#5b8878')*nu;C=C+(h('#cfe0d3')-C)*(v1*.42)[...,None];C=C+(h('#26493e')-C)*(v2*.50)[...,None]
    return C+g*1.6
def marmo(n=1000):
    q=n//8;A,B=lastra(n,True),lastra(n,False);O=np.zeros((n,n,3))
    for r in range(8):
        for c in range(8):
            ch=(r+c)%2==0;L=A if ch else B;y,x=rng.integers(0,n-q,2);p=L[y:y+q,x:x+q];k=rng.integers(0,4);p=np.rot90(p,k)
            if rng.random()<.5:p=p[:,::-1]
            p=p*(1+rng.normal(0,.018))
            # il taglio di ogni lastra: un filo di luce in alto a sinistra, uno d'ombra in basso a destra
            e=np.arange(q);s=np.ones((q,q));s*=1+.10*np.exp(-e/1.1)[:,None];s*=1+.07*np.exp(-e/1.1)[None,:];s*=1-.16*np.exp(-(q-1-e)/1.2)[:,None];s*=1-.12*np.exp(-(q-1-e)/1.2)[None,:]
            O[r*q:(r+1)*q,c*q:(c+1)*q]=p*s[...,None]
    Image.fromarray(O.clip(0,255).astype('uint8')).save('f/marmo.jpg',quality=86,optimize=True,progressive=True)
def prato():
    # due verdi, con qualche filo d'erba: sempre pochi, così i pezzi si leggono
    T=np.zeros((32,32,3),'uint8');r=np.random.default_rng(5);A=dict(b='#bfd98c',s='#aecb79',l='#cde59d');B=dict(b='#6f9f50',s='#5f8d43',l='#82b061')
    for i in(0,1):
        for j in(0,1):
            P=A if (i+j)%2==0 else B;q=np.zeros((16,16,3));q[:]=h(P['b'])
            for _ in range(7):
                y,x=r.integers(1,14,2);q[y,x]=h(P['s']);q[y+1,x]=h(P['s'])
                if r.random()<.6:q[y,x+1]=h(P['l'])
            q[0,:]=h(P['l']);q[15,:]=h(P['s']);q[:,0]=np.where(np.arange(16)[:,None]%16==15,h(P['s']),h(P['l']));q[:,15]=h(P['s']);T[i*16:(i+1)*16,j*16:(j+1)*16]=q
    Image.fromarray(T).save('f/prato.png',optimize=True)
marmo();prato();print('ok')
