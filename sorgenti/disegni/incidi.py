# trasforma un pezzo 3D in un'incisione: le linee girano intorno alla forma e si ingrossano nell'ombra
import sys;from luce import *
from PIL import Image
from scipy.ndimage import gaussian_filter as sf,binary_erosion,distance_transform_edt as edt
from scipy.spatial import cKDTree
rng=np.random.default_rng(4)
def rumore(H,W,s):
    n=sf(rng.standard_normal((H,W)),s,mode='wrap');return n/n.std()
def dati(k,W,el=9,larg=1.0,alt=1.12,cz=None,fam='A',spp=196,luce=(-3.2,-3.0,3.8),rot=None):
    H=int(round(W*alt/larg));cz=cz if cz is not None else (alt/2-.075)
    geo={'type':'ply','filename':f'mesh/{fam}-{k}.ply','bsdf':{'type':'twosided','b':{'type':'diffuse','reflectance':rgb([.8]*3)}}}
    if rot is not None:geo['to_world']=rot
    base={'type':'scene','s':camera(el,W,H,cz,larg,spp,'gaussian'),'p':geo,'e':{'type':'constant','radiance':rgb([.20]*3)},'k':pannello(list(luce),[0,0,.4],.9,.9,[17]*3)}
    a=np.array(mi.render(mi.load_dict({**base,'integrator':{'type':'path','max_depth':3,'hide_emitters':True}})));L=a[...,:3].mean(-1);al=np.clip(a[...,3],0,1)
    b2={**base,'s':camera(el,W,H,cz,larg,1,'box'),'integrator':{'type':'aov','aovs':'pos:position,nn:sh_normal'}};q=np.array(mi.render(mi.load_dict(b2),spp=1))
    n=q.shape[-1];P=q[...,n-6:n-3];N=q[...,n-3:];return L,al,P,N,H
def incidi(k,W,passo,nero=False,contorno=.021,chiaro='#ffffff',scuro='#23272a',luminoso='#e9eef0',fam='A',el=9,larg=1.0,alt=1.12,cz=None,mosso=.10,rot=None,D=None,fondo=1.0,gamma=.85,soglia=.80,incrocio=True,pieghe=0,suscuro=False,bordo=None,luci=(.60,1.15,.16),croce=None):
    L,al,P,N,H=D if D is not None else dati(k,W,el,larg,alt,cz,fam,rot=rot);px=larg/W
    Q=P
    if rot is not None:
        IM=np.linalg.inv(np.array(rot.matrix,float));Q=(P.reshape(-1,3)@IM[:3,:3].T+IM[:3,3]).reshape(P.shape)
    r=np.hypot(Q[...,0],Q[...,1]);z=Q[...,2];m=al>.5
    pr=np.load(f'mesh/{fam}-{k[0]}-prof.npy');s=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];_,i=cKDTree(pr).query(np.c_[r.ravel(),z.ravel()]);f=s[i].reshape(r.shape)
    if k in('n','nm'):
        c=z>.2055;g=z*.84-(Q[...,0] if k=='n' else -Q[...,0])*.40+.72*(-Q[...,1]);f=np.where(c,g+7,f)
    if k=='k':f=np.where(z>.832,z+7,f)
    f=sf(np.where(m,f,0),.8)/np.maximum(sf(m.astype(float),.8),1e-3)
    no=rumore(H,W,W*.035);fi=f/passo+mosso*no;tri=np.abs((fi%1)-.5)*2 # 0 al centro della linea
    li=sf(L,W/512*1.3)/np.maximum(sf(al,W/512*1.3),.05);b=np.clip(li/np.percentile(li[m],97),0,1)
    b=np.clip(b+.025*rumore(H,W,W*.012),0,1)
    aa=px/passo*1.6 # morbidezza del bordo delle linee
    if not nero:
        o=np.clip((soglia-b)/(soglia-.10),0,1)**gamma*.86;ink=np.clip((o-tri)/aa+.5,0,1)*(o>.03)
        if incrocio:
            fi2=((Q[...,0]*.75+z*.66))/(passo*.92)+mosso*no;t2=np.abs((fi2%1)-.5)*2;o2=np.clip((.40-b)/.34,0,1)*.62;ink=np.maximum(ink,np.clip((o2-t2)/aa+.5,0,1)*(o2>.03))
        A,B=chiaro,scuro
    else:
        o=(np.clip((b-luci[2])/(.98-luci[2]),0,1)**luci[1]*(np.where(z>.2055,luci[3],luci[0]) if len(luci)>3 else luci[0]) if suscuro else np.clip((b-.40)/(.98-.40),0,1)**1.5*.50);ink=np.clip((o-tri)/aa+.5,0,1)*(o>.05);A,B=scuro,luminoso
    ca,cb=[np.array([int(h[i:i+2],16) for i in(1,3,5)],float) for h in(A,B)];C=ca+(cb-ca)*ink[...,None]
    # contorno: bordo esterno piu' spigoli interni (dove la forma ne copre un'altra)
    cs=np.array([int(scuro[i:i+2],16) for i in(1,3,5)],float);sp=contorno/px
    if contorno:
        dd=edt(m);ext=np.clip((sp*(1+.16*no)-dd)/1.2+.5,0,1)
        prof=-(P[...,1]*np.cos(np.radians(el))-P[...,2]*np.sin(np.radians(el)));pm=np.where(m,prof,np.nan);k2=max(1,int(round(sp*.30)));j=np.zeros(m.shape)
        for dy,dx in((k2,0),(-k2,0),(0,k2),(0,-k2)):
            q=np.roll(pm,(dy,dx),(0,1));j=np.maximum(j,np.nan_to_num(q-pm)>.030)
        j=sf(j.astype(float),W/512*.9)
        if pieghe:
            NN=np.stack([sf(N[...,c],1.2) for c in range(3)],-1);NN/=np.maximum(np.linalg.norm(NN,axis=-1),1e-6)[...,None];e=np.zeros(m.shape)
            for dy,dx in((k2,0),(0,k2)):e=np.maximum(e,1-(NN*np.roll(NN,(dy,dx),(0,1))).sum(-1))
            j=np.maximum(j,sf(((e>pieghe)&binary_erosion(m,iterations=k2+2)).astype(float),W/512*.5))
        if nero:
            C=C+(np.array([int(luminoso[i:i+2],16) for i in(1,3,5)],float)*.55+cs*.45-C)*np.clip(j*.9,0,1)[...,None];C=C+((cs if bordo is None else np.array([int(bordo[i:i+2],16) for i in(1,3,5)],float))-C)*ext[...,None]
        else:C=C+(cs-C)*np.clip(np.maximum(ext,j*.95),0,1)[...,None]
    if croce:
        zc,lv,lo,sp_,giro=croce;x_=Q[...,0];z_=z-zc;R=lambda x,y,a,b,r:np.hypot(np.maximum(np.abs(x)-a+r,0),np.maximum(np.abs(y)-b+r,0))-r+np.minimum(np.maximum(np.abs(x)-a+r,np.abs(y)-b+r),0);ds=np.minimum(R(x_,z_,sp_/2,lv/2,sp_*.16),R(x_,z_-lv*.06,lo/2,sp_/2,sp_*.16));dav=(Q[...,1]<0)&m
        v=lambda d:np.clip(-d/(px*1.2)+.5,0,1)*dav;C=C+(ca-C)*v(ds-giro)[...,None];C=C+((cs if not nero else np.array([int(luminoso[i:i+2],16) for i in(1,3,5)],float))-C)*v(ds)[...,None]
    return np.dstack([np.clip(C,0,255),al*255]).astype('uint8')
