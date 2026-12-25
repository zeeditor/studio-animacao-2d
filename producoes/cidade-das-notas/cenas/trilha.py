#!/usr/bin/env python3
"""Trilha e efeitos 100% originais, sintetizados em código e sincronizados às cenas. Gera ../audio/{musica,sfx,mix}.wav"""
import numpy as np, subprocess, wave, os
SR=48000; D=100.8; N=int(D*SR); A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','audio'); R=np.random.default_rng(7)
def tt(d): return np.arange(int(d*SR))/SR
def hz(m): return 440*2**((m-69)/12)
def filt(x,lo=0,hi=24000,o=3):
    n=len(x); m=int(2**np.ceil(np.log2(max(n,64)*1.1))); f=np.fft.rfftfreq(m,1/SR); g=1/np.sqrt(1+(f/max(hi,1))**(2*o))
    if lo>0: g=g*np.where(f>0,1/np.sqrt(1+(lo/np.maximum(f,1e-6))**(2*o)),0)
    return np.fft.irfft(np.fft.rfft(x,m)*g,m)[:n]
def ruido(d,lo=0,hi=20000): 
    x=filt(R.standard_normal(int(d*SR)),lo,hi); return x/(np.abs(x).max()+1e-9)
def env(n,a=.005,r=.05):
    e=np.ones(n); i=min(n,int(a*SR)); j=min(n,int(r*SR))
    if i: e[:i]=np.linspace(0,1,i)
    if j: e[-j:]*=np.linspace(1,0,j)
    return e
def fase(f): return 2*np.pi*np.cumsum(f)/SR
class Faixa:
    def __init__(s): s.b=np.zeros((N+SR*4,2))
    def add(s,x,t,v=1,p=0):
        i=int(t*SR); 
        if i<0: x=x[-i:]; i=0
        n=min(len(x),len(s.b)-i)
        if n<=0: return
        if x.ndim==1: s.b[i:i+n,0]+=x[:n]*v*np.cos((p+1)*np.pi/4)*1.2; s.b[i:i+n,1]+=x[:n]*v*np.sin((p+1)*np.pi/4)*1.2
        else: s.b[i:i+n]+=x[:n]*v
def reverb(x,dur=1.6,mix=.2,lo=200,hi=6000):
    n=int(dur*SR); m=2**int(np.ceil(np.log2(len(x)+n))); o=x.copy()
    for c in (0,1):
        ir=filt(R.standard_normal(n)*np.exp(-6*np.arange(n)/n),lo,hi); ir/=np.sqrt((ir**2).sum()); o[:,c]+=mix*np.fft.irfft(np.fft.rfft(x[:,c],m)*np.fft.rfft(ir,m),m)[:len(x)]
    return o
# ---------- instrumentos ----------
_c={}
def memo(f):
    def g(*a):
        k=(f.__name__,)+tuple(round(z,3) if isinstance(z,float) else z for z in a)
        if k not in _c: _c[k]=f(*a)
        return _c[k]
    return g
@memo
def marimba(m,d=.6): t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*50))*env(len(t),.002,.05)
@memo
def pizz(m,d=.5): t=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*t+k)*np.exp(-t*(8+4*k))/k for k in range(1,9))*env(len(t),.003,.05)*.7
@memo
def ep(m,d=1.2): t=tt(d); f=hz(m); return np.sin(2*np.pi*f*t+1.3*np.exp(-t*5)*np.sin(2*np.pi*f*t)+.35*np.exp(-t*14)*np.sin(2*np.pi*f*7*t))*np.exp(-t*1.8)*env(len(t),.004,.12)
@memo
def piano(m,d=2.): t=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+k*.7)*np.exp(-t*(1.1+.7*k))/k**1.25 for k in range(1,10))*env(len(t),.003,.2)*.6
@memo
def baixo(m,d=.4): t=tt(d); f=hz(m); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*6)+.15*np.sin(6*np.pi*f*t)*np.exp(-t*9)))*np.exp(-t*1.6)*env(len(t),.006,.05)*.7
@memo
def cordas(m,d=2.,at=.15):
    t=tt(d); f=hz(m); x=0
    for dt in (-.12,0,.11): x=x+sum(np.sin(2*np.pi*f*2**(dt/12)*k*t+k*dt*9+.06*k*np.sin(2*np.pi*5.2*t))/k for k in range(1,12) if f*k<9000)
    return filt(x,0,2600,2)*env(len(t),at,min(.35,d*.4))*.28
@memo
def metal(m,d=.6):
    t=tt(d); f=hz(m); b=np.minimum(1,t/.05)*np.exp(-t*.8); x=sum(np.sin(2*np.pi*f*k*t+.04*k*np.sin(2*np.pi*5*t))/k*np.clip(b*1.5-.07*k,0,1) for k in range(1,15) if f*k<9000); return x*env(len(t),.02,.09)*.45
