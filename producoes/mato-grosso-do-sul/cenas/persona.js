// ===== Rig de personagem (unidades; pés em y=0). Ficha de continuidade em FICHAS =====
const EX={ // sobrancelha(b ang, by), pálpebra(l), boca: curva m, abertura o, largura w
 neutro:{b:0,by:0,l:.06,m:.25,o:0,w:1},feliz:{b:-.1,by:-5,l:0,m:1,o:0,w:1.15},riso:{b:-.12,by:-9,l:0,m:1,o:.75,w:1.25},uau:{b:-.2,by:-16,l:0,m:.1,o:.9,w:.72},
 triste:{b:-.38,by:-2,l:.2,m:-.8,o:0,w:.9},medo:{b:-.45,by:-10,l:0,m:-.55,o:.4,w:.9},serio:{b:.2,by:3,l:.16,m:-.15,o:0,w:.9},bravo:{b:.42,by:7,l:.14,m:-.7,o:0,w:1},doce:{b:-.12,by:-3,l:.24,m:.85,o:0,w:1},bico:{b:-.1,by:-6,l:.12,m:0,o:.35,w:.34},pensa:{b:-.25,by:-6,l:.1,m:-.25,o:0,w:.7},sorri:{b:.08,by:-4,l:.12,m:1,o:.35,w:1.2}};
const mexp=(a,b,k)=>{a=EX[a]||a;b=EX[b]||b;const r={};for(const q in a)r[q]=lp(a[q],b[q],cl(k));return r};
const FICHAS={
 menino:{leg:178,tor:158,tw:118,hr:88,armL:172,lw:36,aw:27,pele:'#c98a5b',cab:'#3a2218',iris:'#6b3f22',cami:'#ffc531',cal:'#3565a8',curta:1,sap:'#e23b36',meia:'#ffffff',cabelo:'menino',top:'faixa'},
 mae:{leg:262,tor:190,tw:124,hr:86,armL:214,lw:38,aw:28,pele:'#c4845a',cab:'#4a2719',iris:'#5a3a20',cami:'#ef6a5b',cal:'#2f7f86',saia:1,sap:'#8d4a34',cabelo:'mae',top:'gola',cilios:1,brinco:'#ffd257'},
 pai:{leg:275,tor:206,tw:146,hr:88,armL:226,lw:46,aw:34,pele:'#b97a4d',cab:'#2b1a14',iris:'#4b2f1c',cami:'#3f78b8',cal:'#5b4436',sap:'#6b3d24',bota:1,cabelo:'pai',chapeu:'palha',bigode:1,top:'xadrez',manga:1},
 avo:{leg:218,tor:180,tw:140,hr:84,armL:200,lw:38,aw:30,pele:'#c08660',cab:'#d5d3da',iris:'#5a3f2a',cami:'#9d7bc7',cal:'#54467a',saia:1,sap:'#5a3b52',cabelo:'coque',oculos:1,rugas:1,top:'botoes',cilios:1},
 amiga:{leg:176,tor:154,tw:112,hr:86,armL:168,lw:34,aw:26,pele:'#7a4a2e',cab:'#22151a',iris:'#3b2417',cami:'#37b0a0',cal:'#e8794a',saia:1,sap:'#ffffff',cabelo:'puffs',cilios:1,top:'bolinhas'},
 tio:{leg:270,tor:200,tw:150,hr:86,armL:222,lw:44,aw:34,pele:'#e0a67c',cab:'#8a4b25',iris:'#3f6a4a',cami:'#4f9a57',cal:'#38405f',sap:'#3b2a2a',cabelo:'curto',barba:1,top:'botoes'},
 policial:{leg:282,tor:208,tw:156,hr:84,armL:230,lw:46,aw:35,pele:'#8f5b3a',cab:'#1d1418',iris:'#3b2417',cami:'#27406f',cal:'#1c2743',sap:'#15131c',bota:1,cabelo:'curto',chapeu:'quepe',top:'colete',manga:1},
 dancPy:{leg:262,tor:182,tw:116,hr:84,armL:212,lw:36,aw:27,pele:'#d39a6e',cab:'#2a1712',iris:'#4b2f1c',cami:'#ffffff',cal:'#d8323c',saia:2,sap:'#ffffff',cabelo:'flor',cilios:1,top:'renda'},
 dancBo:{leg:268,tor:196,tw:146,hr:84,armL:216,lw:42,aw:32,pele:'#a8683f',cab:'#1f1416',iris:'#3b2417',cami:'#e0562f',cal:'#2c2b4c',sap:'#4a2d22',cabelo:'liso',chapeu:'lluchu',top:'poncho',manga:1},
 indM:{leg:252,tor:182,tw:122,hr:84,armL:208,lw:37,aw:28,pele:'#a9683f',cab:'#1a1216',iris:'#33201a',cami:'#f3e3c4',cal:'#a63d2c',saia:1,sap:'#8a5a3a',cabelo:'liso',cilios:1,top:'colar'},
 indH:{leg:268,tor:200,tw:144,hr:85,armL:220,lw:43,aw:33,pele:'#9f6039',cab:'#1a1216',iris:'#33201a',cami:'#c9502f',cal:'#4a4a5c',sap:'#8a5a3a',cabelo:'liso',chapeu:'cocar',top:'colar'},
 fazend:{leg:272,tor:210,tw:164,hr:88,armL:224,lw:47,aw:35,pele:'#e3ab84',cab:'#a9a4a4',iris:'#43607a',cami:'#efe9dc',cal:'#7b6a4e',sap:'#5a3524',bota:1,cabelo:'curto',chapeu:'boiadeiro',top:'botoes',manga:1},
 bombeiro:{leg:276,tor:206,tw:156,hr:85,armL:226,lw:47,aw:36,pele:'#c08055',cab:'#22151a',iris:'#3b2417',cami:'#e2a52b',cal:'#c58a1e',sap:'#241d22',bota:1,cabelo:'curto',chapeu:'capacete',top:'refletivo',manga:1},
};
const ESC=(k,a=.25)=>mix(k,'#2a1030',a);
function cabeloTras(sp,t){const h=sp.cab;
 if(sp.cabelo==='mae'){const w=sn(t,.28)*6;sv(`M-84-60C-124 0-112 70-${128-w} 132C-96 156-70 138-58 120L58 120C74 140 104 150 ${124+w} 126C110 66 124 0 84-60Z`,ESC(h,.3),6)}
 if(sp.cabelo==='liso'){const w=sn(t,.25)*4;sv(`M-88-50C-112 10-104 80-${100-w} 128L${100+w} 128C104 80 112 10 88-50Z`,ESC(h,.2),6)}
 if(sp.cabelo==='flor'){ell(0,-104,46,36,ESC(h,.15),6)}
 if(sp.cabelo==='coque'){ell(6,-112,44,38,h,6);sv('M-16-116C0-134 30-130 32-108',null,4,'rgba(80,70,110,.4)')}
 if(sp.cabelo==='puffs')for(const s of[-1,1])g(()=>copaSimples(s*86,-74,52,h,6,s+3),0,0,1,sn(t,.5,s*.1)*.03)}
