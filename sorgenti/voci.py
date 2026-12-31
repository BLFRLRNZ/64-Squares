# Rifà i pezzi delle voci partendo dal modello originale: Libra-TTS di Ekam Brar (Apache 2.0), huggingface.co/Ekam/Libra-TTS,
# versione a29b9e64155bffd08966f180502ca412cb358c92. Servono quattro file nella stessa cartella: config.json, tokenizer.json,
# model.safetensors e codec.safetensors.
#   python3 sorgenti/voci.py CARTELLA            rifà voce/pezzi e controlla che siano identici a quelli dell'indice
# Che cosa cambia rispetto all'originale: i pesi scendono a 8 bit, con una scala per ogni uscita scelta per l'errore più piccolo
# (a 16 bit gli elenchi dei codici), e del testo restano solo i gettoni che servono all'italiano e all'inglese (voce/testi.json).
# L'ordine dei pesi è quello che si aspetta il motore, voce/motore.wasm.
import json,struct,sys,os,zlib,hashlib,numpy as np
D=sys.argv[1].rstrip('/')+'/';VOCE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','voce')+'/'
def apri(p):
    f=open(p,'rb');n=struct.unpack('<Q',f.read(8))[0];h=json.loads(f.read(n));h.pop('__metadata__',None);m=np.memmap(p,dtype=np.uint8,mode='r',offset=8+n)
    def g(k):
        v=h[k];a,b=v['data_offsets'];r=m[a:b].tobytes()
        x=(np.frombuffer(r,'<u2').astype(np.uint32)<<16).view(np.float32) if v['dtype']=='BF16' else np.frombuffer(r,'<f2').astype(np.float32) if v['dtype']=='F16' else np.frombuffer(r,'<f4').copy()
        return x.reshape(v['shape'])
    return g
cfg=json.load(open(D+'config.json'));T,C=cfg['tokens'],cfg['codec_ids']
RIGHE=[C['pad'],C['bos'],C['think'],C['think_bos'],C['think_eos'],cfg['languages']['it']['id'],cfg['languages']['en']['id']]+[v['id'] for v in cfg['voices']]
def quant(a):
    a=np.ascontiguousarray(a,np.float32);m=np.abs(a).max(1,keepdims=True)+1e-20;be=None
    for f in(1,.94,.88,.82,.76,.7,.64,.58,.52,.46):
        s=m*f/127;z=np.clip(np.rint(a/s),-127,127);e=((z*s-a)**2).sum(1,keepdims=True)
        if be is None:be,bz,bs=e,z,s
        else:k=e<be;be=np.where(k,e,be);bz=np.where(k,z,bz);bs=np.where(k,s,bs)
    return bs[:,0].astype(np.float32),bz.astype(np.int8)
class Uscita:
    def __init__(s):s.b=bytearray();s.i=[]
    def metti(s,a):s.b+=b'\0'*(-len(s.b)%16);s.i.append(len(s.b));s.b+=np.ascontiguousarray(a).tobytes()
    def f(s,x):s.metti(np.ascontiguousarray(x,np.float32))
    def q(s,a,b=None):
        for x in quant(a):s.metti(x)
        if b is not None:s.f(b)
    def h(s,a):k=np.abs(a).max(1)/32767+1e-20;s.f(k);s.metti(np.clip(np.rint(a/k[:,None]),-32767,32767).astype(np.int16))
def gettoni():
    voc=json.load(open(D+'tokenizer.json'))['model']['vocab'];sim=json.load(open(VOCE+'testi.json'))['sim'];return[T[k] for k in('tts_pad','tts_bos','tts_eos','im_start','im_end','user','assistant','newline')]+[voc[s] for s in sim[8:]]
