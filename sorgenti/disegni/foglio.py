# un foglio con tutti i pezzi di uno stile sulle case chiare e scure, grandi e a grandezza vera.   python3 foglio.py m /tmp/x.png [cartella]
import sys
from PIL import Image
s,out=sys.argv[1],sys.argv[2];D=sys.argv[3] if len(sys.argv)>3 else 'f/';CO=sys.argv[4].split(',') if len(sys.argv)>4 else ['#c9d2d6','#56666f']
L=230;z=Image.new('RGB',(L*12,L*2+150),'#3a3e43')
for r in(0,1):
    for i in range(12):
        c='wb'[i>=6];k='kqrbnp'[i%6];z.paste(CO[(i+r)%2],(i*L,r*L,(i+1)*L,(r+1)*L));im=Image.open(f'{D}{s}-{c}{k}.webp').convert('RGBA')
        if im.size[0]==im.size[1]:im=im.resize((L,L),Image.LANCZOS);z.paste(im,(i*L,r*L),im)
        else:w=round(L*.86);h=round(w*im.size[1]/im.size[0]);im=im.resize((w,h),Image.LANCZOS);z.paste(im,(i*L+round(L*.07),r*L+L-h-round(L*.035)),im)
for i in range(24):
    c='wb'[(i//6)%2];k='kqrbnp'[i%6];q=49;x=20+i*q+(i//12)*40;j=(i//12)
    z.paste(CO[(i+j)%2],(x,L*2+50,x+q,L*2+50+q));im=Image.open(f'{D}{s}-{c}{k}.webp').convert('RGBA')
    if im.size[0]==im.size[1]:im=im.resize((q,q),Image.LANCZOS);z.paste(im,(x,L*2+50),im)
    else:im=im.resize((42,round(42*im.size[1]/im.size[0])),Image.LANCZOS);z.paste(im,(x+3,L*2+50+q-im.size[1]-2),im)
z.save(out);print(z.size)
