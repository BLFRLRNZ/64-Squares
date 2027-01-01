# le sagome eleganti: Bodoni e Déco. Escono in f/, quadrate da 360.   python3 eleganti.py [b] [e]
# un profilo si scrive per metà e si specchia; il contorno gira intorno a tutte le forme insieme, e sopra vanno i tagli di luce
import re,io,sys,os,math
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
def sim(d):
    # metà destra, dal centro in alto al centro in basso: la sinistra è la stessa, allo specchio
    T=re.findall(r'[MLC]|-?\d*\.?\d+',d);i=0;cur=None;S=[];cmd=None
    def pt():
        nonlocal i
        x,y=float(T[i]),float(T[i+1]);i+=2;return(x,y)
    while i<len(T):
        if T[i] in'MLC':cmd=T[i];i+=1
        if cmd=='M':cur=ini=pt();cmd='L'
        elif cmd=='L':b=pt();S.append(('L',cur,b));cur=b
        else:a,b,c=pt(),pt(),pt();S.append(('C',cur,a,b,c));cur=c
    f=lambda p:f'{p[0]:.2f} {p[1]:.2f}';m=lambda p:(100-p[0],p[1]);r='M'+f(ini)
    for s in S:r+=s[0]+' '.join(f(p) for p in s[2:])
    if abs(cur[0]-50)>1e-6:r+='L'+f(m(cur))
    for s in S[::-1]:r+=s[0]+' '.join(f(m(p)) for p in s[1:-1][::-1])
    return r+'Z'
class Pezzo:
    def __init__(s):s.P=[];s.O=[]
    def p(s,d,due=0):s.P.append(('p',d,0,due))            # forma piena
    def m(s,d):s.p(sim(d))                                # forma piena, metà e specchio
    def c(s,x,y,r,due=0):s.P.append(('c',(x,y,r),0,due))
    def t(s,d,l,due=0):s.P.append(('s',d,l,due))          # tratto pieno
    def l(s,d,g=1.2,due=0,cap='round'):s.O.append(('l',d,g,due,cap))   # taglio di luce
    def o(s,x,y,r,due=0):s.O.append(('o',(x,y,r),0,due,''))
    def f(s,d,due=0):s.O.append(('f',d,0,due,''))
    def fm(s,d):s.f(sim(d))
    def svg(s,F,B,w,D=None):
        D=D or B;sp=lambda g:g+f'<g transform="matrix(-1 0 0 1 100 0)">{g}</g>'
        def strato(col,piu):
            r=''
            for t_,d,lar,due in s.P:
                if t_=='p':g=f'<path d="{d}" fill="{col}"'+(f' stroke="{col}" stroke-width="{piu*2}" stroke-linejoin="round"' if piu else '')+'/>'
                elif t_=='c':g=f'<circle cx="{d[0]}" cy="{d[1]}" r="{d[2]+piu}" fill="{col}"/>'
                else:g=f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{lar+piu*2}" stroke-linecap="round" stroke-linejoin="round"/>'
                r+=sp(g) if due else g
            return r
        r=strato(B,w)+strato(F,0)
        for t_,d,g_,due,cap in s.O:
            g=f'<path d="{d}" fill="none" stroke="{D}" stroke-width="{g_}" stroke-linecap="{cap}" stroke-linejoin="round"/>' if t_=='l' else f'<circle cx="{d[0]}" cy="{d[1]}" r="{d[2]}" fill="{D}"/>' if t_=='o' else f'<path d="{d}" fill="{D}"/>'
            r+=sp(g) if due else g
        return r
def rendi(stili,lato=720):
    # stili: nome -> (funzione del pezzo, colori bianco, colori nero). Torna {nome:{'wk':Image,…}}
    R={}
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':lato,'height':lato})
        for n,(f,cb,cn) in stili.items():
            R[n]={}
            for k in 'kqrbnp':
                z=f(k)
                for c,col in(('w',cb),('b',cn)):
                    g.set_content(f'<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="{lato}" height="{lato}">{z.svg(*col)}</svg></body>');R[n][c+k]=Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
        b.close()
    return R
