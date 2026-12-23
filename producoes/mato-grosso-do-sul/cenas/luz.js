// ===== Luz: figuras iluminadas pelo ambiente, sombra projetada, reflexos, brilho e gradação =====
// a = ângulo (rad) em direção à luz; rim/ri = contraluz; am/ai = sombra própria; so = sombra projetada; sk/sy = direção dela
const LZ0={a:-2.1,rim:'#fff3c8',ri:.55,am:'#6a5aa8',ai:.42,so:.24,sk:.35,sy:.2,bloom:.3,topo:'#ffffff',baixo:'#2a1040',ga:.14,vin:1,quente:'#ffcf8a'};
let LZ={...LZ0},CAP=null; const luz=o=>{LZ={...LZ,...o}};
const novo=(w=W,h=H)=>{const k=new OffscreenCanvas(w,h).getContext('2d');k.lineJoin=k.lineCap='round';return k};
const cA=novo(),cB=novo(),cS=novo(W/4,H/4),cR=novo(W/2,H/2),cG=novo(135,240),cG2=novo(135,240);
const POS=[];const depois=fn=>{if(CAP)POS.push([c.getTransform(),fn]);else fn()};
function ator(b,pe,fn,o={}){if(CAP||LZ.off)return fn();const m=c.getTransform(),P=[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
 const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);const x0=Math.max(0,Math.floor(Math.min(...X))),y0=Math.max(0,Math.floor(Math.min(...Y))),x1=Math.min(W,Math.ceil(Math.max(...X))),y1=Math.min(H,Math.ceil(Math.max(...Y))),w=x1-x0,h=y1-y0;if(w<4||h<4)return;
 const main=c,e=Math.hypot(m.a,m.b)*(o.s||1),z=(k,al=1)=>{k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.globalAlpha=al};
 z(cA);cA.clearRect(x0,y0,w,h);cA.save();cA.setTransform(m);CAP=main;c=cA;const n0=POS.length;fn();c=main;CAP=null;cA.restore();z(cA);
 const D=[Math.cos(LZ.a),Math.sin(LZ.a)],q=(from,to)=>to.drawImage(from.canvas,x0,y0,w,h,x0,y0,w,h);
 const faixa=(sh,col,op,a)=>{z(cB);cB.clearRect(x0,y0,w,h);q(cA,cB);cB.globalCompositeOperation='destination-out';for(const v of[1,1.9,3,4.6,7])cB.drawImage(cA.canvas,x0,y0,w,h,x0+D[0]*sh*v,y0+D[1]*sh*v,w,h);cB.globalCompositeOperation='source-in';cB.fillStyle=col;cB.fillRect(x0,y0,w,h);return()=>{cA.globalCompositeOperation=op;cA.globalAlpha=a;q(cB,cA);z(cA)}};
 // sombra projetada (silhueta achatada, resolução menor = borda macia)
 if(pe&&LZ.so>0){const fx=m.a*pe[0]+m.c*pe[1]+m.e,fy=m.b*pe[0]+m.d*pe[1]+m.f;z(cS);cS.clearRect(0,0,W/4,H/4);cS.drawImage(cA.canvas,x0,y0,w,h,x0/4,y0/4,w/4,h/4);cS.globalCompositeOperation='source-in';cS.fillStyle=o.sc||'#120826';cS.fillRect(0,0,W/4,H/4);
  main.save();main.globalAlpha*=LZ.so;main.setTransform(1,0,-LZ.sk,-LZ.sy,LZ.sk*fy,fy+LZ.sy*fy);main.beginPath();main.rect(x0-20,y0,w+40,fy-y0+2);main.clip();main.drawImage(cS.canvas,x0/4,y0/4,w/4,h/4,x0,y0,w,h);main.restore()}
 // sombra própria em dois tons (vários deslocamentos: vãos pequenos não mancham o corpo)
 const esc=e*(o.rel||1);if(LZ.ai>0){faixa(26*esc,LZ.am,'multiply',LZ.ai)();faixa(11*esc,LZ.am,'multiply',LZ.ai*.6)()}
 if(LZ.ri>0)faixa(-17*esc,LZ.rim,'soft-light',Math.min(1,LZ.ri*1.5))(),faixa(-10*esc,LZ.rim,'overlay',LZ.ri)();
 if(LZ.banho){z(cB);cB.clearRect(x0,y0,w,h);q(cA,cB);cB.globalCompositeOperation='source-in';cB.fillStyle=LZ.banho;cB.fillRect(x0,y0,w,h);cA.globalCompositeOperation='multiply';cA.globalAlpha=LZ.ba??.5;q(cB,cA);z(cA)}
 main.save();main.setTransform(1,0,0,1,0,0);main.drawImage(cA.canvas,x0,y0,w,h,x0,y0,w,h);main.restore();
 while(POS.length>n0){const[mt,f]=POS.splice(n0,1)[0];main.save();main.setTransform(mt);f();main.restore()}}
{const sh0=shadow;shadow=function(...a){if(!CAP)return sh0(...a);const o=c;c=CAP;c.save();c.setTransform(o.getTransform());sh0(...a);c.restore();c=o};
 const en=(nome,bx,chao,di=null)=>{const f=window[nome];window[nome]=function(...a){const[x,y,s]=a;ator([x-bx[0]*s,y-bx[1]*s,x+bx[0]*s,y+bx[2]*s],chao?[x,y]:null,()=>f(...a),{s})}};
 const p0=pers;pers=function(sp,x,y,s,q={}){ator([x-440*s,y-860*s,x+440*s,y+(q.legs===false?460:80)*s],q.legs===false||q.noShadow||q.sit||q.jump>60?null:[x+0,y+4*s],()=>p0(sp,x,y,s,q),{s})};
 en('boi',[340,400,60],1);en('capivara',[240,220,50],1);en('onca',[290,260,60],1);en('tuiuiu',[260,420,40],1);en('tuiuiuVoo',[520,420,340],0);en('arara',[320,420,120],0);en('araraPouso',[260,240,280],0);en('jacare',[350,120,60],0);en('peixe',[160,110,80],0);
 en('carro',[250,230,60],1);en('caminhao',[450,420,60],1);en('colheit',[480,440,60],1);en('frente',[140,210,40],1)}