function cabeloFrente(sp,t,tu){const h=sp.cab,hi='rgba(255,220,180,.2)',o=tu*10;
 switch(sp.cabelo){
 case'menino':{const w=sn(t,.4)*5;sv(`M${-12+o}-104C${-22+o}-140 ${6+w}-158 ${26+w}-150C${20+w}-138 ${22+w}-124 ${30+o}-106Z`,h,6);sv(`M-95-6C-116-62-88-116-24-120C16-142 66-122 74-104C104-86 112-40 95-4C90-24 86-38 76-50C${66+o}-36 ${54+o}-32 ${42+o}-30C${48+o}-42 ${46+o}-52 ${42+o}-60C${22+o}-38 ${-4+o}-30 ${-28+o}-32C${-20+o}-42 ${-18+o}-52 ${-20+o}-62C${-40+o}-42 -66-34-80-34C-88-26-92-16-95-6Z`,h,6);sv('M-62-88C-40-108-8-110 14-104',null,7,hi);sv('M38-100C56-94 70-82 76-70',null,6,hi);for(const m of[`M${-6+o}-108C${-20+o}-92 ${-26+o}-76 ${-24+o}-60`,`M${26+o}-108C${40+o}-94 ${46+o}-80 ${44+o}-62`,'M-52-104C-72-86-80-66-82-46','M62-92C78-74 86-54 86-34',`M${8+o}-110C${10+o}-96 ${6+o}-80 ${-2+o}-64`])sv(m,null,3,'rgba(16,6,10,.42)');sv(`M${-40+o}-98C${-50+o}-86 ${-54+o}-74 ${-54+o}-62`,null,3,'rgba(255,214,170,.2)');break}
 case'mae':sv(`M-92 8C-112-62-80-120-6-120C76-122 112-62 92 10C88-26 72-52 ${40+o}-66C${8+o}-34 -58-26-78-24C-86-14-90-2-92 8Z`,h,6);sv('M-64-86C-40-106-4-108 20-102',null,7,hi);for(const m of[`M${-10+o}-116C${-34+o}-98 -66-74 -80-40`,`M${14+o}-116C${50+o}-104 80-78 84-36`,`M${2+o}-114C${-10+o}-94 ${-30+o}-66 -58-44`,`M${20+o}-112C${36+o}-98 ${50+o}-82 ${56+o}-64`])sv(m,null,3,'rgba(16,6,10,.38)');break;
 case'pai':case'curto':sv(`M-92-4C-104-66-74-112 0-114C74-112 104-66 92-4C88-22 84-36 74-52C40-66-40-66-74-52C-84-36-88-22-92-4Z`,h,6);sv('M-58-88C-34-102 6-104 30-98',null,6,hi);break;
 case'coque':sv(`M-90 0C-104-62-74-112 0-112C74-112 104-62 90 0C84-30 62-56 0-62C-62-56-84-30-90 0Z`,h,6);sv('M-60-80C-36-98 0-100 24-96',null,5,'rgba(90,80,120,.35)');for(const m of['M-30-108C-54-90-72-66-78-36','M0-110C-12-94-36-74-60-52','M10-110C30-96 52-76 66-50','M34-106C58-88 74-64 80-34'])sv(m,null,3,'rgba(90,80,120,.4)');break;
 case'puffs':sv(`M-90-4C-104-66-70-114 0-114C70-114 104-66 90-4C82-34 60-54 0-58C-60-54-82-34-90-4Z`,h,6);ln([[0,-112],[0,-60]],3,'rgba(255,220,200,.3)');for(const s of[-1,1])ell(s*70,-70,10,14,'#ff7fa8',4);break;
 case'liso':sv(`M-92 14C-108-62-72-116 0-116C72-116 108-62 92 14C86-20 74-42 62-54L-62-54C-74-42-86-20-92 14Z`,h,6);for(let i=-2;i<3;i++)ln([[i*20,-102+Math.abs(i)*5],[i*24,-58]],2.5,'rgba(255,255,255,.12)');break;
 case'flor':sv(`M-90 0C-104-62-74-114 0-114C74-114 104-62 90 0C84-30 60-52 4-90C-54-54-84-30-90 0Z`,h,6);g(()=>{for(let i=0;i<5;i++)ell(Math.cos(i*1.257)*15,Math.sin(i*1.257)*15,12,12,'#ff4f6d',4);ell(0,0,8,8,'#ffd257',3)},68,-78);break}}
