# i pezzi modellati: marmo, metallo, argilla.   python3 tre_d.py marmo [pezzi]   (SS=2 SPP=.3 davanti, per una prova veloce)
import sys,os;sys.path.insert(0,'.')
from luce import *
import trimesh,manifold3d as m3
from PIL import Image
from scipy.ndimage import gaussian_filter as sf,map_coordinates,distance_transform_edt as edt
src=open('forme.py',encoding='utf-8').read().split('def fai_A')[0];exec(src)
M_='mesh/tmp-';W=264;SS=int(os.environ.get('SS','3'));SPP=float(os.environ.get('SPP','1'))
ZT=dict(k=.925,q=1.04,b=1.06,n=1.0,r=1.08,p=1.10);ZK=dict(k=.935,q=1.06,b=1.0,n=1.06,r=1.13,p=1.06)
ZO=dict(k=.955,q=1.04,b=1.03,n=1.10,r=1.11,p=1.16)
col=lambda h:np.array(lin(h))
def fitta(pr,passo=.0045):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))];n=int(s[-1]/passo)+1;t=np.unique(np.r_[np.linspace(0,s[-1],n),s]);return np.c_[np.interp(t,s,pr[:,0]),np.interp(t,s,pr[:,1])]
def croce_(prof,zc,lv,lo,sp,fuori=.006):
    # la croce dell'alfiere: un filo più in fuori della mitra, di un altro materiale
    p=np.array(prof);p[:,0]=np.where(p[:,0]>1e-4,p[:,0]+fuori,0);g=man(tornio(p,360));c=m3.Manifold.cube([sp,.5,lv],True)+m3.Manifold.cube([lo,.5,sp],True).translate([0,0,lv*.06]);return tri(g^c.translate([0,-.25,zc]))
def classico(k):
    pr=fitta(curva(A['n0' if k=='n' else k],10));m=tornio(pr,420);piu=None
    if k=='k':
        from shapely.geometry import Polygon
        pol=[(-.020,.822),(-.013,.862),(-.060,.850),(-.060,.902),(-.013,.890),(-.024,.945),(.024,.945),(.013,.890),(.060,.902),(.060,.850),(.013,.862),(.020,.822)];c=trimesh.creation.extrude_polygon(Polygon(pol),.044);v=c.vertices.copy();c.vertices=np.c_[v[:,0],v[:,2]-.022,v[:,1]];piu=c
    if k=='q':
        v=m.vertices.copy();r=np.hypot(v[:,0],v[:,1]);a=np.arctan2(v[:,1],v[:,0]);w=np.clip((v[:,2]-.63)/.08,0,1)*np.clip((r-.125)/.03,0,1);v[:,2]+=w*(.030*np.abs(np.cos(4*a+np.pi/8))**1.4-.004);m.vertices=v;piu=trimesh.creation.icosphere(5,.040);piu.apply_translation([0,0,.775])
    if k=='r':
        M=man(m)
        for i in range(3):M-=m3.Manifold.cube([.6,.062,.10],True).translate([0,0,.622]).rotate([0,0,i*60+30])
        m=tri(M)
    if k=='b':piu=croce_(curva(A['b'],10),.572,.178,.150,.044)
    if k=='n':
        d,t,X,Z,L,n=cavallo_classico();m=trimesh.util.concatenate([m,rilievo(d,t,X,Z,2)])
    return m,piu
rng=np.random.default_rng(11);RET=[rng.standard_normal((32,32,32)) for _ in range(6)]
def rum(P,f,i):return map_coordinates(RET[i],(P*f).T%32,order=1,mode='grid-wrap')
def venato(P,seme,nero):
    # venature: dove un rumore liscio passa per lo zero nasce una vena, sottile e storta
    P=P+seme*3.7;w=np.c_[rum(P,5,0),rum(P,5,1),rum(P,5,2)]*.075+np.c_[rum(P,14,1),rum(P,14,2),rum(P,14,3)]*.018
    a=rum(P+w,4.2,3)+.5*rum(P+w,9,4);b=rum(P+w*1.4+5,8.5,5)+.4*rum(P,19,0);nu=np.clip(.5+.35*rum(P+w,3,1)+.15*rum(P,8,2),0,1)
    v1=np.clip(1-np.abs(a)/.085,0,1)**1.3;v2=np.clip(1-np.abs(b)/.060,0,1)**1.6*.55;V=np.clip(v1+v2,0,1)[:,None]
    if nero:base=col('#171b1e')*(1-nu[:,None])+col('#2b3135')*nu[:,None];return base*(1-V*.85)+col('#d9cfb8')*V*.85
    base=col('#fffdf8')*(1-nu[:,None])+col('#e9e7e1')*nu[:,None];return base*(1-V*.62)+col('#77808a')*V*.62