def suoni():
    g=apri(D+'model.safetensors');U=Uscita()
    for nome,L in(('talker',14),('predictor',5)):
        for l in range(L):
            P=f'{nome}.{l}.';st=lambda *k:np.concatenate([g(P+x+'.V') for x in k])
            for k in('ln1','ln2','qn','kn'):U.f(g(P+k))
            U.q(st('q','k','v'))
            for k in'qkv':U.q(g(P+k+'.U'))
            U.q(g(P+'o.V'));U.q(g(P+'o.U'));U.q(st('gate','up'));U.q(g(P+'gate.U'));U.q(g(P+'up.U'));U.q(g(P+'down.V'));U.q(g(P+'down.U'))
        U.f(g(nome+'.norm'))
    U.q(g('text_emb.A')[gettoni()]);U.q(g('text_emb.B').T);U.q(g('fc1.W'),g('fc1.b'));U.q(g('fc2.W'),g('fc2.b'))
    ce=g('codec_emb.W');U.h(ce[list(range(2048))+RIGHE]);U.q(g('codec_head.W')[list(range(2048))+[C['eos']]])
    pw,pb=g('pred_proj.W'),g('pred_proj.b');U.q(pw,pb);U.h(ce[:2048]@pw.T+pb);U.q(np.concatenate([g(f'pred_emb.{i}.A') for i in range(15)]));U.q(np.concatenate([g(f'pred_emb.{i}.B') for i in range(15)]).T)
    for i in range(15):U.q(pw@g(f'pred_emb.{i}.B').T,pb)
    for i in range(15):U.q(g(f'pred_head.{i}.V'));U.q(g(f'pred_head.{i}.U'))
    return U
def audio():
    g=apri(D+'codec.safetensors');U=Uscita();H='head.';q=U.q;sn=lambda p:(U.f(g(p+'.a')),U.f(g(p+'.ib')))
    q(g(H+'cb_first'));q(g(H+'cb_rest'));q(g(H+'proj_first').T);q(g(H+'proj_rest').T);q(g(H+'pre_conv.w').reshape(1024,-1),g(H+'pre_conv.b'));q(g(H+'tr.in_w').T,g(H+'tr.in_b'))
    for l in range(8):
        P=f'{H}tr.layers.{l}.'
        for k in('ln1','ln2','ls1','ls2'):U.f(g(P+k))
        for k in('wqkv','wo','wgu','wd'):q(g(P+k).T)
    U.f(g(H+'tr.norm'));q(g(H+'tr.out_w').T,g(H+'tr.out_b'))
    for u in range(2):
        P=f'{H}up.{u}.';q(g(P+'tw').T,g(P+'tb'))
        for k in('dw_w','dw_b','ln_w','ln_b'):U.f(g(P+k))
        q(g(P+'w1').T,g(P+'b1'));q(g(P+'w2').T,g(P+'b2'));U.f(g(P+'gamma'))
    q(g(H+'conv0.w').reshape(1536,-1),g(H+'conv0.b'))
    for b in range(4):
        P=f'body.blocks.{b}.';sn(P+'snake');q(np.concatenate([g(P+'tw_a'),g(P+'tw_b')]).T,g(P+'tb'))
        for r in range(3):R=f'{P}res.{r}.';sn(R+'s1');w=g(R+'c1.w');q(w.reshape(-1,w.shape[2]).T,g(R+'c1.b'));sn(R+'s2');q(g(R+'w2').T,g(R+'b2'))
    sn('body.snake_out');U.f(g('body.conv_out.w').T);U.f(g('body.conv_out.b'));return U
I=json.load(open(VOCE+'indice.json'));os.makedirs(VOCE+'pezzi',exist_ok=True);bene=0
for nome,fai in(('audio',audio),('suoni',suoni)):
    U=fai();assert len(U.b)==I[nome]['peso'] and U.i==I[nome]['indice'],nome+': l’indice non torna';o=0
    for p in I[nome]['pezzi']:
        x=bytes(U.b[o:o+p['byte']]);o+=p['byte'];c=zlib.compressobj(6,zlib.DEFLATED,-15,9,zlib.Z_HUFFMAN_ONLY);y=c.compress(x)+c.flush();bene+=hashlib.sha256(y).hexdigest()==p['sha'];open(VOCE+p['u'],'wb').write(y)
print(bene,'pezzi identici su',sum(len(I[n]['pezzi']) for n in('suoni','audio')))
