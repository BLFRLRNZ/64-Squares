// Lo scrive monta.py: sono le regole di sorgenti/motore.js, per l'arbitro delle partite a distanza.
// Il motore: regole, ricerca e fatti. La pagina ne tiene uno per le regole, il worker uno per pensare.
function Motore(){
const INF=32000,MATTO=31000,MAXP=96,VAL=[0,100,320,330,500,950,20000,0];
const bd=new Uint8Array(128),re=[-1,-1];
let lato=0,arr=0,ep=-1,mez=0,ply=0,h1=0,h2=0,mg=0,eg=0,fase=0;
const LET=' pnbrqk',FASE=[0,0,1,1,2,4,0,0];
// tabelle PeSTO: valore del pezzo più valore della casa, in mediogioco e in finale
const VM=[0,82,337,365,477,1025,0],VE=[0,94,281,297,512,936,0];
const TM=[[],
[0,0,0,0,0,0,0,0,98,134,61,95,68,126,34,-11,-6,7,26,31,65,56,25,-20,-14,13,6,21,23,12,17,-23,-27,-2,-5,12,17,6,10,-25,-26,-4,-4,-10,3,3,33,-12,-35,-1,-20,-23,-15,24,38,-22,0,0,0,0,0,0,0,0],
[-167,-89,-34,-49,61,-97,-15,-107,-73,-41,72,36,23,62,7,-17,-47,60,37,65,84,129,73,44,-9,17,19,53,37,69,18,22,-13,4,16,13,28,19,21,-8,-23,-9,12,10,19,17,25,-16,-29,-53,-12,-3,-1,18,-14,-19,-105,-21,-58,-33,-17,-28,-19,-23],
[-29,4,-82,-37,-25,-42,7,-8,-26,16,-18,-13,30,59,18,-47,-16,37,43,40,35,50,37,-2,-4,5,19,50,37,37,7,-2,-6,13,13,26,34,12,10,4,0,15,15,15,14,27,18,10,4,15,16,0,7,21,33,1,-33,-3,-14,-21,-13,-12,-39,-21],
[32,42,32,51,63,9,31,43,27,32,58,62,80,67,26,44,-5,19,26,36,17,45,61,16,-24,-11,7,26,24,35,-8,-20,-36,-26,-12,-1,9,-7,6,-23,-45,-25,-16,-17,3,0,-5,-33,-44,-16,-20,-9,-1,11,-6,-71,-19,-13,1,17,16,7,-37,-26],
[-28,0,29,12,59,44,43,45,-24,-39,-5,1,-16,57,28,54,-13,-17,7,8,29,56,47,57,-27,-27,-16,-16,-1,17,-2,1,-9,-26,-9,-10,-2,-4,3,-3,-14,2,-11,-2,-5,2,14,5,-35,-8,11,2,8,15,-3,1,-1,-18,-9,10,-15,-25,-31,-50],
[-65,23,16,-15,-56,-34,2,13,29,-1,-20,-7,-8,-4,-38,-29,-9,24,2,-16,-20,6,22,-22,-17,-20,-12,-27,-30,-25,-14,-36,-49,-1,-27,-39,-46,-44,-33,-51,-14,-14,-22,-46,-44,-30,-15,-27,1,7,-8,-64,-43,-16,9,8,-15,36,12,-54,8,-28,24,14]];
const TE=[[],
[0,0,0,0,0,0,0,0,178,173,158,134,147,132,165,187,94,100,85,67,56,53,82,84,32,24,13,5,-2,4,17,17,13,9,-3,-7,-7,-8,3,-1,4,7,-6,1,0,-5,-1,-8,13,8,8,10,13,0,2,-7,0,0,0,0,0,0,0,0],
[-58,-38,-13,-28,-31,-27,-63,-99,-25,-8,-25,-2,-9,-25,-24,-52,-24,-20,10,9,-1,-9,-19,-41,-17,3,22,22,22,11,8,-18,-18,-6,16,25,16,17,4,-18,-23,-3,-1,15,10,-3,-20,-22,-42,-20,-10,-5,-2,-20,-23,-44,-29,-51,-23,-15,-22,-18,-50,-64],
[-14,-21,-11,-8,-7,-9,-17,-24,-8,-4,7,-12,-3,-13,-4,-14,2,-8,0,-1,-2,6,0,4,-3,9,12,9,14,10,3,2,-6,3,13,19,7,10,-3,-9,-12,-3,8,10,13,3,-7,-15,-14,-18,-7,-1,4,-9,-15,-27,-23,-9,-23,-5,-9,-16,-5,-17],
[13,10,18,15,12,12,8,5,11,13,13,11,-3,3,8,3,7,7,7,5,4,-3,-5,-3,4,3,13,1,2,1,-1,2,3,5,8,4,-5,-6,-8,-11,-4,0,-5,-1,-7,-12,-8,-16,-6,-6,0,2,-9,-9,-11,-3,-9,2,3,-1,-5,-13,4,-20],
[-9,22,22,27,27,19,10,20,-17,20,32,41,58,25,30,0,-20,6,9,49,47,35,19,9,3,22,24,45,57,40,57,36,-18,28,19,47,31,34,39,23,-16,-27,15,6,9,17,10,5,-22,-23,-30,-16,-16,-23,-36,-32,-33,-28,-22,-43,-5,-32,-20,-41],
[-74,-35,-18,-18,-11,15,4,-17,-12,17,14,17,17,38,23,11,10,17,23,15,20,45,44,13,-8,22,24,27,26,33,26,3,-18,-4,21,24,27,23,9,-11,-19,-3,11,21,23,16,7,-9,-27,-11,4,13,14,4,-5,-17,-53,-34,-21,-11,-28,-14,-24,-43]];
const PM=new Int16Array(2048),PE=new Int16Array(2048),Z1=new Int32Array(2048),Z2=new Int32Array(2048);
let seme=20261230;const caso=()=>{seme=seme+0x6D2B79F5|0;let t=Math.imul(seme^seme>>>15,1|seme);t=t+Math.imul(t^t>>>7,61|t)^t;return(t^t>>>14)|0};
for(let i=0;i<2048;i++){Z1[i]=caso();Z2[i]=caso()}
for(let p=1;p<7;p++)for(let r=0;r<8;r++)for(let c=0;c<8;c++){const s=r*16+c;
  PM[p*128+s]=VM[p]+TM[p][r*8+c];PE[p*128+s]=VE[p]+TE[p][r*8+c];
  PM[(p+8)*128+s]=-VM[p]-TM[p][(7-r)*8+c];PE[(p+8)*128+s]=-VE[p]-TE[p][(7-r)*8+c]}
// casi speciali dell'impronta: tratto, arrocchi, en passant (righe che i pezzi non usano)
const ZL=0,ZA=16,ZE=32;
const DC=[-33,-31,-18,-14,14,18,31,33],DR=[-17,-16,-15,-1,1,15,16,17],DD=[-17,-15,15,17],DT=[-16,-1,1,16];
const ARR=new Uint8Array(128).fill(15);ARR[112]=13;ARR[119]=14;ARR[116]=12;ARR[0]=7;ARR[7]=11;ARR[4]=3; // 1=O-O bianco 2=O-O-O bianco 4=O-O nero 8=O-O-O nero
const NP=4096,uM=new Int32Array(NP),uA=new Uint8Array(NP),uE=new Int16Array(NP),uZ=new Uint16Array(NP),u1=new Int32Array(NP),u2=new Int32Array(NP),uMg=new Int32Array(NP),uEg=new Int32Array(NP),uF=new Uint8Array(NP);
const mv=new Int32Array(256*(MAXP+6)),pt=new Int32Array(256*(MAXP+6));
const nc=s=>'abcdefgh'[s&7]+(8-(s>>4)),dc=x=>(8-+x[1])*16+x.charCodeAt(0)-97,c64=s=>(s+(s&7))>>1;
function metti(s,p){bd[s]=p;mg+=PM[p*128+s];eg+=PE[p*128+s];h1^=Z1[p*128+s];h2^=Z2[p*128+s];fase+=FASE[p&7]}
function togli(s){const p=bd[s];bd[s]=0;mg-=PM[p*128+s];eg-=PE[p*128+s];h1^=Z1[p*128+s];h2^=Z2[p*128+s];fase-=FASE[p&7]}
function attaccata(s,c){ // la casa s è attaccata dal colore c (0 bianco, 8 nero)?
  if(c===0){if(!(s+17&0x88)&&bd[s+17]===1||!(s+15&0x88)&&bd[s+15]===1)return true}
  else if(!(s-17&0x88)&&bd[s-17]===9||!(s-15&0x88)&&bd[s-15]===9)return true;
  for(let i=0;i<8;i++){const t=s+DC[i];if(!(t&0x88)&&bd[t]===(2|c))return true}
  for(let i=0;i<8;i++){const d=DR[i];let t=s+d;if(t&0x88)continue;if(bd[t]===(6|c))return true;
    while(!(t&0x88)){const p=bd[t];if(p){if((p&8)===c){const k=p&7;if(k===5||(d===1||d===-1||d===16||d===-16?k===4:k===3))return true}break}t+=d}}
  return false}
const scacco=c=>{const k=re[c>>3];return k>=0&&attaccata(k,c^8)};
function fa(m){const f=m&127,t=m>>7&127,cap=m>>14&15,pr=m>>18&7,fl=m>>21&7,p=bd[f];
  uM[ply]=m;uA[ply]=arr;uE[ply]=ep;uZ[ply]=mez;u1[ply]=h1;u2[ply]=h2;uMg[ply]=mg;uEg[ply]=eg;uF[ply]=fase;ply++;
  if(ep>=0)h1^=Z1[ZE+(ep&7)],h2^=Z2[ZE+(ep&7)];ep=-1;mez++;
  if(fl===2)togli(t+(lato?-16:16));else if(cap)togli(t);
  togli(f);metti(t,pr?pr|lato:p);
  if((p&7)===1){mez=0;if(fl===1){const e=(f+t)>>1,x=1|(lato^8);if(!(t+1&0x88)&&bd[t+1]===x||!(t-1&0x88)&&bd[t-1]===x){ep=e;h1^=Z1[ZE+(ep&7)];h2^=Z2[ZE+(ep&7)]}}}
  else if((p&7)===6){re[lato>>3]=t;if(fl===4){const a=t>f?t+1:t-2,b=t>f?t-1:t+1,r=bd[a];togli(a);metti(b,r)}}
  if(cap)mez=0;
  const na=arr&ARR[f]&ARR[t];if(na!==arr){h1^=Z1[ZA+arr]^Z1[ZA+na];h2^=Z2[ZA+arr]^Z2[ZA+na];arr=na}
  lato^=8;h1^=Z1[ZL];h2^=Z2[ZL]}
function disfa(){ply--;const m=uM[ply];lato^=8;
  if(m){const f=m&127,t=m>>7&127,cap=m>>14&15,pr=m>>18&7,fl=m>>21&7;
    bd[f]=pr?1|lato:bd[t];bd[t]=0;
    if(fl===2)bd[t+(lato?-16:16)]=1|(lato^8);else if(cap)bd[t]=cap;
    if((bd[f]&7)===6){re[lato>>3]=f;if(fl===4){const a=t>f?t+1:t-2,b=t>f?t-1:t+1;bd[a]=bd[b];bd[b]=0}}}
  arr=uA[ply];ep=uE[ply];mez=uZ[ply];h1=u1[ply];h2=u2[ply];mg=uMg[ply];eg=uEg[ply];fase=uF[ply]}
function passa(){uM[ply]=0;uA[ply]=arr;uE[ply]=ep;uZ[ply]=mez;u1[ply]=h1;u2[ply]=h2;uMg[ply]=mg;uEg[ply]=eg;uF[ply]=fase;ply++;
  if(ep>=0)h1^=Z1[ZE+(ep&7)],h2^=Z2[ZE+(ep&7)];ep=-1;mez=0;lato^=8;h1^=Z1[ZL];h2^=Z2[ZL]}
function genera(n,cat){const w=lato===0,opp=lato^8;
  for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if(!p||(p&8)!==lato)continue;const k=p&7;
    if(k===1){const d=w?-16:16,ul=w?0:7;let t=s+d;
      if(!(t&0x88)&&!bd[t]){if(t>>4===ul)for(let q=5;q>1;q--)mv[n++]=s|t<<7|q<<18;
        else if(!cat){mv[n++]=s|t<<7;if(s>>4===(w?6:1)&&!bd[t+d])mv[n++]=s|t+d<<7|1<<21}}
      for(let e=-1;e<2;e+=2){t=s+d+e;if(t&0x88)continue;const x=bd[t];
        if(x&&(x&8)===opp){if(t>>4===ul)for(let q=5;q>1;q--)mv[n++]=s|t<<7|x<<14|q<<18;else mv[n++]=s|t<<7|x<<14}
        else if(t===ep&&!x)mv[n++]=s|t<<7|(1|opp)<<14|2<<21}}
    else if(k===2||k===6){const D=k===2?DC:DR;for(let i=0;i<8;i++){const t=s+D[i];if(t&0x88)continue;const x=bd[t];if(x?(x&8)===opp:!cat)mv[n++]=s|t<<7|x<<14}
      if(k===6&&!cat&&arr&(w?3:12)&&s===(w?116:4)&&!attaccata(s,opp)){
        if(arr&(w?1:4)&&!bd[s+1]&&!bd[s+2]&&!attaccata(s+1,opp))mv[n++]=s|s+2<<7|4<<21;
        if(arr&(w?2:8)&&!bd[s-1]&&!bd[s-2]&&!bd[s-3]&&!attaccata(s-1,opp))mv[n++]=s|s-2<<7|4<<21}}
    else{const D=k===3?DD:k===4?DT:DR;for(let i=0;i<D.length;i++){const d=D[i];let t=s+d;while(!(t&0x88)){const x=bd[t];if(x){if((x&8)===opp)mv[n++]=s|t<<7|x<<14;break}if(!cat)mv[n++]=s|t<<7;t+=d}}}}
  return n}
