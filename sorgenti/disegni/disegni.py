# i disegni grandi: ogni pezzo in piedi e caduto, bianco e nero, per i titoli delle partite; e i due re su fondo scuro
import sys,os;from incidi import *;import trimesh
CROCE=(.572,.172,.146,.042,.014)
def giace(x,verso,r0,r1,h,gira=0):
    f=np.degrees(np.arctan2(r0-r1,h));return T().translate([x,0,r0*np.cos(np.radians(f))])@T().rotate([0,0,1],gira)@T().rotate([0,1,0],verso*(90+f))
def terra(I,larg,fy,passo,px0,px1,sp,col,alt_):
    H,W=I.shape[:2];y,x=np.mgrid[0:H,0:W];u=(x/W-px0)/(px1-px0);n=rumore(H,W,W*.02);d=(y/H-fy);am=np.clip(1-np.abs(u*2-1)**2.2,0,1)*np.clip(1-(np.abs(d)/alt_)**1.6,0,1);t=np.abs((((y+n*W*.0012)/passo)%1)-.5)*2;k=np.clip((sp*am*(1+.15*n)-t)/(3.2/passo)+.5,0,1)*(am>.02);al=I[...,3]/255.;A=al+k*(1-al);c=np.array([int(col[i:i+2],16) for i in(1,3,5)],float);C=(I[...,:3]*al[...,None]+c*(k*(1-al))[...,None])/np.maximum(A,1e-3)[...,None];return np.dstack([np.clip(C,0,255),A*255]).astype('uint8')
def scrivi(I,nome,W,q=84):
    A=I[...,3:].astype(float)/255;P=np.dstack([I[...,:3]*A,A*255]);H=round(I.shape[0]*W/I.shape[1]);Q=[np.array(Image.fromarray(P[...,i].astype('float32')).resize((W,H),Image.LANCZOS)) for i in range(4)];B=np.clip(Q[3],0,255);C=np.stack([np.clip(Q[i]/np.maximum(B/255,1e-3),0,255) for i in range(3)]+[B],-1).astype('uint8');ys,xs=np.where(C[...,3]>6);C=C[max(0,ys.min()-1):ys.max()+2,max(0,xs.min()-1):xs.max()+2];os.makedirs('f',exist_ok=True);Image.fromarray(C,'RGBA').save(f'f/{nome}.webp',quality=q,method=6);print(nome,C.shape,flush=True)
R0=dict(k=.295,q=.285,r=.270,b=.258,n=.262,p=.225);HC=dict(k=(.166,.545),q=(.176,.700),r=(.196,.600),b=(.153,.564),n=(.200,.520),p=(.110,.452));ALT=dict(k=.945,q=.815,r=.62,b=.833,n=.80,p=.556)
from PIL import ImageDraw
def occhio(I,cam,punto,rot,nero,verso=1,k=1.0):
    # proietta l'occhio dal pezzo all'immagine e lo disegna
    W,larg,alt,cz,el=cam;H=I.shape[0];p=np.r_[punto,1.];p=(np.array(rot.matrix,float)@p)[:3] if rot is not None else p[:3];e=np.radians(el);sc=W/larg;px=W/2+p[0]*sc;py=H/2-((p[2]-cz)*np.cos(e)+p[1]*np.sin(e))*sc
    d1=np.array([-.86,0,-.50,0.])if verso>0 else np.array([.86,0,-.50,0.]);v=(np.array(rot.matrix,float)@d1)[:3] if rot is not None else d1[:3];an=np.arctan2(-(v[2]*np.cos(e)),v[0]);S=3;u=sc/1486*1.18*k
    INK=(35,39,42,255) if not nero else (232,238,241,255);BI=(255,255,255,255) if not nero else (26,29,32,255);L=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(L);f=-1 if verso<0 else 1
    def P(a,b):a,b=-a*u,b*u*f;return((px+a*np.cos(an)-b*np.sin(an))*S,(py+a*np.sin(an)+b*np.cos(an))*S)
    cur=lambda a,b,c,n=60:[P(*[(1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i] for i in(0,1)]) for t in[j/n for j in range(n+1)]]
    su=cur((-36,14),(-10,-34),(34,-4));gi=cur((34,-4),(4,24),(-36,14));d.polygon(su+gi,fill=BI);d.polygon([P(-1+16*np.cos(a/20*np.pi),2+13*np.sin(a/20*np.pi)) for a in range(40)],fill=INK);x,y=P(-8,-5);r=4.4*u*S;d.ellipse([x-r,y-r,x+r,y+r],fill=BI)
    def linea(p,w0,w1):
        n=len(p)
        for i,(x,y) in enumerate(p):t=i/(n-1);w=(w0+(w1-w0)*np.sin(np.pi*t))*S/2*u;d.ellipse([x-w,y-w,x+w,y+w],fill=INK)
    linea(cur((-40,18),(-10,-38),(38,-4),240),2.6,8.5);linea(cur((36,-3),(4,25),(-38,16),200),1.8,3.8);linea(cur((-34,-10),(-6,-54),(40,-24),200),1.4,4.2)
    o=Image.fromarray(I,'RGBA');o.alpha_composite(L.resize((W,H),Image.LANCZOS));return np.array(o)
