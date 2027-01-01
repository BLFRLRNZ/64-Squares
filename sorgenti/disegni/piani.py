# i pezzi disegnati piatti: geometrici, neon, sagome con le grazie, pixel. Escono in f/ come gli altri, quadrati da 360.   python3 piani.py g n o x
import sys,os,io,base64
from PIL import Image
import numpy as np
from playwright.sync_api import sync_playwright
OUT='f/';os.makedirs(OUT,exist_ok=True)
SVG=lambda d,defs='':f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1080" height="1080"><defs>{defs}</defs>{d}</svg>'
# ---------- geometrici: cerchi, triangoli e quadrati, con un colore solo per i segni
def geo(k,nero):
    F,B,A=('#fbf8f1','#20242c','#ef5836') if not nero else ('#20242c','#fbf8f1','#f6bb35');w=3 if not nero else 2.2
    p=lambda d,f=F:f'<path d="{d}" fill="{f}" stroke="{B}" stroke-width="{w}" stroke-linejoin="round"/>';c=lambda x,y,r,f=F:f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{B}" stroke-width="{w}"/>';n=lambda d:f'<path d="{d}" fill="{A}"/>'
    base=lambda a,b:p(f'M{a} 80H{b}V89.500H{a}Z')
    if k=='p':return p('M50 42L70 80H30Z')+base(27,73)+c(50,40,13)
    if k=='r':return p('M34 44H66V80H34Z')+p('M27 23H38V31.500H44.500V23H55.500V31.500H62V23H73V46H27Z')+base(24,76)+n('M43.500 56H56.500V69H43.500Z')
    if k=='b':return p('M41 62H59L68 80H32Z')+p('M50 13C66 27 76 47 62.500 64H37.500C24 47 34 27 50 13Z')+base(25,75)+n('M46.700 31.500H53.300V41H62V47.600H53.300V58H46.700V47.600H38V41H46.700Z')
    if k=='n':return p('M33 80C33 66 47 63 49 51L40.500 52.500L27 60.500L17.500 49.500L38 26L40 12L51 21C66 23 75.500 37 75.500 56V80Z')+base(24,79)+n('M55 27.500C65 31 70 42 70 56V74H64.500V56C64.500 44.500 61.500 36 53 32.500Z')+f'<circle cx="40.500" cy="36.500" r="3.300" fill="{A}"/>'
    if k=='q':return p('M33 62H67L73 80H27Z')+p('M20 26L36 47L50 19L64 47L80 26L70 65H30Z')+base(24,76)+c(20,24,5.2,A)+c(50,16.5,5.2,A)+c(80,24,5.2,A)
    return p('M33 62H67L73 80H27Z')+p('M46.200 6H53.800V12.500H60.500V20H53.800V34H46.200V20H39.500V12.500H46.200Z',A)+p('M25 46A25 20 0 0 1 75 46L69 65H31Z')+base(24,76)+n('M31.500 49.500H68.500V55H31.500Z')
# ---------- neon: un tubo acceso, pieno chiaro per i bianchi e scuro per i neri
TUBI=dict(p=(['M50 29.500A12 12 0 0 1 57.500 51C58 62 67 68 69 79H31C33 68 42 62 42.500 51A12 12 0 0 1 50 29.500Z'],[]),
 r=(['M30.500 24V39L37 45.500L34 79H66L63 45.500L69.500 39V24H60.500V31.500H54.500V24H45.500V31.500H39.500V24Z'],['M37 45.500H63']),
 b=(['M50 17C63 27 71.500 43 62.500 57L58 62.500C59 70 66 73 67.500 79H32.500C34 73 41 70 42 62.500L37.500 57C28.500 43 37 27 50 17Z'],['M50 32V53','M42 40H58','M48 9.500a2 2 0 1 0 4 0a2 2 0 1 0-4 0Z']),
 n=(['M34 79C34 65 51 60 49.500 47.500C44 53.500 36 52.500 30 57C25.500 60 18.500 55.500 19 49.500C21.500 41 31 31.500 37 25L39 13L48.500 21.500C66 24 75 44 72.500 79Z'],['M41.300 36V36.400','M58 31C64.500 38 66 50 65.500 66']),
 q=(['M22 28L33 58C36 66 32 72 30 79H70C68 72 64 66 67 58L78 28L62.500 46L50 20L37.500 46Z'],['M33 58H67','M19.600 20.500a2.400 2.400 0 1 0 4.800 0a2.400 2.400 0 1 0-4.800 0Z','M47.600 12.500a2.400 2.400 0 1 0 4.800 0a2.400 2.400 0 1 0-4.800 0Z','M75.600 20.500a2.400 2.400 0 1 0 4.800 0a2.400 2.400 0 1 0-4.800 0Z']),
 k=(['M50 33C55 23.500 75.500 23 75.500 39C75.500 49 66 52 66.500 60C67 68 68.500 73 70 79H30C31.500 73 33 68 33.500 60C34 52 24.500 49 24.500 39C24.500 23 45 23.500 50 33Z'],['M50 9V26','M42.500 15.500H57.500','M33.500 60H66.500']))
