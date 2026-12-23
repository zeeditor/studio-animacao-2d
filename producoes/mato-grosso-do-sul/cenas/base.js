// ===== Base de desenho: primitivas, câmera em camadas, easing =====
const W=1080,H=1920,OL='#1a1013';
let c=null, T=0; const K={x:0,y:0,z:1};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lp=(a,b,k)=>a+(b-a)*k;
const io=k=>{k=cl(k);return k*k*(3-2*k)}, eo=k=>1-Math.pow(1-cl(k),3), ei=k=>Math.pow(cl(k),3);
const back=k=>{k=cl(k);const s=1.9;return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)};
const rg=(t,a,b)=>cl((t-a)/(b-a)); const seg=(t,a,b,e=io)=>e(rg(t,a,b));
const sn=(t,f=1,p=0)=>Math.sin((t*f+p)*Math.PI*2);
const hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,k)=>{if(a.length===4)a='#'+[...a.slice(1)].map(q=>q+q).join('');if(b.length===4)b='#'+[...b.slice(1)].map(q=>q+q).join('');const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(lp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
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
function cam(x,y,z){K.x=x+sn(T,.11)*6+sn(T,.27,.3)*2;K.y=y+sn(T,.083,.2)*5;K.z=z}
function tint(col,a,op='source-over'){c.save();c.globalCompositeOperation=op;c.globalAlpha=a;rect(0,0,W,H,col);c.restore()}
function txt(s,x,y,sz,fill,lw=0,st=OL,al='center',ls=0){c.save();c.font=`${sz}px Anton`;c.textAlign=al;c.textBaseline='middle';c.letterSpacing=ls+'px';if(lw){c.lineWidth=lw;c.strokeStyle=st;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=fill;c.fillText(s,x,y);c.restore()}
function shadow(x,y,rx,ry=rx*.17,a=.28){ell(x,y,rx,ry,`rgba(15,8,20,${a})`,0)}
// cache de camadas estáticas pesadas
const CC=new Map();
function cached(key,w,h,fn,q=1.3){let k=CC.get(key);if(!k){k=new OffscreenCanvas(w*q,h*q);const o=c;c=k.getContext('2d');c.lineJoin=c.lineCap='round';c.scale(q,q);fn();c=o;CC.set(key,k)}return k}
function spr(key,w,h,fn,x=0,y=0,q=1.3){c.drawImage(cached(key,w,h,fn,q),x,y,w,h)}

// ===== Natureza =====
function copaSimples(x,y,r,col,lw=5,seed=0){ // copa arredondada com volume
  const n=9;let d='';for(let i=0;i<n;i++){const a=i/n*6.283-1.57,b=(i+1)/n*6.283-1.57,k=r*(.9+.16*hsh(seed+i)),k2=r*(.9+.16*hsh(seed+(i+1)%n));const p=[x+Math.cos(a)*k,y+Math.sin(a)*k*.86],q=[x+Math.cos(b)*k2,y+Math.sin(b)*k2*.86];if(!i)d=`M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;d+=`A${(r*.38).toFixed(1)} ${(r*.38).toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`}
  const p=sv(d+'Z',col,lw);clip(p,()=>{ell(x+r*.3,y+r*.55,r*1.05,r*.7,'rgba(20,10,60,.2)',0);ell(x-r*.35,y-r*.42,r*.45,r*.28,'rgba(255,255,190,.22)',0);
    for(let i=0;i<5;i++){const a=x+(hsh(seed+i*3)-.5)*r*1.4,b=y+(hsh(seed+i*5)-.5)*r;ln([[a-r*.09,b],[a,b+r*.06],[a+r*.09,b]],3,'rgba(15,20,40,.25)')}})}
function capimFx(y,s,t,col,n=14,seed=0,x0=-80,x1=1160){for(let i=0;i<n;i++)capim(lp(x0,x1,(i+.6*hsh(seed+i))/n),y+hsh(seed+i*3)*26,s*(.8+.5*hsh(seed+i*5)),t,col,6,seed+i)}
function chama(x,y,s,t,seed=0){const jx=(hsh(seed*13)-.5)*64*s,jl=.82+.36*hsh(seed*29),jh=.72+.62*hsh(seed*17);ell(x+jx,y+2,120*s,20*s,'rgba(255,150,40,.35)',0);g(()=>{c.scale(jl,jh);c.transform(1,0,-.1*sn(t,.9,seed)-.06,1,0,0);const f=(k,col,lw)=>{const a=sn(t,1.7,seed)*13,b=sn(t,2.3,seed+.4)*15,h=k*(1+.13*sn(t,2.9,seed));sv(`M${-52*k} 0C${-78*k} ${-60*h} ${-28*k+a} ${-80*h} ${-34*k+b} ${-136*h}C${-6*k} ${-116*h} ${-8*k} ${-160*h} ${10*k+a} ${-208*h}C${16*k} ${-150*h} ${46*k+b} ${-140*h} ${36*k+a} ${-96*h}C${64*k} ${-84*h} ${70*k} ${-40*h} ${52*k} 0Q0 ${20*k} ${-52*k} 0Z`,col,lw)};f(1,'#e8471f',5);f(.72,'#ff9124',0);f(.42,'#ffe071',0);for(let i=0;i<3;i++){const u=(t*1.3+hsh(seed+i))%1,X=(hsh(seed*3+i)-.5)*70+sn(t,1.1,i*.3+seed)*14,r=9*(1-u)+2;sv(`M${X-r} ${-150-u*190}Q${X} ${-150-u*190-r*3.4} ${X+r} ${-150-u*190}Q${X} ${-150-u*190+r*1.6} ${X-r} ${-150-u*190}Z`,i%2?'#ff9124':'#ff6a2a',2)}},x+jx,y,s)}
function fumaca(x,y,t,{n=9,col='#4a4048',a=.5,w=60,h=700,r=60,seed=0,v=.13,dx=120}={}){for(let i=0;i<n;i++){const u=(hsh(seed+i)+t*v)%1;al(a*Math.sin(Math.PI*Math.pow(u,.6)),()=>{const X=x+(hsh(seed+i*7)-.5)*w+dx*u*u+sn(t,.2,i)*16*u,Y=y-u*h,R=r*(.6+1.9*u);const q=c.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,col);q.addColorStop(.6,col+'c0');q.addColorStop(1,col+'00');ell(X,Y,R,R,q,0)})}}
function vapor(x,y,t,n=3,s=1){for(let i=0;i<n;i++){const u=(t*.45+i/n)%1;al(.55*Math.sin(Math.PI*u),()=>g(()=>sv(`M0 0C-22-26 22-46 0-74C-14-92 8-108 0-124`,null,11,'#ffffff'),x+(i-(n-1)/2)*62*s,y-u*70*s,s))}}
function part(t,n,col,{seed=0,vx=20,vy=-30,r=4,a=.7,y0=0,y1=1920}={}){for(let i=0;i<n;i++){const x=((hsh(seed+i)*1300+t*vx*(.5+hsh(i*3)))%1300+1300)%1300-110,h=y1-y0,y=y0+((hsh(seed+i*5)*h+t*vy*(.5+hsh(i*9)))%h+h)%h;al(a*(.5+.5*sn(t,.5,hsh(i))),()=>ell(x,y,r*(.5+hsh(i*7)),r*(.5+hsh(i*7)),col,0))}}
function raios(x,y,t,n=6,a=.16,len=1700,col='255,240,190'){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const g0=1.2+(i-(n-1)/2)*.2+sn(t,.05,i*.3)*.04,w=.05+.03*hsh(i);const q=c.createRadialGradient(x,y,0,x,y,len);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);pl([[x,y],[x+Math.cos(g0-w)*len,y+Math.sin(g0-w)*len],[x+Math.cos(g0+w)*len,y+Math.sin(g0+w)*len]],q,0)}c.restore()}
// ===== Construções =====
function placa(x,y,s,linhas,{col='#1f7a4c',w=430,poste=300,fs=70,r=0,tc='#fff'}={}){g(()=>{const h=linhas.length*fs*1.22+46;rr(-w*.32-9,-poste,18,poste,4,'#8c8f99',5);rr(w*.32-9,-poste,18,poste,4,'#8c8f99',5);rr(-w/2,-poste-h,w,h,16,lg(0,-poste-h,0,-poste,mix(col,'#ffffff',.1),col),7);rr(-w/2+11,-poste-h+11,w-22,h-22,9,null,4,tc);linhas.forEach((l,i)=>txt(l,0,-poste-h+28+fs*.6+i*fs*1.22,fs,tc,0,OL,'center',2))},x,y,s,r)}