function legali(){const b=256*(MAXP+2),e=genera(b,false),out=[];for(let i=b;i<e;i++){const m=mv[i];fa(m);const ok=!scacco(lato^8);disfa();if(ok)out.push(m)}return out}
// scambi su una casa: quanto guadagna c catturando in s
function minAtt(s,c){let q=-1,best=9;const x=c?[-17,-15]:[17,15];for(const d of x){const t=s+d;if(!(t&0x88)&&bd[t]===(1|c))return t}
  for(let i=0;i<8;i++){const t=s+DC[i];if(!(t&0x88)&&bd[t]===(2|c))return t}
  for(let i=0;i<8;i++){const d=DR[i];let t=s+d,primo=true;while(!(t&0x88)){const p=bd[t];if(p){if((p&8)===c){const k=p&7,or=d===1||d===-1||d===16||d===-16;if((k===5||(or?k===4:k===3)||k===6&&primo)&&k<best){best=k;q=t}}break}t+=d;primo=false}}
  return q}
function scambio(s,c){const a=minAtt(s,c);if(a<0||!bd[s])return 0;const p=bd[a],v=bd[s];bd[s]=p;bd[a]=0;const g=Math.max(0,VAL[v&7]-scambio(s,c^8));bd[a]=p;bd[s]=v;return g}
function vedi(m){const f=m&127,t=m>>7&127,fl=m>>21&7,p=bd[f],v=bd[t],e=fl===2?t+(lato?-16:16):-1;let q=0;if(e>=0){q=bd[e];bd[e]=0}
  bd[t]=p;bd[f]=0;const g=VAL[m>>14&7]-scambio(t,lato^8);bd[f]=p;bd[t]=v;if(e>=0)bd[e]=q;return g}
