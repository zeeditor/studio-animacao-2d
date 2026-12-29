#!/usr/bin/env python3
"""Trilha original + efeitos + ambiências, 100 % sintetizados, sincronizados com cenas/cenas.mjs.
A narração entra intacta (só ganho); a música abaixa sob a voz. Uso: python3 audio/trilha.py"""
import numpy as np, json, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; D=99.8; N=int(SR*D); A=os.path.dirname(os.path.abspath(__file__)); rs=np.random.RandomState(7); T2=2*np.pi
mus=np.zeros((N,2)); wet=np.zeros((N,2)); fx=np.zeros((N,2)); amb=np.zeros((N,2))
def bp(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
def put(bus,x,t,g=1,pan=0,w=0):
    i=int(t*SR); 
    if i>=N: return
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]*g; st=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2; bus[i:i+len(x)]+=st
    if w: wet[i:i+len(x)]+=st*w
hz=lambda m:440*2**((m-69)/12)
tt=lambda d:np.arange(int(d*SR))/SR
nz=lambda d:rs.randn(int(d*SR))
def env(n,a,r): e=np.ones(n); a=max(1,int(a*SR)); r=min(n,max(1,int(r*SR))); a=min(a,n); e[:a]*=np.linspace(0,1,a); e[-r:]*=np.linspace(1,0,r)**1.5; return e
# ── instrumentos
def pluck(m,d=.5):
    t=tt(d); f=hz(m); return sum(np.sin(T2*f*k*t)*np.exp(-t*(7+4*k))/k**1.1 for k in range(1,7))*env(len(t),.002,.05)*.5
def marimba(m,d=.5):
    t=tt(d); f=hz(m); return (np.sin(T2*f*t)*np.exp(-t*8)+.35*np.sin(T2*f*3.93*t)*np.exp(-t*28)+.1*np.sin(T2*f*9.5*t)*np.exp(-t*60))*env(len(t),.002,.05)*.7
def piano(m,d=1.6):
    t=tt(d); f=hz(m); return sum(np.sin(T2*f*k*np.sqrt(1+.0004*k*k)*t+k)*np.exp(-t*(1.6+.9*k))/k**1.25 for k in range(1,9))*env(len(t),.004,.12)*.45
def bell(m,d=1.8):
    t=tt(d); f=hz(m); return (np.sin(T2*f*t)*np.exp(-t*3)+.4*np.sin(T2*f*2.76*t)*np.exp(-t*5)+.2*np.sin(T2*f*5.4*t)*np.exp(-t*9))*env(len(t),.002,.1)*.4
def strings(m,d,a=.25,br=2200):
    t=tt(d); f=hz(m); x=0
    for dt in (-.08,-.03,.04,.09):
        p=T2*f*2**(dt/12)*t+.12*np.sin(T2*5.1*t+dt*40); x=x+sum(np.sin(p*k)/k for k in range(1,9))
    return bp(x,None,br)*env(len(t),a,min(.35,d*.4))*.1
def brass(m,d,a=.03):
    t=tt(d); f=hz(m); e=np.minimum(1,t/.07); x=sum(np.sin(T2*f*k*t+.05*np.sin(T2*5.5*t))*e**(k*.35)/k**.8 for k in range(1,10)); return bp(x,None,3200)*env(len(t),a,.1)*.16
def bass(m,d=.35):
    t=tt(d); f=hz(m); return np.tanh(1.6*(np.sin(T2*f*t)+.4*np.sin(T2*f*2*t)*np.exp(-t*8)+.15*np.sin(T2*f*3*t)*np.exp(-t*14)))*np.exp(-t*2.2)*env(len(t),.004,.06)*.55
def synth(m,d=.18):
    t=tt(d); f=hz(m); x=np.sign(np.sin(T2*f*t))*.5+np.sin(T2*f*.5*t); return bp(x,None,2600)*np.exp(-t*12)*env(len(t),.002,.03)*.35
