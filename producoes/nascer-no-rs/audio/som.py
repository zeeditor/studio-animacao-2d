# Trilha e efeitos originais, 100% sintetizados; a narração só recebe ganho
import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=123.8727;N=int(D*SR)+1;rg=np.random.default_rng(7)
raw=subprocess.run(['ffmpeg','-loglevel','error','-i','audio/narracao.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
voz=np.frombuffer(raw,np.float32).astype(float);voz=np.pad(voz,(0,max(0,N-len(voz))))[:N]
mus=np.zeros((N+SR*8,2));fx=np.zeros((N+SR*8,2))
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def flt(x,lo=None,hi=None,o=2):
    if lo and hi:return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
    return sosfilt(butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos'),x)
def put(b,x,t,g=1,p=0):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    n=min(len(x),len(b)-i)
    if n>0:b[i:i+n,0]+=x[:n]*g*np.cos((p+1)*np.pi/4)*1.2;b[i:i+n,1]+=x[:n]*g*np.sin((p+1)*np.pi/4)*1.2
def env(n,a,r):
    e=np.ones(n);A=min(int(a*SR),n//2);R=min(int(r*SR),n//2);e[:A]=np.sin(np.linspace(0,np.pi/2,A))**2;e[n-R:]=np.cos(np.linspace(0,np.pi/2,R))**2;return e
def pluck(m,d=1.4,br=.5):
    f=hz(m);t=T(d);x=sum(np.sin(2*np.pi*f*k*t*(1+.0002*k*k))*np.exp(-t*(2.2+k*1.5))*br**(k-1)/k**.4 for k in range(1,9));x[:200]*=np.linspace(0,1,200);return x*.5
def box(m,d=2):
    f=hz(m);t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*3)+.35*np.sin(2*np.pi*f*3.99*t)*np.exp(-t*8))*.5*np.minimum(t*400,1)
def pad(ms,d,cut=1400,a=.5,r=.7):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for dt in(-.06,.0,.07):
            f=hz(m+dt);x+=2*((f*t+rg.random())%1)-1
    return flt(x,hi=cut)*env(len(t),a,r)/len(ms)/3
def acord(m,d):
    t=T(d);f=hz(m);x=sum(np.sign(np.sin(2*np.pi*f*q*t))*.5 for q in(1,1.006));return flt(x,300,2400)*env(len(t),.05,.1)*.35
def bass(m,d):
    t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*env(len(t),.015,.12)*np.exp(-t*1.2)
def kick(g=1,f0=110):
    t=T(.35);return np.sin(2*np.pi*(45*t+f0*.06*(1-np.exp(-t/.06))))*np.exp(-t*11)*g
def shk():
    t=T(.09);return flt(rg.standard_normal(len(t)),lo=6000)*np.exp(-t*45)*.4
def tap():
    t=T(.16);return flt(rg.standard_normal(len(t)),900,3800)*np.exp(-t*32)*.8
B=.6
C={'C':(48,52,55),'G':(43,47,50),'Am':(45,48,52),'F':(41,45,48),'D':(50,54,57),'Bm':(47,50,54),'Em':(40,43,47),'A':(45,49,52),'Dm':(50,53,57),'Bb':(46,50,53),'E':(40,44,47),'Gm':(43,46,50)}
def seq(t0,t1,ch,f):
    t=t0;i=0
    while t<t1-.05:f(t,min(4*B,t1-t),C[ch[i%len(ch)]],i);t+=4*B;i+=1
# A maravilha/mistério
def A(t,d,c,i):
    put(mus,pad([n+12 for n in c],d+.6,900),t,.5)
    for k,n in enumerate([0,1,2,1,0,2,1,2]):
        if k*B/2<d:put(mus,box(c[n]+36),t+k*B/2,.30,(-1)**k*.4)
seq(0,4.4,['Am','F'],A)
def leve(per=1,cordas=.35):
    def f(t,d,c,i):
        put(mus,pad([n+12 for n in c],d+.5,1100),t,cordas)
        for k in range(8):
            if k*B/2>=d-.02:break
            put(mus,pluck(c[[0,2,1,2,0,2,1,2][k]]+24,1.0),t+k*B/2,.42,(-1)**k*.3)
            if per and k%2:put(mus,shk(),t+k*B/2,.35,.3)
        for k in(0,1.5,2):
            if k*B<d-.02:put(mus,bass(c[0]-12 if c[0]>45 else c[0],B),t+k*B,.5)
        if per:
            for k in(0,2):
                if k*B<d-.02:put(mus,kick(.7),t+k*B)
            for k in(1,3):
                if k*B<d-.02:put(mus,tap(),t+k*B,.3)
    return f
seq(4.4,23.2,['D','A','Bm','G'],leve())
def torc(t,d,c,i):
    leve()(t,d,c,i)
    for k in range(16):
        if k*B/4<d-.02:put(mus,kick(.8 if k%4==0 else .35,160),t+k*B/4,.8,.2);put(mus,shk(),t+k*B/4,.4)
seq(23.2,27.2,['Bm','A'],torc)
# C gaita e violão, compasso de vanera
mel=[0,2,1,2,3,2,1,0]
def gau(t,d,c,i):
    for k in range(8):
        if k*B/2>=d-.02:break
        if k%4==0:put(mus,pluck(c[0]+(0 if c[0]<46 else -12)+12,1.2),t+k*B/2,.8);put(mus,bass(c[0] if c[0]<46 else c[0]-12,B),t+k*B/2,.5)
        else:
            for n in c:put(mus,pluck(n+12,.5),t+k*B/2,.22,-.3)
        q=[c[0],c[1],c[2],c[0]+12][mel[(k+i)%8]]+24;put(mus,acord(q,B/2*1.05),t+k*B/2,.42,.35)
        if k%2:put(mus,shk(),t+k*B/2,.4)
    for n in c:put(mus,acord(n+12,d),t,.13,.3)
seq(27.2,47.9,['D','A','D','G','Em','A','D','D'],gau)
seq(47.9,64.3,['G','D','Em','C'],leve(1,.45))
# E tensão crescente
def esc(t,d,c,i):
    k=min(1,(t-64.3)/28);put(mus,pad([c[0]-12,c[0],c[1]+12,c[2]+12],d+.8,500+900*k),t,.75+.35*k);put(mus,bass(c[0]-12,d),t,.9)
    for j in range(8 if t>76.9 else 4):
        s=B/2 if t>76.9 else B
        if j*s<d-.02:
            put(mus,kick(.7,70),t+j*s,.55+.4*k)
            if t>81:put(mus,flt(pad([c[j%3]+12],.28,2200,.01,.1),lo=150),t+j*s,.75,(-1)**j*.4)
    if t<77:
        put(mus,kick(.6,60),t+.2,.7);put(mus,box(c[2]+36,2.5),t+B*1.5,.22,.4)
seq(64.6,94.2,['Am','F','Dm','E'],esc)
t=T(5);put(mus,flt(rg.standard_normal(len(t)),200,1800)*(t/5)**3*np.r_[np.ones(len(t)-2000),np.linspace(1,0,2000)],77.3,.16)
def esp(t,d,c,i):
    put(mus,pad([c[0],c[0]+12,c[1]+12,c[2]+12,c[0]+24],d+.9,1500+i*350,.6),t,.95);put(mus,bass(c[0]-12 if c[0]>45 else c[0],d),t,.7)
    for k in range(8):
        if k*B/2<d-.02:put(mus,pluck(c[[0,1,2,1,0,2,1,2][k]]+24,1.5),t+k*B/2,.36,(-1)**k*.4)
        if i>1 and k%2==0 and k*B/2<d-.02:put(mus,kick(.7),t+k*B/2,.7)
seq(94.5,105.05,['F','C','G','C'],esp)
seq(105.05,111.95,['D','A','G'],gau)
seq(111.95,114.85,['Bm','E'],esc)
seq(114.85,122.05,['G','D','Em','C'],esp)
for n in(43,55,59,62,67,71):put(mus,pluck(n,1.8),122.1,.5);put(mus,pad([n],1.75,1800,.02,.9),122.1,.18)
# reverb
ir=rg.standard_normal((int(1.7*SR),2))*np.exp(-T(1.7)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0))
mus=mus+.28*np.stack([fftconvolve(mus[:,k],ir[:,k])[:len(mus)] for k in(0,1)],1)
# ── efeitos
def noise(d,lo,hi,a=.1,r=.2):
    n=int(d*SR);return flt(rg.standard_normal(n),lo,hi)*env(n,a,r)
def whoosh(d=.45):
    n=int(d*SR);k=np.linspace(0,1,n);x=rg.standard_normal(n);return (flt(x,250,900)*(1-k)+flt(x,1200,4500)*k*.6)*np.sin(np.pi*k)**2
def pop(f=520):
    t=T(.14);return np.sin(2*np.pi*(f*t+f*2*t*t))*np.exp(-t*26)
def baque(f=80):
    t=T(.35);return np.sin(2*np.pi*f*t*(1-.5*t))*np.exp(-t*14)+flt(rg.standard_normal(len(t)),hi=900)*np.exp(-t*30)*.6
def passo(lo=300,hi=1500):
    t=T(.11);return flt(rg.standard_normal(len(t)),lo,hi)*np.exp(-t*42)+.5*np.sin(2*np.pi*95*t)*np.exp(-t*36)
def trov(d=3):
    t=T(d);x=flt(rg.standard_normal(len(t)),hi=170,o=3)*3*np.exp(-t*1.4)*(1+.6*np.sin(2*np.pi*3.1*t));x+=flt(rg.standard_normal(len(t)),700,4000)*np.exp(-t*17)*.8;return x*np.minimum(t*300,1)
def brilho(n=6,b=84):
    x=np.zeros(int(1.6*SR))
    for i in range(n):
        y=box(b+[0,4,7,12,16,19,24][i%7],.9);j=int(i*.07*SR);x[j:j+len(y)]+=y[:len(x)-j]*.5
    return x
def passaro(d=.5):
    t=T(d);f=2700+700*np.sin(2*np.pi*11*t)+500*t;return np.sin(2*np.pi*np.cumsum(f)/SR)*np.clip(np.sin(2*np.pi*4.5*t),0,1)*env(len(t),.02,.1)
def tilin():
    t=T(1.1);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((2350,5),(3710,7),(5230,10)))*.3
