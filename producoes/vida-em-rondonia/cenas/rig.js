// Personagens: rig frontal/¾ articulado. Unidades do rig: adulto ≈ 700 u (1,75 m), menino ≈ 545 u.
const F={ // expressões numéricas → interpoláveis
 neutro:{c:.25,o:0,w:1,bA:0,bY:-.12,lid:1},feliz:{c:1,o:.55,w:1.15,bA:-.05,bY:-.25,lid:1},sorriso:{c:.9,o:0,w:1.1,bA:-.05,bY:-.1,lid:1},
 triste:{c:-.8,o:0,w:.9,bA:.45,bY:-.05,lid:.86},medo:{c:-.7,o:.5,w:.85,bA:.5,bY:-.35,lid:1.12},surpresa:{c:.1,o:.9,w:.62,bA:.1,bY:-.5,lid:1.15},
 raiva:{c:-.75,o:0,w:.95,bA:-.55,bY:.25,lid:.8},serio:{c:-.12,o:0,w:.85,bA:-.12,bY:.1,lid:.82},cansado:{c:-.4,o:.35,w:.8,bA:.35,bY:.05,lid:.6},
 encanto:{c:1,o:.75,w:1,bA:0,bY:-.45,lid:1.15},curioso:{c:.4,o:.12,w:.7,bA:-.1,bY:-.35,lid:1.1},preocupado:{c:-.45,o:.08,w:.75,bA:.42,bY:-.15,lid:1}};
const mixF=(a,b,k)=>{const o={};for(const q in a)o[q]=lerp(a[q],b[q],clamp(k));return o};
const DIM={ad:{leg:255,tor:200,tw:150,rx:98,ry:104,lw:40,aw:31,up:92,fo:84},ki:{leg:165,tor:148,tw:116,rx:93,ry:92,lw:32,aw:25,up:66,fo:60}};
const P={
 menino:{k:'ki',skin:'#b8713f',hair:'cachos',hc:'#2a1a16',top:'#ffc629',pat:'faixa',pc:'#1f6fc4',leg:'#2f9e58',short:1,shoe:'#e2483b',puls:'#e2483b'},
 mae:{k:'ad',skin:'#a9633a',hair:'longo',hc:'#241616',top:'#ef6a5a',pat:'flor',pc:'#ffe3b0',skirt:'#2a8f8a',leg:'#a9633a',shoe:'#8a4b2c',brinco:1,cils:1},
 pai:{k:'ad',skin:'#c07c4c',hair:'curto',hc:'#2b1b14',hat:'palha',top:'#c93f36',pat:'xadrez',pc:'#7d1f22',gola:1,leg:'#33507f',shoe:'#5b3721',big:'#2b1b14',cinto:1},
 avo:{k:'ad',skin:'#9c5c37',hair:'calvo',hc:'#eceae6',hat:'quepe',top:'#f1ead8',gola:1,colete:'#6b4a33',leg:'#4a4f5c',shoe:'#3a2620',barba:'#eceae6',oc:1,sc:'#cfcac2'},
 // comunidade
 ruiva:{k:'ki',skin:'#f3c3a0',hair:'trancas',hc:'#d9622b',top:'#62b6e8',pat:'listra',pc:'#ffffff',leg:'#4b5f9c',shoe:'#ffffff',sardas:1},
 nego:{k:'ki',skin:'#6b3f28',hair:'cachos',hc:'#17100f',top:'#ef7f2d',pat:'bola',pc:'#ffe08a',leg:'#37488c',shoe:'#ffffff'},
 loiro:{k:'ad',skin:'#f0bd97',hair:'curto',hc:'#d9a545',top:'#3f8f5b',gola:1,leg:'#5a4a3a',shoe:'#3a2620',cinto:1},
 nordestina:{k:'ad',skin:'#8b5130',hair:'coque',hc:'#1f1412',top:'#ffb72e',pat:'flor',pc:'#d43f52',skirt:'#c8344a',leg:'#8b5130',shoe:'#6b3a22',brinco:1,cils:1},
 nortista:{k:'ad',skin:'#b06d42',hair:'liso',hc:'#17110f',top:'#7b57b8',leg:'#2c3f66',shoe:'#e8e2d6',cils:1},
 velha:{k:'ad',skin:'#c98b60',hair:'coque',hc:'#d8d4ce',top:'#9fc7b2',gola:1,skirt:'#59718f',leg:'#c98b60',shoe:'#5a3c2a',oc:1},
 sulista:{k:'ad',skin:'#eab48e',hair:'curto',hc:'#5a3520',hat:'gaucho',top:'#e9e2d0',gola:1,colete:'#7a3a2c',leg:'#5a5f49',shoe:'#3a2620',big:'#5a3520'},
 homem:{k:'ad',skin:'#7d4a2e',hair:'curto',hc:'#17100f',top:'#4d9bd0',gola:1,leg:'#3b3f4c',shoe:'#2b2020'},
 garimpo:{k:'ad',skin:'#a5673f',hair:'curto',hc:'#2a1a14',hat:'bone',hatc:'#4a5a3a',top:'#8a8152',leg:'#5a4a35',shoe:'#3a2a1e',big:'#2a1a14'},
 op1:{k:'ad',skin:'#2b3350',hair:'nada',hc:'#2b3350',hat:'gaucho',hatc:'#343d5c',top:'#3a4566',leg:'#28304a',shoe:'#1b2136',vulto:1,semOlhos:1},
 op2:{k:'ad',skin:'#2b3350',hair:'nada',hc:'#2b3350',hat:'bone',hatc:'#3f4a6b',top:'#343d5c',leg:'#28304a',shoe:'#1b2136',vulto:1,semOlhos:1},
 vulto:{k:'ad',skin:'#1c1a2c',hair:'nada',hc:'#1c1a2c',hat:'capuz',hatc:'#2b2944',top:'#2b2944',leg:'#1c1b2e',shoe:'#12111f',vulto:1},
 vulto2:{k:'ad',skin:'#1c1a2c',hair:'nada',hc:'#1c1a2c',hat:'bone',hatc:'#23303f',top:'#23303f',leg:'#191f2c',shoe:'#12111f',vulto:1}};