function chapeu(sp,t){switch(sp.chapeu){
 case'palha':case'boiadeiro':{const a=sp.chapeu==='palha'?'#e8c375':'#8a5a37',b=sp.chapeu==='palha'?'#a8432f':'#3a221a';sv('M-70-66C-76-120-62-164-34-164C-14-166-8-152 4-152C16-152 20-166 40-162C66-158 76-118 70-66Z',lg(0,-160,0,-60,mix(a,'#ffffff',.15),a),6);sv('M-72-90C-40-76 40-76 72-90L72-66L-72-66Z',b,4);sv('M-152-82C-120-58-70-56 0-56C70-56 120-58 152-82C150-44 84-34 0-34C-84-34-150-44-152-82Z',a,6);if(sp.chapeu==='palha')for(let i=0;i<5;i++)sv(`M${-46+i*22}-140q8 16 0 34`,null,2.5,'rgba(120,70,20,.4)');break}
 case'quepe':sv('M-92-60C-112-116-60-142 0-142C60-142 112-116 92-60Z','#1c2743',6);rr(-90,-72,180,24,6,'#0f1628',5);sv('M-78-50C-50-30 50-30 78-50Z','#15131c',5);sv('M0-124l8 14 15 2-11 11 3 15-15-7-15 7 3-15-11-11 15-2Z','#ffd257',3);break;
 case'lluchu':sv('M-92-40C-92-120-40-168 0-170C40-168 92-120 92-40Z','#d9354a',6);for(let i=0;i<6;i++)pl([[-80+i*28,-62],[-66+i*28,-86],[-52+i*28,-62]],['#ffd257','#3fb6a8'][i%2],3);rr(-92,-56,184,18,6,'#ffd257',5);for(const s of[-1,1]){sv(`M${s*72}-42L${s*104}-42L${s*92} 34Z`,'#d9354a',5);ln([[s*92,34],[s*94+sn(t,.6)*4,76]],7,'#ffd257');ell(s*94+sn(t,.6)*4,82,11,11,'#3fb6a8',4)}ell(0,-174,16,16,'#ffd257',5);break;
 case'cocar':for(let i=0;i<9;i++){const a=(i-4)*.24;g(()=>{sv('M-11 0C-16-40-9-68 0-80C9-68 16-40 11 0Z',['#2e78c7','#e2452f','#ffc933'][i%3],4);ln([[0,-6],[0,-62]],2.5,'rgba(20,10,20,.4)')},Math.sin(a)*88,-14-Math.cos(a)*88,1,a)}sv('M-92-34C-60-84 60-84 92-34L88-14C56-60-56-60-88-14Z','#f0dfb6',5);for(let i=0;i<7;i++)ell(-66+i*22,-42-Math.sin(i/6*3.14)*22,5,5,'#b03a2a',0);break;
 case'capacete':sv('M-100-44C-106-126-50-150 0-150C50-150 106-126 100-44Z',lg(0,-150,0,-44,'#ffb13b','#e07818'),6);rr(-112,-58,224,20,9,'#e07818',5);rr(-22,-134,44,42,8,'#fff3cf',4);ln([[0,-128],[0,-98]],5,'#d8372e');ln([[-14,-113],[14,-113]],5,'#d8372e');break;
 case'capuz':sv('M0-150C-84-146-128-76-122 6C-118 66-84 106-30 112L-44 92C-92 70-100 10-88-30C-70-74 70-74 88-30C100 10 92 70 44 92L30 112C84 106 118 66 122 6C128-76 84-146 0-150Z',lg(-120,0,120,0,mix(sp.cami,'#8890c8',.16),sp.cami),6);break;
 case'obra':sv('M-100-40C-104-112-54-138 0-138C54-138 104-112 100-40Z',lg(0,-138,0,-40,'#ffe15a','#f0b41e'),6);rr(-14,-146,28,100,10,'#ffe15a',5);rr(-116,-54,232,19,9,'#f0b41e',5);break}}
