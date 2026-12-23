let PREV=null;
function filtroPlano(p,t){const D=p.b-p.a;c.save();K.x=K.y=0;K.z=1;T=p.a+t;c.lineJoin=c.lineCap='round';p.fn(t,cl(t/D),D);c.restore()}
function grade(q){c.save();const v=c.createRadialGradient(540,860,620,540,960,1240);v.addColorStop(0,'rgba(20,8,30,0)');v.addColorStop(1,'rgba(20,8,30,.46)');rect(0,0,W,H,v);rect(0,1250,W,670,lg(0,1250,0,1920,'rgba(20,8,30,0)','rgba(20,8,30,.3)'));c.restore()}
function borrao(dx){const o=PREV.getContext('2d');o.globalAlpha=1;o.drawImage(c.canvas,0,0);const n=9;for(let i=1;i<=n;i++){c.globalAlpha=1/(i+1);const k=(i/n-.5)*dx;c.drawImage(PREV,k,0);c.drawImage(PREV,k-Math.sign(k||1)*W,0)}c.globalAlpha=1}
const VERM=new Set(),AM=new Set();
function legendas(t){for(const b of LEG){if(t<b.a-.02||t>b.b)continue;c.save();const FS=92;c.font=FS+'px Anton';c.letterSpacing='1.5px';c.textBaseline='alphabetic';c.lineJoin='round';const sp=24;const sai=1-rg(t,b.b-.1,b.b);c.globalAlpha=sai;
 b.l.forEach((lin,i)=>{const ws=lin.map(w=>c.measureText(w.w).width),tot=ws.reduce((a,x)=>a+x,0)+sp*(lin.length-1);let x=540-tot/2;const esc=Math.min(1,940/tot);const y=(b.l.length>1?1512:1560)+i*112;c.save();c.translate(540,y);c.scale(esc,esc);c.translate(-540,-y);
  lin.forEach((w,j)=>{const k=rg(t,w.a-.02,w.a+.14);if(k>0){const s=lp(.72,1,back(k)),mx=x+ws[j]/2;c.save();c.globalAlpha*=eo(k*1.6);c.translate(mx,y-32+(1-eo(k))*14);c.scale(s,s);c.textAlign='center';c.lineWidth=22;c.strokeStyle='#120a12';c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=10;c.shadowOffsetY=7;c.strokeText(w.w,0,32);c.shadowColor='transparent';c.fillStyle=w.c||'#ffffff';c.fillText(w.w,0,32);c.restore()}x+=ws[j]+sp});c.restore()});c.restore()}}
window.__init=()=>{c=document.getElementById('cv').getContext('2d',{alpha:false});PREV=new OffscreenCanvas(W,H);PL.forEach((p,i)=>p.b=PL[i+1]?PL[i+1].a:DUR)};
const DUR=121.0;
window.__cena={width:W,height:H,fps:30,duration:DUR,planos:()=>PL.map(p=>[p.nome,p.a,p.b,p.tr]),seek(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';let i=0;while(i<PL.length-1&&PL[i+1].a<=t+1e-6)i++;const p=PL[i],nx=PL[i+1],lt=t-p.a;
 if(p.tr==='fade'&&i&&lt<.36){filtroPlano(PL[i-1],t-PL[i-1].a);grade();const o=PREV.getContext('2d');o.drawImage(c.canvas,0,0);filtroPlano(p,lt);grade();c.globalAlpha=1-io(lt/.36);c.drawImage(PREV,0,0);c.globalAlpha=1}
 else{filtroPlano(p,lt);grade()}
 if(p.tr==='flash'&&lt<.25)rect(0,0,W,H,`rgba(255,250,230,${.85*(1-lt/.25)})`);
 if(p.tr==='whip'&&lt<.14)borrao(900*(1-lt/.14)**1.5+20);if(nx&&nx.tr==='whip'&&nx.a-t<.12)borrao(900*(1-(nx.a-t)/.12)**1.5+20);
 legendas(t)},
 validar(){ // locomoção: joelhos, deslizamento e extensão nas caminhadas usadas
  const out={};for(const[n,s,v,run]of[['mae',1,150],['menino',1,150],['menino',1.12,430,1],['amiga',1.12,430,1],['pai',1.08,110],['menino',1,120],['policial',1,130]]){const sp=F[n],w=andar(sp,s,{x0:0,v,run});const am=t=>{const X=w.x(t)/s,ph=w.ph(t),hip=sp.leg*(run?.86:.915)-Math.cos(ph*Math.PI*2)*(run?14:4),pes={},quadris={},joelhos={},tornozelos={};for(const k of['N','F']){const e=w.f(k,t),q={x:X+(k==='N'?3:-3),y:-hip},r=ikPerna(q,e.tornozelo,sp.leg*.5,sp.leg*.5-20,w.dir);pes[k]=e;quadris[k]=q;joelhos[k]=r.joelho;tornozelos[k]=r.tornozelo}return{pes,quadris,joelhos,tornozelos,geo:w.f,coxa:sp.leg*.5,canela:sp.leg*.5-20,frente:w.dir,escala:s}};const r=validarLocomocao(am,{de:.5,ate:3});out[n+v+(run?'corrida':'')]={erros:r.erros.length,ex:r.erros.slice(0,2),resumo:r.resumo}}return out}};
