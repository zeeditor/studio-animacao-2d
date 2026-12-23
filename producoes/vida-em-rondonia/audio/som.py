"""Trilha e efeitos 100% sintetizados (originais) + mixagem com a narração intacta (apenas ganho constante)."""
import numpy as np, subprocess, os, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
D=os.path.dirname(os.path.abspath(__file__)); SR=48000; DUR=119.0667; N=int(DUR*SR); R=np.random.default_rng(7)
def filt(x,f,t='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x)
T=lambda d: np.arange(int(d*SR))/SR
nz=lambda d: R.standard_normal(int(d*SR))
mus=np.zeros((N,2)); sfx=np.zeros((N,2)); rev=np.zeros((N,2))
def put(b,x,t,g=1,p=0,rv=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    x=x[:max(0,N-i)]
    if not len(x): return
    s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.2
    b[i:i+len(x)]+=s
    if rv: rev[i:i+len(x)]+=s*rv
mf=lambda m: 440*2**((m-69)/12)
def env(x,a,r):
    n=len(x);A=min(int(a*SR),n//2);r_=min(int(r*SR),n-A);x=x.copy();x[:A]*=np.linspace(0,1,A);x[n-r_:]*=np.linspace(1,0,r_)**1.5;return x
# ---------- instrumentos ----------
def pad(m,d,br=900,a=.5,r=.7):
    t=T(d+r);f=mf(m);x=0
    for det in(-.006,0,.005): 
        ph=2*np.pi*f*(1+det)*t+R.random()*6; x=x+sum(np.sin(k*ph)/k**1.25 for k in range(1,8))
    return env(filt(x,br),a,r)*.12
def pluck(m,d=1.4,br=.5):
    f=mf(m);P=int(SR/f);b=filt(R.uniform(-1,1,P),5200);n=int(d*SR);reps=n//P+1;out=np.empty(reps*P);cur=b
    for i in range(reps): out[i*P:(i+1)*P]=cur; cur=.996*(br*cur+(1-br)*np.roll(cur,1))
    return env(out[:n],.002,.2)*.5
def mar(m,d=.7):
    t=T(d);f=mf(m);return env((np.sin(2*np.pi*f*t)*np.exp(-t*6)+.35*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*16)+.1*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*40)),.002,.05)*.5
def piano(m,d=2.2):
    t=T(d);f=mf(m);return env(sum(np.sin(2*np.pi*f*k*(1+.0003*k*k)*t)*np.exp(-t*(1.1+.7*k))/k**1.3 for k in range(1,8)),.004,.3)*.32
def bell(m,d=3): 
    t=T(d);f=mf(m);return env(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,1.2),(2.01,.5,1.8),(2.76,.4,2.6),(5.4,.2,5))),.002,.4)*.25
def bass(m,d): 
    t=T(d);f=mf(m);return env(np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*np.exp(-t*1.2),.006,.08)*.42
def stac(m,d=.16): 
    t=T(d);f=mf(m);return env(filt(sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,12)),1500),.008,.08)*.3
def kick(f0=120,f1=45,d=.4,q=9):
    t=T(d);f=f1+(f0-f1)*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*q)
def taiko(): return filt(kick(110,48,.9,5)+.25*nz(.9)*np.exp(-T(.9)*28),900)
def shk(d=.07): return filt(nz(d),[5000,12000],'band')*np.exp(-T(d)*45)*.22
def flauta(m,d):
    t=T(d);f=mf(m);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3,0,1);ph=2*np.pi*np.cumsum(f*v)/SR;return env(np.sin(ph)+.22*np.sin(2*ph)+.05*filt(nz(d),[1500,5000],'band'),.06,.12)*.22
# ---------- trilha ----------
CH={'D':[50,57,62,66,69],'A':[45,57,61,64,69],'Bm':[47,54,59,62,66],'G':[43,55,59,62,67],'Em':[40,52,55,59,64],'C':[48,55,60,64,67],'Am':[45,52,57,60,64],'B':[47,54,59,63,66],'Dm':[50,57,62,65,69],'Bb':[46,53,58,62,65],'Gm':[43,50,55,58,62],'F#m':[42,54,57,61,66]}
def seq(t0,t1,chs,n): # n acordes igualmente distribuídos
    d=(t1-t0)/n;return [(t0+i*d,d,CH[chs[i%len(chs)]]) for i in range(n)]