MEM={}
def una(ch,f):
    if ch not in MEM:MEM.clear();MEM[ch]=f()
    return MEM[ch]
def su(k,nero,scuro=False,nome=None):
    larg=.80;alt=ALT[k]+.20;W=1000;cz=alt/2-.085;el=11;D=una(('su',k),lambda:dati(k,W,el,larg,alt,cz,spp=110,luce=(-3.0,-2.8,3.6)));x=dict(suscuro=True,scuro='#1a1d20',luminoso='#dde5e9',bordo='#dde5e9') if scuro and nero else dict(suscuro=nero)
    I=incidi(k,W,.0138,nero,contorno=.0062,D=D,larg=larg,alt=alt,el=el,mosso=.13,gamma=.90,soglia=1.0,pieghe=.14,croce=CROCE if k=='b' else None,**x)
    if k=='n':I=occhio(I,(W,larg,alt,cz,el),(-.112,-.11,.632),None,nero)
    fy=1-(.085*np.cos(np.radians(el))-.02)/alt;scrivi(terra(I,larg,fy,W*.0138/larg*.95,.04,.99,.60,'#14171a' if scuro else '#23272a',.045/alt),nome or f"d-{'b' if nero else 'w'}{k}-su",460)
def giu(k,nero,scuro=False,nome=None):
    larg,alt=1.20,.70;W=1300;el=17;r1,h=HC[k];kk='nm' if k=='n' else k;to=giace(ALT[k]/2-.05,-1,R0[k],r1,h,14);cz=.235;D=una(('giu',k),lambda:dati(kk,W,el,larg,alt,cz,rot=to,spp=110,luce=(-2.2,-3.0,4.4)));x=dict(suscuro=True,scuro='#1a1d20',luminoso='#dde5e9',bordo='#dde5e9') if scuro and nero else dict(suscuro=nero)
    I=incidi(kk,W,.0136,nero,contorno=.0058,D=D,larg=larg,alt=alt,el=el,rot=to,mosso=.13,gamma=.90,soglia=1.0,pieghe=.14,croce=CROCE if k=='b' else None,**x)
    if k=='n':I=occhio(I,(W,larg,alt,cz,el),(.112,-.11,.632),to,nero,-1)
    m=I[...,3].max(0)>30;xs=np.where(m)[0]/W;scrivi(terra(I,larg,.80,W*.0136/larg*.95,max(0,xs.min()-.05),min(1,xs.max()+.05),.60,'#14171a' if scuro else '#23272a',.085),nome or f"d-{'b' if nero else 'w'}{k}-giu",740)
if __name__=='__main__':
    import time;t0=time.time()
    if 'A' in sys.argv:
        for k in 'kbqrp':
            giu(k,False);giu(k,True)
            if k=='k':giu('k',True,True,'r-bk-giu');giu('k',False,True,'r-wk-giu')
            print(k,'giu',round(time.time()-t0),flush=True)
    if 'C' in sys.argv:
        k='n';larg=.80;alt=ALT[k]+.20;cz=alt/2-.085;W=1200;D=dati(k,W,11,larg,alt,cz,spp=140,luce=(-3.0,-2.8,3.6))
        for n,(ps,lu,mo) in enumerate([(.0118,(.60,1.15,.16,.30),.10),(.0128,(.60,1.15,.16,.24),.10),(.0108,(.60,1.15,.16,.36),.08)]):
            I=incidi(k,W,ps,True,contorno=.0062,D=D,larg=larg,alt=alt,el=11,mosso=mo,gamma=.9,soglia=1.0,pieghe=.14,suscuro=True,luci=lu);I=occhio(I,(W,larg,alt,cz,11),(-.112,-.11,.632),None,True);fy=1-(.085*np.cos(np.radians(11))-.02)/alt;scrivi(terra(I,larg,fy,W*.0138/larg*.95,.04,.99,.60,'#23272a',.045/alt),f'bn{n}',460)
    if 'B' in sys.argv:
        for k in 'knbqrp':
            su(k,False);su(k,True)
            if k=='k':su('k',True,True,'r-bk-su');su('k',False,True,'r-wk-su')
            print(k,'su',round(time.time()-t0),flush=True)
    print('fatto')