// brilho óptico, gradação e grão
const GRAO=(()=>{const k=novo(256,256),d=k.createImageData(256,256);for(let i=0;i<65536;i++){const v=128+(hsh(i*.731)-.5)*90;d.data.set([v,v,v,255],i*4)}k.putImageData(d,0,0);return k.canvas})();
function acabamento(t){const z=LZ;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 if(z.bloom){cG.globalCompositeOperation='copy';cG.imageSmoothingQuality='high';cG.drawImage(c.canvas,0,0,135,240);cG.globalCompositeOperation='multiply';cG2.globalCompositeOperation='copy';cG2.drawImage(cG.canvas,0,0);cG.drawImage(cG2.canvas,0,0);cG.drawImage(cG2.canvas,0,0);cG2.globalCompositeOperation='copy';cG2.filter='blur(5px)';cG2.drawImage(cG.canvas,0,0);cG2.filter='none';c.globalCompositeOperation='screen';c.globalAlpha=z.bloom;c.imageSmoothingQuality='high';c.drawImage(cG2.canvas,0,0,W,H);c.globalAlpha=1}
 c.globalCompositeOperation='soft-light';c.globalAlpha=z.ga*2;rect(0,0,W,H,lg(0,0,0,H,z.topo,z.baixo));c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const v=c.createRadialGradient(540,880,660,540,960,1250);v.addColorStop(0,'rgba(14,6,26,0)');v.addColorStop(1,`rgba(14,6,26,${.42*z.vin})`);rect(0,0,W,H,v);rect(0,1300,W,620,lg(0,1300,0,1920,'rgba(14,6,26,0)','rgba(14,6,26,.26)'));
 const f=Math.floor(t*12);c.globalCompositeOperation='overlay';c.globalAlpha=.055;const ox=Math.floor(hsh(f)*256),oy=Math.floor(hsh(f+.5)*256);for(let x=-ox;x<W;x+=256)for(let y=-oy;y<H;y+=256)c.drawImage(GRAO,x,y);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
// reflexo ondulado do que já foi desenhado acima da linha d'água y (coordenadas da camada atual)
function reflexo(y,h,t,{a=.45,amp=9,x0=-3000,x1=4000,est=1,tom=null}={}){const m=c.getTransform(),Y=m.d*y+m.f,HH=h*m.d,X0=Math.max(0,m.a*x0+m.e),X1=Math.min(W,m.a*x1+m.e);if(X1-X0<2||Y>H||Y<20)return;
 cR.globalCompositeOperation='copy';cR.drawImage(c.canvas,0,0,W/2,H/2);c.save();c.setTransform(1,0,0,1,0,0);const p=5;for(let d=0;d<HH&&Y+d<H;d+=p){const sy=Y-d*est-p;if(sy<0)break;const k=d/HH;c.globalAlpha=a*Math.pow(1-k,.8);const dx=Math.sin(d*.09/(1+k)+t*2.6)*amp*(.25+k)+Math.sin(d*.031-t*1.7)*amp*.6*k;c.drawImage(cR.canvas,X0/2,sy/2,(X1-X0)/2,p/2,X0+dx,Y+d,X1-X0,p+.6)}c.restore()}
// sprite desfocado (primeiro plano / fundo fora de foco)
function sprB(key,w,h,fn,x,y,bl=8,q=.6){let k=CC.get(key);if(!k){const a=cached(key+'_n',w,h,fn,q),n=new OffscreenCanvas(a.width,a.height),o=n.getContext('2d');o.filter=`blur(${bl*q}px)`;o.drawImage(a,0,0);CC.set(key,n);CC.delete(key+'_n');k=n}c.drawImage(k,x,y,w,h)}
function nevoa(y,h,col,a=.5){const m=mix(col,col,0);rect(-900,y-h/2,2900,h,lg(0,y-h/2,0,y+h/2,[0,m+'00'],[.5,m+Math.round(a*255).toString(16).padStart(2,'0')],[1,m+'00']))}
function feixes(pts,col,a){c.save();c.globalCompositeOperation='screen';pts.forEach(([x0,y0,w0,x1,y1,w1])=>pl([[x0,y0],[x0+w0,y0],[x1+w1,y1],[x1,y1]],lg(x0,y0,x1,y1,`rgba(${col},${a})`,`rgba(${col},0)`),0));c.restore()}
function sombraFolhas(t,y0,y1,a=.2,sd=0){c.save();for(let i=0;i<38;i++){const x=hsh(i+sd)*1500-200+sn(t,.13,i*.1)*12,y=lp(y0,y1,hsh(i*3+sd)),r=26+50*hsh(i*7+sd);ell(x,y,r*1.5,r*.38,`rgba(24,20,60,${a})`,0)}c.restore()}