# A – mistério do gancho
for m,p in((45,0),(52,-.4),(57,.4),(59,.2),(64,-.2)): put(mus,pad(m,3.3,700,.15,.6),0,.8,p,.4)
for i,m in enumerate((76,83,81,88)): put(mus,bell(m),.15+i*.52,.4,(-1)**i*.5,.6)
t=T(1.4);put(mus,env(filt(nz(1.4),[400,3000],'band')*np.linspace(0,1,len(t))**3,.1,.02),2.32,.22,0,.3)
def alegre(t0,t1,chs,n,mel=None,g=1,perc=1,flt=1):
    for k,(t,d,c) in enumerate(seq(t0,t1,chs,n)):
        bt=d/4
        for m in c[1:4]: put(mus,pad(m,d,1300,.15,.4),t,.33*g,(m%3-1)*.5,.3)
        for i in range(4): put(mus,bass(c[0]-(12 if c[0]>47 else 0)+(7 if i==2 else 0),bt*.9),t+i*bt,.5*g*(1 if i%2==0 else .6))
        for i in range(8): put(mus,pluck(c[1+(i*2+k)%4]+12*(i%4==3),1.0),t+i*bt/2+R.normal(0,.004),.42*g*(1 if i%2==0 else .7),-.45,.2)
        for i in (0,3,5,6): put(mus,mar(c[1+(i+k)%4]+12),t+i*bt/2,.5*g,.45,.3)
        if perc:
            for i in range(8): put(mus,shk(),t+i*bt/2,.5*g*(1 if i%2 else .6),.3)
            for i in(0,3,4): put(mus,kick(),t+i*bt/2,.4*g)
            for i in(2,6,7): put(mus,filt(kick(330,180,.18,22),2500),t+i*bt/2,.3*g,-.2,.2)
    if mel:
        d=(t1-t0)/len(mel)
        for i,m in enumerate(mel):
            if m: put(mus,flauta(m,d*.95),t0+i*d,.55*g*flt,.1,.5)
alegre(3.7,15.0,['D','A','Bm','G'],4,[None,74,78,76,None,73,76,74,None,78,81,78,79,78,76,74])
alegre(15.0,21.1,['D','G','A'],3,None,.85)
for t,d,c in seq(21.1,24.5,['Bm','G'],2):
    for m in c[1:]: put(mus,pad(m,d,900),t,.5,0,.4)
    for i in range(6): put(mus,piano(c[1+i%4]+12),t+i*d/6,.5,(-1)**i*.4,.5)
# C – suspense histórico
for i,m in enumerate((74,77,81,77,79,77,74,73)): put(mus,bell(m,2),24.6+i*.31,.32,(-1)**i*.4,.5)
for m in(50,57,65): put(mus,pad(m,2.4,600),24.5,.55,0,.4)
for i in range(26):
    c=CH['Dm'] if i<14 else CH['Bb'];put(mus,stac(c[0]-0+(12 if i%4==2 else 0)),27+i*.0962*1.0,.75*(1 if i%4==0 else .6),(-1)**i*.3,.2)
for m in(50,57,62,65,69): put(mus,pad(m,2.2,1300,.1),27,.4,0,.3)
def hit(t,g=1,m=38):
    put(mus,taiko(),t,1.0*g,0,.6);put(mus,filt(kick(70,30,2.2,2),200),t,.8*g);
    for q in(m,m+7,m+12,m+13): put(mus,pad(q,1.6,1500,.01,1.2),t,.5*g,0,.5)