const wf=new Int8Array(10),nf=new Int8Array(10),wx=new Int8Array(10),nx=new Int8Array(10),PASS=[0,120,70,40,22,12,8,0];
function valuta(){let m=mg,e=eg,na=0,nn=0,aw=0,an=0;
  wf.fill(0);nf.fill(0);wx.fill(-1);nx.fill(99);let ped=0,pezW=0,pezN=0;
  for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if(!p)continue;const c=(s&7)+1;
    if(p===1){wf[c]++;ped++;if(r>>4>wx[c])wx[c]=r>>4}else if(p===9){nf[c]++;ped++;if(r>>4<nx[c])nx[c]=r>>4}
    else{if(p===3)aw++;else if(p===11)an++;if(p!==6&&p!==14){if(p&8)pezN++;else pezW++}}}
  if(!ped&&fase<=1&&re[0]>=0&&re[1]>=0)return 0;
  if(aw>1){m+=25;e+=40}if(an>1){m-=25;e-=40}
  for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if(!p)continue;const c=(s&7)+1,y=r>>4;
    if(p===1){if(!wf[c-1]&&!wf[c+1]){m-=12;e-=14}if(wf[c]>1){m-=6;e-=12}
      if(nx[c-1]>=y&&nx[c]>=y&&nx[c+1]>=y){m+=PASS[y]>>1;e+=PASS[y]}}
    else if(p===9){if(!nf[c-1]&&!nf[c+1]){m+=12;e+=14}if(nf[c]>1){m+=6;e+=12}
      if(wx[c-1]<=y&&wx[c]<=y&&wx[c+1]<=y){m-=PASS[7-y]>>1;e-=PASS[7-y]}}
    else if(p===4){if(!wf[c]){m+=nf[c]?10:22;e+=6}}else if(p===12){if(!nf[c]){m-=wf[c]?10:22;e-=6}}
    else if(p===6){if(y>5&&(c<4||c>6)){let k=0;for(let x=-1;x<2;x++)if(!(s-16+x&0x88)&&bd[s-16+x]===1)k++;m+=k*10}}
    else if(p===14){if(y<2&&(c<4||c>6)){let k=0;for(let x=-1;x<2;x++)if(!(s+16+x&0x88)&&bd[s+16+x]===9)k++;m-=k*10}}}
  const F=fase>24?24:fase;let v=(m*F+e*(24-F))/24|0;
  if(!ped&&re[0]>=0&&re[1]>=0&&(!pezW||!pezN)){const k=re[pezW?1:0],a=re[0],b=re[1],x=k&7,y=k>>4,bordo=Math.max(3.5-Math.min(x,7-x),0)+Math.max(3.5-Math.min(y,7-y),0),dist=Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>4)-(b>>4)));
    const g=bordo*22+(14-dist*2)*5|0;v+=pezW?g:-g}
  return(lato?-v:v)+10}