function rosto(sp,ex,tu,look,t,seed,over={}){const o=tu*22;
 // orelhas
 for(const s of[-1,1]){const v=1-Math.max(0,-s*tu)*0.9;if(v>.2){ell(s*88-o*.3,8,15*v,20,sp.pele,6);ell(s*88-o*.3,10,6*v,9,ESC(sp.pele,.3),0)}if(sp.brinco)ell(s*90-o*.3,34,7,9,sp.brinco,3)}
 ell(0,0,90,88,sp.pele,7);const hp=new Path2D();hp.ellipse(0,0,88,86,0,0,7);
 clip(hp,()=>{const p=new Path2D();p.rect(-130,-130,260,260);p.ellipse(-20-o*.3,-16,102,98,0,0,7);c.fillStyle='rgba(90,25,45,.2)';c.fill(p,'evenodd');ell(-30,-50,50,26,'rgba(255,240,200,.13)',0);
  if(!sp.sombra)for(const s of[-1,1])ell(s*50+o,34,18,11,'rgba(240,80,70,.3)',0);
  if(sp.barba)sv(`M-92-2C-80 24-60 30-34 ${28}C-14 20 14 20 34 28C60 30 80 24 92-2L100 100L-100 100Z`,ESC(sp.cab,.1),5)});
 const blink=(()=>{const q=(t+seed*1.7)%(3.1+hsh(seed)*1.7);return q<.15?Math.sin(q/.15*Math.PI):0})();
 const L=Math.max(over.lid??ex.l,blink);ex={...ex,by:ex.by+blink*5+sn(t,.19,seed)*1.6};
 for(const s of[-1,1]){const ex0=s*36+o,sq=1-Math.max(0,s*tu)*.2,R=27;c.save();c.translate(ex0,2);c.scale(sq,1);
  const p=new Path2D();p.ellipse(0,0,R,R*1.08,0,0,7);c.fillStyle='#fff';c.fill(p);clip(p,()=>{ell(0,-R*1.1,R*1.2,R*.7,'rgba(80,60,120,.18)',0);const lx=look[0]*10,ly=look[1]*10;ell(lx,ly,17,18,sp.iris,0);ell(lx,ly+8,12,9,claro(sp.iris,.2),0);ell(lx,ly-1,12,12.5,'#120a0e',0);ell(lx+5,ly-7,6,6.5,'#fff',0);ell(lx-6,ly+7,2.8,2.8,'rgba(255,255,255,.8)',0);
   if(L>.02){const ya=-R*1.2+L*R*2.35;sv(`M-40-60L40-60L40 ${ya}Q0 ${ya+9} -40 ${ya}Z`,ESC(sp.pele,.12),5)}});c.lineWidth=6;c.strokeStyle=OL;c.stroke(p);
  if(sp.cilios)for(let i=0;i<2;i++)ln([[s*(R-3-i*7),-14-i*8],[s*(R+9-i*5),-23-i*10]],5);c.restore();
  g(()=>sv('M-22 3Q0-9 22 3',null,sp.cabelo==='menino'?11:10,sp.cab==='#d5d3da'?'#a9a5b4':ESC(sp.cab,.1)),ex0,-42+ex.by,1,-ex.b*s)}
 if(sp.oculos){for(const s of[-1,1])ell(s*36+o,3,35,34,'rgba(200,230,255,.14)',5,'#5b2f52');ln([[-2+o,0],[2+o,0]],6,'#5b2f52')}
 if(sp.rugas)for(const s of[-1,1])sv(`M${s*56+o} 44q${s*8} 10 ${s*3} 20`,null,3.5,'rgba(110,50,40,.5)');
 sv(`M${-6+o*1.25} 27q7 8 14 0`,null,4.5,ESC(sp.pele,.55)); // nariz
 const bx=o*1.1,by=50,w=24*ex.w,cu=ex.m*13,op=ex.o*26;
 if(sp.bigode)sv(`M${bx} 34C${bx-16} 26 ${bx-44} 34 ${bx-48} 50C${bx-30} 52 ${bx-12} 50 ${bx} 44C${bx+12} 50 ${bx+30} 52 ${bx+48} 50C${bx+44} 34 ${bx+16} 26 ${bx} 34Z`,sp.cab,5);
 g(()=>{const y0=sp.bigode?7:0;if(op<2.5)sv(`M${-w} ${y0-cu*.45}Q0 ${y0+cu} ${w} ${y0-cu*.45}`,null,6);else{const d=`M${-w} ${y0-cu*.45}Q0 ${y0+cu*.25-op*(ex.m>.5?.05:.5)} ${w} ${y0-cu*.45}C${w} ${y0+op*1.1} ${w*.5} ${y0+op*1.35+cu*.3} 0 ${y0+op*1.35+cu*.3}C${-w*.5} ${y0+op*1.35+cu*.3} ${-w} ${y0+op*1.1} ${-w} ${y0-cu*.45}Z`;sv(d,'#6b1522',0);clip(P2(d),()=>{ell(0,y0+op*1.25+4,w*.62,op*.5,'#ef7a83',0);if(ex.m>.5)rect(-w,y0-cu-8,w*2,cu*.9+13,'#fff')});sv(d,null,6)}},bx,by);
 if(over.lagrima){const k=(t*.6)%1;al(Math.sin(k*3.14),()=>sv('M0-12C8 0 9 8 0 10C-9 8-8 0 0-12Z','#8fd3f5',3.5),58+o,30+k*40)}
 if(over.suor)g(()=>sv('M0-14C9 0 10 9 0 11C-10 9-9 0 0-14Z','#8fd3f5',4),80,-46+((t*.7)%1)*26)}