const altura=s=>{const d=DIM[s.k];return d.leg+d.tor+d.ry*2-8};
const headY=s=>{const d=DIM[s.k];return -(d.leg+d.tor+d.ry-10)};
function blink(t,seed){const p=2.6+rnd(seed)*1.9,u=((t+rnd(seed+3)*p)%p);return u<.15?abs(u/.075-1):1}
function mao(x,y,a,kind,skin,r,fl=1){G(x,y,[fl,1],0,()=>{c.rotate(fl<0?PI-a:a);
  const cap=(pts,w)=>{c.beginPath();c.moveTo(...pts[0]);c.lineTo(...pts[1]);c.lineCap='round';c.lineWidth=w;c.stroke()};
  const D=[];if(kind==='open'){for(let i=0;i<4;i++){const b=(-.55+i*.36);D.push([[[r*.6*cos(b),r*.75*sin(b)],[r*1.75*cos(b*.95),r*1.75*sin(b*.95)]],r*.48])}D.push([[[0,-r*.5],[r*.55,-r*1.35]],r*.52])}
  if(kind==='point'){D.push([[[r*.5,-r*.3],[r*2.05,-r*.35]],r*.55]);D.push([[[0,-r*.4],[r*.5,-r*1.05]],r*.5])}
  if(kind==='thumb')D.push([[[0,-r*.3],[-r*.05,-r*1.75]],r*.62]);
  if(kind==='fist')D.push([[[-r*.1,-r*.4],[r*.6,-r*.85]],r*.5]);
  c.strokeStyle=INK;D.forEach(d=>cap(d[0],d[1]+9));c.beginPath();c.arc(r*.25,0,r,0,TAU);c.fillStyle=skin;c.fill();c.lineWidth=5;c.stroke();
  c.strokeStyle=skin;D.forEach(d=>cap(d[0],d[1]));c.beginPath();c.arc(r*.25,0,r-2,0,TAU);c.fillStyle=skin;c.fill();
  if(kind!=='open'){c.strokeStyle=dk(skin,.45);c.lineWidth=3;for(let i=0;i<2;i++){c.beginPath();c.moveTo(r*.65,-r*.1+i*r*.5);c.lineTo(r*1.1,-r*.1+i*r*.5);c.stroke()}}})}
