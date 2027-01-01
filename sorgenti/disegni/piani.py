# i pezzi disegnati piatti: geometrici, neon, pixel. Escono in f/ come gli altri, quadrati da 360.   python3 piani.py g n x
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
if __name__=='__main__':
    che=sys.argv[1:] or ['g','n','x']
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1080,'height':1080})
        for s,f in(('g',geo),('n',neon)):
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