def kick(): t=tt(.32); return np.sin(T2*(48*t+60*(1-np.exp(-t*28))/28*1.6))*np.exp(-t*11)*.95
def snare(): t=tt(.2); return (bp(nz(.2),1200,8000)*.5*np.exp(-t*22)+np.sin(T2*190*t)*np.exp(-t*30)*.45)
def hat(d=.05): t=tt(d+.03); return bp(nz(d+.03),7500)*np.exp(-t/d*2.4)*.25
def clap(): t=tt(.22); e=sum(np.where(t>o,np.exp(-(t-o)*60),0) for o in (0,.011,.023))+.5*np.exp(-t*20); return bp(nz(.22),900,5000)*e*.35
def tom(m): t=tt(.5); f=hz(m); return np.sin(T2*(f*t+f*.5*(1-np.exp(-t*22))/22))*np.exp(-t*7)*.8
def timp(m=36,d=1.4): t=tt(d); f=hz(m); return (np.sin(T2*f*t)+.5*np.sin(T2*f*1.5*t)+.3*np.sin(T2*f*2*t))*np.exp(-t*3.2)*.55+bp(nz(d),None,300)*np.exp(-t*30)*.6
def cym(d=1.8): t=tt(d); return bp(nz(d),4500)*np.exp(-t*2.4)*.32
def roll(d,m=0): t=tt(d); x=np.zeros(len(t)); 
def riser(d): t=tt(d); u=t/d; return (bp(nz(d),600,6000)*u**2*.25+np.sin(T2*(200*t+500*d*u**3/3))*u**2*.09)*env(len(t),.01,.03)
CH={'M':(0,4,7),'m':(0,3,7),'7':(0,4,10),'d':(0,3,6),'M7':(0,4,11),'m7':(0,3,10),'s':(0,5,7)}
def ch(root,q): return [root+i for i in CH[q]]
def sec(a,b,bpm,prog,style,mel=None,vol=1,seed=1):
    """toca prog (lista de (raiz midi grave, qualidade)) a cada compasso; bpm ajustado p/ fechar no corte"""
    bt=60/bpm; bars=max(1,round((b-a)/(4*bt)*2)/2); bt=(b-a)/(bars*4); nb=int(round(bars*4)); r=np.random.RandomState(seed)
    def P(x,beat,g,pan=0,w=.3):
        t=a+beat*bt
        if t<b-.02: put(mus,x,t,g*vol,pan,w)
    for i in range(nb):
        root,q=prog[(i//4)%len(prog)]; c=ch(root+24,q); k=i%4
        if style=='quirk':
            P(bass(root+(0 if k%2==0 else 7)),i,.55 if k%2==0 else .38,0,.05); P(pluck(c[1]),i+.5,.34,-.3); P(pluck(c[2]),i+.5,.34,.3); P(hat(),i+.5,.35,.2,0)
            if k==3: P(marimba(c[0]+12),i+.75,.3,.2)
        if style=='march':
            P(bass(root+(0,7)[k%2]),i,.55,0,.05); P(tom(root+12),i,.28); P(snare(),i+.5,.16,.1,.1); P(snare(),i+.75,.1,.1,.1); P(brass(c[k%3],bt*.45),i,.28,-.2)
        if style=='rush':
            P(kick(),i,.42,0,0); P(snare(),i+.5,.24,0,.1); P(bass(root,.2),i,.5,0,0); P(bass(root+12,.2),i+.5,.36,0,0)
            for h in range(4): P(marimba(c[(i+h)%3]+12*(h%2),.25),i+h/4,.3,.4-.27*h)
            P(hat(),i+.25,.3,.3,0); P(hat(),i+.75,.3,.3,0)
        if style=='swing':
            P(bass(root+(0,4 if q!='m' else 3,7,9)[k]),i,.55,0,.05); P(hat(.07),i,.35,.2,0); P(hat(),i+.66,.3,.2,0)
            if k%2: P(clap(),i,.18,0,.2); [P(pluck(n),i,.24,.25-.25*j) for j,n in enumerate(c)]
        if style=='sad':
            for h in range(2): P(piano(c[(k*2+h)%3]+(12 if k*2+h>3 else 0)),i+h/2,.34,-.2+.1*h,.5)
            if k==0: P(piano(root+12,2.4),i,.4,-.2,.4); [P(strings(n,bt*4.1,.5,1500),i,.42,.3-.3*j,.5) for j,n in enumerate(c)]
        if style=='box':
            for h in range(2): P(bell(c[(k*2+h)%3]+24),i+h/2,.26,.3-.15*k,.5)
        if style=='susp':
            P(pluck(root+24+(0,3,7,3)[k]),i,.36,-.2); P(pluck(root+24+(7,3,0,6)[k]),i+.5,.3,.2); P(bass(root,.25),i,.42,0,.05); P(hat(),i+.5,.22,.2,0)
            if k==0: [P(strings(n,bt*4.1,.5,1300),i,.34,.3-.3*j,.5) for j,n in enumerate(c)]
        if style=='grand':
            P(timp(root+12),i,.4 if k%2==0 else .22); P(snare(),i+.5,.14,0,.2); P(snare(),i+.75,.12,0,.2)
            if k%2==0: [P(brass(n,bt*1.6),i,.36,.3-.3*j,.4) for j,n in enumerate(c)]; [P(strings(n+12,bt*2,.08),i,.4,-.3+.3*j,.4) for j,n in enumerate(c)]
        if style=='funk':
            P(kick(),i,.5,0,0); P(hat(),i+.5,.45,.2,0); P(hat(),i+.25,.2,.2,0); P(hat(),i+.75,.22,.2,0)
            if k%2: P(clap(),i,.42,0,.15)
            for o,n in ((0,0),(.5,12),(.75,10))[: 2+(k%2)]: P(bass(root+n,.22),i+o,.6,0,0)
            [P(synth(n),i+.5,.32,.3-.3*j,.15) for j,n in enumerate(c)]
            if k in(1,3): [P(brass(n+12,.13),i+.75,.24,.3-.3*j,.2) for j,n in enumerate(c)]
        if style=='waltz':
            m=i%3
            if m==0: P(bass(root+(0 if i%6==0 else 7),.5),i,.5,0,.05); 
            else: [P(pluck(n),i,.24,.25-.25*j) for j,n in enumerate(c)]
            if i%6==0: [P(strings(n+12,bt*6,.4,1700),i,.28,.3-.3*j,.5) for j,n in enumerate(c)]
        if style=='hack':
            P(kick(),i,.5,0,0); P(hat(),i+.5,.4,.2,0)
            for h in range(4): P(synth(root+24+(0,12,7,3,10,12,15,7)[(i*4+h)%8],.16),i+h/4,.36,.4-.27*h,.25); P(bass(root,.12),i+h/4,.34,0,0)
        if style=='tango':
            for o in (0,.75): P(bass(root,.25),i+o if k%2==0 else i,.45,0,.05)
            P(tom(root+12),i,.2); [P(strings(n+(12 if j else 0),.16,.01,3000),i,.55,.3-.3*j,.3) for j,n in enumerate(c)]
            if k==3: P(snare(),i+.5,.2)
        if style=='love':
            for h in range(2): P(piano(c[(k*2+h)%3]+(12 if h else 0)),i+h/2,.32,-.25+.1*h,.4)
            P(bass(root,.8),i,.3,0,.05) if k%2==0 else P(hat(.08),i,.16,.2,.1)
            if k==0: [P(strings(n+12,bt*4.2,.35,2400),i,.5,.35-.35*j,.5) for j,n in enumerate(c)]
        if style=='storm':
            P(timp(root+12),i,.55); P(timp(root+12,.6),i+.75,.25)
            for h in range(4): P(strings(c[(i+h)%3]-(12 if h%2 else 0),bt*.24,.01,2600),i+h/4,.75,.4-.27*h,.25)
            if k==0: [P(brass(n-12,bt*3),i,.4,.3-.3*j,.4) for j,n in enumerate(c)]
        if style=='rally':
            P(tom(root+12),i,.55); P(tom(root+12),i+.5,.35); P(tom(root+19),i+.75,.35,.3); P(clap(),i,.34 if k%2 else .0,0,.2); P(bass(root,.3),i,.5,0,0)
            for h in range(2): P(strings(c[(i+h)%3]+12,bt*.45,.01,2800),i+h/2,.6,.3-.6*h,.3)
            if k==0: [P(brass(n,bt*2.5),i,.3,.3-.3*j,.4) for j,n in enumerate(c)]
    if mel:
        f,g,pan,notes=mel
        for bta,m,d in notes:
            if a+bta*bt<b-.05: put(mus,f(m,d*bt) if f in(strings,brass) else f(m),a+bta*bt,g*vol,pan,.45)
C=36
sec(0,4.66,112,[(C,'m'),(C-4,'M'),(C-5,'M')],'quirk',(marimba,.42,.15,[(0,75,1),(.5,72,1),(1,79,1),(2,77,1),(2.5,75,1),(3,74,1),(4,72,1),(5,75,1),(6,80,1),(7,79,1),(8,79,1)]))
sec(4.66,7.85,76,[(C-3,'m7'),(C-7,'M7')],'sad',(strings,.6,.2,[(0,76,1.5),(1.5,72,.5),(2,71,2)]))
sec(7.85,12.2,120,[(C+2,'m'),(C-3,'7')],'march',(marimba,.34,.2,[(i*.5,74+[0,3,7,3,5,8,5,2][i%8],.5) for i in range(16)]))
sec(12.2,17.55,144,[(C,'M'),(C+9-12,'m'),(C+5,'M'),(C+7-12,'7')],'rush',(pluck,.5,.1,[(0,79,1),(1,76,1),(1.5,79,1),(2,84,1),(3,83,1),(4,81,1),(5,76,1),(6,81,1),(7,79,1),(8,81,1),(9,77,1),(10,84,1),(11,81,1)]))
sec(17.55,23.6,116,[(C+5,'M'),(C+2,'m7'),(C+7-12,'7'),(C,'M')],'swing',(marimba,.42,.2,[(0,72,1),(.66,74,1),(1,77,1),(2.66,76,1),(3,72,1),(4,74,1),(5,77,1),(5.66,74,1),(7,71,1),(8,71,1),(9,74,1),(10,67,1)]))
sec(23.6,26.15,72,[(C-3,'m7')],'sad',(piano,.5,.2,[(0,76,1),(1,74,1),(1.5,72,1),(2,69,1)]))
sec(26.15,28.0,110,[(C+4,'m')],'susp'); sec(28.0,29.5,100,[(C+4,'d')],'box',(brass,.55,0,[(0,64,.45),(.7,63,.45),(1.4,62,.45),(2,61,1)]))
sec(29.5,31.28,92,[(C+5,'M')],'box',(bell,.5,0,[(0,84,1),(1,81,1),(1.5,82,1),(2,77,1)]))
sec(31.28,34.5,104,[(C+2,'m'),(C+1,'d')],'susp')
sec(34.5,38.05,108,[(C+3,'M'),(C+8-12,'M')],'grand',(brass,.5,0,[(0,75,.5),(.5,75,.4),(1,79,1),(2,82,1.6),(4,80,1),(5,84,2)]))
sec(38.05,46.4,114,[(C+5,'M'),(C+9-12,'m7'),(C+10-12,'M'),(C,'7')],'funk',(pluck,.5,.2,[(b0+o,n,1) for b0 in(0,8) for o,n in((0,77),(.75,81),(1.5,84),(2.5,81),(4,79),(4.75,81),(5.5,77),(6.5,72))]))
sec(46.4,49.4,150,[(C+2,'m')],'waltz',(strings,.6,.1,[(0,74,2),(2,77,1),(3,76,2),(5,73,1),(6,74,2)]))
sec(49.4,51.95,132,[(C+4,'m')],'hack'); sec(51.95,54.88,120,[(C+2,'m'),(C-3,'7')],'tango',(strings,.8,.1,[(0,74,.7),(.75,77,.2),(1,81,1),(2,80,.5),(2.5,81,.5),(3,77,1),(4,76,1),(5,73,1)]))
sec(54.88,61.12,96,[(C+2,'m'),(C+10-12,'M'),(C+7-12,'m'),(C-3,'7')],'susp',(bell,.34,.3,[(1.6,86,1),(2.1,89,1),(2.6,93,1),(6,86,1),(7.5,84,1),(9,82,1)]))
sec(61.12,67.38,88,[(C+5,'M7'),(C,'M'),(C+10-12,'M')],'love',(strings,.7,.1,[(2,72,1),(3,74,1),(4,79,2),(6,76,1),(7,77,1),(8,81,2)]))
sec(67.38,71.45,128,[(C+2,'m'),(C+1,'d')],'storm'); sec(71.45,74.78,118,[(C-3,'m'),(C+5,'M')],'rally',None,.72)
sec(74.78,79.05,126,[(C-3,'m'),(C+5,'M'),(C,'M'),(C+7-12,'M')],'rally',(brass,.42,0,[(0,69,1),(1,72,1),(2,76,1.8),(4,77,1),(5,76,1),(6,72,1.8),(8,74,2)]))
sec(79.05,81.75,112,[(C+2,'m')],'susp',None,1.1); sec(81.75,82.95,120,[(C,'M')],'grand',(brass,.5,0,[(0,79,.5),(.5,84,1.8)]))
sec(82.95,87.95,92,[(C+5,'M'),(C+7-12,'M'),(C,'M')],'love',(strings,.85,.1,[(0,81,1.5),(1.5,79,.5),(2,77,2),(4,79,1),(5,74,1),(6,76,2)]),1.12)
sec(87.95,94.68,104,[(C+2,'m'),(C+7-12,'7'),(C,'M'),(C-3,'7')],'quirk',(marimba,.34,.15,[(0,74,1),(1,77,1),(2.5,76,1),(4,74,1),(5,71,1),(8,72,1),(9,76,1),(10.5,79,1)]))
sec(94.68,98.9,120,[(C,'M'),(C+5,'M'),(C+7-12,'M')],'funk',(pluck,.55,.1,[(0,84,1),(.75,84,1),(1.5,81,1),(2,84,1),(3,86,1),(4,81,1),(5,84,1),(6,83,1),(7,86,1),(8,88,1)]))
for n in (48,60,64,67,72,84): put(mus,piano(n,.88),98.9,.4,0,.4)
put(mus,kick(),98.9,.5); put(mus,cym(.88),98.9,.35,0,.2)
# ── efeitos
def whoosh(d=.42,lo=300,hi=5000): t=tt(d); u=t/d; x=nz(d); y=sum(bp(x,f,f*2)*np.exp(-((u-(.2+.15*i))/.2)**2) for i,f in enumerate((lo,lo*2,lo*4,min(hi,lo*8)))); return y*np.sin(np.pi*u)*.42
def pop(f=520): t=tt(.12); return np.sin(T2*(f*t+f*2.2*t*t))*np.exp(-t*32)*.6
def ding(m=88): return bell(m,1.2)*1.2
def thud(): t=tt(.4); return np.sin(T2*(55*t+3*(1-np.exp(-t*30))))*np.exp(-t*11)*1.1+bp(nz(.4),200,2500)*np.exp(-t*45)*.9
def passo(k=0): t=tt(.12); return bp(nz(.12),180+60*k,1500)*np.exp(-t*48)*.55+np.sin(T2*95*t)*np.exp(-t*40)*.3
def click(): t=tt(.03); return bp(nz(.03),1800,7000)*np.exp(-t*190)*.8
def tick(): t=tt(.05); return np.sin(T2*2100*t)*np.exp(-t*120)*.4+click_pad(.05)
def click_pad(d): x=np.zeros(int(d*SR)); c=click()[:len(x)]; x[:len(c)]=c; return x
def cash(): x=np.zeros(int(1.1*SR)); 
def rasga(d=.42): t=tt(d); g=np.clip(.35+.65*np.abs(bp(rs.randn(len(t)),None,45))/.02*.4,0,1.2); return bp(nz(d),1500,9000)*g*np.sin(np.pi*np.clip(t/d,0,1))**.5*.45
def papel(): t=tt(.28); return bp(nz(.28),2500,9000)*np.exp(-((t-.09)/.07)**2)*.3
def buzz(): t=tt(.42); return np.sign(np.sin(T2*155*t))*.18*((t%.21)<.15)*env(len(t),.01,.03)
def zap(): t=tt(.4); return np.sign(np.sin(T2*(1200*t-1300*t*t)))*np.exp(-t*8)*.2
def motor(d,f0=60,f1=120,g=.4): t=tt(d); f=np.linspace(f0,f1,len(t)); p=np.cumsum(f)/SR*T2; x=sum(np.sin(p*k+rs.rand()*6)/k**.8 for k in range(1,12)); return bp(np.tanh(x*.9),None,1100)*env(len(t),.12,.3)*g
def freio(): t=tt(.35); return (np.sin(T2*(1500*t-400*t*t)+3*np.sin(T2*37*t))*.12+bp(nz(.35),1200,4000)*.12)*env(len(t),.03,.15)
def trovao(): t=tt(2.6); return (bp(nz(2.6),None,170)*np.exp(-t*1.5)*2.6*(1+.5*np.sin(T2*5*t+2*np.sin(T2*1.7*t)))+bp(nz(2.6),800,6000)*np.exp(-t*13)*.7)
def soco(): return thud()*1.3
def voz_multi(d,agudo=0,sil=6.,n=34,seed=3):
    """vozerio sem palavras: formantes sobre ruído/dente-de-serra modulados por sílabas"""
    r=np.random.RandomState(seed); t=tt(d); out=np.zeros(len(t))
    for i in range(n):
        f=r.uniform(110,260)*(1+agudo*.35); vib=1+.04*np.sin(T2*r.uniform(.4,1.7)*t+r.rand()*6); p=np.cumsum(f*vib)/SR*T2; x=sum(np.sin(p*k)/k for k in range(1,12)); fm=r.choice([500,650,800,430]); x=bp(x,fm*.75,fm*1.35)+.5*bp(x,fm*2.1,fm*2.9); m=np.clip(np.sin(T2*r.uniform(sil*.4,sil*.7)*t+r.rand()*6)+.35,0,1); out+=x*(m if not agudo else .45+.55*m)
    return out/n**.5*.32
def palmas(d,n=26): 
    x=np.zeros(int((d+.3)*SR)); 
    for i in range(n):
        p=.17+rs.rand()*.1; o=rs.rand()*p; c=clap()[:int(.06*SR)]*rs.uniform(.3,1)
        while o<d: j=int(o*SR); x[j:j+len(c)]+=c; o+=p*rs.uniform(.93,1.07)
    return x*env(len(x),.12,.6)*.25
def confete(): x=np.zeros(int(.7*SR)); p=soco()*.0; b=bp(nz(.7),900,7000)*np.exp(-tt(.7)*12)*.8; return b
def pio(): 
    x=np.zeros(int(.5*SR))
    for o in (0,.13,.3): t=tt(.09); y=np.sin(T2*(3300*t+900*np.sin(T2*11*t)/T2/2+4000*t*t))*np.sin(np.pi*t/.09)*.16; j=int(o*SR); x[j:j+len(y)]+=y
    return x
def coracao(): x=np.zeros(int(.5*SR)); t=tt(.16); b=np.sin(T2*58*t)*np.exp(-t*20); x[:len(b)]+=b; x[int(.17*SR):int(.17*SR)+len(b)]+=b*.7; return x*.9
def sino(): return sum(bell(m,2.6)*g for m,g in((72,1),(79,.6),(84,.4)))
def brilho(): 
    x=np.zeros(int(1.4*SR))
    for i in range(9): b=bell(88+[0,2,4,7,9,12,14,16,19][i],.7)*.35; j=int(i*.055*SR); x[j:j+len(b)]+=b
    return x
def assobio(up=1): t=tt(.35); return np.sin(T2*(700*t+up*1000*t*t))*env(len(t),.03,.1)*.3
def passaro_asa(): t=tt(.9); return bp(nz(.9),500,2600)*np.clip(np.sin(T2*9*t),0,1)**2*env(len(t),.02,.4)*.4
F=lambda x,t,g=1,p=0,w=.15: put(fx,x,t,g,p,w)
import re
js=open(os.path.join(A,'../cenas/cenas.mjs')).read(); TR=re.findall(r"a: ([\d.]+), b: [\d.]+, tr: '(\w+)'",js)
for a,k in TR:
    a=float(a)
    if k=='chicote': F(whoosh(.36),a-.18,.62)
    if k=='sobe': F(whoosh(.45,200),a-.2,.6)
    if k=='flash': F(cym(1),a,.45); F(thud(),a,.35)
    if k=='iris': F(assobio(-1),a-.25,.5)
def passos(a,b,per,g=.5,p0=0,p1=0,k=0):
    t=a; i=0
    while t<b: F(passo(k+i%2),t,g,p0+(p1-p0)*(t-a)/(b-a),.08); t+=per; i+=1
passos(.2,2.6,.42,.28,-.6,-.2); passos(.45,2.6,.44,.24,.6,.3); F(pop(400),1.45,.35)
F(whoosh(.3,200),3.1,.45); F(thud(),3.5,1.15); F(papel(),3.62,.5)
passos(4.9,7.7,.62,.22,-.7,-.2,1); F(pio(),5.3,.5,.5); F(pio(),6.9,.4,-.4)
F(click(),8.34,.9,.4); F(thud(),8.52,.55,.4)
q=8.62; per=.05
while q<10.42: F(tick(),q,.55,.2,.05); u=(q-8.6)/1.9; per=.06+.2*u**2.4; q+=per
F(ding(84),10.5,.8); F(ding(88),10.6,.7); F(ding(91),10.7,.7); F(confete(),10.52,.6); F(papel(),10.95,.8); F(coracao(),11.3,.7)
passos(15.1,16.9,.31,.6,-.8,.6); F(whoosh(.5),15.0,.35)
for i in range(6): F(pluck(60+[0,4,7,12,7,4][i],.4),12.9+i*.36,.22,.6,.2)
for i in range(5): F(whoosh(.2,900),17.95+i*.42,.32,.3); F(pop(300),18.05+i*.42,.25,.3)
F(bell(86,.4),20.35,.3,-.2); F(bell(91,.9),21.05,.45,.3); F(papel(),21.1,.25,.3)
F(bell(90,.5),21.9,.3,.4); F(voz_multi(1.4,1,7,8,5),21.9,.35,.5)
passos(23.8,26,.6,.35,.2,.6,2); F(motor(2,55,85,.3),23.6,.7,-.3)
F(pop(620),26.72,.6,.3); F(pop(700),27.32,.6,.3); F(buzz(),27.92,.8,.2); F(thud(),28.0,.5); F(zap(),28.05,.35)
F(whoosh(.5,500),30.62,.7); F(confete(),29.55,.35); F(papel(),30.85,.25)
for t in (31.55,32.05): F(buzz(),t,.85); 
F(ding(91),31.7,.7); F(ding(86),31.86,.7)
for i in range(18): F(click(),32.25+i*.061,.2)
F(coracao(),33.1,.8); F(coracao(),33.75,.9)
F(whoosh(.7,200),35.45,.5,.5); 
for i in range(9): F(bell(94+i%4,.4),36.1+i*.19,.2,(i%3-1)*.6)
for i in range(7): F(click(),34.8+i*.41,.8,(i%3-1)*.7); 
F(motor(1.5,95,48,.45),38.15,.9,.5); F(freio(),39.15,.5,.4); F(thud(),39.45,.35,.4); passos(38.75,40.3,.6,.55,-.5,0)
passos(41.25,42.1,.56,.5,-.5,-.1); F(brilho(),42.1,.45)
F(motor(.95,190,70,.55),43.15,1,.4); F(freio(),43.75,.5); F(motor(.8,60,95,.3),43.4,.6,-.4); F(brilho(),43.85,.35)
passos(44.45,45.0,.22,.4,-.3,.3); F(ding(86),45.25,.4); F(papel(),45.4,.3)
F(bell(93,.4),46.9,.25,-.3); F(bell(91,.4),47.7,.25,-.3); F(bell(92,.5),48.25,.25,.3)
for i in range(26): F(click(),49.6+i*.055+rs.rand()*.02,.35,rs.uniform(-.3,.3),.05)
F(zap(),51.0,.3); F(ding(84),51.05,.6); F(ding(91),51.15,.6)
passos(52.35,52.95,.2,.45,.8,.5); F(brilho(),53.05,.4,.4); F(thud(),53.3,.4)
F(click(),55.7,1); F(click(),55.76,1); F(whoosh(.35,250),55.78,.4); F(brilho(),55.95,.75); F(ding(96),56.0,.5); F(papel(),56.1,.4)
F(papel(),58.15,.8); F(whoosh(.3),58.12,.3); F(thud(),59.8,.6); F(clap(),61.55,.5); F(ding(88),61.6,.5)
for i in range(5): F(papel(),62.72+i*.28,.6,.5)
for i in range(6): F(passo(3),62.8+i*.26,.4,-.3)
F(voz_multi(1.2,1,7,3,9),63,.2); F(coracao(),65.6,.7); F(brilho(),65.75,.4); F(coracao(),66.4,.7); F(pio(),64.9,.35,.5)
F(trovao(),68.5,1); F(trovao(),70.12,1.1); F(soco(),68.55,.8)
for i in range(4): F(buzz(),67.6+i*.45,.4)
F(rasga(),70.0,1.1); F(papel(),70.4,.5)
F(click(),71.9,.8); F(ding(84),72.0,.4)
for i in range(16): F(pop(440+rs.randint(400)),72.5+i*.14,.28,rs.uniform(-.6,.6))
F(voz_multi(4.3,.4,5,46,12),74.75,1.0); F(voz_multi(4.3,1.3,4,24,13),74.75,.55)
for i in range(10): F(thud(),74.95+i*.42,.32,(-1)**i*.3)
F(palmas(3.6,20),75.2,.5)
for i in range(3): t=tt(.7); F(np.sin(T2*(720*t+90*np.sin(T2*1.4*t)))*env(len(t),.1,.2)*.12,75+i*1.2,.4,-.7)
F(voz_multi(2.7,0,6,30,15),79.05,.5)
for i in range(9): F(click(),79.2+rs.rand()*2.2,.7,rs.uniform(-.7,.7))
F(papel(),80.8,.9); F(thud(),81.72,1.2); F(confete(),81.87,.8); F(voz_multi(2.2,1.6,3,50,17),81.8,1.0); F(palmas(2.3,40),81.8,1.0)
F(sino(),83.0,.55,-.2,.5); F(sino(),84.1,.45,.2,.5); F(sino(),85.2,.35,0,.5); F(passaro_asa(),83.6,.7); F(palmas(1.6,18),82.95,.4); F(palmas(1.5,14),86.75,.4); F(coracao(),86.7,.8); F(brilho(),86.72,.5); F(pio(),85.6,.35,.6)
F(pop(380),89.05,.7,-.5); F(brilho(),89.1,.5,-.5); F(click(),88.9,.8,-.5); F(whoosh(.5,200),91.45,.5,.5); F(assobio(1),93.6,.35)
for t in (91.55,92.2,92.85): F(bell(61,.8),t,.45,.5)
F(pop(480),95.14,.8,-.4); F(ding(84),95.16,.4,-.4); F(pop(360),95.72,.8,.4); F(bell(66,.7),95.74,.5,.4); F(whoosh(.3),96.5,.4); F(pop(500),96.52,.6); F(click(),97.05,1.2); F(ding(91),97.08,.7); passos(97.3,97.8,.17,.45,.8,.4)
for i in range(3): F(pop(420+i*90),97.75+i*.18,.6,(-.5,0,.5)[i]); F(brilho(),97.8+i*.18,.2)
F(confete(),98.0,.5)
# ── ambiências
def A_(x,a,b,g,p=0): e=env(len(x),.15,.25); put(amb,x*e,a,g,p)
def cidade(a,b,g): d=b-a+.2; A_(bp(nz(d),60,420),a,b,.1*g); A_(voz_multi(d,.2,5,14,int(a*9)+1),a,b,.13*g,.2)
def chuva(a,b,g): d=b-a+.2; A_(bp(nz(d),1200,9000),a,b,.085*g,-.5); A_(bp(nz(d),700,6000),a,b,.085*g,.5); A_(bp(nz(d),80,400),a,b,.12*g)
def vento(a,b,g): d=b-a+.2; t=tt(d); A_(bp(nz(d),200,900)*(.6+.4*np.sin(T2*.45*t)),a,b,.08*g)
def grilos(a,b,g): d=b-a+.2; t=tt(d); A_(np.sin(T2*4300*t)*np.clip(np.sin(T2*24*t),0,1)*(np.sin(T2*1.6*t)>.1)*.05,a,b,g,.4)
def hum(a,b,g,f=60): d=b-a+.2; t=tt(d); A_(np.sin(T2*f*t)*.05+np.sin(T2*f*2*t)*.03+bp(nz(d),100,500)*.03,a,b,g)
cidade(0,2.72,1.2); hum(2.72,4.66,.8); vento(4.66,7.85,1.3); hum(7.85,12.2,1.6,72); cidade(12.2,17.55,1.7); grilos(17.55,19.85,.6); hum(19.85,21.42,.6); A_(voz_multi(2.4,.3,6,24,31),21.42,23.6,.4)
chuva(23.6,26.15,1.5); grilos(26.15,29.5,.5); hum(29.5,34.5,.5); cidade(34.5,38.05,1); cidade(38.05,41.1,1); d=2.3; t=tt(d); A_(bp(nz(d),500,3000)*(.5+.5*np.sin(T2*1.7*t)),41.1,43.2,.05); hum(43.2,44.36,1.2,100)
hum(46.4,49.4,.5); hum(49.4,51.95,1.8,120); hum(54.88,61.12,.6); hum(62.62,64.4,.6); vento(64.4,67.38,1); chuva(67.38,71.45,.9); vento(82.95,87.95,.8); grilos(87.95,94.68,.55); cidade(87.95,94.68,.7)
for i in range(5): t=tt(.8); put(amb,np.sin(T2*900*t)*0,0)
# ── mistura
ir=rs.randn(int(1.5*SR),2)*np.exp(-np.arange(int(1.5*SR))/SR*4.2)[:,None]; ir=np.stack([bp(ir[:,i],250,6500) for i in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rev=np.stack([fftconvolve(wet[:,i],ir[:,i])[:N] for i in(0,1)],1)*.55
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',A+'/narracao.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(float); voz=np.zeros(N); n=min(N,len(v)); voz[:n]=v[:n]
k=int(.05*SR); e=np.sqrt(np.convolve(voz**2,np.ones(k)/k,'same')); e=e/np.percentile(e,95); act=np.clip((e-.05)/.2,0,1)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
act=uniform_filter1d(maximum_filter1d(act[::48],220),180).repeat(48)[:N]; act=np.pad(act,(0,N-len(act)))
rms=lambda x:np.sqrt((x**2).mean()); rv=rms(voz[e>.2]) if (e>.2).any() else rms(voz)
# nivela a música por trechos longos (evita cena muda / cena alta)
m=mus+rev*.8; loc=np.sqrt(uniform_filter1d((m**2).mean(1),int(3*SR))); m=m*(np.clip(rms(m)/(loc+1e-6),.6,1.7)**.7)[:,None]
db=lambda x:10**(x/20)
m*=rv*db(-13)/rms(m); m*=db(-5.5*act)[:,None]*1.35
s=fx*rv/.2*db(-9.5); s=s*db(-2.5*act)[:,None]; am=amb*rv/.05*db(-23)
for nm,x in(('mus',m),('sfx',s),('amb',am)): print(nm,'dB rel voz: %.1f'%(20*np.log10(rms(x)/rv)),'pico',round(abs(x).max(),2))
mix=voz[:,None]+m+s+am; mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]
mix.astype(np.float32).tofile('/tmp/mix.f32')
raw=['ffmpeg','-y','-v','info','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/mix.f32']
def lufs(g,out=None):
    f=f'volume={g}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=0,aresample=48000'
    r=subprocess.run(raw+['-af',f+',ebur128=peak=true']+(['-c:a','pcm_s24le',out] if out else ['-f','null','-']),capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',r)[-1])
g=0
for _ in range(3): i,p=lufs(g); g+=-14-i
print('final',lufs(g,A+'/mix.wav'),'ganho',round(g,2))