function rosto(s,o,d){ // origem: centro da cabeça
  const {rx,ry}=d,f=o.face||F.neutro,tn=(o.turn||0)*.3*rx,t=o.t||0,h=s.hc;
  // orelhas
  for(const q of [-1,1]){const hid=q*(o.turn||0)>.55;if(!hid){el(q*rx*.97,ry*.08,rx*.17,ry*.2,s.skin);curve([[q*rx*.95,-2],[q*rx*1.05,ry*.08],[q*rx*.97,ry*.17]],3,dk(s.skin,.4));if(s.brinco)el(q*rx*1.0,ry*.35,8,11,'#ffd23f',4)}}
  // cabeça
  const hp=()=>{c.beginPath();c.moveTo(-rx,-ry*.1);c.bezierCurveTo(-rx,-ry*.72,-rx*.6,-ry,0,-ry);c.bezierCurveTo(rx*.6,-ry,rx,-ry*.72,rx,-ry*.1);c.bezierCurveTo(rx,ry*.62,rx*.55,ry,0,ry);c.bezierCurveTo(-rx*.55,ry,-rx,ry*.62,-rx,-ry*.1);c.closePath()};
  hp();fs(RG(-rx*.35,-ry*.35,rx*1.9,lt(s.skin,.13),s.skin,dk(s.skin,.16)),7);
  clipDo(hp,()=>{const A0=c.globalAlpha;c.fillStyle=dk(s.skin,.4);c.globalAlpha=A0*.32;c.beginPath();c.ellipse(-rx*.2,-ry*.1,rx*1.14,ry*1.06,0,0,TAU);c.rect(rx*2,-ry*2,-rx*4,ry*4);c.fill('evenodd');c.globalAlpha=A0;
    if(!s.vulto){c.fillStyle='rgba(240,80,70,.26)';for(const q of[-1,1]){c.beginPath();c.ellipse(q*rx*.6+tn,ry*.38,rx*.19,ry*.11,0,0,TAU);c.fill()}}
    if(s.sardas){c.fillStyle='#c9713f';for(const q of[-1,1])for(let i=0;i<3;i++)c.fillRect(q*rx*.58+tn-10+i*9,ry*.3+(i%2)*8,4,4)}
    if(s.barba){const b=[];blob([[-rx*1.1,-ry*.02],[-rx*.78,ry*.32],[-rx*.4+tn,ry*.36],[tn,ry*.27],[rx*.4+tn,ry*.36],[rx*.78,ry*.32],[rx*1.1,-ry*.02],[rx*1.1,ry*1.2],[0,ry*1.3],[-rx*1.1,ry*1.2]],s.barba,5)}});
  if(s.semOlhos)return;if(s.vulto){for(const q of[-1,1])el(q*rx*.34+tn,ry*.02,13,8*blink(t,o.seed||1),'#ffe9a8',0);return}
  // olhos
  const bl=blink(t,o.seed||1),lid=(o.fecha?0:f.lid)*bl,lk=o.look||[0,0],erx=rx*.255,ery=ry*.3;
  for(const q of[-1,1]){const x=q*rx*.36+tn,y=-ry*.02,sx=1-max(0,q*(o.turn||0))*.18;
    if(lid<.12){curve([[x-erx*sx,y+4],[x,y+ery*.5],[x+erx*sx,y+4]],7);if(s.cils)for(const e of[-.8,.8])curve([[x+e*erx,y+10],[x+e*erx*1.25,y+18]],4)}
    else{const ep=()=>{c.beginPath();c.ellipse(x,y,erx*sx,ery*max(1,lid*.98),0,0,TAU)};ep();fs('#fff',0);
      clipDo(ep,()=>{const px=x+lk[0]*erx*.42,py=y+lk[1]*ery*.4+ery*.06,pr=erx*.58;el(px,py,pr,pr*1.08,'#3a2115',0);el(px,py,pr*.72,pr*.78,'#0d0808',0);el(px-pr*.32,py-pr*.38,pr*.34,pr*.36,'#fff',0);el(px+pr*.35,py+pr*.35,pr*.15,pr*.15,'#fff',0);
        c.fillStyle='rgba(60,30,60,.16)';c.fillRect(x-erx*2,y-ery*1.3,erx*4,ery*.62);
        if(lid<1){const yy=y-ery+(1-lid)*ery*1.7;c.fillStyle=dk(s.skin,.1);c.fillRect(x-erx*2,y-ery*2,erx*4,yy-y+ery*2);c.fillStyle=INK;c.fillRect(x-erx*2,yy-3,erx*4,6)}
        if(o.brilho)el(px+pr*.1,py+pr*.55,pr*.4,pr*.18,'rgba(255,255,255,.75)',0)});
      ep();fs(null,6);
      if(s.cils)curve([[x+q*erx*sx*.8,y-ery*.62],[x+q*erx*sx*1.35,y-ery*.95]],5)}
    // sobrancelha
    const by=y-ery*1.38+f.bY*ery*.62,w=rx*.25,a=f.bA*q;G(x,by,1,a*.8,()=>curve([[-w,6],[0,-7],[w,6]],s.bb?5:s.cils?8:s.k==='ki'?9:12,s.sc||(s.hc==='#eceae6'||s.hc==='#d8d4ce'?'#bdb8b0':dk(s.hc,.2))))}
  if(s.oc)for(const q of[-1,1]){const x=q*rx*.36+tn;el(x,-ry*.02,erx*1.28,ery*1.12,'rgba(190,225,255,.13)',7);curve([[q*rx*.02+tn*1.0+q*8,-ry*.03],[q*rx*.1+tn,-ry*.05]],6)}
  // nariz
  curve([[tn*1.25-rx*.05,ry*.27],[tn*1.35+rx*.02,ry*.34],[tn*1.25+rx*.09,ry*.27]],5,dk(s.skin,.5));
  // boca
  const mw=rx*.27*f.w,my=ry*(s.barba?.6:.58),mx=tn*1.15,op=clamp((f.o||0)+(o.fala||0));
  if(s.big){blob([[mx-rx*.36,my-6],[mx-rx*.2,my-ry*.24],[mx,my-ry*.17],[mx+rx*.2,my-ry*.24],[mx+rx*.36,my-6],[mx,my-ry*.05]],s.big,4)}
  if(op>.07){const mh=ry*.36*op,cv=f.c*ry*.13;const mp=()=>{c.beginPath();c.moveTo(mx-mw,my-cv*.7);c.quadraticCurveTo(mx,my-cv*.7+(f.c>.5?cv*.9:-abs(cv)*.9-mh*.15),mx+mw,my-cv*.7);c.bezierCurveTo(mx+mw*.95,my+mh,mx-mw*.95,my+mh,mx-mw,my-cv*.7);c.closePath()};
    mp();fs('#5d1220',0);clipDo(mp,()=>{el(mx,my+mh*.95,mw*.75,mh*.55,'#e8636b',0);if(f.c>-.2){c.fillStyle='#fff';c.fillRect(mx-mw,my-abs(cv)-mh*.2,mw*2,abs(cv)+mh*.28)}});mp();fs(null,6)}
  else curve([[mx-mw,my-f.c*ry*.1],[mx,my+f.c*ry*.13],[mx+mw,my-f.c*ry*.1]],7);
  if(o.suor)for(let i=0;i<3;i++){const u=((t*.55+i*.37)%1),x=[-.72,.78,.55][i]*rx,y=lerp(-ry*.45,ry*.5,u);al(sin(u*PI)*1.4,()=>{c.beginPath();c.moveTo(x,y-17);c.bezierCurveTo(x+13,y+2,x+9,y+13,x,y+13);c.bezierCurveTo(x-9,y+13,x-13,y+2,x,y-17);fs('#9fe0ff',4)})}
  if(o.lagrima){const u=(t*.4)%1,x=-rx*.4+tn;al(sin(u*PI)*1.6,()=>el(x,lerp(ry*.28,ry*.9,u),8,12,'#9fe0ff',4))}
}
function capuz(rx,ry,col,pts,k=1.07){c.beginPath();c.moveTo(-rx*k,ry*.02);c.bezierCurveTo(-rx*k*1.02,-ry*.8,-rx*.62,-ry*1.13,0,-ry*1.13);c.bezierCurveTo(rx*.62,-ry*1.13,rx*k*1.02,-ry*.8,rx*k,ry*.02);pts.forEach(p=>c.quadraticCurveTo(p[0]*rx,p[1]*ry,p[2]*rx,p[3]*ry));c.closePath();fs(col,6)}
function cabeloTras(s,d,o){const{rx,ry}=d,h=s.hc,t=o.t||0,sw=(o.hsw||0)+wob(t,.35,1)*4;
  if(s.hair==='cachos'){for(let i=0;i<9;i++){const a=PI*(.98+i*1.04/8);el(cos(a)*rx*1.02+sw*.4,sin(a)*ry*1.02-ry*.02,rx*.33,ry*.33,h)}el(0,-ry*.3,rx*.98,ry*.85,h,0)}
  if(s.hair==='longo'){blob([[-rx*1.0,-ry*.9],[-rx*1.42,0],[-rx*1.38+sw,ry*1.0],[-rx*1.3+sw*2,ry*2.05],[-rx*.55+sw*1.4,ry*1.95],[0,ry*1.1],[rx*.55+sw*1.4,ry*1.95],[rx*1.3+sw*2,ry*2.05],[rx*1.38+sw,ry*1.0],[rx*1.42,0],[rx*1.0,-ry*.9],[0,-ry*1.35]],LG(0,-ry,0,ry*2,h,mixc(h,'#7a4028',.5)));for(const q of[-1,1])curve([[q*rx*1.12+sw*.4,0],[q*rx*1.2+sw,ry*.9],[q*rx*1.05+sw*1.8,ry*1.65]],4,lt(h,.18))}
  if(s.hair==='liso')blob([[-rx*1.0,-ry*.9],[-rx*1.25,0],[-rx*1.2+sw,ry*1.0],[-rx*.9+sw,ry*1.35],[0,ry*1.1],[rx*.9+sw,ry*1.35],[rx*1.2+sw,ry],[rx*1.25,0],[rx*1.0,-ry*.9],[0,-ry*1.35]],h);
  if(s.hair==='coque')el(sw*.3,-ry*1.2,rx*.42,ry*.38,h);
  if(s.hair==='trancas')for(const q of[-1,1])for(let i=4;i>=0;i--)el(q*rx*(1.12+i*.02)+sw*i*.35,ry*(.1+i*.3),rx*.17,ry*.19,h,5)}