hit(29.5,.8);hit(30.36,1.0,37);hit(31.3,.7,36)
for i in range(16): put(mus,stac(38+(1 if i%8>5 else 0),.13),29.6+i*.15,.85,(-1)**i*.35,.2)
for m,p in((38,0),(45,-.3),(50,.3),(53,0),(57,.2)): put(mus,pad(m,3.4,650,.5,.8),32.05,.65,p,.6)
for i,m in enumerate((69,65,64,62)): put(mus,piano(m,2.6),32.2+i*.88,.6,0,.8)
put(mus,bell(50,4),32.05,.7,0,.9);put(mus,bell(50,3),34.4,.55,0,.9)
# D – festa das culturas / família / comida
alegre(35.75,44.1,['G','C','D','G'],4,[79,None,83,81,79,76,None,74,78,79,81,None,83,81,79,None],1.05)
alegre(44.1,52.2,['Em','C','G','D'],4,[None,76,79,83,None,79,76,79,None,74,79,81,78,None,81,78],1.0)
alegre(52.2,60.4,['G','C','D','G'],4,[74,79,83,None,84,83,79,None,81,78,74,78,79,None,None,None],.95)
# E – virada e tensão
put(mus,env(kick(400,60,1.6,1.2),.01,.6),60.55,.35,0,.4)
for m,p in((40,0),(47,-.3),(52,.3),(55,0),(58,.2)): put(mus,pad(m,2.4,500,.8,.6),60.9,.6,p,.5)
hit(63.15,.8,40)
def tenso(t0,t1,chs,n,g=1,step=.17):
    for k,(t,d,c) in enumerate(seq(t0,t1,chs,n)):
        for m in(c[0],c[0]+7,c[0]+12,c[2]): put(mus,pad(m,d,750+k*70,.2,.5),t,.45*g,(m%3-1)*.4,.35)
        n2=max(1,int(round(d/step)));s=d/n2
        for i in range(n2): put(mus,stac(c[0]+(12 if i%8 in(3,6) else 0),.12),t+i*s,.7*g*(1 if i%4==0 else .55),(-1)**i*.35,.15)
        put(mus,taiko(),t,.75*g,0,.4);put(mus,taiko(),t+d*.62,.45*g,-.2,.4)
tenso(63.2,74.15,['Em','C','Am','B'],8);hit(69.05,.6,41)
tenso(74.25,79,['Am','F#m'] ,3,.95,.15)
for i in range(20): put(mus,shk(.03),74.25+i*.235,.5,.5)
hit(75.7,.7,42)
for t,d,c in seq(79,92,['Am','Em','C','B','Em'],5):
    for m in c[:4]: put(mus,pad(m,d,650,.4,.6),t,.5,(m%3-1)*.4,.4)
    for i in range(5): put(mus,piano(c[[4,3,2,3,1][i]]+12*(i%2==0),2.4),t+i*d/5,.62,(-1)**i*.3,.6)
# F – belezas
t=T(1.2);put(mus,env(filt(nz(1.2),[3000,9000],'band')*np.linspace(0,1,len(t))**2,.1,.03),91.2,.12,0,.5)
for k,(t,d,c) in enumerate(seq(92.05,101.95,['D','A','Bm','G'],4)):
    for m in c[1:]+[c[2]+12]: put(mus,pad(m,d,1500+k*200,.35,.6),t,.5,(m%3-1)*.6,.5)
    put(mus,bass(c[0]-12 if c[0]>47 else c[0],d*.9),t,.55)
    for i in range(8): put(mus,piano(c[1+(i*3)%4]+12+(12 if i%4==3 else 0),2),t+i*d/8,.55,(-1)**i*.35,.5)
    for j in(0,.5): put(mus,taiko(),t+d*j,.35,0,.5)
for i,m in enumerate((78,81,86,85,81,83,86,90,88,86,83,81)): put(mus,flauta(m,.8),92.3+i*.8,.5,0,.7)
# G – contraste até o clímax
for k,(t,d,c) in enumerate(seq(101.95,110.7,['Bm','G','D','A'],4)):
    for m in c[1:]: put(mus,pad(m,d,900+k*350,.2,.4),t,.5,(m%3-1)*.5,.35)
    n2=int(round(d/.2))
    for i in range(n2): put(mus,stac(c[0]+(12 if i%8 in(3,6) else 0),.13),t+i*d/n2,(.45+.1*k)*(1 if i%4==0 else .6),(-1)**i*.35,.2)
    for j in np.arange(0,1,1/(2+k)): put(mus,taiko(),t+d*j,.4+.1*k,0,.4)
hit(110.95,.55,38)
for m,p in((50,0),(57,-.4),(62,.4),(67,.2),(69,-.2)): put(mus,pad(m,2.4,1100,.15,.4),111,.55,p,.6)
for i,m in enumerate((74,78,81,86)): put(mus,bell(m,2),111.1+i*.6,.35,(-1)**i*.4,.6)
alegre(113.7,118.6,['G','A'],2,[79,83,86,83,81,85,88,86],1.1)
for m in(38,50,57,62,66,69,74): put(mus,pluck(m,1.0),118.55+R.random()*.02,.6,(m%3-1)*.5,.5)
put(mus,taiko(),118.55,.7,0,.5);put(mus,bell(86,1),118.56,.35)
# ---------- efeitos ----------
def whoosh(t,d=.42,g=.5,lo=500,hi=4500):
    x=nz(d);u=np.linspace(0,1,len(x));put(sfx,filt(x,[lo,hi],'band')*np.sin(np.pi*u**1.4)**2,t-d*.55,g*.55,0,.15)