function mao(sp,x,y,r,ang,aberta,side){g(()=>{if(aberta){for(let i=0;i<4;i++){const a=-.62+i*.38;limb([[Math.cos(a)*r*.5,Math.sin(a)*r*.5],[Math.cos(a)*r*1.75,Math.sin(a)*r*1.75]],r*.5,sp.pele,5)}limb([[0,r*side*.4],[r*.5,r*side*1.45]],r*.5,sp.pele,5);ell(0,0,r,r,sp.pele,0);c.beginPath();c.arc(0,0,r,.9,5.3);c.lineWidth=6;c.strokeStyle=OL;c.stroke()}
  else{limb([[0,0],[r*.55,-side*r*.75]],r*.55,sp.pele,5);ell(0,0,r,r,sp.pele,6);sv(`M${r*.3} ${-r*.35}q${r*.3} ${r*.3} 0 ${r*.7}`,null,3.5,ESC(sp.pele,.5))}},x,y,1,ang)}
function braco(sp,side,hx,hy,q){ // ombro na origem; alvo da mão
 const l=sp.armL/2;let D=Math.hypot(hx,hy);const mx=l*2*.995;if(D>mx){hx*=mx/D;hy*=mx/D;D=mx}if(D<l*.35){D=l*.35}const a=Math.acos(cl(D/(2*l),-1,1)),b=Math.atan2(hy,hx);const cs=[1,-1].map(k=>[Math.cos(b+k*a)*l,Math.sin(b+k*a)*l]);
 const e=q.eb?cs[q.eb>0?0:1]:(cs[0][0]*side+cs[0][1]*.55>cs[1][0]*side+cs[1][1]*.55?cs[0]:cs[1]);const w=sp.aw;
 const pt=[[0,0],e,[hx,hy]];c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(e[0]*1.06,e[1]*1.06,hx,hy);
 const path=new Path2D();path.moveTo(0,0);path.lineTo(e[0]*.86,e[1]*.86);path.quadraticCurveTo(e[0],e[1],e[0]+(hx-e[0])*.16,e[1]+(hy-e[1])*.16);path.lineTo(hx,hy);
 if(!sp.manga){const q0=new Path2D();q0.moveTo(e[0]*.5,e[1]*.5);q0.lineTo(e[0]*.86,e[1]*.86);q0.quadraticCurveTo(e[0],e[1],e[0]+(hx-e[0])*.16,e[1]+(hy-e[1])*.16);q0.lineTo(hx,hy);c.lineWidth=w+12;c.strokeStyle=OL;c.stroke(q0);c.lineWidth=w;c.strokeStyle=sp.pele;c.stroke(q0)}
 else{c.lineWidth=w+12;c.strokeStyle=OL;c.stroke(path);c.lineWidth=w;c.strokeStyle=sp.cami;c.stroke(path)}
 const wa=Math.atan2(hy-e[1],hx-e[0]);
 if(sp.manga){const f=.84;limb([[lp(e[0],hx,f),lp(e[1],hy,f)],[hx,hy]],w*.8,sp.pele,5);g(()=>rr(-8,-w*.6,16,w*1.2,4,ESC(sp.cami,.15),5),lp(e[0],hx,.8),lp(e[1],hy,.8),1,wa)}
 else{const n=l*.62,sa=Math.atan2(e[1],e[0]),h=(w+13)/2;g(()=>{sv(`M0 ${-h}L${n} ${-h-2}L${n} ${h+2}L0 ${h}A${h} ${h} 0 0 1 0 ${-h}Z`,ESC(sp.cami,.04),6);ln([[n-9,-h],[n-9,h]],3,'rgba(30,10,20,.35)')},0,0,1,sa)}
 c.save();c.globalAlpha*=.16;c.translate(3,5);c.lineWidth=w*.3;c.strokeStyle='#300a30';c.restore();
 if(q.hold)g(q.hold,hx,hy);mao(sp,hx,hy,w*.56,q.ma??wa,q.open,side)}
