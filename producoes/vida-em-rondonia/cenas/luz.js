// REFINO 1 — luz por personagem (volume, recorte, sombra projetada), texturas pintadas, foco e acabamento.
let LZ={},CUR={s:{},t:0,u:0,T:0,f:{}},BS=1,_d=0,_out=null,_gq=null;const DR={};
const LUZ={dia:{d:1,q:'255,226,160',f:'44,30,92',a:.2,b:.3,rim:'#fff1c4',ra:.85,w:5,sh:.26,sk:-.5},tarde:{d:1,q:'255,190,96',f:'92,30,70',a:.28,b:.36,rim:'#ffe0a0',ra:.95,w:6,sh:.3,sk:-.7},noite:{d:1,q:'255,196,110',f:'14,14,62',a:.18,b:.5,rim:'#ffcf86',ra:.8,w:5,sh:.34,sk:-.6},lua:{d:-1,q:'170,196,255',f:'8,12,44',a:.16,b:.48,rim:'#b9d0ff',ra:.8,w:5,sh:.3,sk:.5},interior:{d:-1,q:'255,226,170',f:'74,26,50',a:.2,b:.34,rim:'#ffe9bd',ra:.75,w:5,sh:.24,sk:.45},nublado:{d:-1,q:'214,228,240',f:'34,38,72',a:.14,b:.32,rim:'#e6f0fa',ra:.55,w:4,sh:.16,sk:.2},fogo:{d:1,q:'255,120,40',f:'50,8,30',a:.34,b:.46,rim:'#ff9a4a',ra:1,w:7,sh:.36,sk:-.3},mapa:{d:1,q:'190,226,255',f:'10,20,70',a:.16,b:.36,rim:'#ffe6a0',ra:.8,w:5,sh:.2,sk:-.3}};
const luz=(n,o)=>{LZ={...LUZ[n],...o}};
const _pool=[];const buf=(i)=>_pool[i]||(_pool[i]=new OffscreenCanvas(W,H).getContext('2d',{willReadFrequently:true}));
const _sh=new OffscreenCanvas(W/4,H/4).getContext('2d',{willReadFrequently:true});
function lit(fn,bb,o={}){const m=c.getTransform(),P=[[bb[0],bb[1]],[bb[2],bb[1]],[bb[0],bb[3]],[bb[2],bb[3]]].map(p=>[m.a*p[0]+m.c*p[1]+m.e,m.b*p[0]+m.d*p[1]+m.f]);
  let x0=floor(max(0,min(...P.map(p=>p[0]))-14)),y0=floor(max(0,min(...P.map(p=>p[1]))-14)),x1=Math.ceil(min(W,max(...P.map(p=>p[0]))+14)),y1=Math.ceil(min(H,max(...P.map(p=>p[1]))+14)),w=x1-x0,h=y1-y0;if(w<=2||h<=2)return;
  const out=c,a=buf(_d*2),b=buf(_d*2+1),sc=hypot(m.a,m.b)*(o.sc||1),L_=LZ,oo=_out,og=_gq;_d++;_out=out;_gq=[];
  a.save();a.setTransform(1,0,0,1,0,0);a.clearRect(x0-2,y0-2,w+4,h+4);a.setTransform(m);a.globalAlpha=1;a.globalCompositeOperation='source-over';c=a;try{fn()}finally{c=out;a.restore()}
  a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';a.globalAlpha=1;
  const lx=L_.d>0?x1:x0,rx=L_.d>0?x0:x1;let g=a.createLinearGradient(lx,y0,rx,y0+h*.35);g.addColorStop(0,`rgba(${L_.q},${L_.a})`);g.addColorStop(.42,`rgba(${L_.q},0)`);g.addColorStop(.55,`rgba(${L_.f},0)`);g.addColorStop(1,`rgba(${L_.f},${L_.b})`);a.fillStyle=g;a.fillRect(x0,y0,w,h);
  if(!o.semBase){g=a.createLinearGradient(0,y0+h*.55,0,y1);g.addColorStop(0,`rgba(${L_.f},0)`);g.addColorStop(1,`rgba(${L_.f},${L_.b*.6})`);a.fillStyle=g;a.fillRect(x0,y0,w,h)}
  const rw=max(1.2,L_.w*min(1.7,sc));b.save();b.setTransform(1,0,0,1,0,0);const ol=6.4*sc;b.globalCompositeOperation='copy';b.beginPath();b.rect(x0,y0,w,h);b.clip();b.drawImage(a.canvas,x0,y0,w,h,x0-L_.d*ol,y0+ol*.45,w,h);b.globalCompositeOperation='destination-out';b.drawImage(a.canvas,x0,y0,w,h,x0-L_.d*(ol+rw),y0+ol*.45+rw*.7,w,h);b.globalCompositeOperation='source-in';b.fillStyle=L_.rim;b.fillRect(x0,y0,w,h);b.restore();
  a.globalAlpha=L_.ra*.72*(o.ra??1);a.drawImage(b.canvas,x0,y0,w,h,x0,y0,w,h);a.restore();
  if(o.pe&&L_.sh&&_d===1){const fx=m.a*o.pe[0]+m.c*o.pe[1]+m.e,fy=m.b*o.pe[0]+m.d*o.pe[1]+m.f;_sh.save();_sh.setTransform(1,0,0,1,0,0);_sh.clearRect(0,0,W/4,H/4);_sh.setTransform(.25,0,-L_.sk*.25,-.075,L_.sk*fy*.25,1.3*fy*.25);
    _sh.drawImage(a.canvas,x0,y0,w,h,x0,y0,w,h);_sh.globalCompositeOperation='source-in';_sh.setTransform(1,0,0,1,0,0);_sh.fillStyle=`rgb(${L_.f})`;_sh.fillRect(0,0,W/4,H/4);_sh.restore();
    out.save();out.setTransform(1,0,0,1,0,0);out.globalAlpha*=L_.sh;out.globalCompositeOperation='multiply';out.imageSmoothingQuality='medium';out.beginPath();out.rect(0,fy-4,W,H);out.clip();out.drawImage(_sh.canvas,0,0,W,H);out.restore()}
  out.save();out.setTransform(1,0,0,1,0,0);out.drawImage(a.canvas,x0,y0,w,h,x0,y0,w,h);out.restore();const q=_gq;_d--;_out=oo;_gq=og;q.forEach(e=>{c.save();c.setTransform(e[0]);glow(...e[1]);c.restore()})}