function cabeloFrente(s,d,o){const{rx,ry}=d,h=s.hc,tn=(o.turn||0)*rx*.18,g=LG(-rx,-ry,rx*.6,0,lt(h,.14),h);
  if(s.hair==='cachos'){capuz(rx,ry,g,[[.85,-.45,.62,-.52],[.45,-.42,.22,-.6],[.02,-.42,-.2,-.6],[-.42,-.42,-.6,-.54],[-.85,-.45,-1.07,.02]],1.05);for(const[x,y,r]of[[-.62,-.66,.2],[-.22,-.78,.22],[.2,-.76,.21],[.62,-.64,.19]]){c.beginPath();c.arc(x*rx+tn*.4,y*ry,r*rx,.3*PI,1.45*PI);fs(null,5,lt(h,.24))}}
  if(s.hair==='longo')capuz(rx,ry,g,[[.98,-.42,.5,-.56],[.1,-.66,-.18,-.88],[-.4,-.52,-.78,-.4],[-.98,-.25,-1.07,.02]]);
  if(s.hair==='liso')capuz(rx,ry,g,[[.95,-.3,.8,-.42],[0,-.62,-.8,-.42],[-.95,-.3,-1.07,.02]]);
  if(s.hair==='curto')capuz(rx,ry,g,[[.96,-.3,.8,-.5],[.35,-.72,-.1,-.62],[-.6,-.58,-.82,-.46],[-.96,-.28,-1.07,.02]],1.03);
  if(s.hair==='coque'||s.hair==='trancas'){capuz(rx,ry,g,[[.96,-.35,.7,-.52],[.3,-.78,0,-.8],[-.3,-.78,-.7,-.52],[-.96,-.35,-1.07,.02]],1.04);curve([[0,-ry*.82],[0,-ry*1.1]],4,lt(h,.2))}
  if(s.hair==='calvo')for(const q of[-1,1])blob([[q*rx*.86,-ry*.35],[q*rx*1.16,-ry*.32],[q*rx*1.2,ry*.12],[q*rx*.98,ry*.2],[q*rx*.88,0]],h,5);
  // chapéus
  if(s.hat==='palha'){el(0,-ry*.62,rx*1.72,ry*.3,LG(0,-ry*.9,0,-ry*.3,'#f3d384','#c99643'));el(0,-ry*.56,rx*1.3,ry*.14,'rgba(90,50,10,.28)',0);blob([[-rx*.95,-ry*.55],[-rx*.9,-ry*1.35],[-rx*.2,-ry*1.62],[rx*.35,-ry*1.6],[rx*.92,-ry*1.32],[rx*.95,-ry*.55],[0,-ry*.5]],LG(0,-ry*1.6,0,-ry*.6,'#f7dc95','#d9ab57'));svg(`M${-rx*.9} ${-ry*.78} Q0 ${-ry*.62} ${rx*.9} ${-ry*.78} L${rx*.9} ${-ry*.98} Q0 ${-ry*.82} ${-rx*.9} ${-ry*.98}Z`,'#a33a2e',5);for(let i=0;i<4;i++)curve([[-rx*.6+i*rx*.4,-ry*1.42],[-rx*.65+i*rx*.42,-ry*1.05]],3,'#b98638')}
  if(s.hat==='quepe'){blob([[-rx*1.02,-ry*.5],[-rx*1.15,-ry*1.2],[-rx*.3,-ry*1.42],[rx*.3,-ry*1.42],[rx*1.15,-ry*1.2],[rx*1.02,-ry*.5],[0,-ry*.58]],LG(0,-ry*1.4,0,-ry*.5,'#35527f','#22365a'));svg(`M${-rx} ${-ry*.5} Q0 ${-ry*.72} ${rx} ${-ry*.5} L${rx} ${-ry*.72} Q0 ${-ry*.94} ${-rx} ${-ry*.72}Z`,'#c9a13c',5);svg(`M${-rx*.72+tn} ${-ry*.58} Q${tn} ${-ry*.86} ${rx*.72+tn} ${-ry*.58} Q${tn} ${-ry*.34} ${-rx*.72+tn} ${-ry*.58}Z`,'#141c2e',6);el(tn,-ry*1.05,15,15,'#ffd65a',5)}
  if(s.hat==='gaucho'){const k=s.hatc||'#5b3e2d';el(0,-ry*.62,rx*1.45,ry*.2,dk(k,.2));blob([[-rx*.85,-ry*.6],[-rx*.8,-ry*1.3],[0,-ry*1.42],[rx*.8,-ry*1.3],[rx*.85,-ry*.6],[0,-ry*.55]],k)}
  if(s.hat==='bone'){const k=s.hatc;blob([[-rx*1.08,-ry*.38],[-rx*1.05,-ry*1.1],[0,-ry*1.35],[rx*1.05,-ry*1.1],[rx*1.08,-ry*.38],[0,-ry*.55]],k);svg(`M${-rx*.8+tn*2} ${-ry*.45} Q${tn*2} ${-ry*.78} ${rx*.8+tn*2} ${-ry*.45} Q${tn*2.4} ${-ry*.12} ${-rx*.8+tn*2} ${-ry*.45}Z`,dk(k,.3),6)}
  if(s.hat==='capuz'){c.beginPath();c.ellipse(0,-ry*.05,rx*1.22,ry*1.24,0,0,TAU);c.moveTo(rx*.78,ry*.05);c.ellipse(0,ry*.05,rx*.78,ry*.85,0,0,TAU,true);fs(s.hatc,6)}}