// ricerca
const TN=1<<18,tk=new Int32Array(TN),tm=new Int32Array(TN),tv=new Int16Array(TN),td=new Int8Array(TN),tf=new Uint8Array(TN);
const kil=new Int32Array(MAXP*2),sto=new Int32Array(16*128),pv=[],pl=new Uint8Array(MAXP+2);for(let i=0;i<MAXP+2;i++)pv.push(new Int32Array(MAXP+2));
let nodi=0,fine=0,stop=false;const ora=()=>typeof performance!=='undefined'?performance.now():Date.now();
function ripetuta(){for(let i=ply-2,b=ply-mez;i>=0&&i>=b;i-=2)if(u1[i]===h1&&u2[i]===h2)return true;return false}
function punti(b,e,mt,sp){for(let i=b;i<e;i++){const m=mv[i],c=m>>14&7,q=m>>18&7;
  if(m===mt)pt[i]=1e9;else if(c||q)pt[i]=(c&&!q&&VAL[bd[m&127]&7]>VAL[c]&&vedi(m)<0?-1e6:1e7)+VAL[c]*16-VAL[bd[m&127]&7]/10+(q===5?9000:q?-5000:0)|0;
  else pt[i]=m===kil[sp*2]?9e5:m===kil[sp*2+1]?8e5:sto[bd[m&127]*128+(m>>7&127)]}}