def neon(k,nero):
    L,F,N=('#14b8f2','#f1fbff','#0aa5e6') if not nero else ('#ff3d9e','#150b20','#ff2d93')
    for_,li=TUBI[k];tr=lambda a,s,f='none',o=1:''.join(f'<path d="{d}" fill="{f if d in for_ else "none"}" stroke="{s}" stroke-width="{a}" stroke-linejoin="round" stroke-linecap="round" opacity="{o}"/>' for d in for_+li+['M25 88H75'])
    d='<filter id="a" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.100"/></filter><filter id="b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.100"/></filter>'
    return f'<g filter="url(#a)" opacity=".85">{tr(6,N)}</g><g filter="url(#b)">{tr(5,N)}</g>'+tr(4.4,L,F)+(tr(1.5,'#ffe3f2') if nero else tr(1.3,'#c9f2ff')),d
# ---------- pixel: sedici per sedici, metà disegnata e metà allo specchio. Il contorno e le ombre vengono da soli
META=dict(p='.. .. .. .. .. ......## .....### .....### .....### ......## ....#### ......## .....### ....#### ...##### ...#####',
 r='.. .. .. ...##..# ...##..# ...##### ...##### ....#### ....#### ....#### ....#### ....#### ....#### ...##### ..###### ..######',
 b='.. .......# ......## .....### ....#### ....#### ....#### ....#### .....### ....#### ......## ......## .....### ....#### ...##### ...#####',
 q='.. .#.....# .#..#..# .##.#.## .####### ..###### ..###### ...##### ....#### ...##### .....### .....### ....#### ....#### ...##### ...#####',
 k='.......# ......## .......# ..###..# .####### .####### .####### ..###### ...##### ..###### ....#### ....#### ....#### ...##### ..###### ..######')
CAVALLO='''................
........#.......
.......###......
......######....
.....########...
....##########..
...###########..
..#############.
.##############.
.#####.########.
..###..########.
......########..
.....########...
....##########..
...############.
...############.'''.split('\n')
def pixel(k,nero):
    if k=='n':M=[r for r in CAVALLO]
    else:M=[(r.ljust(8,'.')+r.ljust(8,'.')[::-1]) for r in META[k].split(' ')]
    m=np.array([[c=='#' for c in r] for r in M]);H,W=m.shape;q=np.pad(m,1);den=m&q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:]
    if H==16:den[15]=False
    O,C,L,S,A=[tuple(int(x[i:i+2],16) for i in(1,3,5)) for x in(('#2a2738','#efece0','#ffffff','#b4b0c4','#d8543f') if not nero else ('#14121d','#4b4a62','#8583a3','#33324a','#e7b84a'))]
    I=np.zeros((16,16,4),'uint8');I[m]=(*O,255);I[den]=(*C,255)
    for y in range(16):
        xs=np.where(den[y])[0]
        if len(xs)>2:I[y,xs[0]]=(*L,255);I[y,xs[-1]]=(*S,255)
        if len(xs)>6:I[y,xs[1]]=(*L,255);I[y,xs[-2]]=(*S,255)
    def punto(L_,c):
        for x,y in L_:I[y,x]=(*c,255)
    if k=='b':punto([(7,4),(8,4),(6,5),(7,5),(8,5),(9,5),(7,6),(8,6),(7,7),(8,7)],A)
    if k=='n':punto([(6,6)],O);punto([(10,4),(11,5),(12,6),(12,7),(13,8),(13,9)],A)
    if k=='q':punto([(1,1),(14,1),(7,1),(8,1),(4,2),(11,2)],A);punto([(x,6) for x in range(3,13)],A)
    if k=='k':punto([(7,0),(8,0),(6,1),(7,1),(8,1),(9,1),(7,2),(8,2)],A);punto([(x,7) for x in range(3,13)],A)
    if k=='r':punto([(x,7) for x in range(5,11)],O);punto([(7,10),(8,10),(7,11),(8,11)],A)
    return I