for t in(2.3,5.7,9.05,15,21.12,27,35.75,39.85,44.1,52.2,63.15,69,76.62,84.95,101.92,106.76,113.7,116.62): whoosh(t)
def pp(t,f=520,g=.35): 
    d=.14;x=T(d);put(sfx,np.sin(2*np.pi*(f*x+f*2.2*x*x))*np.exp(-x*22),t,g,0,.15)
def bird(t,g=.13,p=0,f=2800):
    for i in range(R.integers(2,5)):
        d=.09;x=T(d);put(sfx,env(np.sin(2*np.pi*(f*x+R.uniform(-1,1)*9000*x*x)),.01,.03),t+i*.13,g,p,.5)
def arara_(t,g=.14,p=0):
    d=.28;x=T(d);f=900+250*np.sin(2*np.pi*3*x);s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(1+.8*np.sin(2*np.pi*70*x));put(sfx,env(filt(s,[900,3800],'band'),.02,.1),t,g,p,.5)
def loopn(t0,t1,lo,hi,g,p=0,am=0,f=.3,a=.3):
    x=filt(nz(t1-t0),[lo,hi],'band');x*=1-am*.5*(1+np.sin(2*np.pi*f*T(t1-t0)[:len(x)]));put(sfx,env(x,a,a),t0,g,p)
def step(t,g=.16,wet=0): 
    put(sfx,filt(nz(.09),[180,1100+wet*2500],'band')*np.exp(-T(.09)*45),t,g*1.7)
def thud(t,g=.8): put(sfx,filt(kick(90,38,.7,6)+.4*nz(.7)*np.exp(-T(.7)*14),700),t,g,0,.4)
def moo(t,g=.17,p=0,b=118):
    d=1.25;x=T(d);u=x/d;f=b*(1+.32*np.sin(np.pi*u)**.6-.12*u);s=sum(np.sin(2*np.pi*k*np.cumsum(f)/SR)/k**.8 for k in range(1,16));y=filt(s,[240,520],'band')+.5*filt(s,[700,1100],'band')*np.sin(np.pi*u);put(sfx,env(y,.15,.35),t,g,p,.3)
def splash(t,g=.35,p=0): put(sfx,filt(nz(.7),[500,6000],'band')*np.exp(-T(.7)*7),t,g,p,.3)
def trov(t,g=.8): 
    x=nz(2.6);u=T(2.6);put(sfx,filt(x,170,'low')*np.exp(-u*1.5)*(1+.7*np.sin(2*np.pi*4.3*u))*4,t,g,0,.4);put(sfx,filt(nz(.25),[900,7000],'band')*np.exp(-T(.25)*18),t,g*.45)
def apito(t,g=.2,d=1.1):
    x=T(d);s=sum(np.sin(2*np.pi*f*x*(1-.01*np.exp(-x*6)))for f in(311,370,466,622))+.6*filt(nz(d),[600,3000],'band');put(sfx,env(s,.08,.4),t,g*.4,-.2,.8)
def chug(t0,t1,p0,p1,g=.3):
    t=t0
    while t<t1:
        u=(t-t0)/(t1-t0);put(sfx,filt(nz(.16),[200,2300],'band')*np.exp(-T(.16)*18),t,g*(.6+.6*u),0,.2);t+=p0+(p1-p0)*u
def chama(t0,t1,g=.4):
    loopn(t0,t1,60,500,g*.9,0,.4,1.7);
    for i in range(int((t1-t0)*26)): put(sfx,filt(nz(.02),[1200,8000],'band')*np.exp(-T(.02)*200),t0+R.random()*(t1-t0),g*R.uniform(.3,1.1),R.uniform(-.7,.7))
def sirene(t0,t1,g=.05):
    x=T(t1-t0);f=700+260*np.sin(2*np.pi*.55*x);put(sfx,env(filt(np.sin(2*np.pi*np.cumsum(f)/SR)+.3*np.sin(4*np.pi*np.cumsum(f)/SR),1500),.6,.8),t0,g,.5,.9)
def cora(t,g=.6): put(sfx,filt(kick(80,42,.25,14),250),t,g);put(sfx,filt(kick(70,40,.25,16),250),t+.17,g*.7)
# grilos noturnos do gancho
def grilos(t0,t1,g=.035):
    x=T(t1-t0);put(sfx,env(np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*31*x)>0)*(np.sin(2*np.pi*1.7*x)>.1),.3,.3),t0,g,.5,.2)