function topo(sp,tw,H){const w=tw/2;switch(sp.top){
 case'faixa':rect(-w-20,-H*.62,tw+40,H*.2,'#2f9e5b');rect(-w-20,-H*.62,tw+40,5,'rgba(20,10,20,.4)');rect(-w-20,-H*.42,tw+40,5,'rgba(20,10,20,.4)');break;
 case'xadrez':for(let i=-4;i<5;i++)rect(i*30-5,-H-10,10,H+20,'rgba(20,40,90,.35)');for(let i=0;i<9;i++)rect(-w-20,-i*30-8,tw+40,9,'rgba(235,245,255,.28)');ln([[0,-H],[0,0]],4,'rgba(20,20,50,.6)');for(let i=0;i<4;i++)ell(0,-30-i*42,5,5,'#fff',2.5);break;
 case'botoes':ln([[0,-H],[0,0]],4,'rgba(30,10,40,.45)');for(let i=0;i<4;i++)ell(0,-28-i*40,5.5,5.5,'#fff7e0',2.5);break;
 case'bolinhas':for(let i=0;i<14;i++)ell(-w+10+(i%4)*32+(i%8>3?14:0),-18-Math.floor(i/4)*36,7,7,'#ffe27a',0);break;
 case'colete':rect(-w*.7,-H+22,tw*.7,H*.78,'#141d33');for(const y of[.3,.52])rect(-w*.7,-H*y,tw*.7,10,'#d9e36a');txt('POLÍCIA',0,-H*.68,27,'#fff');break;
 case'refletivo':for(const y of[.18,.62]){rect(-w-20,-H*y-9,tw+40,22,'#f4f06a');rect(-w-20,-H*y-3,tw+40,9,'#e8ecf2')}ln([[0,-H],[0,0]],4,'rgba(30,10,20,.5)');break;
 case'renda':sv(`M${-w-10} ${-H*.78}Q0 ${-H*.5} ${w+10} ${-H*.78}L${w+10} ${-H*1.1}L${-w-10} ${-H*1.1}Z`,'#ffe9ee',4);for(let i=0;i<7;i++)ell(-w+8+i*(tw-16)/6,-H*.72+Math.sin(i/6*3.14)*24,8,8,'#fff',3);rect(-w-20,-18,tw+40,22,'#2c5fb8');break;
 case'poncho':for(let i=0;i<6;i++)rect(-w-20,-H+16+i*30,tw+40,13,['#ffd257','#3fb6a8','#7d3fa0'][i%3]);break;
 case'colar':for(let i=0;i<11;i++){const u=i/10*Math.PI;ell(-Math.cos(u)*w*.6,-H+10+Math.sin(u)*44,6.5,6.5,['#c33b2a','#ffd257','#1f6f9e'][i%3],2.5)}break;
 case'gola':for(let i=0;i<10;i++)ell(-w+12+(i%4)*36+(i%8>3?16:0),-26-Math.floor(i/4)*42,5,5,'#ffd9c9',0);break}
 if(sp.top==='gola'||sp.top==='botoes'||sp.top==='xadrez')for(const s of[-1,1])pl([[0,-H+4],[s*w*.62,-H-10],[s*w*.5,-H+34],[s*8,-H+22]],sp.top==='xadrez'?'#5c93cf':'#fff7ef',4)}
function sapato(sp,x,y,dir,ang){g(()=>{c.translate(0,18);if(dir){sv('M-22 2C-26-26-10-34 6-32C16-20 40-22 46-4L46 4L-22 4Z',sp.sap,5);rr(-23,0,70,8,3,sp.bota?'#2c1a14':'#fff',4)}else{sv('M-29 2C-34-22-18-34 0-34C18-34 34-22 29 2Z',sp.sap,5);rr(-30,-3,60,9,4,sp.bota?'#2c1a14':'#fff',4);if(!sp.bota)ln([[-9,-22],[9,-22]],4,'#fff')}},x,y,dir||1,ang,1)}
// passos com pé travado (biblioteca do estúdio); posições em unidades do rig
function andar(sp,s,{x0,v,t0=0,run=0,amp=run?.92:.6}){const dir=Math.sign(v)||1,L=sp.leg*amp,per=L/(Math.abs(v)/s);const k0=-3,st=passosRegulares({inicio:x0/s+dir*L*.5,comprimento:L,periodo:per,t0,de:k0,ate:60,frente:dir});
 const pe={calcanhar:{x:-16,y:20},ponta:{x:30,y:20},alturaTornozelo:20};const f=criarPassos(st,pe,{balanco:per*(run?1.15:.82),saida:per*.3,elevacao:run?62:30,frente:dir,contato:Math.min(.1,per*.25),angSaida:.5});
 return{dir,run,per,f,x:t=>x0+v*(t-t0),ph:t=>(t-t0)/per}}
