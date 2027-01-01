# la famiglia morbida: volumi arrotondati fusi tra loro
import numpy as np,trimesh
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt as edt,map_coordinates,gaussian_filter as sf
from PIL import Image,ImageDraw
from forme import curva
R=.0055;x=np.arange(-.40,.40+R,R);z=np.arange(-.03,1.06,R);X,Y,Z=np.meshgrid(x,x,z,indexing='ij');RR=np.hypot(X,Y)
def sd(P,u,v,L=.6,H=1.2,n=1200):
    im=Image.new('L',(int(2*L*n),int(H*n)));ImageDraw.Draw(im).polygon([((a+L)*n,(b+.05)*n) for a,b in P],fill=255);a=np.array(im)>127;d=(edt(~a)-edt(a))/n
    return map_coordinates(d,[((v+.05)*n).ravel(),((u+L)*n).ravel()],order=1,mode='nearest').reshape(u.shape)
def giro(P,ro=.05,mos=1):
    C=P if len(P)<5 or mos==0 else [tuple(P[0])]+[tuple(q) for q in curva([(*p,1) if i in(0,1,len(P)-3,len(P)-2) else p for i,p in enumerate(P[1:])],12)];Q=[(a,b) for a,b in C]+[(-a,b) for a,b in C[::-1]];return sd(Q,RR,Z)-ro
def unisci(a,b,k=.04):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def leva(a,b,k=.02):return -unisci(-a,b,k)
def palla(c,r):return np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2)-r
def uovo(c,r):
    q=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2);w=np.sqrt(((X-c[0])/r[0]**2)**2+((Y-c[1])/r[1]**2)**2+((Z-c[2])/r[2]**2)**2)+1e-9;return q*(q-1)/w
def caps(a,b,r):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-r
def scatola(c,h,r,ang=0):
    a=np.radians(ang);u=(X-c[0])*np.cos(a)-(Z-c[2])*np.sin(a);w=(X-c[0])*np.sin(a)+(Z-c[2])*np.cos(a);q=[np.abs(u)-h[0]+r,np.abs(Y-c[1])-h[1]+r,np.abs(w)-h[2]+r];return np.sqrt(sum(np.maximum(i,0)**2 for i in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def anello(Ra,r,zc):return np.hypot(RR-Ra,Z-zc)-r
def pezzo(k):
    if k=='p':d=unisci(giro([(0,.05),(.195,.05),(.195,.072),(.150,.150),(.105,.235),(.072,.310),(.055,.36),(0,.36)]),palla((0,0,.455),.165),.05)
    if k=='r':
        d=giro([(0,.05),(.215,.05),(.215,.075),(.178,.150),(.152,.250),(.146,.345),(.160,.405),(.200,.455),(.202,.57),(0,.57)],.045);d=leva(d,np.maximum(RR-.125,-(Z-.505)),.03)
        for a in(0,1):d=leva(d,scatola((0,0,.64),((.40,.052,.105) if a else (.052,.40,.105)),.03),.025)
    if k=='b':
        d=giro([(0,.05),(.205,.05),(.205,.072),(.150,.165),(.100,.280),(.070,.370),(.060,.42),(0,.42)]);d=unisci(d,anello(.092,.040,.432),.025)
        t=unisci(uovo((0,0,.580),(.152,.152,.158)),palla((0,0,.700),.066),.10);t=leva(t,scatola((.118,-.02,.640),(.100,.4,.0165),.012,-52),.012);d=unisci(d,t,.02);d=unisci(d,palla((0,0,.800),.043),.02)
    if k=='q':
        d=giro([(0,.05),(.222,.05),(.222,.072),(.165,.170),(.115,.300),(.088,.400),(.080,.47),(0,.47)]);d=unisci(d,anello(.115,.041,.485),.025)
        t=giro([(0,.54),(.085,.54),(.150,.680),(0,.680)],.045);t=leva(t,palla((0,0,.80),.125),.03)
        for i in range(8):a=np.pi/8+i*np.pi/4;t=unisci(t,palla((.168*np.cos(a),.168*np.sin(a),.742),.040),.03)
        d=unisci(d,t,.02);d=unisci(d,palla((0,0,.768),.066),.025)
    if k=='k':
        d=giro([(0,.05),(.232,.05),(.232,.072),(.172,.175),(.120,.310),(.093,.410),(.085,.48),(0,.48)]);d=unisci(d,anello(.122,.042,.495),.025)
        d=unisci(d,giro([(0,.55),(.092,.55),(.150,.700),(.105,.745),(0,.755)],.045),.02);d=unisci(d,unisci(caps((0,0,.80),(0,0,.935),.034),caps((-.062,0,.880),(.062,0,.880),.034),.012),.02)
    if k=='n':
        d=giro([(0,.05),(.205,.05),(.205,.085),(.150,.150),(0,.150)])
        P=curva([(.130,.12),(.172,.24),(.180,.38),(.158,.52),(.098,.640),(.010,.700),(-.075,.690),(-.150,.610),(-.215,.525),(-.245,.455),(-.225,.395),(-.165,.375),(-.100,.395),(-.045,.415),(-.022,.385),(-.050,.315),(-.105,.245),(-.135,.180),(-.130,.12)],14,True)
        s=sd(P,X,Z);T=.108+.030*np.clip((.45-Z)/.3,0,1)-.018*np.clip((-.10-X)/.12,0,1);w0=s+.075;w1=np.abs(Y)-(T-.075);t=np.minimum(np.maximum(w0,w1),0)+np.sqrt(np.maximum(w0,0)**2+np.maximum(w1,0)**2)-.090
        # criniera: una cresta morbida sul dorso; orecchie; occhio
        mP=curva([(.050,.735),(.128,.655),(.190,.535),(.212,.390),(.202,.240),(.170,.235),(.150,.400),(.110,.545),(.040,.655)],12,True);cr=sd(mP,X,Z);u0=cr+.02;u1=np.abs(Y)-.030;cr=np.minimum(np.maximum(u0,u1),0)+np.sqrt(np.maximum(u0,0)**2+np.maximum(u1,0)**2)-.026;t=unisci(t,cr,.012)
        for e in(-1,1):t=unisci(t,np.maximum(uovo((-.036,.060*e,.735),(.040,.026,.056)),-9),.026)
        for e in(-1,1):t=leva(t,palla((-.118,e*.118,.585),.024),.012);t=np.minimum(t,palla((-.116,e*.098,.585),.019))
        for e in(-1,1):t=leva(t,palla((-.268,e*.050,.470),.016),.012)
        d=unisci(d,t,.03)
    return d
if __name__=='__main__':
    for k in 'kqrbnp':
        d=sf(pezzo(k),1.5);v,f,_,_=marching_cubes(d,0,spacing=(R,R,R));v+=[x[0],x[0],z[0]];m=trimesh.Trimesh(v,f[:,::-1],process=True);m=max(m.split(only_watertight=False),key=lambda q:len(q.faces));trimesh.smoothing.filter_taubin(m,iterations=14);m.fix_normals();m.vertex_normals;m.export(f'mesh/K-{k}.ply',vertex_normal=True);print(k,len(f),np.round(m.bounds[1],3))