def alone(I,raggio,col):
    # un filo di carta intorno, perche' il pezzo stacchi dal tratteggio
    a=I[...,3]/255.;d=edt(a<.5);h=np.clip((raggio-d)/1.5+.5,0,1);c=np.array([int(col[i:i+2],16) for i in(1,3,5)],float);A=a+h*(1-a);R=(I[...,:3]*a[...,None]+c*(h*(1-a))[...,None])/np.maximum(A,1e-3)[...,None];return np.dstack([np.clip(R,0,255),A*255]).astype('uint8')
def tavola(q,carta='#b3bec4',tratto='#5d6a72',lava='#9aa8b0',passo=2.75,sp=.95,S=3):
    # la scacchiera dei vecchi libri: case chiare di carta, case scure a tratteggio obliquo
    n=int(q*8*S);y,x=np.mgrid[0:n,0:n];c=((x//(q*S)).astype(int)+(y//(q*S)).astype(int))%2==1;h=lambda z:np.array([int(z[i:i+2],16) for i in(1,3,5)],float)
    no=rumore(n//4+1,n//4+1,9);no=np.kron(no,np.ones((4,4)))[:n,:n];no=sf(no,3);g=rumore(n,n,1.1)
    u=((x+y)/np.sqrt(2)/S/passo+.05*no);t=np.abs((u%1)-.5)*2;sp2=sp/passo*(1+.10*no);k=np.clip((sp2-t)/(1.3/S/passo*2)+.5,0,1);b=h(carta)*np.ones((n,n,1));d=h(lava)+(h(tratto)-h(lava))*k[...,None];C=np.where(c[...,None],d,b)+g[...,None]*1.5
    return np.clip(C,0,255).astype('uint8')
if __name__=='__main__':
    q=44;S=3;W=q*S*2;passo=.040;B=tavola(q).astype(float);fen='r2q1rk1/pppnbppp/4pn1B/8/3PN3/3Q1N2/PPP2PPP/R4RK1';C={}
    D={k:dati(k,W) for k in 'kqrbnp'}
    for i,r in enumerate(fen.split('/')):
        j=0
        for ch in r:
            if ch.isdigit():j+=int(ch);continue
            if ch not in C:I=alone(incidi(ch.lower(),W,passo,ch.islower(),D=D[ch.lower()]),W*.022,'#b3bec4');I=Image.fromarray(I).resize((q*S,int(round(q*S*1.12))),Image.LANCZOS);C[ch]=np.array(I).astype(float)
            I=C[ch];y1=int((i+1)*q*S);y0=y1-I.shape[0];x0=int(j*q*S);cy=max(0,-y0);I=I[cy:];y0=max(0,y0);a=I[...,3:]/255;B[y0:y1,x0:x0+I.shape[1]]=B[y0:y1,x0:x0+I.shape[1]]*(1-a)+I[...,:3]*a;j+=1
    Image.fromarray(B.astype('uint8')).save('tav-A.png')