function pesca(i,e){let k=i;for(let j=i+1;j<e;j++)if(pt[j]>pt[k])k=j;if(k!==i){const a=mv[i],b=pt[i];mv[i]=mv[k];pt[i]=pt[k];mv[k]=a;pt[k]=b}return mv[i]}
function quiete(a,b,sp,qd){if((++nodi&2047)===0&&ora()>fine)stop=true;if(stop)return 0;pl[sp]=0;
  if(sp>=MAXP-1)return valuta();const sc=qd<4&&scacco(lato);let best=-MATTO+sp,st=0;
  if(!sc){best=st=valuta();if(best>=b)return best;if(best>a)a=best}
  const B=sp*256,E=genera(B,!sc);punti(B,E,0,sp);let n=0;
  for(let i=B;i<E;i++){const m=pesca(i,E);
    if(!sc){if(pt[i]<0)break;const c=m>>14&7;if(!(m>>18&7)&&st+VAL[c]+150<a)continue}
    fa(m);if(scacco(lato^8)){disfa();continue}n++;const v=-quiete(-b,-a,sp+1,qd+1);disfa();if(stop)return 0;
    if(v>best){best=v;if(v>a){a=v;pv[sp][0]=m;const L=pl[sp+1];for(let j=0;j<L;j++)pv[sp][j+1]=pv[sp+1][j];pl[sp]=L+1;if(v>=b)break}}}
  return best}