def fogo(d):
    n=int(d*SR);x=flt(rg.standard_normal(n),hi=420)*.25
    for i in rg.integers(0,n-900,int(d*13)):x[i:i+700]+=rg.standard_normal(700)*np.exp(-np.arange(700)/90)*rg.random()*.7
    return x*env(n,.2,.3)
def multidao(d):
    n=int(d*SR);t=np.arange(n)/SR;return flt(rg.standard_normal(n),350,2100)*(1+.35*np.sin(2*np.pi*1.7*t)+.2*np.sin(2*np.pi*5.3*t))*env(n,.3,.4)
def mugido():
    t=T(1.1);f=150-25*t+8*np.sin(2*np.pi*4*t);return flt(((np.cumsum(f)/SR)%1)*2-1,hi=850)*env(len(t),.15,.4)
def S(x,t,g,p=0):put(fx,x,t,g,p)
for q in(4.4,16.84,23.18,32.25,36.82,47.86,85.35,98.62,102.5,118.3):S(whoosh(),q-.2,.5)
S(noise(2.7,300,1200,.2,.5),0,.07);[S(whoosh(.35),.1+i*.9,.17,-.4+i*.3) for i in range(3)];S(brilho(),2.72,.35);S(pop(),3.35,.22)
S(noise(9.4,350,1300,.8,.5)*(1+.5*np.sin(2*np.pi*.4*T(9.4))),4.4,.15);[S(passo(),4.4+.5*(i)+.0,.32) for i in range(1,10)]
[S(tilin()*.5,11.9+i*.22,.10,.3) for i in range(5)]
S(brilho(7,86),13.7,.25);[S(passo(1500,5000),q,.22) for q in(14.45,15.65)];S(pop(330),15.5,.25)
S(noise(3,200,700,.4,.4)*(1+.6*np.sin(2*np.pi*.5*T(3))),16.9,.12);S(pop(330),17.5,.25);[S(passaro(),q,.05,.5) for q in(20.2,21.1,22.3,22.7)]
S(multidao(2.1),19.95,.05);[S(passo(),22.05+.27*i,.25) for i in range(1,5)]
S(multidao(4.1),23.15,.17);S(multidao(.8),25.05,.26,-.5);S(multidao(.9),25.9,.26,.5)
t=T(.5);S(np.sign(np.sin(2*np.pi*(2300*t+6*np.sin(2*np.pi*28*t))))*env(len(t),.01,.05),23.25,.03)
S(fogo(5.1),27.2,.32,-.5);S(baque(140),28.6,.25);S(pop(420),29.6,.18)
S(noise(.4,1500,4500,.1,.1)*(1+np.sin(2*np.pi*22*T(.4))),31.62,.12)
[S(baque(100),32.25+i*.21,.33,.2) for i in range(5)]
S(fogo(3.6),33.2,.42,-.5);S(noise(3.5,3500,8000,.4,.4),33.2,.03)
[S(passo(),36.82+.5*i,.27) for i in range(1,4)];[S(passaro(),q,.045,-.4) for q in(37.4,39.2,40.4)]
S(pop(480),41.45,.22,-.4);S(pop(560),42.44,.22,.4);S(baque(120),45.1,.25,-.4);S(baque(120),45.25,.25,.4)
S(multidao(1.9),46,.09);[S(tap(),46+i*.49,.3) for i in range(4)]
t=T(4);S(flt((((62+3*np.sin(2*np.pi*7*t))*t)%1)*2-1,hi=380)*env(len(t),.3,1),47.9,.20,.2)
S(mugido(),51.75,.16,.3);[S(tap(),52.75+i*.24,.22,.3) for i in range(4)];S(noise(1.1,900,3000,.3,.4),52.7,.06,.3)
S(tilin(),56.15,.35)
for q in(58.72,59.72,60.92,61.7):S(baque(95),q+.1,.42);S(noise(.9,3500,8000,.05,.6),q+.15,.05)
[S(tilin()*.4,q,.10,.2) for q in(62.95,63.9)]
S(trov(),66.12,.42);S(noise(3,150,500,.8,.6),65.2,.10)
[S(passo(),67.05+.62*i,.36) for i in range(1,4)];S(noise(9.8,90,380,.5,.5),67.05,.12)
def sir(d):
    t=T(d);f=np.where((t*1.35)%1<.5,640,840);return flt(np.sin(2*np.pi*np.cumsum(f)/SR),hi=900)*env(len(t),.4,.4)
