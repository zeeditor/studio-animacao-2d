// Motor: helpers de tempo, desenho e câmera. Tudo é função pura do tempo.
const W=1080,H=1920,INK='#1d1412',PI=Math.PI,TAU=PI*2; let c;
const {sin,cos,abs,min,max,floor,hypot,atan2}=Math;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k;
const lin=(t,a,b)=>clamp((t-a)/(b-a));
const sm=(t,a,b)=>{const k=lin(t,a,b);return k*k*(3-2*k)};
const eo=(t,a,b)=>1-Math.pow(1-lin(t,a,b),3), ei=(t,a,b)=>Math.pow(lin(t,a,b),2.4);
const pop=(t,a,d=.45)=>{const k=lin(t,a,a+d);if(k<=0)return 0;const s=1.9;return 1+(s+1)*Math.pow(k-1,3)+s*Math.pow(k-1,2)};
const rnd=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)};
const wob=(t,f=1,p=0)=>sin(t*f*TAU+p)*.65+sin(t*f*1.73*TAU+p*2.3)*.35;
const LG=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((k,i)=>g.addColorStop(s.length>1?i/(s.length-1):0,k));return g};
const RG=(x,y,r,...s)=>{const g=c.createRadialGradient(x,y,0,x,y,r);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g};
function mixc(a,b,k){const X=h=>h.length===4?'#'+[1,2,3].map(i=>h[i]+h[i]).join(''):h;a=X(a);b=X(b);const f=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));const A=f(a),B=f(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],clamp(k))).toString(16).padStart(2,'0')).join('')}
const dk=(h,k=.25)=>mixc(h,'#140a1c',k),lt=(h,k=.25)=>mixc(h,'#fff6e0',k);
function fs(fill,lw=6,st=INK){if(fill){c.fillStyle=fill;c.fill()}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.lineJoin='round';c.lineCap='round';c.stroke()}}
function el(x,y,rx,ry,fill,lw=6,st=INK,rot=0){c.beginPath();c.ellipse(x,y,max(0,rx),max(0,ry),rot,0,TAU);fs(fill,lw,st)}
function rr(x,y,w,h,r,fill,lw=6,st=INK){c.beginPath();c.roundRect(x,y,w,h,r);fs(fill,lw,st)}
function poly(p,fill,lw=6,close=true,st=INK){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath();fs(fill,lw,st)}
function blobPath(p,close=true){const n=p.length;c.beginPath();if(close){const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(p[n-1],p[0]);c.moveTo(...s);for(let i=0;i<n;i++){const e=m(p[i],p[(i+1)%n]);c.quadraticCurveTo(p[i][0],p[i][1],e[0],e[1])}c.closePath()}else{c.moveTo(...p[0]);for(let i=1;i<n-1;i++){c.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2)}c.lineTo(...p[n-1])}}
function blob(p,fill,lw=6,st=INK){blobPath(p);fs(fill,lw,st)}
function curve(p,lw=6,st=INK){blobPath(p,false);fs(null,lw,st)}
function svg(d,fill,lw=6,st=INK){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.lineWidth=lw;c.strokeStyle=st;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
function G(x,y,s,r,fn){c.save();c.translate(x,y);if(r)c.rotate(r);if(Array.isArray(s))c.scale(s[0],s[1]);else if(s!==1)c.scale(s,s);fn();c.restore()}
function clipDo(pathFn,fn){c.save();pathFn();c.clip();fn();c.restore()}
function al(a,fn){c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
// membro: contorno grosso por baixo, cor por cima (junta invisível em qualquer ângulo)
function limb(pts,w,col,o=6){c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=INK;c.lineWidth=w+o*2;c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
let CAM={x:0,y:0,z:1,r:0};
function cam(x=0,y=0,z=1,r=0){CAM={x,y,z,r}}
function L(p,fn){c.save();c.translate(W/2,H/2);const z=1+(CAM.z-1)*p;c.scale(z,z);c.rotate(CAM.r*p);c.translate(-W/2-CAM.x*p,-H/2-CAM.y*p);fn();c.restore()}
function full(fill){c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=fill;c.fillRect(0,0,W,H);c.restore()}
function glow(x,y,r,col,a=1){c.save();c.globalCompositeOperation='screen';c.globalAlpha*=clamp(a);c.fillStyle=RG(x,y,r,col,mixc(col,'#000000',.7),'#000000');c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function mult(col,a=1){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.globalAlpha=a;c.fillStyle=col;c.fillRect(0,0,W,H);c.restore()}
function vinheta(a=.5){c.save();c.setTransform(1,0,0,1,0,0);const g=c.createRadialGradient(W/2,H*.47,H*.3,W/2,H*.47,H*.66);g.addColorStop(0,'rgba(20,8,10,0)');g.addColorStop(1,`rgba(20,8,10,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
function txt(s,x,y,sz,col='#fff',lw=0,al_='center',st=INK){c.font=`${sz}px Anton`;c.textAlign=al_;c.textBaseline='middle';if(lw){c.lineWidth=lw;c.lineJoin='round';c.strokeStyle=st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
// copa/arbusto com borda em gomos
function puff(x,y,rx,ry,n,fill,lw=7,bump=1.3,ph=0){c.beginPath();for(let i=0;i<=n;i++){const a=ph+i*TAU/n,k=a-PI/n,r=.93+.1*rnd(i%n+n),q=bump-.1+.16*rnd(i%n+3*n);if(!i)c.moveTo(x+cos(a)*rx*(.93+.1*rnd(n)),y+sin(a)*ry*(.93+.1*rnd(n)));else c.quadraticCurveTo(x+cos(k)*rx*q,y+sin(k)*ry*q,x+cos(a)*rx*(i===n?.93+.1*rnd(n):r),y+sin(a)*ry*(i===n?.93+.1*rnd(n):r))}c.closePath();fs(fill,lw)}
// silhueta sólida: desenha em buffer e pinta numa cor só
let _sil;function silh(fn,col,a){_sil=_sil||new OffscreenCanvas(W,H);const b=c,m=b.getTransform();c=_sil.getContext('2d',{willReadFrequently:true});c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.save();c.setTransform(m);fn();c.restore();c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c=b;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.drawImage(_sil,0,0);c.restore()}
// cache de fundos estáticos (desenhados uma vez)
const _C={};function cache(k,w,h,fn){if(!_C[k]){const o=new OffscreenCanvas(w,h),b=c;c=o.getContext('2d');fn();c=b;_C[k]=o}return _C[k]}
const soft=(x,y,rx,ry,a=.3)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);c.fillStyle=RG(0,0,rx,`rgba(20,8,20,${a})`,`rgba(20,8,20,${a*.75})`,'rgba(20,8,20,0)');c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore()};
