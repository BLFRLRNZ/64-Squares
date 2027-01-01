# due famiglie di pezzi disegnate da zero: A = tornita classica, K = morbida
import numpy as np,trimesh,os
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as sfuma,map_coordinates
from scipy.interpolate import PchipInterpolator
from PIL import Image,ImageDraw
import manifold3d as m3
os.makedirs('mesh',exist_ok=True)
def curva(P,n=14,chiusa=False):
    # Catmull-Rom centripeta; un punto con terzo valore 1 e' uno spigolo vivo
    P=[(p[0],p[1],p[2] if len(p)>2 else 0) for p in P];N=len(P);out=[]
    R=range(N if chiusa else N-1)
    for i in R:
        a,b,c,d=[np.array(P[j%N][:2] if chiusa else P[min(max(j,0),N-1)][:2],float) for j in(i-1,i,i+1,i+2)]
        if P[i][2] or (not chiusa and i==0):a=2*b-c if False else b-(c-b)*.35
        if P[(i+1)%N][2] or (not chiusa and i==N-2):d=c+(c-b)*.35
        t0=0;f=lambda u,v:max(np.linalg.norm(v-u),1e-6)**.5;t1=t0+f(a,b);t2=t1+f(b,c);t3=t2+f(c,d)
        for t in np.linspace(t1,t2,n,endpoint=False):
            A1=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b;A2=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c;A3=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2;B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    if not chiusa:out.append(np.array(P[-1][:2],float))
    return np.array(out)
def tornio(prof,n=160):
    p=np.array(prof);p[:,0]=np.maximum(p[:,0],0);k=len(p);a=np.linspace(0,2*np.pi,n,endpoint=False);V=np.concatenate([np.c_[p[:,0]*np.cos(t),p[:,0]*np.sin(t),p[:,1]] for t in a]);F=[]
    i=np.arange(n)[:,None];j=np.arange(k-1)[None,:];A=(i*k+j).ravel();B=(((i+1)%n)*k+j).ravel();F=np.r_[np.c_[A,B,B+1],np.c_[A,B+1,A+1]]
    m=trimesh.Trimesh(V,F,process=True,merge_tex=True);m.merge_vertices(digits_vertex=7);m.update_faces(m.nondegenerate_faces());m.fix_normals();return m
def man(m):return m3.Manifold(m3.Mesh(np.asarray(m.vertices,np.float32),np.asarray(m.faces,np.uint32)))
def tri(M):
    q=M.to_mesh();return trimesh.Trimesh(q.vert_properties[:,:3],q.tri_verts,process=False)
def toro(P):return P
# ---------- A: base comune con modanature
def base(R,z=0.0,h=1.0):
    return [(0,0,1),(R*.97,0,1),(R,.012),(R,.040),(R*.965,.055,1),(R*.90,.062,1),(R*.925,.078),(R*.93,.105),(R*.86,.135),(R*.72,.155,1),(R*.655,.160,1),(R*.675,.170),(R*.65,.182,1)]
A={}
A['k']=base(.295)+[(.165,.200),(.128,.27),(.106,.36),(.102,.44),(.115,.492,1),(.168,.500,1),(.180,.512),(.168,.526,1),(.120,.532,1),(.150,.542),(.156,.553),(.148,.564,1),(.108,.570,1),(.112,.60),(.140,.67),(.162,.725),(.166,.742,1),(.150,.762),(.090,.785),(.036,.795,1),(.030,.800,1),(.040,.812),(.030,.826),(0,.830,1)]
A['q']=base(.285)+[(.155,.200),(.118,.27),(.098,.35),(.095,.42),(.108,.462,1),(.160,.470,1),(.171,.482),(.160,.495,1),(.112,.500,1),(.140,.510),(.146,.520),(.138,.531,1),(.098,.537,1),(.104,.57),(.132,.63),(.170,.700),(.176,.712,1),(.160,.706,1),(.125,.690),(.060,.722),(.030,.738,1),(0,.739,1)]
A['r']=base(.27)+[(.172,.200),(.150,.27),(.140,.34),(.142,.40),(.152,.428,1),(.186,.436,1),(.196,.448),(.186,.461,1),(.170,.468,1),(.182,.490),(.194,.520,1),(.196,.620,1),(.150,.620,1),(.146,.560,1),(0,.555,1)]
# la mitra è alta, larga e a punta, e non ha il taglio: porta la croce (incidi.py, tre_d.py), così non si confonde col pedone
A['b']=base(.258)+[(.142,.197),(.104,.246),(.084,.296),(.080,.338),(.092,.364,1),(.148,.372,1),(.160,.384),(.148,.397,1),(.096,.402,1),(.124,.412),(.130,.422),(.122,.432,1),(.084,.438,1),(.120,.466),(.150,.516),(.153,.564),(.134,.632),(.094,.698),(.050,.752),(.029,.773,1),(.026,.778,1),(.042,.799),(.036,.823),(0,.833,1)]
A['p']=base(.225)+[(.118,.198),(.082,.24),(.066,.29),(.070,.325,1),(.118,.333,1),(.127,.343),(.118,.354,1),(.060,.360,1),(.088,.382),(.108,.425),(.110,.452),(.094,.505),(.058,.542),(0,.556,1)]
A['n0']=base(.262)+[(.168,.186,1),(.19,.192),(.185,.204,1),(0,.206,1)]
CAV=[(.165,.205,1),(.170,.262),(.128,.330),(.060,.395),(.020,.455),(.012,.492,1),(.060,.474),(.120,.442),(.170,.420),(.212,.414),(.240,.436),(.250,.474),(.238,.520),(.196,.572),(.150,.640),(.112,.700),(.088,.742,1),(.072,.800,1),(.030,.756),(.012,.752,1),(-.050,.742),(-.118,.700),(-.168,.628),(-.196,.535),(-.200,.430),(-.186,.330),(-.176,.255),(-.178,.205,1)]
def campo(P,L=.42,n=900):
    # distanza con segno dal contorno, su una griglia x in [-L,L], z in [0,2L]
    im=Image.new('L',(n*2,n*2));q=[((x+L)/(2*L)*2*n,(1-z/(2*L))*2*n) for x,z in P];ImageDraw.Draw(im).polygon(q,fill=255);a=np.array(im.resize((n,n),Image.BOX))/255.;g=edt(a>.5)-edt(a<=.5);return g*(2*L/n),L,n