def riduci(im,n):
    a=np.array(im).astype('f4');a[...,:3]*=a[...,3:]/255;q=[np.array(Image.fromarray(a[...,i]).resize((n,n),Image.LANCZOS)) for i in range(4)];A=np.clip(q[3],0,255)
    return Image.fromarray(np.stack([np.clip(q[i]/np.maximum(A/255,1e-3),0,255) for i in range(3)]+[A],-1).astype('uint8'),'RGBA')
# ---------- Bodoni: pieni e sottili. Una base sottile come un filo, gambi snelli, forme piene in cima
def bodoni(k):
    z=Pezzo()
    def piede(w,s,y0):z.m(f'M50 {y0-.7} L{50+s} {y0-.7} C{50+s+.6} {y0+13} {50+w-13} 86.2 {50+w-4} 87.6 L{50+w-4} 88.4 L50 88.4');z.p(f'M{50-w} 87.6H{50+w}V89.800H{50-w}Z')
    def filo(y,w,h=1.7):z.p(f'M{50-w} {y}H{50+w}V{y+h}H{50-w}Z');z.p(f'M{50-3.6} {y-1}H{50+3.6}V{y+h+.4}H{50-3.6}Z');z.l(f'M{50-w+.3} {y-.1}H{50+w-.3}',.95,cap='butt')
    if k=='p':
        z.c(50,42,10.6);filo(55.4,11.5);piede(22,4.4,57)
    if k=='r':
        z.m('M50 30 L50 22.5 L54.800 22.5 L54.800 30 L59 30 L59 22.5 L68.400 22.5 L68.400 33 C68.400 40.500 60.400 42.500 58.800 49 L50 49');filo(48.6,13.5);z.m('M50 49.900 L58.300 49.900 C57.800 61 58 70.500 60.400 76.500 C63.200 83 68.400 86.400 73 87.600 L73 88.400 L50 88.400');z.p('M24 87.600H76V89.800H24Z')
    if k=='b':
        z.m('M50 15.800 C57.500 23 67 36 66 47 C65.300 54 59.500 57 56 59.600 L50 59.600');z.c(50,12.6,2.7);filo(60.2,13);piede(25,4.8,62)
        z.l('M50 28V51',3,cap='butt');z.l('M42 36.500H58',1.5,cap='butt');z.l('M46.800 27.700H53.200',1.3,cap='butt');z.l('M46.800 51.200H53.200',1.3,cap='butt');z.l('M41.900 33.600V39.400',1.3,1,cap='butt')
    if k=='q':
        z.m('M50 41.500 L50 19 C50.700 28 52 35.500 55 40.500 C59.500 36.500 62.300 29.500 63.600 22.500 C63 31.500 64.200 38.500 66.500 43.500 C70.500 40.500 74 35 76.500 29.500 C74 42 66.500 50.500 60.500 58.400 L50 58.400')
        z.c(50,16.4,3);z.c(64,19.8,2.6,1);z.c(77.6,27,2.6,1);filo(59,14);piede(27,5,60.8)
    if k=='k':
        z.m('M50 37.500 C53.500 25.500 75.500 22.500 76.200 37.500 C76.600 46.500 65.500 52 61 58.400 L50 58.400');filo(59,14);piede(27,5,60.8)
        # croce patente: bracci sottili al centro e larghi in punta
        z.p('M48.900 18.400C48.600 14 48 11 46.600 8H53.400C52 11 51.400 14 51.100 18.400C55 18.100 57.800 17.500 60.400 16.200V22.800C57.800 21.500 55 20.900 51.100 20.600C51.400 27 51.800 32 52.600 38H47.400C48.200 32 48.600 27 48.900 20.600C45 20.900 42.200 21.500 39.600 22.800V16.200C42.200 17.500 45 18.100 48.900 18.400Z')
        z.l('M52.600 40.500C56.500 32.500 69.800 31 70.200 38.800C70.400 44.500 63 48.600 58.600 53.600',1.2,1)
    if k=='n':
        z.p('M47.400 7.600C49.300 11.200 50.500 14.800 50.900 18.300C65.400 19.200 76.600 32.400 76.600 52.500C76.600 66 73 76.400 69 82.600C71 86 73.200 87.200 75.500 87.800V88.400H27V87.800C30.600 86.800 33.300 83.800 34.600 79.500C37.400 69.600 49.200 63 50.500 50.600C47.900 53.200 43.800 53.900 39.800 53C36.400 52.300 34.100 54 32.100 56.400C30.300 58.600 27.400 59.600 24.900 58.100C22.700 56.700 21.300 54.500 21.100 52.300C20.800 49.600 22.300 47.400 23.800 45.100C27.200 40 31.600 33.400 36.300 27C39.300 23 43.800 20.900 45.100 17.700C46.200 14.800 46.600 11.200 47.400 7.600Z')
        z.p('M23.500 87.600H76.500V89.800H23.500Z')
        z.f('M53 22.800C64 25.600 72.300 38 72.300 54C72.300 65.800 69.200 75.400 65 83C67.900 74.200 69.300 64.700 68.900 54.600C68.300 40.700 62.600 29.400 53 22.800Z');z.f('M37.300 33.400C39.500 31.300 42.700 31 44.900 32.400C43.200 34.900 39.900 35.600 37.300 33.400Z');z.l('M25.300 48.600C26 47.500 27.200 47.100 28.300 47.500',1.1);z.l('M22.700 53.900C25.300 54 27.600 53.100 29.400 51.300',1)
    return z