def oggetto(m,bs,nome,colore=None,spigoli=False):
    f=M_+nome+'.ply';m.export(f);o=mi.load_dict({'type':'ply','filename':f,'face_normals':spigoli,'bsdf':{'type':'twosided','b':bs}})
    if colore is not None:
        p=mi.traverse(o);P=np.array(p['positions']).reshape(-1,3);o.add_attribute('vertex_color',mi.TensorXf(np.clip(colore(P),0,1).astype('f4')))
    return o
VC={'type':'mesh_attribute','name':'vertex_color'};ORO={'type':'principled','base_color':rgb([.95,.66,.25]),'metallic':1.0,'roughness':.26,'specular':.5}
def resa(ogg,k,el,amb,pan,nero,nome,z=None,spp=90,bordo=(.012,.55),ombra_=.42,R=.27,alto=None):
    z=z or ZO[k];l,a=.90/z,(alto or 1.06)/z;w=W*SS;h=int(round(w*a/l));cz=a/2-.085/z
    sc={'type':'scene','integrator':{'type':'path','max_depth':6,'hide_emitters':True},'s':camera(el,w,h,cz,l,max(8,int(spp*SPP))),'e':{'type':'constant','radiance':rgb(amb)}}
    for i,o in enumerate(ogg):sc[f'o{i}']=o
    for i,p in enumerate(pan):sc[f'p{i}']=pannello(*p)
    a_=np.array(mi.render(mi.load_dict(sc)));al=np.clip(a_[...,3],0,1);c=srgb(a_[...,:3]/np.maximum(al,1e-3)[...,None]);px=w/l
    # un filo che stacca il pezzo da ogni casa: scuro intorno ai bianchi, chiaro intorno ai neri; e sotto l'ombra a terra, tutta dentro il quadro
    d=edt(al<.5);al2=np.clip((bordo[0]*px*1.0-d)/(.010*px)+.5,0,1)*bordo[1]*(d>0);tinta=np.array([1,1,1.]) if nero else np.array([.05,.07,.10])
    y,x=np.mgrid[0:h,0:w];e=np.radians(el);cy=h/2+cz*np.cos(e)*px;rx,ry=R/z**0*1.10*px,max(np.sin(e),.2)*R*1.25*px;om=ombra_*sf((((x-w/2-.018*px)/rx)**2+((y-cy-.010*px)/ry)**2<1).astype(float),.022*px);om*=np.clip((w-1-x)/(.03*px),0,1)*np.clip(x/(.03*px),0,1)*np.clip((h-1-y)/(.02*px),0,1)
    def sopra(C,Al,c2,a2):A=Al+a2*(1-Al);return (C*Al[...,None]+c2*(a2*(1-Al))[...,None])/np.maximum(A,1e-4)[...,None],A
    C,Al=sopra(c,al,tinta,al2);C,Al=sopra(C,Al,np.array([0,0,0.]),om)
    pm=np.dstack([C*Al[...,None],Al]).astype('f4');H2=round(h/SS);q=[np.array(Image.fromarray(pm[...,i]).resize((W,H2),Image.LANCZOS)) for i in range(4)];A2=np.clip(q[3],0,1);I=np.stack([np.clip(q[i]/np.maximum(A2,1e-3),0,1) for i in range(3)]+[A2],-1)
    if nome.startswith('t-w'):I[...,:3]=np.clip(I[...,:3]**.80*1.02,0,1)
    os.makedirs('f',exist_ok=True);Image.fromarray((I*255+.5).astype('uint8'),'RGBA').save(f'f/{nome}.webp',quality=90,method=6)