let PID=0;
function pers(sp,x,y,s,q={}){ if(typeof sp==='string')sp=FICHAS[sp]; if(q.sp)sp={...sp,...q.sp};
 const t=q.t??T,seed=sp.leg*.013+sp.hr*.1+(q.seed||0),tu=q.turn||0,ex=typeof q.ex==='string'?EX[q.ex]:(q.ex||EX.neutro);
 const lk0=q.look||[sn(t,.11,seed)*.25,sn(t,.07,seed)*.12],sc=t*.74+seed*3.7,sf=Math.floor(sc),sk=io((sc-sf)*9),sj=n=>[(hsh(n+seed)-.5)*.2,(hsh(n*3+seed)-.5)*.13],lk=[0,1].map(i=>cl(lk0[i]+lp(sj(sf-1)[i],sj(sf)[i],sk),-1,1));const br=sn(t,.27,seed);const w=q.walk;let bob=0,ph=0;
 const HIP=sp.leg+0;let hip=HIP;
 if(w){ph=w.ph(t);const b=Math.cos(ph*Math.PI*2);hip=sp.leg*(w.run?.86:.915)-b*(w.run?14:4)}
 if(q.sit)hip=q.sit; if(q.crouch)hip=HIP*(1-q.crouch);
 const sq=1+(q.sq||0); // >1 estica
 c.save();c.translate(x,y);c.scale(s,s);
 if(!q.noShadow&&q.legs!==false)shadow(0,3,sp.tw*(q.jump?.6:.95),15,.3);
 c.translate(0,-(q.jump||0));c.scale(1/Math.sqrt(sq),sq);
 const lean=(q.lean||0)+(w?w.dir*(w.run?.14:.035)+sn(ph,.5)*.012:sn(t,.13,seed)*.007-sn(t,.17,seed+.06)*.016);
 const hX=w||q.sit||q.legs===false?0:sn(t,.17,seed)*sp.tw*.045;const topG=()=>{c.translate(hX,-hip);c.rotate(lean);};
 const headXY=()=>{c.translate(tu*5,-sp.tor-sp.hr*.86-br*1.5);c.rotate((q.tilt||0)+sn(t,.17,seed+.3)*.02+(w?sn(ph,1)*.018:0));const k=sp.hr/88;c.scale(k,k)};
 c.save();topG();c.save();headXY();cabeloTras(sp,t);c.restore();c.restore();
 // braço de trás (caminhada)
 const sh=sp.tw/2-4,shY=-sp.tor+22;
 const arm=(side)=>{const k=side<0?'aL':'aR';let h=q[k];let o=q[side<0?'oL':'oR']||{};if(!h){if(w){const a=sn(ph,.5,side>0?.25:-.25)*(w.run?1.05:.5);h=w.run?[w.dir*30+Math.sin(a)*sp.armL*.5,sp.armL*(.42-.2*Math.abs(Math.sin(a)))]:[side*10+Math.sin(a)*sp.armL*.62,sp.armL*.9*Math.cos(a*.8)];o={...o,eb:w.run?-0:0}}else h=[side*(20+br*1.5),sp.armL*.93]}if(!w&&!o.hold)h=[h[0]+sn(t,.29,seed+side*.21)*3.5,h[1]+sn(t,.21,seed+side*.13)*4];c.save();topG();c.translate(side*sh,shY-br*1.2);braco(sp,side,h[0],h[1],o);c.restore()};
 const bk=w?-w.dir:0; if(w&&!q[bk<0?'aL':'aR'])arm(bk);
 // pernas
 if(q.legs!==false){const pc=sp.saia?sp.pele:(sp.curta?sp.pele:sp.cal);
  const perna=(hx,hy,k,a,ang,dir)=>{limb([[hx,hy],[k[0],k[1]],[a[0],a[1]]],sp.lw*(sp.curta||sp.saia?.78:1),pc,6);if(sp.curta){const m=.74;const e=[lp(hx,k[0],m),lp(hy,k[1],m)];c.save();c.lineCap='butt';const w2=sp.lw*1.22;c.beginPath();c.moveTo(hx,hy);c.lineTo(e[0],e[1]);c.lineWidth=w2+11;c.strokeStyle=OL;c.stroke();const n=Math.hypot(e[0]-hx,e[1]-hy)||1;c.beginPath();c.moveTo(hx,hy-4);c.lineTo(e[0]-(e[0]-hx)/n*5,e[1]-(e[1]-hy)/n*5);c.lineWidth=w2;c.strokeStyle=sp.cal;c.stroke();c.restore()}
   if(sp.meia)limb([[lp(k[0],a[0],.72),lp(k[1],a[1],.72)],[a[0],a[1]]],sp.lw*.72,sp.meia,5);if(sp.bota)limb([[lp(k[0],a[0],.45),lp(k[1],a[1],.45)],[a[0],a[1]]],sp.lw*1.02,sp.sap,6);
   sapato(sp,a[0],a[1],dir,ang,1);};
  if(w){const X=w.x(t)/s;const ord=[w.dir>0?'F':'F','N'];for(const n of ord){const e=w.f(n,t),off=n==='N'?w.dir*3:-w.dir*3;const a={x:e.tornozelo.x-X,y:e.tornozelo.y};const r=ikPerna({x:off,y:-hip},a,sp.leg*.5,sp.leg*.5-20+0,w.dir);if(q.probe)q.probe(n,e,{x:off,y:-hip},r);
    c.save();if(n==='F')c.filter='none';const k=r.joelho,A=r.tornozelo;
    perna(off,-hip,[k.x,k.y],[A.x,A.y],e.ang*w.dir,w.dir);c.restore();
    }}
  else if(q.sit){for(const u of[-1,1]){const k=[u*sp.tw*.34,-hip+14],a=[u*sp.tw*.3,-20];limb([[u*sp.tw*.24,-hip],k],sp.lw*1.2,sp.saia?sp.cal:sp.cal,6);perna(k[0],k[1]-2,[(k[0]+a[0])/2,(k[1]+a[1])/2],a,0,0)}}
  else for(const u of[-1,1]){const cr=q.crouch||0,ax=u*sp.tw*(.26+(q.wide||0)+cr*.2),k=[u*sp.tw*(.24+cr*.5+(q.wide||0)*.5)+hX*.6,-hip*.5-10],a=[ax,-18-(q.jump?0:0)];perna(u*sp.tw*.22+hX,-hip,k,a,0,0)}}
 c.save();topG();const w2=sp.tw/2,H=sp.tor;
 // saia
 if(sp.saia){const big=sp.saia===2,l=sp.leg*(big?.72:.52),sw=(q.sway??0)+sn(t,.3,seed)*4+(w?sn(ph,.5)*8:0),W2=big?w2*(1.9+(q.giro||0)*.9):w2*1.34;const d=`M${-w2+6}-8C${-w2-10} ${l*.4} ${-W2+sw} ${l*.7} ${-W2+sw} ${l}Q${-W2*.4+sw} ${l+16} ${sw} ${l+8}T${W2+sw} ${l}C${W2+sw} ${l*.7} ${w2+10} ${l*.4} ${w2-6}-8Z`;if(!q.noSkirt){sv(d,lg(-W2,0,W2,0,mix(sp.cal,'#ffffff',.08),ESC(sp.cal,.28)),6);clip(P2(d),()=>{for(let i=-2;i<3;i++)ln([[i*w2*.36,8],[i*W2*.42+sw,l+8]],3,'rgba(20,10,30,.25)');if(big){for(const k of[.55,.78])sv(`M${-W2-20+sw} ${l*k}Q${sw} ${l*k+26} ${W2+20+sw} ${l*k}`,null,14,k>.6?'#2c5fb8':'#ffffff')}})}}
 // tronco
 const d=`M${-w2+10} 6C${-w2-3} ${-H*.3} ${-w2-6} ${-H*.6} ${-w2+4} ${-H+16}C${-w2+12} ${-H-4} -24 ${-H-6} 0 ${-H-6}C24 ${-H-6} ${w2-12} ${-H-4} ${w2-4} ${-H+16}C${w2+6} ${-H*.6} ${w2+3} ${-H*.3} ${w2-10} 6Q0 12 ${-w2+10} 6Z`;
 if(!q.noNeck)limb([[0,-H-16],[0,-H+4]],30,ESC(sp.pele,.12),6);
 sv(d,lg(-w2,-H,w2,0,mix(sp.cami,'#ffffff',.1),sp.cami,ESC(sp.cami,.16)),7);clip(P2(d),()=>{topo(sp,sp.tw,H);const p=new Path2D();p.rect(-200,-H-40,400,H+80);p.ellipse(-26,-H*.5,w2*1.16,H*.8,0,0,7);c.fillStyle='rgba(60,10,60,.17)';c.fill(p,'evenodd');ell(tu*8,-H+2,w2*.86,24,'rgba(50,8,50,.24)',0);const fo=sn(t,.27,seed)*2;for(const[a,b,cx,cy,x2,y2]of[[-w2+4,-H*.34,-w2*.4,-H*.24+fo,-w2*.1,-H*.3],[w2-4,-H*.26,w2*.4,-H*.14+fo,w2*.06,-H*.2],[-w2+4,-H*.12,-w2*.5,-H*.03,-w2*.2,-H*.1],[w2*.72,-H*.8,w2*.5,-H*.62,w2*.62,-H*.5]])sv(`M${a} ${b}Q${cx} ${cy} ${x2} ${y2}`,null,4.5,'rgba(50,8,50,.1)');sv(`M${-w2*.72} ${-H*.78}Q${-w2*.5} ${-H*.6} ${-w2*.66} ${-H*.46}`,null,5,'rgba(255,255,255,.17)')});sv(d,null,6);
 if(q.extra)q.extra(sp);
 // cabeça
 c.save();headXY();rosto(sp,ex,tu,lk,t,seed,q);cabeloFrente(sp,t,tu);if(q.chapeu!==null)chapeu({...sp,chapeu:q.chapeu||sp.chapeu},t);if(q.head)q.head();c.restore();
 c.restore();
 if(w){if(q[bk<0?'aL':'aR'])arm(bk);arm(-bk)}else{const f=q.frente||1;arm(-f);arm(f)}
 c.restore()}
// bebê no pano
function bebe(t,ex=EX.neutro,look=[0,0]){const sp={...FICHAS.menino,cabelo:null};ln([[0,-86],[0,-10]],10);ln([[0,-86],[0,-10]],4,'#f4f0ff');sv('M0-20C-70 10-128 60-120 132C-110 214 110 214 120 132C128 60 70 10 0-20Z',lg(-120,0,120,200,'#ffffff','#cfdcf3'),7);sv('M-10-16C-40-46-26-60 0-34C26-60 40-46 10-16Z','#ffffff',6);
 g(()=>{rosto(sp,ex,0,look,t,2.2);sv('M-20-84C-30-112 6-124 14-104C4-104 2-96 8-86Z',sp.cab,5)},0,92,.86);sv('M-120 120C-60 168 60 168 120 120C132 214 70 236 0 236C-70 236-132 214-120 120Z',lg(-120,120,120,230,'#ffffff','#bccce8'),7);sv('M-70 176C-30 196 30 196 60 182',null,4,'rgba(80,100,160,.4)')}