@memo
def tuba(m,d=.3): t=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*t)/k**1.5 for k in range(1,7))*env(len(t),.018,.07)*.7
@memo
def clar(m,d=.25): t=tt(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*t+.05*np.sin(2*np.pi*5.5*t))/k**1.3 for k in (1,3,5,7) if f*k<10000)*env(len(t),.015,.05)*.5
@memo
def synth(m,d=.2): t=tt(d); f=hz(m); x=sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,16) if f*k<12000); return filt(x,0,3400,2)*np.exp(-t*7)*env(len(t),.003,.04)*.6
@memo
def sino(m,d=1.6): t=tt(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in ((1,1,3),(2.76,.5,5),(5.4,.25,9)))*env(len(t),.002,.2)*.6
@memo
def bumbo(k=0): t=tt(.32); return np.sin(fase(48+110*np.exp(-t*34)))*np.exp(-t*11)*env(len(t),.001,.05)
caixas=[ruido(.2,900,9000)*np.exp(-tt(.2)*24)*.8+np.sin(2*np.pi*190*tt(.2))*np.exp(-tt(.2)*28)*.5 for _ in range(4)]
chimb=[ruido(.07,6500,16000)*np.exp(-tt(.07)*70) for _ in range(6)]; ganza=[ruido(.09,4500,12000)*np.sin(np.pi*tt(.09)/.09)**2 for _ in range(6)]
prato=ruido(2.2,3500,15000)*np.exp(-tt(2.2)*2.2); palma=sum(np.pad(ruido(.12,900,5000)*np.exp(-tt(.12)*38),(int(o*SR),int((.04-o)*SR))) for o in (0,.011,.023))*.5
def tom(m,d=.4): t=tt(d); f=hz(m); return np.sin(fase(f*(1+.7*np.exp(-t*24))))*np.exp(-t*9)
# ---------- música ----------
M=Faixa(); ch=lambda r,q:[r+x for x in {'M':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'M7':(0,4,7,11),'m7':(0,3,7,10),'s':(0,5,7),'d':(0,3,6)}[q]]
def secao(t0,t1,bpm,acordes,f):
    d=t1-t0; nb=max(1,round(d*bpm/60/4*2)/2); beats=nb*4; b=d/beats
    for i in range(int(round(beats))): 
        c=acordes[(i//4)%len(acordes)]; f(t0+i*b,b,i,c[0],ch(*c),i/beats)
def viola(a,b): return a if a>=0 else b
h=lambda v,t,p=.3:M.add(chimb[R.integers(6)],t,v,p)
def s_curioso(t,b,i,r,c,q):
    if i%2==0: M.add(pizz(r-24,.6),t,.55,-.2)
    M.add(pizz(c[(i*2+1)%len(c)],.4),t+b/2,.26,.3); mel=[12,None,16,19,None,16,14,None,11,None,14,19,None,17,16,14]
    k=(i*2)%16
    for j in (0,1):
        n=mel[(k+j)%16]
        if n is not None: M.add(marimba(60+n+12*(0),.6),t+j*b/2,.30,.15)
    if q>.35: M.add(ganza[i%6],t+b/2,.10,-.4); 
    if q>.35 and i%4==0: M.add(bumbo(),t,.30)
    if i%4==0: [M.add(cordas(x,b*4.2,.5),t,.09,p) for x,p in zip(c,(-.5,0,.5))]
def s_luxo(t,b,i,r,c,q):
    if i%4 in(0,2): M.add(baixo(r-24+(7 if i%4==2 else 0),b*1.6),t,.42)
    if i%4==0: [M.add(ep(x,b*1.6),t,.17,(k-1.5)*.3) for k,x in enumerate(c)]
    if i%4==1: [M.add(ep(x,b),t+b/2,.15,(k-1.5)*.3) for k,x in enumerate(c)]
    if i%4==3: [M.add(ep(x,b*.8),t,.12,(k-1.5)*.3) for k,x in enumerate(c)]
    h(.12,t); h(.07,t+b*.66); 
    if i%2: M.add(caixas[i%4],t,.10,.1)
    mel=[19,21,None,16,None,14,16,None]; n=mel[i%8]
    if n: M.add(sino(60+n,1.),t+(b/2 if i%3==0 else 0),.13,.4)
def s_triste(t,b,i,r,c,q):
    if i%4==0: M.add(piano(r-24,3.4),t,.45); [M.add(cordas(x,b*4.4,.7),t,.17,p) for x,p in zip(c,(-.6,0,.6))]
    for j in (0,1): M.add(piano(c[(i*2+j)%3],1.8),t+j*b/2,.22,.2)
    mel=[12,None,10,8,7,None,None,3]; n=mel[i%8]
    if n: M.add(piano(69+n-9+0,2.2),t,.34,-.1)
def s_comico(t,b,i,r,c,q):
    M.add(tuba(r-24+(0 if i%2==0 else 7-12),b*.6),t,.55,-.1); M.add(clar(c[1],b*.3),t+b/2,.13,.3); M.add(clar(c[2],b*.3),t+b/2,.13,.3)
    mel=[7,8,9,12,None,9,7,4,5,6,7,None,4,2,0,None]
    for j in (0,1):
        n=mel[(i*2+j)%16]
        if n is not None: M.add(clar(72+n,b*.42),t+j*b/2,.22,.1); M.add(marimba(84+n,.3),t+j*b/2,.12,-.3)
    if i%2: M.add(caixas[0],t,.10)
def s_entrega(t,b,i,r,c,q):
    M.add(baixo(r-24,b*.6),t,.45); M.add(baixo(r-24+7,b*.3),t+b*.75,.35); M.add(bumbo(),t,.36)
    if i%2: M.add(tom(38,.35),t,.42)
    for j in range(4): M.add(ganza[R.integers(6)],t+j*b/4,(.16,.07,.11,.09)[j],.4)
    for j in ((0,3) if i%2==0 else (2,)): [M.add(pizz(x+12,.3),t+j*b/4,.17,-.3) for x in c]
    mel=[7,9,None,12,9,None,7,4,5,None,7,9,None,7,4,2]
    for j in (0,1):
        n=mel[(i*2+j)%16]
        if n is not None: M.add(marimba(72+n,.5),t+j*b/2,.24,.2)
def s_susto(t,b,i,r,c,q):
    for j in range(4): M.add(cordas(62+(i%4)*1,b/4+.03,.01),t+j*b/4,.35*(.4+q),(-1)**j*.4)
    M.add(tom(33,.5),t,.6)
def s_tensao(t,b,i,r,c,q,g=1):
    for j in range(4): M.add(synth(r-12+(0,12,7,12)[j],b/4+.05),t+j*b/4,.24,(-1)**j*.35); 
    M.add(baixo(r-24,b*.45),t,.5); M.add(baixo(r-24,b*.45),t+b/2,.4); M.add(bumbo(),t,.5*g)
    if i%2: M.add(caixas[i%4],t,.32*g)
    for j in (0,1): h(.14*g,t+j*b/2+b/4)
    if i%4==0: [M.add(cordas(x,b*4.1,.06),t,.2,p) for x,p in zip(c,(-.6,0,.6))]
    if i%8 in(0,3,6): [M.add(metal(x,b*.5),t,.2) for x in (c[0],c[0]+12)]
def s_ironia(t,b,i,r,c,q):
    M.add(synth(r-12,b*.4),t,.28); M.add(baixo(r-24,b*.4),t,.4)
    for j in (0,1): M.add(pizz(c[(i*2+j)%3]+12,.3),t+j*b/2,.24,(-1)**j*.4)
    if i%4==0: M.add(cordas(c[1]+12,b*4,.4),t,.12); 
    h(.10,t+b/2); 
    if i%2: M.add(palma,t,.16)
def s_heroi(t,b,i,r,c,q):
    s_tensao(t,b,i,r,c,q,1.05); mel=[7,None,12,None,14,15,14,12,10,None,12,None,7,None,8,10]
    for j in (0,1):
        n=mel[(i*2+j)%16]
        if n is not None: M.add(metal(62+n,b*.75),t+j*b/2,.27,.1); M.add(cordas(74+n,b*.8,.04),t+j*b/2,.16,-.3)
    if i%8==7: [M.add(tom(45-4*j,.3),t+j*b/4,.4,.3-.2*j) for j in range(4)]
def s_alivio(t,b,i,r,c,q):
    if i%4==0: [M.add(cordas(x,b*4.3,.25),t,.22,p) for x,p in zip(c+[c[0]+12],(-.6,-.2,.2,.6))]; M.add(baixo(r-24,b*3),t,.5); M.add(bumbo(),t,.35)
    mel=[7,9,12,None,16,14,12,None]; n=mel[i%8]
    if n: M.add(metal(60+n,b*1.1),t,.22); M.add(sino(72+n,1.4),t,.14,.4)
    for j in (0,1): M.add(piano(c[(i*2+j)%3]+12,1.),t+j*b/2,.18,-.3)
def s_pop(t,b,i,r,c,q):
    M.add(bumbo(),t,.55); 
    if i%2: M.add(palma,t,.34); M.add(caixas[i%4],t,.12)
    for j in (0,1): h(.13,t+j*b/2+b/4)
    for j in (0,3): M.add(baixo(r-24,b*.35),t+j*b/4,.45)
    for j in range(4): M.add(synth(c[(i*4+j)%3]+12+(12 if j==3 else 0),.2),t+j*b/4,.20,(-1)**j*.5)
    if i%4==0: [M.add(ep(x,b*3),t,.10) for x in c]
def s_subida(t,b,i,r,c,q):
    for j in range(4): M.add(marimba(c[(i*4+j)%3]+12*(((i*4+j)//3)%2)+int(q*5)*0+12,.4),t+j*b/4,.12+.18*q,(-1)**j*.5)
    if i%4==0: [M.add(cordas(x,b*4.2,.4),t,.12+.14*q,p) for x,p in zip(c,(-.6,0,.6))]
    M.add(baixo(r-24,b*.8),t,.25+.25*q)
    if q>.4: M.add(bumbo(),t,.45); h(.13,t+b/2)
    if q>.52 and i%2: M.add(palma,t,.3)
    if q>.52: M.add(metal(c[(i*2)%3]+12,b*.6),t,.2)
def s_cerimonia(t,b,i,r,c,q):
    g=1 if q<.42 else .62
    if i%4 in(0,2,3): [M.add(metal(x,b*(1.6 if i%4==0 else .8)),t,.16*g,p) for x,p in zip(c,(-.4,0,.4))]
    if i%4==0: M.add(tuba(r-24,b*1.5),t,.4*g); M.add(tom(33,.6),t,.4*g); [M.add(cordas(x+12,b*4.2,.3),t,.12,p) for x,p in zip(c,(-.6,0,.6))]
    if i%4==3 and q<.42: [M.add(caixas[j%4],t+j*b/4,.10+.03*j) for j in range(4)]
def s_protesto(t,b,i,r,c,q):
    M.add(tom(33,.5),t,.6); M.add(tom(33,.4),t+b*.75,.35); M.add(baixo(r-24,b*.5),t,.4)
    for j in ((0,2,3) if i%2 else (0,2)): M.add(caixas[j],t+j*b/4,.22)
    if i%2: M.add(palma,t,.35)
    if i%4==0: [M.add(cordas(x,b*4.1,.08),t,.22,p) for x,p in zip(c,(-.6,0,.6))]
    if i%2==0: M.add(metal(c[(i//2)%3],b*1.2),t,.2)
def s_quente(t,b,i,r,c,q):
    if i%4==0: M.add(piano(r-24,3),t,.42); [M.add(cordas(x,b*4.5,.6),t,.2,p) for x,p in zip(c+[c[1]+12],(-.6,0,.6,.2))]
    for j in (0,1): M.add(piano(c[(0,1,2,1,2,1,2,1)[(i*2+j)%8]]+12*(j),1.6),t+j*b/2,.22,.25)
    mel=[16,14,12,None,19,None,17,16]; n=mel[i%8]
    if n: M.add(piano(60+n,2),t,.34,-.1); M.add(sino(72+n,1.2),t,.05,.4)
def s_final(t,b,i,r,c,q): 
    s_pop(t,b,i,r,c,q); mel=[7,None,9,12,None,9,7,4,9,None,7,4,2,None,4,7]
    for j in (0,1):
        n=mel[(i*2+j)%16]
        if n is not None: M.add(marimba(72+n,.5),t+j*b/2,.24,.2)
C,Dm,Em,F_,Gg,Am=(60,'M'),(62,'m'),(64,'m'),(65,'M'),(55,'M'),(57,'m')
secao(0,9.7,104,[C,Am,F_,Gg],s_curioso)
secao(9.7,17.1,108,[(62,'m7'),(55,'7'),(60,'M7'),(57,'m7')],s_luxo)
secao(17.1,26.13,74,[Am,(53,'M'),Dm,(52,'m')],s_triste)
secao(26.13,29.96,124,[C,Gg,C],s_comico)
secao(29.96,38.0,122,[C,F_,Gg,C],s_entrega)
secao(38.0,39.6,120,[(62,'m')],s_susto)
secao(39.6,45.45,144,[(62,'m'),(58,'M'),(55,'m'),(57,'7')],s_tensao)
secao(45.45,49.05,116,[(62,'m'),(57,'7')],s_ironia)
secao(49.05,58.26,148,[(62,'m'),(58,'M'),(65,'M'),(60,'M')],s_heroi)
secao(58.26,63.9,92,[(65,'M'),(60,'M'),(55,'M'),(60,'M')],s_alivio)
secao(63.9,67.88,118,[Am,F_,C,Gg],s_pop)
secao(67.88,73.65,116,[F_,Gg,Am,C],s_subida)
secao(73.65,79.62,92,[C,F_,Gg,Am],s_cerimonia)
secao(79.62,84.53,112,[Am,F_,Gg,Am],s_protesto)
secao(84.53,90.78,80,[F_,C,Dm,Gg],s_quente)
secao(90.78,99.62,116,[C,Am,F_,Gg],s_final)
for x,p in zip((48,60,64,67,72,76),(-.2,-.6,-.2,.2,.6,0)): M.add(ep(x,1.2),99.62,.22,p); M.add(sino(x+12,1.15),99.62,.07,p)
M.add(baixo(36,1.),99.62,.5); M.add(prato,99.62,.10); M.add(bumbo(),99.62,.5)
for t in (9.7,39.6,49.05,58.26,70.45,73.65,90.78): M.add(prato,t,.15,.2)
for t,d in ((9.1,.6),(48.3,.75),(57.6,.6),(69.0,1.45),(90.1,.6)): x=ruido(d,3000,14000)*np.linspace(0,1,int(d*SR))[:int(d*SR)]**2; M.add(x,t,.14)
mus=reverb(M.b,1.7,.22)[:N]
# ---------- efeitos ----------
S=Faixa(); AM=Faixa()
def whoosh(d=.45,f0=500,f1=3500):
    n=int(d*SR); q=np.linspace(0,1,n); w=np.sin(np.pi*q)**2; x=0; k=5
    for j in range(k):
        fc=f0*(f1/f0)**(j/(k-1)); x=x+ruido(d,fc*.7,fc*1.4)*np.exp(-((q-j/(k-1))*k*.7)**2)
    return x*w
def pop(f=500): t=tt(.11); return np.sin(fase(f*(1+1.4*t/.11)))*np.exp(-t*30)*env(len(t),.002,.03)
def ding(m=88): return sino(m,1.3)
def baque(f=60,d=.45): t=tt(d); return np.tanh(1.8*np.sin(fase(f*(1+1.6*np.exp(-t*30))))*np.exp(-t*9))+.35*ruido(d,80,1200)*np.exp(-t*22)
def clique(): t=tt(.03); return ruido(.03,2000,9000)*np.exp(-t*220)
def obtur(): x=np.zeros(int(.13*SR)); a=clique(); x[:len(a)]+=a; x[int(.07*SR):int(.07*SR)+len(a)]+=.8*a; return x
def passo(v=0): t=tt(.1); return np.sin(2*np.pi*(95+v*14)*t)*np.exp(-t*46)*.8+ruido(.1,300,2600)*np.exp(-t*60)*.35
def motor(d,f0,f1,asp=.25):
    n=int(d*SR); f=np.linspace(f0,f1,n)*(1+.015*np.sin(2*np.pi*3*np.arange(n)/SR)); p=fase(f); x=sum(np.sin(k*p+k*k*.7)/k**.9 for k in range(1,12)); return (filt(x,40,900,2)*.35+asp*ruido(d,80,700))*(1+.25*np.sin(p/2))
def buzina(d=.4,a=392,b=494): t=tt(d); return filt(sum((np.sin(2*np.pi*a*k*t)+np.sin(2*np.pi*b*k*t))/k for k in range(1,9)),200,4500)*env(len(t),.015,.05)*.4
def freio(d=1.,f=1900):
    t=tt(d); w=f*(1-.18*t/d)*(1+.012*np.sin(2*np.pi*31*t)); return (sum(np.sin(k*fase(w)+k)/k for k in (1,2,3))*.35+ruido(d,1200,5200)*.4)*env(len(t),.05,d*.45)
def latido(f=430):
    t=tt(.17); g=f*(1+.7*np.sin(np.pi*np.minimum(1,t/.17))); x=sum(np.sin(k*fase(g))/k**.8 for k in range(1,14)); return (filt(x,350,2600)*.4+ruido(.17,500,3000)*.25)*np.sin(np.pi*t/.17)**.7
def range_(d=.3,f=1100): t=tt(d); return np.sin(fase(f*(1+.25*np.sin(np.pi*t/d))*(1+.01*np.sin(2*np.pi*47*t))))*np.sin(np.pi*t/d)**2*.5+.12*ruido(d,1500,4000)*np.sin(np.pi*t/d)**2
def aplauso(d,n=60):
    x=np.zeros(int(d*SR)+9000)
    for _ in range(int(n*d)): a=ruido(.05,800+R.random()*800,3500+R.random()*2500)*np.exp(-tt(.05)*90); i=int(R.random()*d*SR); x[i:i+len(a)]+=a*(.3+.7*R.random())
    return x[:int(d*SR)]*env(int(d*SR),.25,.6)*.5
def vozes(d,alegre=1,ag=1.):
    # murmúrio/coro sem palavras, formantes genéricos: não é locução
    n=int(d*SR); t=np.arange(n)/SR; x=np.zeros(n)
    for i in range(16):
        f=(150+R.random()*170)*ag; f=f*(1+.12*alegre*np.sin(2*np.pi*(.7+R.random()*1.5)*t+R.random()*6))*(1+.02*np.sin(2*np.pi*(5+R.random()*2)*t)); p=fase(f); g=sum(np.sin(k*p+R.random()*6)/k for k in range(1,14)); x+=g*(.5+.5*np.sin(2*np.pi*(1+R.random()*2.5)*t+R.random()*6))**2
    return (filt(x,600*ag,1100*ag)+.5*filt(x,1500,2800)+.6*filt(x,200,500))/9*env(n,.2,.5)
def sirene(d): t=tt(d); return filt(np.tanh(2*np.sin(fase(700+260*np.sin(2*np.pi*.7*t-1.5)))),300,3000)*env(len(t),.3,.8)*.4
def passaro(): 
    x=np.zeros(int(.5*SR)); 
    for j in range(R.integers(2,5)): t=tt(.07); f=2600+R.random()*1800; a=np.sin(fase(f*(1+.25*np.sin(np.pi*t/.07))))*np.sin(np.pi*t/.07)**2; i=int(j*.1*SR); x[i:i+len(a)]+=a
    return x*.5
def fx(x,t,v,p=0): S.add(x,t,v,p)
# transições
for t,k in ((3.55,1),(5.65,1),(9.7,1),(12.85,1),(17.1,1),(26.13,1),(29.96,1),(33.0,0),(35.05,1),(38.0,0),(41.35,1),(43.0,1),(45.45,1),(49.05,0),(50.6,1),(53.12,1),(58.26,1),(63.9,1),(65.95,0),(70.95,1),(77.55,0),(79.62,1),(96.05,1)): fx(whoosh(.42,*((500,3200) if k else (300,5000))),t-.21,.24,.0)
for t in (22.45,90.78): fx(whoosh(.7,2500,300),t-.35,.24)
# 1 cidade/notas
for i,t in enumerate((1.32,1.52,1.72,1.95,2.18,2.44)): fx(pop(420+i*70),t,.38,(-.5,.5,-.2,.3,-.6,.1)[i]); fx(ding(79+[0,2,4,7,9,12][i]),t,.07)
for i in range(14): fx(passo(i%3),.15+i*.25,.13,(-1)**i*.4)
fx(motor(2.6,60,85),1.4,.12,-.3)
for i,t in enumerate((6.1,6.5,6.9,7.3,7.76)): fx(ding(76+i*3),t,.09,.2)
# luxo
fx(ding(91),10.78,.14); fx(ding(95),10.95,.10,.4); fx(motor(1.95,70,210,.15),12.85,.34,-.1); fx(whoosh(.8,300,1800),13.9,.22,.6)
for t in (15.1,15.62,16.3): fx(sino(98,.7),t,.09,R.random()-.5)
for t in (15.3,15.9,16.6): fx(clique(),t,.10,.4)
# chuva / desprezo
n=int(9.0*SR); ch_=filt(R.standard_normal(n),700,9000)*.10+filt(R.standard_normal(n),200,900)*.06; AM.add(np.stack([ch_,np.roll(ch_,900)],1)*env(n,.5,.6)[:,None],17.0,.9*.6)
for i in range(60): AM.add(pop(700+R.random()*900),17.2+R.random()*8,.03+.03*R.random(),R.random()*2-1)
tv=tt(1.8); fx(filt(R.standard_normal(len(tv)),30,160)*np.exp(-tv*1.8)*env(len(tv),.05,.4),17.25,3.0)
for i in range(6): fx(passo(2),19.75+i*.3,.22,.3)
fx(whoosh(.3,900,2600),20.55,.25); fx(baque(150,.18),20.83,.42); fx(ruido(.14,1500,7000)*np.exp(-tt(.14)*26),20.83,.22)
# nota zero
fx(pop(520),22.72,.38)
q=.0; t=23.25
while t<24.85: fx(clique(),t,.24); fx(pop(300),t,.05); t+=.055+.09*((t-23.25)/1.6)**2
fx(baque(48,.8),24.9,.95); fx(sino(43,1.6),24.9,.22)
tw=tt(.9); fx(sum(np.sin(k*fase(330*(1-.45*tw/.9)*(1+.02*np.sin(2*np.pi*6*tw))))/k**1.4 for k in (1,2,3,4))*env(len(tw),.04,.3)*.4,25.05,.20)
# cachorro
for t,f in ((26.9,430),(27.12,470),(28.1,440),(28.85,460),(29.05,500)): fx(latido(f),t,.40,.35)
fx(pop(800),27.6,.25,.4); fx(ding(91),27.62,.1,.4)
# entregador e bicicleta
for i in range(9): fx(passo(i%2),30.1+i*.3,.22)
for i in range(10): fx(range_(.24,900+(i%2)*260),33.05+i*.42,.10,-.1+.02*i)
for i in range(34): fx(clique(),33.0+i*.062,.05,.1)
fx(ding(93),34.2,.13); fx(ding(93),34.36,.13)
fx(baque(120,.15),35.95,.25); fx(range_(.5,420),35.2,.13,.4); fx(clique(),35.75,.2,.3); fx(baque(130,.12),36.45,.2)
# ônibus sem freio
ts=tt(.7); fx(sum(np.sin(2*np.pi*hz(m)*ts) for m in (62,65,68,71))*np.exp(-ts*4)*.25,38.38,.45); fx(pop(700),38.5,.5); fx(baque(55,.6),38.5,.5)
fx(motor(1.0,80,130,.5),39.6,.42); fx(buzina(.75,330,415),39.72,.34)
for j in range(5): fx(baque(110,.14),40.52+(2*j+1)*np.pi/34,.55); fx(ruido(.08,2500,8000)*np.exp(-tt(.08)*50),40.53+(2*j+1)*np.pi/34,.14)
for j in range(4): tb=tt(.09); fx(np.sin(2*np.pi*1050*tb)*env(len(tb),.004,.02),40.55+j*.21,.12)
fx(motor(1.75,120,190,.7),41.3,.44); fx(vozes(1.7,1,1.6),41.35,.36,-.2); fx(buzina(.5,330,415),41.9,.24); fx(freio(.7,2300),42.3,.09,.3)
fx(motor(2.5,65,90,.35),43.0,.2,-.4); 
for t,p,a in ((43.25,-.5,392),(43.8,.5,440),(44.05,.5,440),(44.7,-.3,370)): fx(buzina(.25,a,a*1.25),t,.17,p)
# filmando
for i,t in enumerate((45.7,46.15,46.5,46.72,47.2,47.55,47.9,48.3,48.62)): fx(obtur(),t,.36,(-.6,.5,-.2,.7,0,-.5,.4,-.3,.6)[i])
for i in range(8): fx(pop(700+i*60),46.0+i*.36,.12,(-1)**i*.5)
fx(ding(86),49.62,.18); fx(ding(91),49.74,.16)
# corrida
for i in range(12): fx(range_(.17,1000+(i%2)*280),50.65+i*.2,.10); 
for i in range(40): fx(clique(),50.6+i*.06,.06)
fx(ruido(2.6,300,1500)*env(int(2.6*SR),.4,.4),50.6,.13)
fx(motor(3.6,75,150,.6),53.1,.22); fx(freio(1.1,2000),53.75,.26,.5); fx(freio(1.15,1750),54.25,.26,-.5); fx(buzina(.4,392,494),54.4,.15,.5); fx(buzina(.35,440,554),55.2,.14,-.5)
fx(motor(1.6,170,95,.8),56.7,.5); fx(whoosh(1.1,200,1800),56.95,.42); fx(buzina(.7,330,415),57.1,.26)
# área de escape
g=np.linspace(1,0,int(2.1*SR))**.7; x=ruido(2.1,250,4200); x*=.55+.45*np.abs(filt(R.standard_normal(len(x)),0,60)*8).clip(0,1); fx(x*g,58.3,.5); fx(motor(2.0,120,45,.5)*g[:int(2.0*SR)],58.3,.36); fx(freio(1.2,1300),58.9,.13)
fx(ruido(.7,2500,9000)*np.exp(-tt(.7)*5),60.25,.20); fx(ding(84),60.36,.2); fx(ding(88),60.48,.2); fx(ding(91),60.6,.2)
fx(vozes(2.1,1.3,1.75),61.8,.55); fx(aplauso(2.0,40),61.9,.22); AM.add(sirene(3.4),60.7,.055,.6)
# gravação e viral
tb=tt(.09); fx(np.sin(2*np.pi*1400*tb)*env(len(tb),.003,.02),64.0,.14); fx(np.sin(2*np.pi*1800*tb)*env(len(tb),.003,.02),64.13,.14)
fx(clique(),66.54,.5); fx(pop(600),66.56,.45); fx(ding(88),66.6,.24)
for i in range(12): fx(pop(600+R.random()*700),66.75+i*.085,.17,R.random()*1.6-.8)
t=68.6; i=0
while t<70.38: fx(marimba(int(60+24*((t-68.6)/1.78)**1.1),.2),t,.17); fx(clique(),t,.08); t+=.085; i+=1
for m in (84,88,91,96): fx(ding(m),70.42,.12)
for t in (71.55,71.72,71.88): fx(clique(),t,.3)
fx(whoosh(.4,400,2600),71.5,.24); fx(baque(70,.4),72.02,.55); fx(pop(400),72.08,.3); fx(baque(85,.25),72.36,.28)
# homenagem / discurso / protesto
fx(aplauso(2.5,110),73.6,.42); fx(vozes(2.2,1,1.05),73.7,.26); fx(whoosh(.3,600,2200),75.9,.26); fx(vozes(1.0,.3,.8),76.15,.24)
tf=tt(.45); fx(np.sin(fase(2100+300*tf))*env(len(tf),.12,.15)*.3,77.62,.10); fx(clique(),77.6,.3)
for t in (79.75,80.32,80.92,81.5): fx(vozes(.42,.3,.92),t,.75); fx(baque(75,.22),t,.32)
fx(range_(.5,260),82.2,.3); fx(baque(80,.45),82.7,.75); tp=tt(1.1); fx(sum(np.sin(k*fase(420*np.exp(-tp*2.6)+30))/k for k in range(1,7))*np.exp(-tp*1.4)*.4,82.72,.32); fx(ruido(.5,2500,9000)*np.exp(-tt(.5)*9),82.72,.2)
fx(vozes(1.6,1.2,1.1),82.95,.4); fx(aplauso(1.7,90),82.95,.34)
# pôr do sol
for i in range(8): AM.add(passaro(),84.9+i*.72+R.random()*.25,.12,R.random()*1.6-.8)
for i in range(7): fx(pop(500+i*50),85.0+i*.17,.17,(-1)**i*.5); fx(ding(84+i*2),85.0+i*.17,.06)
for t in (88.8,89.65): fx(baque(52,.25),t,.3); fx(baque(46,.25),t+.2,.22)
fx(ding(84),88.8,.12); fx(latido(500),89.3,.13,.5)
# pergunta final
fx(pop(420),90.95,.35)
for i in range(11): fx(marimba(60+[0,2,4,5,7,9,11,12,14,16,17][i],.25),92.53+i*.1,.26); fx(clique(),92.53+i*.1,.16)
fx(ding(91),93.65,.14)
fx(pop(480),96.1,.42); fx(pop(560),97.0,.42); fx(clique(),97.5,.5); fx(ding(88),97.52,.2)
for i,t in enumerate((97.82,98.12,98.42)): fx(whoosh(.35,500,3500),t-.1,.2,(-.5,0,.5)[i]); fx(ding((79,83,86)[i]),t,.15,(-.5,0,.5)[i])
# ---------- ambiências contínuas ----------
def amb(t0,t1,x,v):
    n=int((t1-t0)*SR); AM.add(x[:n]*env(n,.35,.35)[:,None] if x.ndim==2 else x[:n]*env(n,.35,.35),t0,v)
def cidade(d): return np.stack([filt(R.standard_normal(int(d*SR)),50,420,2)*.8 for _ in (0,1)],1)
def gente(d): return np.stack([vozes(d,.4,.95) for _ in (0,1)],1)
amb(0,9.9,cidade(10),.12); amb(0,9.9,gente(10),.10); amb(14.6,17.2,gente(2.7),.16); amb(26,30.1,cidade(4.2),.08); amb(29.9,39.7,cidade(9.9),.13); amb(43,50.7,cidade(7.8),.18); amb(43,50.7,gente(7.8),.17)
amb(50.5,58.3,cidade(7.9),.16); amb(63.8,66,cidade(2.3),.12); amb(63.8,66,gente(2.3),.12); amb(73.5,81.8,gente(8.4),.13); amb(84.4,90.8,cidade(6.5),.06); amb(84.4,90.8,gente(6.5),.07); amb(90.8,96.1,cidade(5.4),.08)
for i in range(16): t=(1+R.random()*8.5) if i<5 else (30.2+R.random()*7) if i<11 else (26.3+R.random()*3.4); AM.add(passaro(),t,.05,R.random()*1.6-.8)
for t in range(68,71): pass
sfx=reverb(S.b,.7,.10)[:N]+AM.b[:N]
# ---------- mixagem ----------
raw=subprocess.run(['ffmpeg','-v','error','-i',f'{A}/narracao.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
voz=np.frombuffer(raw,np.float32).astype(float); voz=np.pad(voz,(0,max(0,N-len(voz))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); ativa=np.abs(voz)>.02; rv=np.sqrt((voz[ativa]**2).mean())
def suaviza(e,at,rl,h=480):
    m=e[:len(e)//h*h].reshape(-1,h).max(1); o=np.zeros(len(m)); y=0
    for i,v in enumerate(m): k=np.exp(-h/SR/(at if v>y else rl)); y=k*y+(1-k)*v; o[i]=y
    return np.interp(np.arange(len(e)),np.arange(len(m))*h,o)
ev=suaviza((np.abs(voz)>.03).astype(float),.04,.35)
# nivela a música por trechos p/ que nenhuma seção salte ou suma
j=SR*2; lv=np.sqrt(np.convolve((mus**2).mean(1)[::480],np.ones(200)/200,'same')); lv=np.interp(np.arange(N),np.arange(len(lv))*480,lv); mus=mus*(np.median(lv)/np.maximum(lv,np.median(lv)*.3))[:,None]**.6
mus=mus/rms(mus)*rv*10**(-9.3/20)*(1-.52*ev)[:,None]; fim=np.ones(N); k=int(.45*SR); fim[-k:]=np.linspace(1,0,k)**1.2
pk=np.percentile(np.abs(sfx),99.7); sfx=np.tanh(sfx/pk*.75)/.75*rv*1.55*(1-.38*ev)[:,None]
mix=voz[:,None]+(mus+sfx)*fim[:,None]
def grava(n,x):
    with wave.open(f'{A}/{n}.wav','wb') as w: w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR); i=(np.clip(x,-1,1)*8388607).astype('<i4'); w.writeframes(i.reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes())
grava('musica',mus*fim[:,None]); grava('sfx',sfx*fim[:,None])
f=f'{A}/_mix.f32'; mix.astype('<f4').tofile(f)
db=lambda x:20*np.log10(rms(x)+1e-9); at=ev>.8
print('rel. à voz (trechos falados): música %.1f dB, efeitos %.1f dB'%(db(mus[at])-20*np.log10(rv),db(sfx[at])-20*np.log10(rv)))
for a,b in ((0,9.7),(9.7,17.1),(17.1,26.1),(26.1,30),(30,38),(38,45.4),(45.4,49),(49,58.2),(58.2,63.9),(63.9,67.9),(67.9,73.6),(73.6,79.6),(79.6,84.5),(84.5,90.8),(90.8,100.8)):
    s=slice(int(a*SR),int(b*SR)); print('%5.1f–%5.1f  mús %.1f  sfx %.1f  pico sfx %.2f'%(a,b,db(mus[s]),db(sfx[s]),np.abs(sfx[s]).max()))
