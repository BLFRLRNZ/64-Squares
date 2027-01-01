# T = pezzi torniti e smussati, come usciti da una macchina utensile
import sys;from luce import *
from forme import *
import trimesh
T_={}
def bT(R):return [(0,0),(R-.010,0),(R,.010),(R,.060),(R-.010,.070),(R*.80,.070),(R*.80,.078),(R*.86,.078),(R*.86,.112),(R*.86-.008,.120)]
T_['p']=bT(.235)+[(.112,.120),(.082,.318),(.082,.326),(.126,.326),(.134,.334),(.134,.356),(.126,.364),(.070,.364),(.070,.372),(0,.372)]
T_['r']=bT(.270)+[(.170,.120),(.142,.392),(.142,.400),(.196,.400),(.206,.410),(.206,.636),(.198,.644),(.150,.644),(.142,.636),(.142,.560),(0,.560)]
T_['b']=bT(.255)+[(.140,.120),(.082,.408),(.082,.416),(.140,.416),(.148,.424),(.148,.446),(.140,.454),(.088,.454),(.088,.462),(.126,.520),(.126,.545),(.030,.742),(.030,.760),(.022,.768),(0,.768)]
T_['q']=bT(.285)+[(.158,.120),(.094,.448),(.094,.456),(.160,.456),(.168,.464),(.168,.488),(.160,.496),(.104,.496),(.104,.504),(.184,.742),(.176,.750),(.150,.750),(.120,.690),(0,.690)]
T_['k']=bT(.295)+[(.166,.120),(.100,.468),(.100,.476),(.168,.476),(.176,.484),(.176,.508),(.168,.516),(.110,.516),(.110,.524),(.166,.720),(.166,.744),(.150,.760),(.040,.784),(0,.784)]
T_['n']=bT(.262)+[(.180,.120),(.180,.150),(.172,.158),(0,.158)]
def fai():
    for k in 'kqrbnp':
        pr=np.array(T_[k],float);np.save(f'mesh/T-{k}-prof.npy',curva([(a,b,1) for a,b in pr],10));m=tornio(pr,128);M=man(m)
        if k=='p':M+=m3.Manifold.sphere(.120,96).translate([0,0,.470])
        if k=='r':
            for i in(0,1):M-=m3.Manifold.cube([.6,.074,.12],True).translate([0,0,.632]).rotate([0,0,45+i*90])
        if k=='b':M-=m3.Manifold.cube([.34,.5,.020],True).rotate([0,-55,0]).translate([.150,0,.628])
        if k=='q':
            for i in range(6):M-=m3.Manifold.cylinder(.8,.052,.052,40,True).rotate([0,90,0]).translate([0,0,.766]).rotate([0,0,i*30+15])
            M+=m3.Manifold.sphere(.052,64).translate([0,0,.752]);M+=m3.Manifold.cylinder(.05,.04,.03,48).translate([0,0,.684])
        if k=='k':
            for d in([.040,.050,.190],[.150,.050,.040]):
                c=m3.Manifold.cube(d,True);M+=c.translate([0,0,.866 if d[0]<.1 else .884])
        if k=='n':
            # testa fresata: sagoma a facce piane, spigoli smussati
            P=[(.176,.150),(.186,.40),(.150,.575),(.070,.700),(-.012,.742),(-.040,.815),(-.082,.735),(-.150,.640),(-.268,.505),(-.272,.440),(-.225,.395),(-.150,.405),(-.062,.445),(-.030,.425),(-.060,.345),(-.140,.235),(-.150,.150)]
            from shapely.geometry import Polygon
            def lastra(s,h):
                g=Polygon(P).buffer(-s,join_style=2);c=trimesh.creation.extrude_polygon(g,h);v=c.vertices.copy();c.vertices=np.c_[v[:,0],-(v[:,2]-h/2),v[:,1]];c.fix_normals();return c
            H=None
            for s,h in((.026,.236),(.020,.248-.0),(.013,.236-.014),(.006,.222-.014),(0,.200)):
                q=man(lastra(s,{.026:.256,.020:.248,.013:.236,.006:.222,0:.206}[s]));H=q if H is None else H+q
            # il muso si stringe, la guancia ha un taglio
            cu=m3.Manifold.cube([.4,.3,.6],True)
            for e in(-1,1):H-=cu.rotate([0,0,e*16]).translate([-.255,e*.262,.52])
            for i in range(4):
                for e in(-1,1):H-=m3.Manifold.cube([.10,.03,.014],True).rotate([0,24+i*13,0]).translate([.168-.012*i-.02*(i==3),e*.128,.315+i*.092])
            for e in(-1,1):H-=m3.Manifold.sphere(.017,32).translate([-.108,e*.122,.612])
            M+=H
        q=tri(M);q.export(f'mesh/T-{k}.ply');print(k,len(q.faces),np.round(q.bounds[1],3))
if __name__=='__main__':fai()