function camisa(s,d,shY,hipY){const w=d.tw/2,q=.87;const tp=()=>{c.beginPath();c.moveTo(-w+24,shY);c.quadraticCurveTo(0,shY-14,w-24,shY);c.quadraticCurveTo(w+3,shY+4,w,shY+42);c.lineTo(w*q+4,hipY-4);c.quadraticCurveTo(0,hipY+13,-w*q-4,hipY-4);c.lineTo(-w,shY+42);c.quadraticCurveTo(-w-3,shY+4,-w+24,shY);c.closePath()};
  tp();fs(LG(-w,0,w,0,lt(s.top,.16),s.top,dk(s.top,.2)),7);
  clipDo(tp,()=>{const p=s.pc,A0=c.globalAlpha;if(s.pat==='faixa'){c.fillStyle=p;c.fillRect(-w-9,shY+62,w*2+18,40);c.fillStyle='#fff';const x=0,y=shY+82;c.beginPath();for(let i=0;i<10;i++){const r=i%2?6.5:15,a=-PI/2+i*PI/5;c.lineTo(x+cos(a)*r,y+sin(a)*r)}c.fill();c.fillStyle=INK;c.globalAlpha=A0*.35;c.fillRect(-w-9,shY+59,w*2+18,3);c.fillRect(-w-9,shY+102,w*2+18,3)}
    if(s.pat==='listra')for(let y=shY+24;y<hipY;y+=34){c.fillStyle=p;c.fillRect(-w-9,y,w*2+18,15)}
    if(s.pat==='bola')for(let i=0;i<12;i++)el(-w+16+(i%4)*32+(floor(i/4)%2)*14,shY+30+floor(i/4)*38,8,8,p,0);
    if(s.pat==='xadrez'){c.globalAlpha=A0*.55;c.fillStyle=p;for(let x=-w+10;x<w;x+=36)c.fillRect(x,shY-20,13,d.tor+40);for(let y=shY+16;y<hipY+9;y+=36)c.fillRect(-w-9,y,w*2+18,13)}
    if(s.pat==='flor')for(let i=0;i<14;i++){const x=-w+14+(i%4)*42+(floor(i/4)%2)*20,y=shY+30+floor(i/4)*46;for(let k=0;k<5;k++)el(x+cos(k*TAU/5)*7,y+sin(k*TAU/5)*7,5,5,p,0);el(x,y,4,4,'#ffb52e',0)}
    c.globalAlpha=A0;if(s.colete){for(const e of[-1,1]){poly([[e*(w+12),shY-20],[e*w*.36,shY-20],[e*w*.2,shY+80],[e*w*.13,hipY+20],[e*(w+12),hipY+20]],LG(-w,0,w,0,lt(s.colete,.12),dk(s.colete,.15)),5)}for(let i=0;i<3;i++)el(-w*.24,shY+92+i*32,5,5,'#ffd65a',3)}
    c.fillStyle='rgba(30,8,30,.2)';c.beginPath();c.ellipse(0,shY-6,w*.72,30,0,0,TAU);c.fill();
    c.strokeStyle='rgba(30,8,20,.28)';c.lineWidth=4;c.beginPath();c.moveTo(-w*.8,hipY-26);c.quadraticCurveTo(-w*.5,hipY-32,-w*.3,hipY-20);c.moveTo(w*.86,hipY-44);c.quadraticCurveTo(w*.6,hipY-36,w*.42,hipY-46);c.stroke()});
  if(s.gola){for(const e of[-1,1])poly([[e*3,shY+2],[e*36,shY-16],[e*42,shY+14],[e*17,shY+31]],lt(s.top,.35),5);if(!s.colete)for(let i=0;i<3;i++)el(0,shY+52+i*40,5,5,lt(s.top,.5),3)}
  else{c.beginPath();c.ellipse(0,shY-7,31,14,0,0,PI);fs(null,6,dk(s.top,.35))}
  if(s.cinto){rr(-w*q-3,hipY-14,w*q*2+6,17,4,'#4a2c1a',5);rr(-13,hipY-18,26,25,4,'#e8c157',5)}}