grilos(0,2.25);grilos(24.5,27,.03);grilos(74.3,75.7,.04)
for t in(2.35,2.6,2.85): pp(t,480)
for t in(4.25,4.85): pp(t,380,.4)
pp(6.25,600);[cora(7.24+i/1.35) for i in range(3)]
for t,p in((9.2,-.5),(9.8,.2),(10.3,.6)): arara_(t,.13,p)
for t in(2.9,9.5,12.3,13.6,44.5,46,48,92.4,93.3,99.2,100.4,101.3,107,111.5,112.9): bird(t,.1,R.uniform(-.7,.7))
loopn(10.6,12.1,250,2200,.2,0,.4,.8);loopn(94.3,97.8,250,1800,.13,0,.5,.6);loopn(97.7,99.1,300,7000,.42,0,.1)
moo(12.35,.17,-.4);moo(14.1,.13,.5,140);moo(47.35,.18,-.2,110)
def passos(t0,t1,d,g=.15,wet=0):
    t=t0
    while t<t1: step(t,g,wet);t+=d
loopn(15,19.2,2500,5200,.03,.3,.8,7) # cigarras
passos(15.1,17.3,.36);passos(21.2,24.3,.34,.17,1);loopn(19.3,21.1,300,1200,.05)
for t in(19.6,20.1,20.7): pp(t,900,.12)
loopn(21.05,24.45,900,9000,.27,0,.1);loopn(21.05,24.45,150,600,.18);trov(21.97,.85)
apito(27.05,.22,1.3);chug(27.05,29.45,.2,.17,.26);chug(29.55,32,.24,.12,.36);apito(30.4,.3,1.4);thud(30.34,.9);loopn(29.5,32,60,240,.5,0,.3,6)
loopn(32,35.8,200,700,.12,0,.7,.35,.8) # vento
for i in range(5): put(sfx,filt(nz(.25),[300,2000],'band')*np.exp(-T(.25)*16),32.9+i*.36,.12,i*.3-.6,.5)
for i in range(13): put(sfx,filt(nz(.05),[900,4500],'band')*np.exp(-T(.05)*50),35.9+i*.3125,.2,(-1)**i*.5,.3) # palmas
loopn(39.85,42,50,260,.45,0,.3,9);[pp(42+.15*i,420+i*50,.25) for i in range(6)]
for t in(44.15,44.35,44.6): pp(t,430,.25)
for t in(48.95,49.42): put(sfx,filt(nz(.15),[250,2500],'band')*np.exp(-T(.15)*26),t,.4)
for t in(50.2,50.8): put(sfx,filt(nz(.12),[1500,7000],'band')*np.exp(-T(.12)*30),t,.25)
for t in(51.2,51.5): pp(t,700,.2)
loopn(54,55.5,3000,9000,.11,0,.3,5);chama(54.05,55.45,.12);splash(55.5,.3);loopn(55.5,56.4,150,500,.18);loopn(56.4,57.55,2500,7000,.12,0,.2,8);pp(57.6,420,.3);splash(57.62,.14);pp(59.45,620,.3)
loopn(60.6,63.2,120,600,.2,0,.6,.4,.8)
x=T(1.95);put(sfx,env(filt(np.sign(np.sin(2*np.pi*(92+10*np.sin(2*np.pi*3*x))*x))+.5*nz(1.95),[150,2600],'band'),.1,.1),63.25,.12,-.3) # motosserra
for i in range(12): put(sfx,filt(nz(.05),[400,3500],'band')*np.exp(-T(.05)*70),65.1+i*.055+R.random()*.02,.4)
whoosh(65.8,.6,.6,150,1500);thud(65.86,1.1);loopn(66.28,67.5,60,350,.42,0,.4,11);loopn(66.3,67.5,400,2500,.12)
thud(67.6,.45);thud(68.5,.4);chama(69,70.3,.5);chama(70.25,72.6,.1);loopn(70.3,74.2,150,600,.17,0,.6,.4);passos(70.4,72.5,.42,.1);passos(72.7,74.1,.42,.15)
for i in range(5): put(sfx,filt(nz(.05),[300,2200],'band')*np.exp(-T(.05)*60),72.8+i*.27,.22)
passos(74.3,75.6,.4,.17);thud(75.72,.9);whoosh(76.8,.3,.7);passos(76.8,77.45,.15,.26);sirene(78.6,82,.07);put(sfx,filt(nz(.08),[300,2500],'band')*np.exp(-T(.08)*40),78.3,.25)
loopn(81.9,85,200,800,.1,0,.7,.4);loopn(84.95,87.55,50,280,.5,0,.4,6.3);loopn(84.95,87.55,1000,8000,.09)
for i in range(6): splash(85.1+i*.42,.16,(-1)**i*.4);thud(85.2+i*.42,.22)
for i in range(5): put(sfx,filt(kick(1400,1300,.05,70),4000),87.8+i*.42,.09,.5,.3) # relógio
x=nz(.5);put(sfx,filt(x,[1500,7000],'band')*np.sin(np.pi*np.linspace(0,1,len(x)))*(1+np.sin(2*np.pi*22*T(.5))),90.3,.13,.2)
whoosh(92.6,.9,.6,800,6000)
for t in(92.6,93.6,99.8,107.1): arara_(t,.1,R.uniform(-.6,.6))
for t,p in((94.8,-.5),(95.97,-.5),(95.52,.5),(96.7,.5),(97.72,-.4)): splash(t,.22,p)
x=T(.8);put(sfx,env(filt(sum(np.sin(2*np.pi*k*62*x)/k for k in range(1,20))*(1+.9*np.sin(2*np.pi*24*x)),420),.15,.3),100.1,.16,.4,.4) # onça
whoosh(102.65,.5,.6);loopn(104.7,106.8,50,300,.45,0,.35,8);loopn(104.7,106.8,1500,6000,.06,0,.5,8)
pp(108.4,500,.3);pp(111.62,560,.25)
for i in range(12): pp(114.1+i*.238,480+(i%4)*70,.13)
pp(113.9,650,.3);pp(117.0,520,.35)
put(sfx,kick(1800,900,.05,60),117.6,.4)
for i,m in enumerate((84,88,91,96)): put(sfx,bell(m,1),117.8+i*.07,.35,0,.4)
# ---------- reverb + mix ----------
ir=nz(1.9)*np.exp(-T(1.9)*3.2);ir2=nz(1.9)*np.exp(-T(1.9)*3.2)
def rv(x,i): return filt(fftconvolve(x,i)[:N],[180,5500],'band')*.02
wet=np.stack([rv(rev[:,0],ir),rv(rev[:,1],ir2)],1)
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',D+'/narracao.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
voz=np.frombuffer(raw,np.float32).astype(float);voz=np.pad(voz,(0,max(0,N-len(voz))))[:N]
# ducking pela voz real, com subida suave nas pausas
e=np.sqrt(np.maximum(filt(voz**2,6,'low',1),0));on=np.clip((e-.008)/.035,0,1);b=960;o=on[::b];q=np.zeros_like(o);v=0
for i,k in enumerate(o): v+= (k-v)*(.55 if k>v else .075); q[i]=v
duck=np.interp(np.arange(N),np.arange(len(q))*b,q)[:,None]
secs=np.array([0,3.7,24.4,29.5,32,35.7,60.4,63,79,92,102,108,111,113.7,119.1]);lev=np.array([.9,.8,.9,1.1,.9,.85,.95,1.0,.85,1.05,1.05,1.2,.9,1.05,1.05])
aut=np.interp(np.arange(N)/SR,secs,lev)[:,None]
m=(mus+wet*1.0)*aut
rms=lambda x: np.sqrt((x**2).mean());m*=.070/rms(m);s=sfx*(.030/rms(sfx))
fade=np.ones(N);fade[-int(.35*SR):]=np.linspace(1,0,int(.35*SR))**1.5
bed=(m*(1-.70*duck)+s*(1-.38*duck))*fade[:,None]
G=10**(float(sys.argv[1]) /20) if len(sys.argv)>1 else 1.7
mix=voz[:,None]*G+bed
v_on=duck[:,0]>.6;print('voz dBFS',20*np.log10(rms(voz[v_on]*G)),'cama sob voz',20*np.log10(rms(bed[v_on])),'cama nas pausas',20*np.log10(rms(bed[duck[:,0]<.3])),'pico',abs(mix).max())
wavfile.write(D+'/pre.wav',SR,mix.astype(np.float32));wavfile.write(D+'/cama.wav',SR,bed.astype(np.float32))
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'/pre.wav','-af','alimiter=limit=0.82:attack=4:release=60:level=false:latency=true','-c:a','pcm_s16le',D+'/mix.wav'],check=True)