function cerca(d,a,b,sp,nul){if((++nodi&2047)===0&&ora()>fine)stop=true;if(stop)return 0;pl[sp]=0;
  if(mez>=100||ripetuta())return 0;if(sp>=MAXP-2)return valuta();
  if(a<-MATTO+sp)a=-MATTO+sp;if(b>MATTO-sp-1)b=MATTO-sp-1;if(a>=b)return a;
  const sc=scacco(lato);if(sc)d++;if(d<=0)return quiete(a,b,sp,0);
  const PV=b-a>1,ix=h1&TN-1;let mt=0;
  if(tk[ix]===h2&&tf[ix]){mt=tm[ix];if(!PV&&td[ix]>=d){let v=tv[ix];if(v>MATTO-500)v-=sp;else if(v<-MATTO+500)v+=sp;if(tf[ix]===1||tf[ix]===2&&v>=b||tf[ix]===3&&v<=a)return v}}
  const st=sc?-INF:valuta();
  if(!PV&&!sc&&b<MATTO-500&&b>-MATTO+500){if(d<=3&&st-110*d>=b)return st;
    if(nul&&d>=3&&st>=b&&(fase>4||d<7)&&pezzi(lato)){passa();const v=-cerca(d-3-(d>>2),-b,-b+1,sp+1,false);disfa();if(stop)return 0;if(v>=b)return v>MATTO-500?b:v}}
  if(PV&&!mt&&d>=5){cerca(d-2,a,b,sp,false);if(stop)return 0;if(tk[ix]===h2)mt=tm[ix]}
  const B=sp*256,E=genera(B,false);punti(B,E,mt,sp);let best=-INF,bm=0,n=0,a0=a;
  for(let i=B;i<E;i++){const m=pesca(i,E),qu=!(m>>14&7)&&!(m>>18&7);
    if(!PV&&!sc&&qu&&n>3&&best>-MATTO+500){if(d<=2&&st+120*d<=a)continue;if(d<=3&&n>6+d*d*2)continue}
    fa(m);if(scacco(lato^8)){disfa();continue}n++;let v;
    if(n===1)v=-cerca(d-1,-b,-a,sp+1,true);
    else{let r=0;if(d>=3&&qu&&!sc&&n>3){r=1+(n>8?1:0)+(d>6?1:0);if(PV)r--;if(m===kil[sp*2]||m===kil[sp*2+1])r--;if(r<0)r=0}
      v=-cerca(d-1-r,-a-1,-a,sp+1,true);if(r&&v>a)v=-cerca(d-1,-a-1,-a,sp+1,true);if(v>a&&v<b)v=-cerca(d-1,-b,-a,sp+1,true)}
    disfa();if(stop)return 0;
    if(v>best){best=v;bm=m;if(v>a){a=v;pv[sp][0]=m;const L=pl[sp+1];for(let j=0;j<L;j++)pv[sp][j+1]=pv[sp+1][j];pl[sp]=L+1;
      if(v>=b){if(qu){if(kil[sp*2]!==m){kil[sp*2+1]=kil[sp*2];kil[sp*2]=m}const q=bd[m&127]*128+(m>>7&127);if((sto[q]+=d*d)>7e5)for(let j=0;j<2048;j++)sto[j]>>=1}break}}}}
  if(!n)return sc?-MATTO+sp:0;
  let q=best;if(q>MATTO-500)q+=sp;else if(q<-MATTO+500)q-=sp;tk[ix]=h2;tm[ix]=bm;tv[ix]=q;td[ix]=d;tf[ix]=best>=b?2:best>a0?1:3;
  return best}
const pezzi=c=>{for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if(p&&(p&8)===c&&(p&7)>1&&(p&7)<6)return true}return false};
function radice(rad,d,escl,primo){let a=-INF,best=-INF,bm=0,seq=null,n=0;
  const L=rad.filter(m=>!escl.includes(m));if(primo){const i=L.indexOf(primo);if(i>0){L.splice(i,1);L.unshift(primo)}}
  for(const m of L){fa(m);let v;if(!n++)v=-cerca(d-1,-INF,INF,1,true);else{v=-cerca(d-1,-a-1,-a,1,true);if(v>a)v=-cerca(d-1,-INF,-a,1,true)}
    const s=[m];for(let j=0;j<pl[1];j++)s.push(pv[1][j]);disfa();if(stop)return null;if(v>best){best=v;bm=m;seq=s;if(v>a)a=v}}
  return bm?{m:bm,v:best,seq}:null}
