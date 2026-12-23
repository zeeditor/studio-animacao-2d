// ===== Base de desenho: primitivas, câmera em camadas, easing =====
const W=1080,H=1920,OL='#1a1013';
let c=null, T=0; const K={x:0,y:0,z:1};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lp=(a,b,k)=>a+(b-a)*k;
const io=k=>{k=cl(k);return k*k*(3-2*k)}, eo=k=>1-Math.pow(1-cl(k),3), ei=k=>Math.pow(cl(k),3);
const back=k=>{k=cl(k);const s=1.9;return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)};
const rg=(t,a,b)=>cl((t-a)/(b-a)); const seg=(t,a,b,e=io)=>e(rg(t,a,b));
const sn=(t,f=1,p=0)=>Math.sin((t*f+p)*Math.PI*2);
const hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(lp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const PC=new Map(); const P2=d=>{let p=PC.get(d);if(!p){p=new Path2D(d);if(PC.size<6000)PC.set(d,p)}return p};
function g(fn,x=0,y=0,s=1,r=0,sy){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy??Math.abs(s));fn();c.restore()}
function sv(d,fill,lw=6,st=OL){const p=typeof d==='string'?P2(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke(p)}return p}
function ell(x,y,rx,ry,fill,lw=6,st=OL,r=0){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),r,0,7);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke()}}
function rr(x,y,w,h,r,fill,lw=6,st=OL){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke()}}
function pl(pts,fill,lw=6,st=OL,close=true){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.stroke()}}
function ln(pts,lw,st=OL){pl(pts,null,lw,st,false)}
function limb(pts,w,fill,lw=6){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.lineWidth=w+lw*2;c.strokeStyle=OL;c.stroke();c.lineWidth=w;c.strokeStyle=fill;c.stroke()}
function lg(x0,y0,x1,y1,...st){const q=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>Array.isArray(s)?q.addColorStop(s[0],s[1]):q.addColorStop(i/(st.length-1),s));return q}
function rgr(x,y,r,a,b,r0=0){const q=c.createRadialGradient(x,y,r0,x,y,r);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function glow(x,y,r,col,a=1,op='lighter'){c.save();c.globalCompositeOperation=op;c.globalAlpha=a;rect(x-r,y-r,2*r,2*r,rgr(x,y,r,col,col.slice(0,7)+'00'));c.restore()}
function al(a,fn){c.save();c.globalAlpha*=a;fn();c.restore()}
function clip(p,fn){c.save();c.clip(p);fn();c.restore()}
function lay(p,fn){c.save();const z=1+(K.z-1)*p;c.translate(540,960);c.scale(z,z);c.translate(-540-K.x*p,-960-K.y*p);fn();c.restore()}
function cam(x,y,z){K.x=x;K.y=y;K.z=z}
function tint(col,a,op='source-over'){c.save();c.globalCompositeOperation=op;c.globalAlpha=a;rect(0,0,W,H,col);c.restore()}
function txt(s,x,y,sz,fill,lw=0,st=OL,al='center',ls=0){c.save();c.font=`${sz}px Anton`;c.textAlign=al;c.textBaseline='middle';c.letterSpacing=ls+'px';if(lw){c.lineWidth=lw;c.strokeStyle=st;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y);c.restore()}
function shadow(x,y,rx,ry=rx*.17,a=.28){ell(x,y,rx,ry,`rgba(15,8,20,${a})`,0)}
// cache de camadas estáticas pesadas
const CC=new Map();
function cached(key,w,h,fn,q=1.3){let k=CC.get(key);if(!k){k=new OffscreenCanvas(w*q,h*q);const o=c;c=k.getContext('2d');c.lineJoin=c.lineCap='round';c.scale(q,q);fn();c=o;CC.set(key,k)}return k}
function spr(key,w,h,fn,x=0,y=0,q=1.3){c.drawImage(cached(key,w,h,fn,q),x,y,w,h)}

// ===== Natureza =====
function ceu(...st){rect(0,0,W,H,lg(0,0,0,1300,...st))}
function sol(x,y,r,col='#fff3c0',gl='#ffcf6b'){glow(x,y,r*4.2,gl,.55);ell(x,y,r,r,col,0)}
function nuvem(x,y,s,f='#ffffff',sh='#d3e6f2',a=.95){al(a,()=>g(()=>{const d='M-120 30C-165 28-160-22-118-22C-110-70-40-84-18-46C10-82 78-66 80-22C130-30 142 28 100 30Z';c.fillStyle=f;c.fill(P2(d));clip(P2(d),()=>{ell(10,48,150,38,sh,0)})},x,y,s))}
function nuvens(t,y,cs,sh,a,n=4,seed=1){for(let i=0;i<n;i++){const s=.7+hsh(i+seed)*.8;nuvem(((hsh(i*3+seed)*1500+t*(6+6*s))%1500)-200,y+hsh(i*7+seed)*260,s,cs,sh,a)}}
function copa(x,y,r,col,lw=5,seed=0){ // copa arredondada com volume
  const n=9;let d='';for(let i=0;i<n;i++){const a=i/n*6.283-1.57,b=(i+1)/n*6.283-1.57,k=r*(.9+.16*hsh(seed+i)),k2=r*(.9+.16*hsh(seed+(i+1)%n));const p=[x+Math.cos(a)*k,y+Math.sin(a)*k*.86],q=[x+Math.cos(b)*k2,y+Math.sin(b)*k2*.86];if(!i)d=`M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;d+=`A${(r*.38).toFixed(1)} ${(r*.38).toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`}
  const p=sv(d+'Z',col,lw);clip(p,()=>{ell(x+r*.3,y+r*.55,r*1.05,r*.7,'rgba(20,10,60,.2)',0);ell(x-r*.35,y-r*.42,r*.45,r*.28,'rgba(255,255,190,.22)',0);
    for(let i=0;i<5;i++){const a=x+(hsh(seed+i*3)-.5)*r*1.4,b=y+(hsh(seed+i*5)-.5)*r;ln([[a-r*.09,b],[a,b+r*.06],[a+r*.09,b]],3,'rgba(15,20,40,.25)')}})}
function arvore(x,y,s,col='#3f9a4c',t=0,seed=0,tr='#7a4a2c'){g(()=>{shadow(0,2,95);sv('M-17 0C-10-60-12-110-22-160L24-160C12-110 12-60 20 0Z',tr,5);ln([[-4,-120],[-40,-175]],12,OL);ln([[-4,-120],[-40,-175]],5,tr);g(()=>{copa(-62,-215,70,mix(col,'#123040',.18),5,seed);copa(64,-210,72,mix(col,'#123040',.12),5,seed+4);copa(0,-270,98,col,5,seed+9)},0,0,1,sn(t,.16,seed*.3)*.012)},x,y,s)}
function palma(x,y,s,t=0,seed=0,col='#4b8f4a'){g(()=>{shadow(0,2,50);const b=sn(t,.2,seed)*7;sv(`M-10 0C-6-120 ${-8+b}-240 ${-7+b}-330L${9+b}-330C${10+b}-240 8-120 12 0Z`,'#8b6a48',5);for(let i=1;i<9;i++)ln([[-8+b*i/12,-i*36],[10+b*i/12,-i*36+5]],3,'rgba(30,15,15,.45)');
  for(let i=0;i<11;i++){const a=-Math.PI*(.02+.96*i/10)+sn(t,.24,seed+i*.1)*.05;const r=128+14*hsh(i+seed);g(()=>{sv(`M0 0C${r*.4} -30 ${r*.8} -24 ${r} 6C${r*.8} 14 ${r*.4} 16 0 0Z`,i%2?col:mix(col,'#123040',.22),4);ln([[8,0],[r*.85,0]],2.5,'rgba(20,20,30,.35)')},b,-334,1,a)}},x,y,s)}
function capim(x,y,s,t,col='#5fae3f',n=6,seed=0){g(()=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*15,h=46+34*hsh(seed+i),b=u*.5+sn(t,.35,seed*.37+i*.06)*9;sv(`M${u-7} 2Q${u+b*.3}${-h*.6} ${u+b}${-h}Q${u+b*.3+7}${-h*.5} ${u+8} 2Z`,i%2?col:mix(col,'#0d3030',.2),2.6,mix(col,'#0c1a24',.72))}},x,y,s)}
function capimFx(y,s,t,col,n=14,seed=0,x0=-80,x1=1160){for(let i=0;i<n;i++)capim(lp(x0,x1,(i+.6*hsh(seed+i))/n),y+hsh(seed+i*3)*26,s*(.8+.5*hsh(seed+i*5)),t,col,6,seed+i)}
function agua(y0,y1,t,a='#5db7d6',b='#1f6f9e',li='rgba(255,255,255,.4)',x0=-300,x1=1380){rect(x0,y0,x1-x0,y1-y0,lg(0,y0,0,y1,a,b));for(let i=0;i<26;i++){const k=i/26,y=y0+6+(y1-y0)*k*k*1.02,w=(40+150*hsh(i))*(0.5+k),x=lp(x0,x1,(hsh(i*3.3)+t*.012*(1+k)*(i%2?1:-1)+4)%1);ln([[x,y],[x+w*.5,y+3+sn(t,.5,hsh(i))*2.5],[x+w,y]],2+3*k,li)}}
function aguape(x,y,s,t){g(()=>{ell(0,6,72,13,'rgba(10,30,60,.25)',0);for(const[a,b,r]of[[-46,2,24],[42,4,25],[-14,-8,26],[18,8,22]])ell(a,b+sn(t,.3,a)*1.5,r,r*.52,a%4?'#4f9d45':'#3c8740',4);sv('M0-10L0-46',null,5,'#3c8740');for(let i=0;i<5;i++)ell(Math.cos(i*1.26)*10,-52+Math.sin(i*1.26)*9,8,8,'#a77be0',3)},x,y,s)}
function cerca(x,y,n,w,h=130,col='#94633b'){for(let k=0;k<2;k++)rr(x-20,y-h*(.82-.42*k),n*w+40,17,5,mix(col,'#ffffff',.08),5);for(let i=0;i<=n;i++){rr(x+i*w-12,y-h,24,h+6,6,col,5);ln([[x+i*w-3,y-h+18],[x+i*w-3,y-20]],3,'rgba(40,15,10,.35)')}}
function chama(x,y,s,t,seed=0){g(()=>{const f=(k,col,lw)=>{const a=sn(t,1.7,seed)*13,b=sn(t,2.3,seed+.4)*15,h=k*(1+.13*sn(t,2.9,seed));sv(`M${-52*k} 0C${-78*k} ${-60*h} ${-28*k+a} ${-80*h} ${-34*k+b} ${-136*h}C${-6*k} ${-116*h} ${-8*k} ${-160*h} ${10*k+a} ${-208*h}C${16*k} ${-150*h} ${46*k+b} ${-140*h} ${36*k+a} ${-96*h}C${64*k} ${-84*h} ${70*k} ${-40*h} ${52*k} 0Z`,col,lw)};f(1,'#e8471f',5);f(.72,'#ff9124',0);f(.42,'#ffe071',0)},x,y,s)}
function fumaca(x,y,t,{n=9,col='#4a4048',a=.5,w=60,h=700,r=60,seed=0,v=.13,dx=120}={}){for(let i=0;i<n;i++){const u=(hsh(seed+i)+t*v)%1;al(a*Math.sin(Math.PI*Math.pow(u,.6)),()=>{const X=x+(hsh(seed+i*7)-.5)*w+dx*u*u+sn(t,.2,i)*16*u,Y=y-u*h,R=r*(.6+1.9*u);const q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,col);q.addColorStop(.6,col+'c0');q.addColorStop(1,col+'00');ell(X,Y,R,R,q,0)})}}
function vapor(x,y,t,n=3,s=1){for(let i=0;i<n;i++){const u=(t*.45+i/n)%1;al(.55*Math.sin(Math.PI*u),()=>g(()=>sv(`M0 0C-22-26 22-46 0-74C-14-92 8-108 0-124`,null,11,'#ffffff'),x+(i-(n-1)/2)*62*s,y-u*70*s,s))}}
function part(t,n,col,{seed=0,vx=20,vy=-30,r=4,a=.7,y0=0,y1=1920}={}){for(let i=0;i<n;i++){const x=((hsh(seed+i)*1300+t*vx*(.5+hsh(i*3)))%1300+1300)%1300-110,h=y1-y0,y=y0+((hsh(seed+i*5)*h+t*vy*(.5+hsh(i*9)))%h+h)%h;al(a*(.5+.5*sn(t,.5,hsh(i))),()=>ell(x,y,r*(.5+hsh(i*7)),r*(.5+hsh(i*7)),col,0))}}
function raios(x,y,t,n=6,a=.16,len=1700,col='255,240,190'){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const g0=1.2+(i-(n-1)/2)*.2+sn(t,.05,i*.3)*.04,w=.05+.03*hsh(i);const q=c.createRadialGradient(x,y,0,x,y,len);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);pl([[x,y],[x+Math.cos(g0-w)*len,y+Math.sin(g0-w)*len],[x+Math.cos(g0+w)*len,y+Math.sin(g0+w)*len]],q,0)}c.restore()}
// ===== Construções =====
function predio(x,y,w,h,col,seed=0,lit=0,lw=4){rr(x,y-h,w,h+4,4,lg(x,0,x+w,0,col,mix(col,'#141030',.22)),lw);const n=Math.max(2,Math.floor(w/44)),m=Math.floor(h/58);for(let i=0;i<n;i++)for(let j=0;j<m;j++)rr(x+12+i*(w-24)/n+3,y-h+18+j*56,(w-24)/n-9,30,2,hsh(seed+i*7+j*13)<lit?'#ffd978':mix(col,lit?'#1a1838':'#e3f4ff',.55),lw?2.5:0)}
function casa(x,y,s,col='#f0c987',roof='#b9543a',door='#3f7f86'){g(()=>{shadow(0,4,330,30);rr(-270,-265,540,268,6,lg(0,-265,0,0,col,mix(col,'#5a2a30',.18)),6);rect(-267,-60,534,58,mix(col,'#7a3a30',.35));pl([[-310,-255],[-215,-400],[215,-400],[310,-255]],lg(0,-400,0,-255,mix(roof,'#ffffff',.1),roof),6);for(let i=1;i<4;i++)ln([[-310+i*24-24+8,-255-i*36+6],[310-i*24+24-8,-255-i*36+6]],3,'rgba(60,15,15,.35)');for(let i=-5;i<6;i++)ln([[i*42,-398],[i*56,-257]],3,'rgba(60,15,15,.28)');
  rr(-55,-212,110,214,5,door,6);ell(32,-104,7,7,'#f2c14e',3);for(const wx of[-200,118]){rr(wx,-200,96,92,4,'#9fd4e6',6);ln([[wx+48,-198],[wx+48,-110]],5);ln([[wx+2,-154],[wx+94,-154]],5);rr(wx-8,-106,112,14,3,'#fff4dc',4);for(let i=0;i<4;i++)ell(wx+12+i*24,-114,12,11,['#e84f5f','#f6b73c'][i%2],3)}},x,y,s)}
function barraco(x,y,s){g(()=>{shadow(0,4,240,24);rr(-190,-210,380,212,3,'#a07a5a',6);for(let i=1;i<9;i++)ln([[-190+i*42,-208],[-190+i*42,0]],3,'rgba(40,20,20,.4)');pl([[-225,-205],[-195,-262],[215,-238],[225,-196]],'#8d8f98',6);for(let i=0;i<9;i++)ln([[-190+i*46,-258+i*2.6],[-200+i*48,-207+i*1]],3,'rgba(30,30,50,.45)');rr(-150,-160,90,162,2,'#6d4b38',6);rr(20,-150,100,72,2,'#38405a',6);ln([[70,-150],[70,-78]],4);pl([[-10,-60],[60,-64],[64,-14],[-8,-10]],'#c4a07b',4)},x,y,s)}
function placa(x,y,s,linhas,{col='#1f7a4c',w=430,poste=300,fs=70,r=0,tc='#fff'}={}){g(()=>{const h=linhas.length*fs*1.22+46;rr(-w*.32-9,-poste,18,poste,4,'#8c8f99',5);rr(w*.32-9,-poste,18,poste,4,'#8c8f99',5);rr(-w/2,-poste-h,w,h,16,lg(0,-poste-h,0,-poste,mix(col,'#ffffff',.1),col),7);rr(-w/2+11,-poste-h+11,w-22,h-22,9,null,4,tc);linhas.forEach((l,i)=>txt(l,0,-poste-h+28+fs*.6+i*fs*1.22,fs,tc,0,OL,'center',2))},x,y,s,r)}
function poste(x,y,s,on=0){g(()=>{rr(-9,-620,18,622,4,'#3c3f52',5);sv('M0-612C40-640 90-640 120-622',null,20);sv('M0-612C40-640 90-640 120-622',null,10,'#3c3f52');rr(98,-630,62,20,6,'#3c3f52',5);if(on){ell(129,-606,24,8,'#ffe9a8',0);c.save();c.globalCompositeOperation='lighter';pl([[108,-604],[150,-604],[290,0],[-30,0]],lg(0,-604,0,0,`rgba(255,214,120,${.42*on})`,'rgba(255,214,120,.04)'),0);c.restore()}},x,y,s)}