function sapato(x,y,s,fr,ang=0){G(x,y,1,ang,()=>{if(fr){svg(`M${-16*fr} -14 L${14*fr} -14 Q${22*fr} -5 ${42*fr} 0 Q${54*fr} 6 ${50*fr} 18 L${-20*fr} 18 Q${-24*fr} 0 ${-16*fr} -14Z`,s.shoe,6);svg(`M${-19*fr} 15 L${50*fr} 15`,0,6,dk(s.shoe,.5))}
  else{svg('M-20 -12 Q-30 18 -24 18 L24 18 Q30 18 20 -12Z',s.shoe,6);svg('M-23 13 L23 13',0,5,dk(s.shoe,.45))}})}
// ciclo de caminhada: dist = distância percorrida (u). pé de apoio travado por construção.
function passo(dist,k,leg){const S=leg*.6,ph=(((dist/(2*S)+k*.5)%1)+1)%1,A=.6*S,st=.6;let x,y=0,ang=0,ap=false;
  if(ph<st){ap=true;const u=ph/st;x=A-ph*2*S;if(u<.14)ang=-.28*(1-u/.14);if(u>.72){ang=.5*Math.pow((u-.72)/.28,1.6);}}
  else{const u=(ph-st)/(1-st),e=u*u*(3-2*u);x=lerp(-A,A,e);y=-leg*.2*Math.pow(sin(PI*u),1.2);ang=u<.5?lerp(.5,.1,u*2):lerp(.1,-.28,u*2-1)}
  const pv=ang>0?[46,18]:[-18,18];const dx=pv[0]-(pv[0]*cos(ang)-pv[1]*sin(ang)),dy=pv[1]-(pv[0]*sin(ang)+pv[1]*cos(ang));
  return{x:x+dx,y:y-18+dy,ang,ap,cx:x+pv[0]}}