// brilhos e sombras de contato dentro de um grupo iluminado vão para a cena, não para o recorte
const _rgb=h=>{h=mixc(h,h,0);return [1,3,5].map(i=>parseInt(h.substr(i,2),16)).join(',')};
glow=function(x,y,r,col,a=1){if(_gq){_gq.push([c.getTransform(),[x,y,r,col,a*c.globalAlpha]]);return}const q=_rgb(col),g=c.createRadialGradient(x,y,0,x,y,r);[[0,1],[.18,.66],[.4,.3],[.7,.08],[1,0]].forEach(k=>g.addColorStop(k[0],`rgba(${q},${k[1]})`));c.save();c.globalCompositeOperation='screen';c.globalAlpha*=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
const _soft=soft;const soft2=function(x,y,rx,ry,a=.3){if(_out&&_d>0){const m=c.getTransform(),k=c;c=_out;c.save();c.setTransform(m);_soft(x,y,rx,ry,a);c.restore();c=k}else _soft(x,y,rx,ry,a)};
// personagem: atuação secundária + luz
const chBase=ch;ch=function(s,x,y,sc,o={}){if(typeof s==='string')s=P[s];const d=DIM[s.k],t=o.t||0,q=(o.seed||s.skin.length+s.top.charCodeAt(3))*1.7;o={...o};o.seed=o.seed||s.skin.length+s.top.charCodeAt(3);const cam_=o.walk===undefined;
  if(cam_){o.lean=(o.lean||0)+wob(t,.16,q)*.013;o.tilt=(o.tilt||0)+wob(t,.21,q+1)*.024;o.hdx=(o.hdx||0)+wob(t,.18,q+2)*2.5;const seg=floor(t*1.15+q),k=sm(t*1.15+q,seg,seg+.12);const lk=o.look||[0,0],r=n=>rnd(n*3.1+q)-.5;o.look=[lk[0]+lerp(r(seg-1),r(seg),k)*.2,lk[1]+lerp(r(seg+40),r(seg+41),k)*.13]}
  else{const S=(d.leg-22)*.6,ph=o.walk/S*PI;o.hsw=(o.hsw||0)-6*(o.dir||1)+sin(ph*2-.8)*5;o.hdy=(o.hdy||0)+cos(ph*2-.7)*2.2}
  for(const e of['L','R'])if(o[e]&&!o[e].hold&&o[e].x!==undefined)o[e]={...o[e],x:o[e].x+wob(t,.31,q+(e==='L'?3:5))*3.4,y:o[e].y+wob(t,.27,q+(e==='L'?6:8))*3.4};
  if(!o.semSombra)soft2(x,y,d.tw*.86*sc,17*sc,.5);const b={...o,semSombra:1},ht=altura(s)+150,ex=o.R?.hold||o.L?.hold?420:210;
  lit(()=>chBase(s,x,y,sc,b),[x-ex*sc,y+(o.dy||0)*sc-(ht+(o.R?.hold||o.L?.hold?360:60))*sc,x+ex*sc,y+(o.dy||0)*sc+60*sc],{sc,pe:o.semSombra||o.pernas===false?0:[x,y]})};
const comLuz=(nome,f,bb,pe=1)=>function(x,y,s,...r){const k=Array.isArray(s)?s:[s,s],q=bb.map((v,i)=>i%2?y+v*k[1]:x+v*k[0]);lit(()=>f(x,y,s,...r),q,{sc:k[1],pe:pe?[x,y]:0})};
// texturas pintadas (azulejáveis)
const _tx={};function tex(n){if(_tx[n])return _tx[n];const S=512,o=new OffscreenCanvas(S,S),k=o.getContext('2d');let i=0;const R=()=>rnd(i+++n.length*977);k.lineCap='round';
  const rep=f=>{for(const a of[-S,0,S])for(const b of[-S,0,S]){k.save();k.translate(a,b);f();k.restore()}};
  const N={pincel:420,terra:520,grama:620,reboco:260,folhas:520,papel:0,madeira:46,pedra:240}[n];
  if(n==='papel'){const im=k.createImageData(S,S);for(let j=0;j<S*S;j++){const v=R()*255;im.data[j*4]=im.data[j*4+1]=im.data[j*4+2]=v;im.data[j*4+3]=255}k.putImageData(im,0,0)}
  for(let j=0;j<N;j++){const x=R()*S,y=R()*S,w=R(),l=R(),e=R()>.5,a=R();rep(()=>{
    if(n==='pincel'){k.strokeStyle=e?`rgba(255,250,225,${.1+a*.2})`:`rgba(30,10,40,${.08+a*.18})`;k.lineWidth=4+w*16;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+30+l*40,y-10+w*20,x+60+l*90,y+(w-.5)*26);k.stroke()}
    if(n==='terra'){k.fillStyle=e?`rgba(255,235,190,${.2+a*.35})`:`rgba(50,20,10,${.2+a*.35})`;k.beginPath();k.ellipse(x,y,1.5+w*w*8,1+w*w*3.6,0,0,TAU);k.fill();if(j%6===0){k.strokeStyle='rgba(50,20,10,.28)';k.lineWidth=2;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+20,y+6,x+46*l+10,y+2);k.stroke()}}
    if(n==='grama'){k.strokeStyle=e?`rgba(225,255,150,${.25+a*.35})`:`rgba(10,50,30,${.2+a*.35})`;k.lineWidth=2.6;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+(l-.5)*6,y-9,x+(l-.5)*20,y-13-w*14);k.stroke()}
    if(n==='reboco'){if(j%3){k.fillStyle=e?`rgba(255,250,230,${.1+a*.14})`:`rgba(60,25,20,${.05+a*.09})`;k.beginPath();k.ellipse(x,y,12+w*46,8+l*26,a*3,0,TAU);k.fill()}else{k.strokeStyle=`rgba(60,25,20,${.12+a*.2})`;k.lineWidth=2;k.beginPath();k.moveTo(x,y);k.lineTo(x+8+w*18,y+(l-.5)*6);k.stroke()}}
    if(n==='folhas'){k.fillStyle=e?`rgba(226,255,150,${.16+a*.3})`:`rgba(6,40,34,${.14+a*.28})`;k.beginPath();const g=a*TAU,r=7+w*13;k.moveTo(x,y);k.quadraticCurveTo(x+cos(g-.6)*r,y+sin(g-.6)*r,x+cos(g)*r*1.6,y+sin(g)*r*1.6);k.quadraticCurveTo(x+cos(g+.6)*r,y+sin(g+.6)*r,x,y);k.fill()}
    if(n==='pedra'){k.strokeStyle=e?`rgba(255,240,215,${.12+a*.25})`:`rgba(24,12,20,${.16+a*.3})`;k.lineWidth=2+w*5;k.beginPath();k.moveTo(x,y);k.lineTo(x+18*l+6,y+12+w*16);k.lineTo(x+50*l+10,y+20+w*24);k.stroke()}
    if(n==='madeira'){k.strokeStyle=e?`rgba(255,226,170,${.12+a*.2})`:`rgba(60,24,8,${.14+a*.26})`;k.lineWidth=1.5+w*4;k.beginPath();for(let q=0;q<=S;q+=16)k.lineTo(x+sin(q/S*TAU*(1+floor(l*3)))*9,q);k.stroke()}})}
  return _tx[n]=k.createPattern(o,'repeat')}