def alone_(I,col,r,f):
    from scipy.ndimage import distance_transform_edt as edt
    a=I[...,3]/255.;d=edt(a<.5);h=np.clip((r-d)/2+.5,0,1)*f;c=np.array(col,float);A=a+h*(1-a);R=(I[...,:3]*a[...,None]+c*(h*(1-a))[...,None])/np.maximum(A,1e-3)[...,None];return np.dstack([R,A*255]).clip(0,255).astype('uint8')
# ---------- le sagome con le grazie: piedi a ricciolo, palline in punta, croci come lettere di un Bodoni
# ogni pezzo è un insieme di forme piene (p), cerchi (c) e tratti (s); il contorno gira intorno a tutte insieme, e sopra ci vanno gli ornamenti
def grazie(k,nero):
    F,B,w=('#ffffff','#22090f',2.5) if not nero else ('#22090f','#ffcbd6',1.5);P,O=[],[]
    sp=lambda g:g+f'<g transform="matrix(-1 0 0 1 100 0)">{g}</g>'
    p=lambda d,due=0:P.append(('p',d,0,due));c=lambda x,y,r,due=0:P.append(('c',(x,y,r),0,due));s=lambda d,l,due=0:P.append(('s',d,l,due))
    l=lambda d,g=1.5,due=0:O.append((f'<path d="{d}" fill="none" stroke="{B}" stroke-width="{g}" stroke-linecap="round" stroke-linejoin="round"/>',due));o=lambda x,y,r,due=0:O.append((f'<circle cx="{x}" cy="{y}" r="{r}" fill="{B}"/>',due));f=lambda d,due=0:O.append((f'<path d="{d}" fill="{B}"/>',due))
    def piede(a):
        p(f'M{50-a} 90V88.2C{50-a+6.5} 87.6 {50-a+9} 86 {50-a+9.5} 82H{50+a-9.5}C{50+a-9} 86 {50+a-6.5} 87.6 {50+a} 88.2V90Z');p(f'M{50-a+8} 77.2H{50+a-8}A2.9 2.9 0 0 1 {50+a-8} 83H{50-a+8}A2.9 2.9 0 0 1 {50-a+8} 77.2Z')
        s(f'M{50+a-2} 88.900C{50+a+4.2} 88.900 {50+a+5} 84 {50+a+1.4} 83.700',2.2,1);c(50+a+1.1,84.3,1.75,1);n=int((a-9)/5.2)
        for i in range(-n,n+1):o(50+i*5.2,80.1,1.15)
    def collare(y,a):
        p(f'M{50-a} {y}C{50-a*.6:.1f} {y-3.1} {50+a*.6:.1f} {y-3.1} {50+a} {y}C{50+a*.6:.1f} {y+3.1} {50-a*.6:.1f} {y+3.1} {50-a} {y}Z');c(50+a,y,1.9,1)
    def foglia(y,h):f(f'M50 {y}C{50+h*.26:.1f} {y+h*.38:.1f} {50+h*.24:.1f} {y+h*.72:.1f} 50 {y+h}C{50-h*.24:.1f} {y+h*.72:.1f} {50-h*.26:.1f} {y+h*.38:.1f} 50 {y}Z')
    if k=='p':
        p('M43 54C43.500 64 39 71 33.500 78H66.500C61 71 56.500 64 57 54Z');c(50,40,11.8);collare(54,14);piede(25);foglia(60,13);l('M43.600 37.400A7.200 7.200 0 0 1 49.200 32.900',1.6)
    elif k=='r':
        p('M37.500 50C38.200 62 37 70 33 78H67C63 70 61.800 62 62.500 50Z');p('M37 51C32.500 48.500 29.500 45 29 39.500V34H71V39.500C70.500 45 67.500 48.500 63 51Z')
        for x in(28.6,44.3,60):p(f'M{x} 36V18.500C{x+1.2} 21.700 {x+3.2} 23.800 {x+5.7} 25.800C{x+8.2} 23.800 {x+10.2} 21.700 {x+11.4} 18.500V36Z')
        collare(51.5,17);piede(29);f('M46 73V64A4 4 0 0 1 54 64V73Z');l('M32.500 39.500H67.500',1.5);[o(x,44.2,1.15) for x in(39.5,46.5,53.5,60.5)]
    elif k=='b':
        p('M43 58C43.500 67 39 72 33.500 78H66.500C61 72 56.500 67 57 58Z');p('M50 13C59 20.500 68 32 66.500 43.500C65.500 50 60.500 54 57 57H43C39.500 54 34.500 50 33.500 43.500C32 32 41 20.500 50 13Z');c(50,10.3,3);s('M57 56.500C66 57.500 72.600 53 71.400 48C70.600 44.800 66.400 45.200 67 48',2.1,1);c(67.3,47.9,1.5,1);collare(58.5,14.5);piede(27);foglia(63.5,11.5)
        l('M50 25.500V47',3);l('M41.800 34H58.200',3);l('M46.900 24.900H53.100',1.7);l('M47.200 47.600H52.800',1.7);l('M41 31V37',1.7,1);l('M39 52C45 54.400 55 54.400 61 52',1.4)
    elif k=='q':
        p('M36.500 55C42.500 62 41 70 33.500 78H66.500C59 70 57.500 62 63.500 55Z');p('M24 31.500C29 38 33 41.500 36.200 41.500C38.800 38 38.800 31 37.200 24.500C41 31.500 44 36.500 46.400 38C48.800 33.500 49.600 27 50 20C50.400 27 51.200 33.500 53.600 38C56 36.500 59 31.500 62.800 24.500C61.200 31 61.200 38 63.800 41.500C67 41.500 71 38 76 31.500L66.500 54H33.500Z');c(50,17,3.4);c(63.6,21.4,2.8,1);c(77.2,28.6,2.8,1)
        p('M33 51.800H67A3 3 0 0 1 67 57.800H33A3 3 0 0 1 33 51.800Z');s('M67.500 57C73 58.500 77 54.500 75 51.200C73.500 48.800 70.600 50.300 71.700 52.400',2,1);c(72,52.3,1.4,1);piede(29);foglia(62,13);[o(x,54.8,1.15) for x in(37,43.5,50,56.5,63)]
        f('M50 39.500C52.300 43 52.300 46.400 50 49.600C47.700 46.400 47.700 43 50 39.500Z');f('M59 42.600C61.200 44.600 61.400 47.200 60 49.600C57.700 48 57.200 45 59 42.600Z',1)
    elif k=='k':
        p('M36.500 57C42.500 63 41 70.500 33.500 78H66.500C59 70.500 57.500 63 63.500 57Z');p('M50 33C55.500 23.500 76.500 24 76.500 38.800C76.500 47 68.500 50.500 66 55.500H34C31.500 50.500 23.500 47 23.500 38.800C23.500 24 44.500 23.500 50 33Z');s('M50 8.500V30',3.6);s('M43 15.400H57',3.6);s('M46.800 7.600H53.200',2.4);s('M42.300 12.200V18.600',2.4,1);c(50,28,3)
        p('M33 53.800H67A3 3 0 0 1 67 59.800H33A3 3 0 0 1 33 53.800Z');s('M67.500 59C73 60.500 77 56.500 75 53.200C73.500 50.800 70.600 52.300 71.700 54.400',2,1);c(72,54.3,1.4,1);piede(29);foglia(63.5,11.5);[o(x,56.8,1.15) for x in(37,43.5,50,56.5,63)]
        l('M50 38.500C55 31 69.500 31 69.500 39.500C69.500 44.500 64.500 46.500 62.500 50',1.6,1);f('M50 41C52.100 44 52.100 47.600 50 50.800C47.900 47.600 47.900 44 50 41Z')
    else:
        p('M34 78C33.500 64 51 59.500 49.500 46.800C44.500 53 37 52.400 31 57C26.300 60.400 18.600 55.800 19.200 49.600C21.500 41 31.500 31.400 37.200 25L37.400 11.500C42 13.800 45.800 17 48 20.400C54.500 17.600 61.500 19.200 64.500 25C62.600 24.800 61.200 25.300 60.400 26.300C67.500 26.800 72.800 32.200 73.600 39.200C71.800 37.800 70 37.600 68.800 38.300C75 42.200 78 48.600 76.800 56.200C75.200 54.400 73.600 53.700 72 54.100C75.800 60.500 75.600 69 71.500 78Z');s('M37 75.500C30.500 74.500 27.500 69 30.500 66.400C33 64.400 36 66.800 34.200 69',2);c(33.9,68.700,1.4);piede(27.5)
        f('M37.600 34.600C39.600 32.300 43 32 45 33.400C43.400 36 40.200 36.800 37.600 34.600Z');o(23.6,49.3,1.1);l('M25.800 55C28.600 54 30.800 52.200 32 50.200',1.3);l('M52.500 25.500C58.500 29.500 61 35.500 59.500 42',1.5);l('M60.500 33C66.500 38.500 68.500 45.500 66.500 52.500',1.5);l('M57 46.500C63.500 53 65.500 62 62.500 72',1.5);l('M49.500 62C53 65.500 54 69.500 52.800 73.500',1.5);l('M33 41.500C36.500 44.300 40.500 45.300 45 44.300',1.3)
    def strato(col,sm,piu):
        r=''
        for t_,d,lar,due in P:
            if t_=='p':g=f'<path d="{d}" fill="{col}"'+(f' stroke="{col}" stroke-width="{piu*2}" stroke-linejoin="round"' if piu else '')+'/>'
            elif t_=='c':g=f'<circle cx="{d[0]}" cy="{d[1]}" r="{d[2]+piu}" fill="{col}"/>'
            else:g=f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{lar+piu*2}" stroke-linecap="round" stroke-linejoin="round"/>'
            r+=sp(g) if due else g
        return r
    return strato(B,0,w)+strato(F,0,0)+''.join(sp(g) if due else g for g,due in O)