def marmo(k):
    m,piu=classico(k)
    for nero in(0,1):
        b={'type':'principled','base_color':VC,'roughness':.20,'specular':.55,'clearcoat':.7,'clearcoat_gloss':.92};co=lambda P:venato(P,ord(k)+nero*9,nero);o=[oggetto(m,b,'m',co)]
        if piu is not None:o.append(oggetto(piu,ORO,'m2') if k=='b' else oggetto(piu.subdivide().subdivide() if k=='k' else piu,b,'m2',co))
        resa(o,k,13,[.53,.53,.54] if not nero else [.34,.35,.38],[([-3.0,-3.2,3.6],[0,0,.45],1.1,1.6,[6.0 if not nero else 8.5]*3),([3.6,-.6,1.8],[0,0,.45],.5,2.0,[2.6 if not nero else 7]*3)],nero,f"m-{'bw'[not nero]}{k}")
def gonfia(m,s):
    v=m.copy();v.vertices=v.vertices*[s,s,1];return v
ANELLI=dict(k=[(.0765,.1215),(.474,.518)],q=[(.0765,.1215),(.454,.498)],r=[(.0765,.1215)],b=[(.0765,.1215),(.413,.4555)],n=[(.0765,.1215)],p=[(.0765,.1215),(.3235,.3655)])
def metallo(k):
    m=trimesh.load(f'mesh/T-{k}.ply');M=man(m);g=man(gonfia(m,1.008));r=m3.Manifold()
    for a,b in ANELLI[k]:r+=g^m3.Manifold.cylinder(b-a,.5,.5,96).translate([0,0,a])
    for nero in(0,1):
        b={'type':'principled','base_color':rgb(col('#f2f4f5' if not nero else '#33383e')),'metallic':1.0,'roughness':.27 if not nero else .33,'specular':.5};o=[oggetto(m,b,'t',None,True),oggetto(tri(r),ORO,'t2',None,True)]
        resa(o,k,14,[.30,.31,.33] if not nero else [.30,.31,.33],[([-2.6,-3.0,2.6],[0,0,.45],.8,2.4,[6.6 if not nero else 6.0]*3),([3.2,-1.2,1.6],[0,0,.45],.45,2.2,[5.2 if not nero else 6.0]*3),([0,0,5],[0,0,0],1.6,1.6,[2.6]*3),([-.6,-6,1.9],[0,0,.45],2.6,1.7,[1.55 if not nero else .75]*3)],nero,f"t-{'bw'[not nero]}{k}",z=ZT[k],spp=72)
def argilla(k):
    m=trimesh.load(f'mesh/K-{k}.ply');piu=None
    if k=='b':piu=tri(man(gonfia(m,1.022))^(m3.Manifold.cube([.046,.5,.165],True)+m3.Manifold.cube([.138,.5,.046],True).translate([0,0,.010])).translate([0,-.25,.605]))
    for nero in(0,1):
        A_,B_=('#f8eedb','#8c3a28') if not nero else ('#7e3325','#f1e2cb');gr=lambda P,c=col(A_):c*(1+.030*rum(P,30,2)[:,None]+.030*rum(P,110,3)[:,None]);b={'type':'principled','base_color':VC,'roughness':.55,'specular':.32};o=[oggetto(m,b,'k',gr)]
        if piu is not None:o.append(oggetto(piu,{**b,'base_color':rgb(col(B_))},'k2'))
        resa(o,k,16,[.37,.37,.38] if not nero else [.27,.27,.29],[([-3.4,-2.4,3.6],[0,0,.45],1.2,1.2,[10.6,10.1,9.3] if not nero else [10.5,9.9,9.2]),([3.6,1.0,2.4],[0,0,.5],.7,1.4,[3.2,3.3,3.6])],nero,f"a-{'bw'[not nero]}{k}",z=ZK[k],spp=72)
if __name__=='__main__':
    import time
    for k in(sys.argv[2] if len(sys.argv)>2 else 'kqrbnp'):t=time.time();globals()[sys.argv[1]](k);print(sys.argv[1],k,round(time.time()-t,1),flush=True)