const respiro=()=>new Promise(r=>{if(typeof MessageChannel==='undefined')return setTimeout(r);const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
async function analizza(q,basta,parz){vai(q.fen,q.mosse||[]);const mpv=q.mpv||1,t0=ora(),ms=q.ms||800,rad=legali();if(!rad.length)return null;
  sto.fill(0);kil.fill(0);nodi=0;const stat=valuta();let lin=[],prof=0;
  const esce=()=>{lin.sort((x,y)=>y.v-x.v);return{prof,nodi,ms:ora()-t0|0,stat,linee:lin.map(l=>({p:l.v,m:l.v>MATTO-500?MATTO-l.v+1>>1:l.v<-MATTO+500?-(MATTO+l.v+1>>1):0,pv:sequenza(l.seq.slice(0,8))}))}};
  const ultima=Math.min(q.prof||30,30);
  for(let d=1;d<=ultima;d++){fine=d<3?Infinity:t0+ms;stop=false;const nuove=[];
    for(let k=0;k<mpv&&k<rad.length;k++){const r=radice(rad,d,nuove.map(x=>x.m),lin[k]?.m);if(!r)break;nuove.push(r)}
    if(nuove.length<Math.min(mpv,rad.length)&&d>1)break;
    lin=nuove;prof=d;rad.sort((x,y)=>{const i=lin.findIndex(l=>l.m===x),j=lin.findIndex(l=>l.m===y);return(i<0?99:i)-(j<0?99:j)});
    const v=Math.abs(lin[0].v);if(v>MATTO-500&&d>=2*(MATTO-v)&&mpv<2)break;if(v>MATTO-500&&d>(MATTO-v)+2)break;
    if(d>2&&ora()-t0>ms*(q.prof?1:.5))break;if(d>2){if(parz&&d>4&&ora()-t0>150)parz(esce());await respiro();if(basta&&basta())break}}
  return esce()}
function sequenza(s){const out=[];let n=0;for(const m of s){if(!legali().includes(m))break;const p=LET[bd[m&127]&7],c=LET[m>>14&7].trim(),nm=nome(m);fa(m);n++;out.push({u:uci(m),s:nm,p,c,x:scacco(lato)})}while(n--)disfa();return out}
async function scegli(q){vai(q.fen,q.mosse||[]);const L=legali();if(!L.length)return null;
  if(q.liv==='p'&&Math.random()<.3)return uci(L[Math.random()*L.length|0]);
  if(q.liv==='3'||q.liv==='4'){const r=await analizza({...q,ms:q.liv==='4'?Math.min(1800,q.ms||1800):q.ms||600,mpv:q.liv==='4'?1:3});const b=r.linee[0],v=r.linee.filter(l=>!b.m&&!l.m&&b.p-l.p<12);return(v.length?v[Math.random()*v.length|0]:b).pv[0].u}
  const d=q.liv==='2'?2:1,rum=q.liv==='2'?20:170;fine=ora()+3000;stop=false;let bm=0,bv=-1e9;
  for(const m of L){fa(m);const v=-cerca(d-1,-INF,INF,1,false)+Math.random()*rum;disfa();if(v>bv){bv=v;bm=m}}return uci(bm||L[0])}
// posizione, nomi e fatti
const uci=m=>nc(m&127)+nc(m>>7&127)+(m>>18&7?LET[m>>18&7]:'');
function leggi(f){const[a,b,c,e,h]=f.split(' ');bd.fill(0);re[0]=re[1]=-1;lato=0;arr=0;ep=-1;ply=0;h1=h2=mg=eg=fase=0;
  a.split('/').forEach((r,y)=>{let x=0;for(const k of r){if(k>='1'&&k<='8')x+=+k;else{const i=LET.indexOf(k.toLowerCase()),n=k===k.toLowerCase(),s=y*16+x;metti(s,i|(n?8:0));if(i===6)re[n?1:0]=s;x++}}});
  for(const[k,i]of[['K',1],['Q',2],['k',4],['q',8]])if(c&&c.includes(k))arr|=i;h1^=Z1[ZA+arr];h2^=Z2[ZA+arr];
  if(b==='b'){lato=8;h1^=Z1[ZL];h2^=Z2[ZL]}
  if(e&&e!=='-'){const s=dc(e),t=s+(lato?-16:16),x=1|lato;if(!(t+1&0x88)&&bd[t+1]===x||!(t-1&0x88)&&bd[t-1]===x){ep=s;h1^=Z1[ZE+(ep&7)];h2^=Z2[ZE+(ep&7)]}}
  mez=+h||0}
function scrivi(num){let o='';for(let y=0;y<8;y++){let v=0;for(let x=0;x<8;x++){const p=bd[y*16+x];if(!p){v++;continue}if(v){o+=v;v=0}const l=LET[p&7];o+=p&8?l:l.toUpperCase()}if(v)o+=v;if(y<7)o+='/'}
  return o+(lato?' b ':' w ')+(((arr&1?'K':'')+(arr&2?'Q':'')+(arr&4?'k':'')+(arr&8?'q':''))||'-')+' '+(ep<0?'-':nc(ep))+' '+mez+' '+(num||1)}
const trova=u=>legali().find(m=>uci(m)===u)||0;
function vai(f,l){leggi(f);for(const u of l){const m=trova(u);if(!m)return false;fa(m)}return true}
const IT={2:'C',3:'A',4:'T',5:'D',6:'R'};
function nome(m){const f=m&127,t=m>>7&127,k=bd[f]&7,x=m>>14&7,q=m>>18&7;let r;
  if((m>>21&7)===4)r=t>f?'O-O':'O-O-O';
  else if(k===1)r=(x?nc(f)[0]+'x':'')+nc(t)+(q?'='+IT[q]:'');
  else{const o=legali().filter(n=>(n>>7&127)===t&&(n&127)!==f&&bd[n&127]===bd[f]);let d='';if(o.length)d=o.every(n=>(n&7)!==(f&7))?nc(f)[0]:o.every(n=>(n>>4&7)!==f>>4)?nc(f)[1]:nc(f);r=IT[k]+d+(x?'x':'')+nc(t)}
  fa(m);if(scacco(lato))r+=legali().length?'+':'#';disfa();return r}
function volte(){let n=1;for(let i=ply-2,b=ply-mez;i>=0&&i>=b;i-=2)if(u1[i]===h1&&u2[i]===h2)n++;return n}
function foto(num){const L=legali(),sc=scacco(lato),k=re[lato>>3],b=[];let ped=0,altri=0;
  for(let i=0;i<64;i++){const p=bd[i+(i&56)];if(p&&(p&7)!==6){if((p&7)===1||(p&7)>3)ped++;else altri++}b.push(p?(p&8?LET[p&7]:LET[p&7].toUpperCase()):'')}
  const F=k<0?'':!L.length?(sc?'matto':'stallo'):!ped&&altri<2?'materiale':mez>=100?'cinquanta':volte()>=3?'ripetizione':'';
  return{b,w:!lato,sc,re:k<0?-1:c64(k),fine:F,fen:scrivi(num),leg:L.map(m=>({u:uci(m),f:c64(m&127),t:c64(m>>7&127),pr:(m>>18&7)?LET[m>>18&7]:'',c:LET[m>>14&7].trim()}))}}
function partita(f,l){leggi(f);const out=[foto(1)];let i=0;for(const u of l){const m=trova(u);if(!m)return null;const s=nome(m);fa(m);i++;const p=foto(1+(i>>1));p.san=s;p.u=u;out.push(p)}return out}
const PZ=['','pedone','cavallo','alfiere','torre','donna','re'];
function fatti(f){leggi(f);const casa=[[],[]],presa=[],inch=[];
  for(let k=6;k>0;k--)for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if((p&7)!==k)continue;const c=p&8;casa[c>>3].push(PZ[k]+' '+nc(s));if(k===6)continue;
    const g=scambio(s,c^8);if(g>=80)presa.push({c:nc(s),k:LET[k],w:!c,da:nc(minAtt(s,c^8)),dk:LET[bd[minAtt(s,c^8)]&7],g,dif:minAtt(s,c)>=0});
    if(re[c>>3]>=0&&!scacco(c)){bd[s]=0;if(scacco(c))inch.push({c:nc(s),k:LET[k],w:!c});bd[s]=p}}
  return{bianco:casa[0].join(', '),nero:casa[1].join(', '),presa,inch}}
function effetti(f,u){leggi(f);const m=trova(u);if(!m)return null;const c=lato,k=bd[m&127]&7,da=m&127,a=m>>7&127,fl=m>>21&7,o={k:LET[k],c:LET[m>>14&7].trim(),arr:fl===4?(a>da?'corto':'lungo'):'',pr:m>>18&7?LET[m>>18&7]:'',g:vedi(m),svil:(k===2||k===3)&&(da>>4)===(c?0:7),centro:k===1&&[51,52,67,68].includes(a),rip:0};
  fa(m);o.sc=scacco(lato);o.appese=[];o.attacca=[];for(let r=0;r<128;r+=16)for(let s=r;s<r+8;s++){const p=bd[s];if(p&&(p&8)===c&&(p&7)<6){const g=scambio(s,c^8);if(g>=80)o.appese.push({c:nc(s),k:LET[p&7],g})}}
  o.rip=scambio(a,c^8);passa();const b=256*(MAXP+2),e=genera(b,true);for(let i=b;i<e;i++){const q=mv[i];if((q&127)!==a)continue;const x=q>>14&7,t=nc(q>>7&127);if(o.attacca.some(z=>z.c===t))continue;if(x===6)continue;o.attacca.push({c:t,k:LET[x],g:vedi(q)})}
  disfa();return o}
function linea(f,l,s){if(!vai(f,l))return[];const out=[];for(const u of s){const m=trova(u);if(!m)break;const p=LET[bd[m&127]&7],c=LET[m>>14&7].trim(),nm=nome(m);fa(m);out.push({u,s:nm,p,c,x:scacco(lato)})}return out}
const statica=(f,l)=>vai(f,l)?valuta():0;
const guadagno=(f,u)=>{leggi(f);const m=trova(u);return m?vedi(m):0};
return{partita,foto:f=>{leggi(f);return foto(1)},dopo:(f,u)=>{leggi(f);const m=trova(u);if(!m)return null;const s=nome(m);fa(m);const p=foto(1);p.san=s;return p},fatti,effetti,guadagno,linea,statica,analizza,scegli,
  perft(f,d){leggi(f);const g=d=>{if(!d)return 1;let n=0;for(const m of legali()){fa(m);n+=g(d-1);disfa()}return n};return g(d)}}
}

const INIZIO='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export{Motore,INIZIO};