if __name__=='__main__':
    che=sys.argv[1:] or ['g','n','o','x']
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1080})
        for s,f in(('g',geo),('n',neon),('o',grazie)):
            if s not in che:continue
            for c in 'wb':
                for k in 'kqrbnp':
                    d=f(k,c=='b');d=SVG(*d) if isinstance(d,tuple) else SVG(d);g.set_content(f'<body style="margin:0;background:transparent">{d}</body>');I=Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA');a=np.array(I).astype('f4');a[...,:3]*=a[...,3:]/255
                    q=[np.array(Image.fromarray(a[...,i]).resize((360,360),Image.LANCZOS)) for i in range(4)];A=np.clip(q[3],0,255);o=np.stack([np.clip(q[i]/np.maximum(A/255,1e-3),0,255) for i in range(3)]+[A],-1).astype('uint8');Image.fromarray(o,'RGBA').save(f'{OUT}{s}-{c}{k}.webp',quality=90,method=6)
        b.close()
    if 'x' in che:
        for c in 'wb':
            for k in 'kqrbnp':
                I=pixel(k,c=='b');z=20;B=np.kron(I,np.ones((z,z,1),'uint8'));T=np.zeros((360,360,4),'uint8');T[18:338,20:340]=B;T=alone_(T,(255,255,255) if c=='b' else (20,18,30),5 if c=='b' else 0.01,.55 if c=='b' else 0);Image.fromarray(T,'RGBA').save(f'{OUT}x-{c}{k}.webp',quality=92,method=6)
    print('ok')