function tx(n,a=.6,op='source-over'){c.save();c.globalAlpha*=a;c.globalCompositeOperation=op;c.fillStyle=tex(n);c.fill();c.restore()}
// foco: desenha em baixa resolução e amplia (profundidade de campo barata e estável)
const _fc={};function desfoca(k,fn){if(k<=1.05)return fn();const key=round2(k),b=_fc[key]||(_fc[key]=new OffscreenCanvas(Math.ceil(W/k),Math.ceil(H/k)).getContext('2d',{willReadFrequently:true})),o=c,bs=BS;b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,W,H);BS=1/k;b.setTransform(BS,0,0,BS,0,0);c=b;c.save();fn();c.restore();c=o;BS=bs;c.save();c.setTransform(BS,0,0,BS,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(b.canvas,0,0,Math.ceil(W/k)*k,Math.ceil(H/k)*k);c.restore()}
const round2=v=>Math.round(v*100)/100;
full=function(f){c.save();c.setTransform(BS,0,0,BS,0,0);c.fillStyle=f;c.fillRect(0,0,W+4,H+4);c.restore();gancho('ceu')};
mult=function(col,a=1){c.save();c.setTransform(BS,0,0,BS,0,0);c.globalCompositeOperation='multiply';c.globalAlpha=a;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()};
// ganchos de cenografia: cada plano pode vestir céu, horizonte, chão e primeiro plano
function gancho(n){const e=DR[CUR.s.a];if(!e||!e[n]||CUR.f[n])return;CUR.f[n]=1;c.save();e[n](CUR.t,CUR.u,CUR.T);c.restore()}
// câmera com respiração de operador
cam=function(x=0,y=0,z=1,r=0){const t=CUR.T;CAM={x:x+wob(t,.13,2)*5,y:y+wob(t,.11,5)*4,z:z*1.012,r:r+wob(t,.09,1)*.0022}};
// acabamento: brilho dos realces, gradação, textura de papel
const _bl=new OffscreenCanvas(135,240).getContext('2d',{willReadFrequently:true});
const GR={dia:['#ffe9c8',.16,'#1a1c5a',.07,.24],tarde:['#ffd79a',.22,'#5a1a5a',.1,.32],noite:['#aeb4ff',.2,'#1a0f50',.1,.36],fogo:['#ffb58a',.2,'#40103a',.12,.36],nublado:['#d3e0ee',.2,'#1c2450',.07,.16],interior:['#ffe0b4',.2,'#401848',.08,.28],lua:['#b9ccff',.22,'#101850',.1,.34],mapa:['#d6ecff',.12,'#101c58',.05,.3]};
function acabamento(T){const g=GR[CUR.s.l]||GR.dia;c.save();c.setTransform(1,0,0,1,0,0);
  _bl.globalCompositeOperation='copy';_bl.filter='blur(3px)';_bl.drawImage(c.canvas,0,0,135,240);_bl.filter='none';_bl.globalCompositeOperation='multiply';_bl.drawImage(_bl.canvas,0,0);_bl.globalCompositeOperation='source-over';
  c.globalCompositeOperation='screen';c.globalAlpha=g[4];c.imageSmoothingQuality='high';c.drawImage(_bl.canvas,0,0,W,H);
  c.globalCompositeOperation='multiply';c.globalAlpha=g[1];c.fillStyle=g[0];c.fillRect(0,0,W,H);c.globalCompositeOperation='screen';c.globalAlpha=g[3];c.fillStyle=g[2];c.fillRect(0,0,W,H);
  c.globalCompositeOperation='overlay';c.globalAlpha=.032;const f=floor(T*15);c.translate(-rnd(f)*400,-rnd(f+9)*400);c.fillStyle=tex('papel');c.fillRect(0,0,W+400,H+400);c.restore()}
soft=soft2;