# ---------- Déco: gradini, scanalature e ventagli, con le righe d'oro
def deco(k):
    z=Pezzo()
    def rett(a,y0,y1):z.p(f'M{50-a} {y0}H{50+a}V{y1}H{50-a}Z')
    def piede(a,b,c,y=80):
        rett(a,87,90.2);rett(b,83.6,87.3);rett(c,y,83.9);z.l(f'M{50-b} 87H{50+b}',1,cap='butt');z.l(f'M{50-c} 83.6H{50+c}',1,cap='butt')
    def fusto(a,y0,b,y1,n):
        z.m(f'M50 {y0} L{50+a} {y0} L{50+b} {y1+.3} L50 {y1+.3}')
        for i in range(-n,n+1):
            u=i/(n+1)*1.08;z.l(f'M{50+u*a:.2f} {y0+3}L{50+u*b:.2f} {y1-1.6}',1,cap='butt')
    if k=='p':z.c(50,43.5,10.2);rett(11.5,54,57);z.l('M38.500 54H61.500',1,cap='butt');fusto(6.5,57,12.5,80,1);piede(22.5,18.5,15)
    if k=='r':
        z.m('M50 21.500 L55.500 21.500 L55.500 27.500 L60.500 27.500 L60.500 24.500 L69.500 24.500 L69.500 40 L65.500 40 L65.500 44 L50 44');z.l('M30.500 36.400H69.500',1,cap='butt');z.l('M34.500 40.200H65.500',1,cap='butt');fusto(12,43.7,14,80,2);piede(26,21.5,17.5)
    if k=='b':
        z.m('M50 14.500 C59 23 67 34 66.200 46 C66 50 64.500 53 62 56 L50 56');z.c(50,11.8,2.1);rett(13,55.7,58.7);z.l('M37 55.900H63',1,cap='butt');fusto(7.5,58.5,14.5,80,1);piede(25,20.5,16.5)
        z.l('M50 20.800C43 28 37.600 37 38 46C38.100 48.400 38.800 50.600 40 52.600M50 20.800C57 28 62.400 37 62 46C61.900 48.400 61.200 50.600 60 52.600',1);z.l('M50 29.500V51',2,cap='butt');z.l('M43.800 37.500H56.200',2,cap='butt')
    if k=='q':
        cx,cy,R1,R2=50,60,40,32.5;A=[90+d for d in(-57,-38,-19,0,19,38,57)];P=[(cx+R1*math.cos(math.radians(a)),cy-R1*math.sin(math.radians(a))) for a in A];V=[(cx+R2*math.cos(math.radians((a+b)/2)),cy-R2*math.sin(math.radians((a+b)/2))) for a,b in zip(A,A[1:])]
        d=f'M57.500 56L{P[0][0]:.2f} {P[0][1]:.2f}'
        for v,q in zip(V,P[1:]):d+=f'L{v[0]:.2f} {v[1]:.2f}L{q[0]:.2f} {q[1]:.2f}'
        z.p(d+'L42.500 56Z');[z.c(x,y,1.9) for x,y in P];[z.l(f'M{50+(x-50)*.20:.2f} {cy-(cy-y)*.22:.2f}L{50+(x-50)*.84:.2f} {cy-(cy-y)*.84:.2f}',1,cap='butt') for x,y in P[1:-1]]
        rett(12,55.7,58.7);z.l('M38 55.900H62',1,cap='butt');fusto(7.5,58.5,15.5,80,1);piede(27,22.5,18.5)
    if k=='k':
        z.m('M50 23.500 L56.500 23.500 L56.500 27 L64 27 L64 30.500 L72 30.500 L59.500 56 L50 56');z.p('M48.300 6.500H51.700V11.300H57.500V14.700H51.700V24H48.300V14.700H42.500V11.300H48.300Z')
        for a,b,y in((0,0,27),(2.6,5.2,27.5),(5,11.4,31),(7.2,17,34)):z.l(f'M{50+a} 53L{50+b} {y}',1,1 if a else 0,cap='butt')
        rett(12,55.7,58.7);z.l('M38 55.900H62',1,cap='butt');fusto(7.5,58.5,15.5,80,1);piede(27,22.5,18.5)
    if k=='n':
        z.p('M48.200 7.800L51.400 18.600C66.400 20.800 75.600 35 75.600 53.600C75.600 64 73.600 73 70.200 80.500H33.500C34.600 68.500 48.600 63 50.600 50.200L45.600 53.400L37 53.400L31.200 58.600L24.400 58.200L20.800 51.600L23.800 44.800L40 23.800L44.600 19.600Z');piede(26,22,18.5 if 0 else 20)
        for i,r in enumerate((4.2,8.4,12.6)):z.l(f'M{53.5+i*.6} {24.6+i*4.6}C{65-i*2.6} {27.5+i*4.4} {75.5-r} {39+i*3} {75.5-r} {54+i*.6}C{75.5-r} {63} {73.700-r} {71} {70.700-r} {78}',1,cap='butt')
        z.f('M37 34.600L40.800 31.400L45.200 31.600L41.400 34.800Z');z.l('M22.600 54.200L29 52.400',1,cap='butt')
    return z
INK='#1a1617'
# lettera dei file: disegno, colori dei bianchi (pieno, contorno, spessore, righe) e dei neri
STILI={'b':(bodoni,('#ffffff',INK,1.7),(INK,'#f4ead9',1.1)),'e':(deco,('#fffcf5',INK,1.6,'#8d6a2c'),('#16151a','#e6c88f',1.0))}
if __name__=='__main__':
    os.makedirs('f',exist_ok=True);R=rendi({k:v for k,v in STILI.items() if k in(sys.argv[1:] or STILI)})
    for s in R:
        for n,im in R[s].items():riduci(im,360).save(f'f/{s}-{n}.webp',quality=92,method=6)
    print('ok')