def cavallo_classico():
    P=curva(CAV,16,True);d,L,n=campo(P);xs=(np.arange(n)+.5)/n*2*L-L;zs=(1-(np.arange(n)+.5)/n)*2*L;X,Z=np.meshgrid(xs,zs)
    G=lambda x,z,s,t=None:np.exp(-((X-x)**2/(2*s*s)+(Z-z)**2/(2*(t or s)**2)))
    u=np.clip(d/.155,0,1);t=.128*np.sqrt(np.clip(1-(1-u)**2,0,1))
    # il collo e' piu' pieno in basso, il muso piu' stretto
    t*=np.clip(1.16-.55*np.clip((X-.02)/.22,0,1)*np.clip((Z-.36)/.1,0,1)-.10*np.clip((Z-.55)/.2,0,1),.4,1.3)
    t+=d.clip(0,.03)/.03*(.034*G(.052,.555,.052)+.016*G(.200,.470,.026)+.012*G(.135,.60,.03,.02)-.020*G(.112,.632,.016,.011)-.012*G(.115,.520,.030,.018)-.018*G(.218,.488,.010,.008))
    # criniera: ciocche che seguono il dorso
    bx,bz=-.02,.46;ang=np.arctan2(Z-bz,X-bx);r=np.hypot(X-bx,(Z-bz)*.80);m=np.clip((r-.112)/.022,0,1)*np.clip((.02-X)/.03,0,1)*np.clip((Z-.27)/.05,0,1);cio=.5+.5*np.cos(ang*21+r*34)
    t+=m*d.clip(0,.02)/.02*(.020+.017*(cio-.55))
    # bocca e orecchio
    bo=np.abs(Z-(.447+.16*(X-.17)))<.0042;t-=.016*sfuma((bo&(X>.166)&(X<.262)).astype(float),1.6);t+=.018*G(.066,.765,.012,.026)
    # occhio
    t+=.020*G(.112,.632,.0085)
    t=sfuma(np.where(d>0,t,0),1.1);t=np.where(d>0,t,0)
    return d,t,X,Z,L,n
def rilievo(d,t,X,Z,passo=2):
    s=slice(None,None,passo);t=t[s,s];X=X[s,s];Z=Z[s,s];d=d[s,s];M=d>-.0035;t=np.where(d>0,t,0);id=-np.ones(M.shape,int);id[M]=np.arange(M.sum());V=np.c_[-X[M],-t[M],Z[M]];q=M[:-1,:-1]&M[1:,:-1]&M[:-1,1:]&M[1:,1:];a,b,c,e=id[:-1,:-1][q],id[1:,:-1][q],id[:-1,1:][q],id[1:,1:][q];F=np.r_[np.c_[a,c,b],np.c_[c,e,b]]
    W=V.copy();W[:,1]*=-1;k=len(V);m=trimesh.Trimesh(np.r_[V,W],np.r_[F,F[:,::-1]+k],process=False);return m
def fai_A():
    for k in 'kqrbpn':
        pr=curva(A['n0' if k=='n' else k],10);np.save(f'mesh/A-{k}-prof.npy',pr);m=tornio(pr)
        if k=='k':
            s=[]
            pol=[(-.020,.822),(-.013,.862),(-.060,.850),(-.060,.902),(-.013,.890),(-.024,.945),(.024,.945),(.013,.890),(.060,.902),(.060,.850),(.013,.862),(.020,.822)]
            from shapely.geometry import Polygon
            c=trimesh.creation.extrude_polygon(Polygon(pol),.040);v=c.vertices.copy();c.vertices=np.c_[v[:,0],v[:,2]-.02,v[:,1]];m=trimesh.util.concatenate([m,c])
        if k=='q':
            # la corona: il bordo ondeggia, una pallina al centro
            v=m.vertices.copy();r=np.hypot(v[:,0],v[:,1]);a=np.arctan2(v[:,1],v[:,0]);w=np.clip((v[:,2]-.63)/.08,0,1)*np.clip((r-.125)/.03,0,1);v[:,2]+=w*(.030*np.abs(np.cos(4*a+np.pi/8))**1.4-.004);m.vertices=v
            b=trimesh.creation.icosphere(4,.040);b.apply_translation([0,0,.775]);m=trimesh.util.concatenate([m,b])
        if k=='r':
            M=man(m)
            for i in range(3):M-=m3.Manifold.cube([.6,.062,.10],True).translate([0,0,.622]).rotate([0,0,i*60+30])
            m=tri(M)
        if k=='n':
            d,t,X,Z,L,n=cavallo_classico();np.save('mesh/A-n-t.npy',t.astype('f4'));h=rilievo(d,t,X,Z,2);m=trimesh.util.concatenate([m,h])
        m.export(f'mesh/A-{k}.ply');print('A',k,len(m.faces),np.round(m.bounds[1],3))
if __name__=='__main__':fai_A()