S(sir(1.9),69.2,.045,-.5);S(sir(2.9),74.05,.03,.5)
[S(passo(),69.6+i*.38,.3,.4) for i in range(2)];S(whoosh(.3),70.25,.55,.2);[S(passo(),70.42+i*.13,.32,.2+i*.12) for i in range(6)]
S(passo(2000,6000),71.68,.12)
def chuva(d):return noise(d,1100,7500,.4,.4)+.4*noise(d,300,900,.4,.4)
S(chuva(2.9),74.05,.035);S(chuva(17.4),76.95,.095);S(noise(5.4,250,900,.4,.5)*(1+.6*np.sin(2*np.pi*.7*T(5.4))),76.95,.2)
for q,g in((77.9,.45),(79.0,.38),(80.9,.42)):S(trov(),q,g)
S(whoosh(.35),78.95,.45)
S(noise(12,80,600,.6,.5)*(1+.35*np.sin(2*np.pi*.9*T(12))),82.3,.24);S(baque(48),82.42,.8);[S(pop(700+rg.integers(0,500)),85.45+i*.09,.05,rg.random()-.5) for i in range(17)]
S(baque(60),90.85,.7);S(noise(1.3,120,1500,.05,.8),90.85,.24);[S(baque(150),91+i*.13,.18,rg.random()-.5) for i in range(8)]
S(baque(55),92.22,.7);S(noise(.7,150,1800,.02,.5),92.22,.24);S(baque(110),93.45,.5);S(noise(.5,1200,5000,.02,.4),93.45,.10)
S(brilho(7,79),94.9,.24);[S(passaro(),q,.05,rg.random()-.5) for q in(95.3,96.2,97.1,97.9)]
S(tilin()*.6,99.7,.14);S(noise(2.2,300,2600,.3,.4),100.5,.09);S(noise(2,300,900,.3,.4),100.5,.08)
[S(passo(150,900),102.55+i*.2123+o,.34) for i in range(12) for o in(0,.07)]
[S(passo(),105.05+.5*i,.24) for i in range(1,20)];S(fogo(4.6),105.05,.10,-.4);S(whoosh(.6),110,.32);S(whoosh(.6),111.95,.32);S(chuva(2.8),112.05,.07);S(trov(),113.35,.30);S(brilho(5,79),110.6,.13)
S(brilho(6,81),116.95,.22);S(pop(600),118.55,.28,.4);[S(pop(480+i*60),119.3+i*.13,.17,-.3+i*.1) for i in range(7)]
S(pop(300),121.55,.28);t=T(.05);S(flt(rg.standard_normal(len(t)),1500,6000)*np.exp(-t*90),122.5,.7);S(brilho(7,84),122.6,.33);S(multidao(1),122.65,.05)
mus=mus[:N];fx=fx[:N]
# ducking pela envoltória da voz; música respira nas pausas
def suav(x,a,r):
    h=480;m=np.sqrt(np.add.reduceat(x*x,np.arange(0,len(x),h))/h);o=np.zeros(len(m));v=0
    for i,q in enumerate(m):v+=(q-v)*(1-np.exp(-.01/(a if q>v else r)));o[i]=v
    return np.interp(np.arange(len(x)),np.arange(len(m))*h,o)