const WALK={max:0,back:0,slip:0};
function ch(s,x,y,sc,o={}){if(typeof s==='string')s=P[s];const d=DIM[s.k],t=o.t||0,seed=o.seed||s.skin.length+s.top.charCodeAt(3);o.seed=seed;
  const br=sin(t*2.1+seed)*2.2,walk=o.walk!==undefined,dir=o.dir||1,sit=o.sit||0;
  let hipH=d.leg; const WL=d.leg-22,S=WL*.6; if(walk)hipH=24+WL*(.918-cos(o.walk/S*TAU)*.012); if(sit)hipH=d.leg*.55; hipH-=(o.agacha||0)*d.leg;
  const hipY=-hipH,shY=hipY-d.tor+ (walk||sit?0:-br*.6);
  if(!o.semSombra)soft(x,y,d.tw*1.0*sc,20*sc,.42);
  c.save();c.translate(x,y+(o.dy||0)*sc);c.scale(sc,sc);if(o.rot)c.rotate(o.rot);if(o.sq){c.scale(1/o.sq,o.sq)}
  // cabelo de trás segue a cabeça
  const lean=(o.lean||0)+(walk?.035*dir:0),hx0=sin(lean)*d.tor;const hy=shY-d.ry+12+(walk?0:-br*.5)+(o.hdy||0),tilt=(o.tilt||0)+(walk?sin(o.walk/S*PI)*.02:0);
  const upper=fn=>{c.save();c.translate(0,hipY);c.rotate(lean);c.translate(0,-hipY);fn();c.restore()};
  const head=fn=>{c.save();c.translate(o.hdx||0,hy+d.ry*.8);c.rotate(tilt);c.translate(0,-d.ry*.8);fn();c.restore()};
  // braços
  const arm=(q)=>{const a=(q<0?o.L:o.R)||{};const sx=q*(d.tw/2-13),sy=shY+25;let hx=a.x,hyy=a.y;
    if(hx===undefined){if(walk){const w=sin(o.walk/S*PI+(q<0?0:PI));hx=sx+q*13+w*d.up*.62*dir;hyy=sy+(d.up+d.fo)*.93-abs(w)*16}else{hx=sx+q*(16+wob(t,.22,seed+q)*3);hyy=sy+(d.up+d.fo)*.96}}
    const Ln=(d.up+d.fo)*.995,ds=hypot(hx-sx,hyy-sy);if(ds>Ln){hx=sx+(hx-sx)*Ln/ds;hyy=sy+(hyy-sy)*Ln/ds}
    const r=LOCO.ik2Lado({x:sx,y:sy},{x:hx,y:hyy},d.up,d.fo,a.cot||(walk?-dir:q)),e=r.meio,f=r.fim,an=a.ang!==undefined?a.ang:atan2(f.y-e.y,f.x-e.x);
    if(s.manga==='l'||s.vulto||s.gola){limb([[sx,sy],[e.x,e.y],[f.x,f.y]],d.aw+3,s.top)}
    else{limb([[sx,sy],[e.x,e.y],[f.x,f.y]],d.aw-2,s.skin);const mx=lerp(sx,e.x,.62),my=lerp(sy,e.y,.62);limb([[sx,sy],[mx,my]],d.aw+8,s.top);
      const nx=(e.x-sx)/d.up,ny=(e.y-sy)/d.up,cx=mx+nx*(d.aw/2+3),cy=my+ny*(d.aw/2+3);}
    c.lineCap='butt';c.strokeStyle='rgba(30,8,30,.16)';c.lineWidth=6;c.beginPath();c.moveTo(sx+q*d.aw*.36,sy+8);c.lineTo(e.x+q*d.aw*.36,e.y);c.stroke();c.lineCap='round';
    if(q<0&&s.puls){const ux=cos(atan2(f.y-e.y,f.x-e.x)),uy=sin(atan2(f.y-e.y,f.x-e.x));limb([[f.x-ux*15,f.y-uy*15],[f.x-ux*11,f.y-uy*11]],d.aw,s.puls,4)}
    if(a.hold&&!a.front)G(f.x,f.y,1,0,()=>a.hold(an));
    mao(f.x,f.y,an,a.h||'fist',s.skin,d.aw*.62,q<0?-1:1);
    if(a.hold&&a.front)G(f.x,f.y,1,0,()=>a.hold(an))};
  const topL=o.L&&o.L.top,topR=o.R&&o.R.top;
  upper(()=>{head(()=>cabeloTras(s,d,o));if(o.L&&o.L.back)arm(-1);if(o.R&&o.R.back)arm(1);if(walk&&!(o.L||o.R))arm(dir>0?1:-1);else if(walk){if(!o.R&&dir>0)arm(1);if(!o.L&&dir<0)arm(-1)}});
  // pernas
  const pant=(p,w)=>{const c1=s.leg;if(s.skirt){limb(p,w-8,s.skin);return}if(s.short){limb(p,w-5,s.skin);const m=[lerp(p[0][0],p[1][0],.8),lerp(p[0][1],p[1][1],.8)];limb([p[0],m],w+7,c1)}else{limb(p,w,c1);c.strokeStyle=dk(c1,.28);c.lineWidth=5;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0]+w*.32,q[1]):c.moveTo(q[0]+w*.32,q[1]));c.stroke()}};
  if(o.pernas!==false){if(walk){const cx=WL*.505,cn=WL*.495;for(const k of(dir>0?[1,0]:[0,1])){const p=passo(o.walk,k,WL),q={x:(k?-1:1)*d.tw*.1*(dir>0?-1:1)*-1,y:hipY+6},ak={x:p.x*dir+q.x*.4,y:p.y};
      const r=LOCO.ikPerna(q,ak,cx,cn,dir);WALK.max=max(WALK.max,hypot(ak.x-q.x,ak.y-q.y)/(cx+cn));const cr=(ak.x-q.x)*(r.joelho.y-q.y)-(ak.y-q.y)*(r.joelho.x-q.x);if(cr*dir>1e-6)WALK.back++;
      if(p.ap)WALK.slip=max(WALK.slip,hypot(r.tornozelo.x-ak.x,r.tornozelo.y-ak.y)*sc);
      pant([[q.x,q.y],[r.joelho.x,r.joelho.y],[r.tornozelo.x,r.tornozelo.y-6]],d.lw);sapato(r.tornozelo.x,r.tornozelo.y,s,dir,p.ang*dir)}}
   else for(const q of[-1,1]){const hx=q*d.tw*.225,ax=q*d.tw*(o.abre||.25);if(sit){const kx=q*d.tw*.34,ky=hipY+22;pant([[hx,hipY],[kx,ky],[kx,-24]],d.lw+3);el(kx,ky,d.lw*.55,d.lw*.5,s.short||s.skirt?(s.skirt?s.skin:s.leg):s.leg,0);sapato(kx,-18,s,0)}
      else{const kn=o.agacha?q*26*o.agacha*2:0;const kj=(o.joelho&&o.joelho[q<0?0:1])||0;pant([[hx,hipY+4],[(hx+ax)/2+kn,hipY/2-kj*.6],[ax,-24-kj]],d.lw);sapato(ax,-18-kj,s,0)}}}
  if(s.skirt){const w=d.tw/2*.87,b=sit?-24-d.leg*.2:hipY*.38,sw=(walk?sin(o.walk/S*PI)*12:wob(t,.3,seed)*4);const sp=()=>{c.beginPath();c.moveTo(-w,hipY-8);c.lineTo(w,hipY-8);c.quadraticCurveTo(w+18,(hipY+b)/2,w+32+sw,b);c.quadraticCurveTo(sw,b+18,-w-32+sw,b);c.quadraticCurveTo(-w-18,(hipY+b)/2,-w,hipY-8);c.closePath()};sp();fs(LG(-w,0,w,0,lt(s.skirt,.12),s.skirt,dk(s.skirt,.25)),7);curve([[-w*.4,hipY+22],[-w*.5+sw,b-8]],4,dk(s.skirt,.4));curve([[w*.35,hipY+30],[w*.55+sw,b-8]],4,dk(s.skirt,.4))}
  else if(!sit||1){const w=d.tw/2*.84;c.beginPath();c.roundRect(-w,hipY-22,w*2,42,14);fs(s.leg,6)}
  upper(()=>{ // pescoço + tronco
    rr(-22,shY-26,44,42,10,dk(s.skin,.22),6);camisa(s,d,shY,hipY);if(o.corpo)o.corpo(shY,hipY,d);
    const a1=()=>{if(!topL&&!(o.L&&o.L.back)&&!(walk&&!o.L&&dir<0))arm(-1)},a2=()=>{if(!topR&&!(o.R&&o.R.back)&&!(walk&&!o.R&&dir>0))arm(1)};a1();a2();
    head(()=>{rosto(s,o,d);cabeloFrente(s,d,o);if(o.cabeca)o.cabeca(d)});
    if(topL)arm(-1);if(topR)arm(1);if(o.frente)o.frente(shY,hipY,d)});
  c.restore()}
// bebê enrolado (origem: centro)
function bebe(x,y,s,t,f=F.sorriso,look=[0,0],fecha=false){G(x,y,s,-.1,()=>{const sk='#c07c50';
  blob([[-40,-62],[60,-70],[178,-40],[205,30],[150,82],[30,92],[-60,70],[-96,10]],LG(0,-70,0,90,'#fff9ea','#e7cfa6'),7);curve([[20,80],[70,20],[60,-50]],5,'#c9a877');curve([[90,76],[130,20],[126,-40]],5,'#c9a877');
  G(-58,-22,1,wob(t,.2)*.05,()=>{const d={rx:80,ry:76},s2={skin:sk,hc:'#2a1a16',hair:'nada',bb:1};el(0,-4,92,88,'#fdf3dc',7);rosto(s2,{face:f,look,t,seed:5,fecha,turn:.05,brilho:1},d);svg('M-14 -72 Q-26 -104 4 -100 Q30 -96 14 -72',0,7,'#2a1a16')})})}