e=np.clip(suav(voz,.03,.28)/.05,0,1)
auto=np.interp(np.arange(N)/SR,[0,2.7,4.4,23,23.3,27,27.4,56,64.2,64.4,66.8,67.3,76,83,94.2,94.8,98,104.5,105.2,112,114.8,115.2,121,122.1,123.5,123.87],[1.0,1.1,.85,.85,1.1,1.1,.9,.9,.9,.45,.8,.8,.95,1.25,1.25,.9,1.2,1.2,.9,1,1,.95,1.05,1.15,.7,.0])
rms=lambda x:np.sqrt((x**2).mean());vr=rms(voz[np.abs(voz)>.01]);mus*=vr*.36/rms(mus)*auto[:,None]*(1-.5*e)[:,None];fx*=(vr/.13)*.52*(1-.28*e)[:,None]
print('voz/música dB durante a fala',20*np.log10(rms(voz[e>.8])/rms(mus[e>.8].mean(1))),' voz/fx',20*np.log10(rms(voz[e>.8])/rms(fx[e>.8].mean(1))))
out=voz[:,None]+mus+fx;out[-900:]*=np.linspace(1,0,900)[:,None]
def salvar(x,f,af):subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',af,f],input=x.astype(np.float32).tobytes(),check=True)
salvar(out,'audio/mix.wav','volume=4dB,alimiter=limit=0.82:attack=4:release=60:level=false')
salvar(mus+fx,'audio/fundo.wav','volume=4dB')
