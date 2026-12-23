# Trilha original e efeitos, 100% sintetizados. Uso: python som.py
import numpy as np, subprocess, os
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=48000; D=121.0; N=int(D*SR); os.chdir(os.path.dirname(os.path.abspath(__file__)))
rs=np.random.RandomState(7)
mus=np.zeros((N,2)); sfx=np.zeros((N,2))
def put(b,x,t,g=1,p=0):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i)
    if n<=0: return
    b[i:i+n,0]+=x[:n]*g*np.cos((p+1)*np.pi/4)*1.41; b[i:i+n,1]+=x[:n]*g*np.sin((p+1)*np.pi/4)*1.41
tt=lambda d:np.arange(int(d*SR))/SR
def env(n,a,r):
    e=np.ones(n);a=int(a*SR);r=int(r*SR);a=min(a,n);r=min(r,n)
    e[:a]*=np.linspace(0,1,a)**1;e[n-r:]*=np.linspace(1,0,r)**1.5;return e
bp=lambda x,lo,hi,o=2:sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
no=lambda d:rs.randn(int(d*SR))
F=lambda m:440*2**((m-69)/12)
def corda(m,d=1.6,br=.5): # Karplus-Strong
    f=F(m);P=int(SR/f);n=int(d*SR);x=np.zeros(n);b=rs.uniform(-1,1,P);b=lfilter([br,1-br],[1],b);x[:P]=b-b.mean()
    dec=.996 if m<60 else .993
    a=np.zeros(P+2);a[0]=1;a[P]=-dec*.5;a[P+1]=-dec*.5
    y=lfilter([1],a,x);return y/np.abs(y).max()*env(n,.001,.25)
def pad(ms,d,br=900,det=.004):
    t=tt(d);y=0
    for m in ms:
        for k in(-det,0,det): 
            f=F(m)*(1+k);ph=rs.rand()*6.28;y=y+sum(np.sin(2*np.pi*f*h*t+ph*h)/h**1.4 for h in range(1,6))
    return lp(y,br)/(len(ms)*3)*env(len(t),min(1.2,d*.3),min(1.4,d*.35))
def flauta(m,d):
    t=tt(d);v=1+.006*np.sin(2*np.pi*5.2*t)*np.clip(t*3-.4,0,1);ph=2*np.pi*np.cumsum(F(m)*v)/SR
    return (np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+bp(no(d),F(m)*.9,F(m)*2.2)*.12)*env(len(t),.05,.12)
def tambor(f=62,d=.7,k=2.4): t=tt(d);return np.sin(2*np.pi*(f*t+f*k*.03*(1-np.exp(-t/.03))))*np.exp(-t*6/d*.9)
def choc(d=.09,f=7000): return hp(no(d),f)*np.exp(-tt(d)*46)
# ---- música: compasso 3/4 (sabor de guarânia/chamamé), semínima = .5 s
B=.5
def comp(t0,t1,prog,modo='alegre',g=1.):
    t=t0;k=0
    while t<t1-.2:
        r,q=prog[k%len(prog)];tri=[r,r+(4 if q=='M' else 3),r+7];d=min(3*B,t1-t)
        put(mus,pad([x+12 for x in tri],d+.7,1100),t,.17*g)
        put(mus,corda(r-12,1.7,.7),t,.5*g,-.1)
        if modo in('alegre','festa'):
            ar=[r+12,tri[1]+12,r+19,r+24,r+19,tri[1]+12]
            for i,m in enumerate(ar):
                if t+i*B/2<t1: put(mus,corda(m,1.2),t+i*B/2,(.24 if i%2 else .32)*g,.45*(-1)**i)
            for b in(1,2):
                if t+b*B<t1:
                    for j,m in enumerate(tri): put(mus,corda(m+12,.5),t+b*B+j*.012,.13*g,.2);
                    put(mus,choc(),t+b*B,.07*g,.3)
        if modo=='festa':
            put(mus,tambor(75,.4),t,.55*g);[put(mus,choc(.06,5000),t+i*B/2,.11*g,-.4) for i in range(6)];put(mus,tambor(110,.25),t+2*B,.3*g)
        if modo=='calmo':
            for i,m in enumerate([r+12,r+19,tri[1]+24,r+24,r+19,tri[1]+12]):
                if t+i*B/2<t1: put(mus,corda(m,2.),t+i*B/2,.2*g,.5*(-1)**i)
        t+=3*B;k+=1
def mel(t0,ns,g=.1,t1=999):
    t=t0
    for m,b in ns:
        if m and t<t1: put(mus,flauta(m,b*B*.96),t,g,.15)
        t+=b*B
DM=[(50,'M'),(55,'M'),(57,'M'),(50,'M'),(47,'m'),(55,'M'),(57,'M'),(50,'M')]
put(mus,pad([50,57,62,66],4.6,800),0,.3); [put(mus,corda(m,2.4),i*.5+.05,.25,.5*(-1)**i) for i,m in enumerate([74,69,78,74,81,78,74])]
mel(.4,[(78,2),(76,1),(74,3)],.07)
comp(4.3,17.1,DM,'alegre',.95); mel(4.3,[(0,3),(78,2),(79,1),(81,3),(78,2),(76,1),(74,3),(71,2),(74,1),(76,6)],.075,17)
comp(17.1,27.45,[(55,'M'),(50,'M'),(57,'M'),(50,'M')],'alegre',1); mel(17.1,[(79,2),(78,1),(74,3),(76,2),(78,1),(74,3),(71,1),(74,1),(79,1),(78,3)],.07,27)
comp(27.45,36.6,DM,'calmo',1.05); comp(36.6,41.7,[(52,'m'),(57,'M')],'alegre',.95)
comp(41.7,45.65,[(50,'M'),(57,'M'),(50,'M')],'festa',1.25); mel(41.7,[(74,.5),(76,.5),(78,1),(81,1),(79,.5),(78,.5),(76,1),(73,1),(74,2)],.12)
comp(45.65,53.5,DM,'alegre',.95); comp(53.5,62.1,[(55,'M'),(57,'M'),(50,'M'),(47,'m')],'alegre',.95); mel(54,[(83,2),(81,1),(79,3),(78,2),(76,1),(78,3)],.065,62)
# tensão
def drone(t0,d,r,g): 
    t=tt(d);x=sum(np.sin(2*np.pi*F(r)*k*t*(1+.0015*np.sin(2*np.pi*.13*k*t)))/k**1.2 for k in(1,2,3,5));put(mus,lp(x,420)*env(len(t),1.2,1.2)*(.8+.2*np.sin(2*np.pi*.5*t)),t0,g)
put(mus,pad([50,53,57],3.2,700),62.1,.3); put(mus,tambor(48,1.6),63.75,.8)
drone(62.2,13,33,.2); drone(74.1,11.2,31,.17); drone(84.6,8.4,33,.22)
for a,ms,d in[(64.85,[57,60,64],4.3),(69,[56,60,63],2.4),(71.2,[57,60,65],3.2),(74.12,[50,53,57],2.9),(76.8,[46,50,53],2),(78.4,[48,51,55],2.4),(80.5,[50,53,58],4.3),(84.6,[50,53,56],2),(86.4,[51,54,57],4.2),(90.4,[52,55,58],2.6)]: put(mus,pad(ms,d+.6,900),a,.25)
for i in range(int((74.1-64.9)/.5)): put(mus,tambor(52,.35),64.9+i*.5,.34 if i%4==0 else .16); put(mus,choc(.03,8000),64.9+i*.5+.25,.045,.3)
for i,m in enumerate([69,68,69,65,64,62,64,57]): put(mus,corda(m,2.6),74.4+i*1.27,.24,.3*(-1)**i)
for i in range(int((92.7-86.4)/.25)):
    u=i/25; put(mus,tambor(58 if i%4 else 46,.4),86.4+i*.25,(.2+.32*u)*(1.2 if i%4==0 else .6),.2*(-1)**i)
t=tt(6.2);put(mus,bp(no(6.2),300,2600)*(t/6.2)**2.4,86.5,.16)
# esperança
put(mus,pad([50,57,62,66,69],5,1500),92.7,.4); [put(mus,corda(m,2.6),92.9+i*.14,.2,.5*(-1)**i) for i,m in enumerate([62,66,69,74,78,81,86])]
comp(94.2,103.25,[(55,'M'),(50,'M'),(57,'M'),(47,'m'),(55,'M'),(57,'M')],'calmo',1.15); mel(94.3,[(78,2),(81,1),(83,3),(81,2),(78,1),(76,3),(74,2),(78,1),(81,3)],.09,103)
comp(103.25,111.6,[(47,'m'),(55,'M'),(50,'M'),(57,'M')],'calmo',1.1); comp(111.6,118.9,DM[:5],'alegre',1); mel(112.5,[(78,1),(79,1),(81,1),(83,2),(81,1),(78,3),(76,3)],.075,118.5)
put(mus,pad([50,57,62,66],2.2,1400),118.8,.34);[put(mus,corda(m,2.),119.0+i*.07,.3) for i,m in enumerate([38,50,57,62,66,74])]
# ---- efeitos
def whoosh(t,d=.42,g=.2,hi=4500):
    n=no(d);u=tt(d)/d;put(sfx,bp(n,350,hi)*np.sin(np.pi*u)**2,t-d*.5,g)
def pop(t,f=520,g=.22): x=tt(.12);put(sfx,np.sin(2*np.pi*(f*x+f*2.4*x*x*3))*np.exp(-x*32),t,g)
def vento(t,d,g=.05,f=600): x=lp(no(d),f)*(1+.5*np.sin(2*np.pi*.3*tt(d)));put(sfx,x*env(len(x),min(.6,d/3),min(.6,d/3)),t,g*3)
def agua(t,d,g=.05): x=bp(no(d),500,2600)*(1+.6*np.sin(2*np.pi*1.3*tt(d))*np.sin(2*np.pi*.37*tt(d)));put(sfx,x*env(len(x),.3,.3),t,g)
def passaro(t,f=3000,n=3,g=.05,p=.3):
    for i in range(n): x=tt(.09);put(sfx,np.sin(2*np.pi*(f*x+1500*np.sin(np.pi*x/.09)*x))*np.sin(np.pi*x/.09)**2,t+i*.13,g,p)
def arara(t,g=.07,p=.2):
    for i in range(2): x=tt(.28);s=np.sign(np.sin(2*np.pi*(760-280*x/.28)*x))*(.6+.4*np.sin(2*np.pi*70*x));put(sfx,bp(s,700,3800)*np.sin(np.pi*x/.28),t+i*.36,g,p)
def mugido(t,d=1.1,f=118,g=.13,p=0): x=tt(d);u=x/d;fr=f*(1+.22*np.sin(np.pi*u));s=2*((np.cumsum(fr)/SR)%1)-1;put(sfx,lp(bp(s,120,900),750)*np.sin(np.pi*u)**.6,t,g*2,p)
def passo(t,g=.09,f=140): x=tt(.09);put(sfx,(np.sin(2*np.pi*f*x)*.7+lp(no(.09),1200)*.8)*np.exp(-x*55),t,g)
def asas(t,g=.12): x=bp(no(.32),150,900)*np.sin(np.pi*tt(.32)/.32)**2;put(sfx,x,t,g*2)
def motor(t,d,f=48,g=.08,p0=-.6,p1=.6):
    x=tt(d);s=sum(((x*f*k*(1+.01*np.sin(9*x)))%1*2-1)/k for k in(1,2,3))+lp(no(d),300)*.6;s=lp(s,480)*env(len(x),d*.3,d*.35);i=int(t*SR);n=min(len(s),N-i);q=np.linspace(p0,p1,len(s))[:n];sfx[i:i+n,0]+=s[:n]*g*np.sqrt((1-q)/2)*1.41;sfx[i:i+n,1]+=s[:n]*g*np.sqrt((1+q)/2)*1.41
def imp(t,g=.5,f=44): put(sfx,tambor(f,1.8)+lp(no(1.8),260)*np.exp(-tt(1.8)*4)*.8,t,g)
def fogo(t,d,g=.12):
    x=lp(no(d),500)*.8*(1+.3*np.sin(2*np.pi*3.1*tt(d)));n=int(d*26)
    for i in range(n): j=rs.randint(0,len(x)-900);x[j:j+800]+=hp(no(800/SR),1500)*np.exp(-np.arange(800)/110)*rs.uniform(.6,2.4)
    put(sfx,x*env(len(x),.3,.5),t,g)
def plop(t,g=.12,f=700): x=tt(.1);put(sfx,np.sin(2*np.pi*(f*x+3800*x*x))*np.exp(-x*36),t,g,rs.uniform(-.4,.4))
def grilo(t,d,g=.018): x=tt(d);put(sfx,np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*19*x)>0)*(np.sin(2*np.pi*.9*x)>-.2)*env(len(x),.4,.4),t,g,.5)
def sirene(t,d,g=.03): x=tt(d);put(sfx,lp(np.sin(2*np.pi*np.cumsum(720+190*np.sin(2*np.pi*.55*x))/SR),1700)*env(len(x),.5,.7),t,g,-.5)
# gancho
vento(0,4.4,.03);[asas(a) for a in(.25,1.42,2.6,3.77)];passaro(.5);passaro(2.9,2600,2)
whoosh(4.28);whoosh(5.35,.5,.14);imp(5.7,.22,60);whoosh(5.75,.3,.1);passo(6.13,.4,95);pop(6.15,420)
whoosh(6.42);vento(6.4,3,.02);motor(6.6,2.8,44,.05);mugido(9.6,1.0,122,.1,-.4);mugido(10.35,.8,140,.07,.5)
whoosh(11.0);agua(11,6,.045);passaro(11.4,3300,3,.04,-.4);arara(12.6,.035,-.5);[agua(a,.5,.08) for a in(11.6,12.9)];vento(13.6,3.4,.02);[plop(14.2+i*.27,.06) for i in range(8)]
whoosh(17.1);motor(17.5,1.8,60,.05,.7,-.7);[passo(17.35+i*.36,.07) for i in range(5)];motor(19.4,2.8,55,.05,-.5,.5);x=tt(.16);[put(sfx,lp(np.sign(np.sin(2*np.pi*440*x))+np.sign(np.sin(2*np.pi*554*x)),2200)*env(len(x),.01,.03),a,.018,.5) for a in(20.55,20.78)]
whoosh(22.45);[passo(22.6+i*.21,.08) for i in range(9)];passaro(23,3100,4,.045);arara(24.75,.075,-.2);asas(24.5,.14);whoosh(25.36);[passo(25.6+i*.19,.04,220) for i in range(9)]
passaro(27.9,2800,3,.035,-.4);pop(29.35,380,.12);x=tt(.5);put(sfx,bp(no(.5),900,3000)*(.5+.5*np.sin(2*np.pi*23*x))*env(len(x),.08,.1),30.35,.09)
agua(31.95,1.35,.17);[plop(32.0+i*.14,.13,850+rs.rand()*300) for i in range(9)];[put(sfx,np.sin(2*np.pi*f*tt(.2))*np.exp(-tt(.2)*30),a,.05,.3) for a,f in((32.2,3100),(32.55,2700),(32.95,3300))]
put(sfx,hp(no(.7),2500)*np.sin(np.pi*tt(.7)/.7),33.5,.03);whoosh(34.36);passaro(34.9,3000,3,.04)
whoosh(37.2,1.2,.09,1800);pop(40.08,420);imp(40.1,.16,70);pop(40.98,480);imp(41.0,.16,70);whoosh(41.68)
[put(sfx,bp(no(.05),900,4200)*np.exp(-tt(.05)*70),41.95+i*.4545,.16,rs.uniform(-.5,.5)) for i in range(8)]
[put(sfx,np.sin(2*np.pi*f*tt(.5))*np.exp(-tt(.5)*12),a,.035,p) for a,f,p in((46.0,2300,.3),(46.5,2700,-.3),(52.4,2500,.2),(53.0,2900,-.2))]
put(sfx,bp(no(.3),300,1500)*np.sin(np.pi*tt(.3)/.3),47.85,.09);[pop(48.98+i*.05,300+i*30,.07) for i in range(7)]
put(sfx,hp(no(1.2),3000)*env(int(1.2*SR),.1,.2)*(1+.6*np.sin(2*np.pi*3*tt(1.2))),49.68,.05);[put(sfx,tambor(420,.1),49.8+i*.31,.06) for i in range(3)];agua(50.8,.6,.07);whoosh(52.0)
passaro(53.8,3000,4,.04);motor(57.62,1.1,46,.12,-.3,.3);mugido(58.75,.7,125,.11,-.3);x=tt(.7);put(sfx,(np.sin(2*np.pi*2093*x)+.5*np.sin(2*np.pi*3140*x))*np.exp(-x*7),59.66,.06,.2);motor(60.6,1.6,42,.09,-.5,.1);vento(60.6,1.5,.03,900)
# virada
vento(62.4,2.6,.08,420);imp(63.76,.55,38);put(sfx,lp(no(1.6),200)*np.exp(-tt(1.6)*2)*3,63.85,.2)
grilo(64.85,9.2);motor(65,1.5,40,.16,-.9,.7);whoosh(66.42,.3,.06,1500);passo(66.7,.08,110);imp(67.2,.14,55);motor(67.9,1.1,34,.06,.2,.3);passo(68.15,.14,90);passo(68.62,.12,90);whoosh(68.98)
[pop(69.05+i*.09,240+i*12,.09) for i in range(7)];[put(sfx,bp(no(.16),1800,5200)*np.sin(np.pi*tt(.16)/.16),69.5+i*.12,.045) for i in range(7)]
sirene(71.3,2.7);motor(71.2,1.6,42,.1,.8,.4);put(sfx,bp(no(.45),1400,4200)*env(int(.45*SR),.05,.25),72.35,.04,.5)
vento(74.1,2.7,.06,500);[passo(74.3+i*.47,.1,120) for i in range(5)];vento(76.7,1.7,.03);whoosh(78.4);vento(78.4,2.1,.05,700)
x=tt(2);[put(sfx,(lambda y:np.sin(2*np.pi*900*y)*np.exp(-y*90))(tt(.05)),80.6+i*.5,.05,.4) for i in range(4)];[put(sfx,bp(no(.16),300,1300)*np.exp(-tt(.16)*22),a,.13,-.3) for a in(81.05,81.3)];vento(82.55,2,.05)
vento(84.6,2,.09,700);fogo(86.35,6.4,.12);agua(86.5,3.9,.06);imp(86.42,.32,42);[put(sfx,hp(no(.12),900)*np.exp(-tt(.12)*30),a,.16,p) for a,p in((87.3,-.4),(88.9,.4),(90,-.2))];whoosh(90.45);arara(90.8,.06,.4);arara(91.7,.06,-.4);[passo(90.6+i*.13,.13,85) for i in range(16)]
# Bonito
passaro(93.3,3000,4,.05,-.3);passaro(94.6,3500,3,.045,.4);[passo(93.0+i*.41,.08) for i in range(3)];arara(95.3,.03,.5);whoosh(97.12)
put(sfx,lp(no(.9),900)*np.exp(-tt(.9)*4),97.15,.2);x=lp(no(4),420)*env(int(4*SR),.3,.3);put(sfx,x,97.12,.13);[plop(97.4+i*.29,.075,420+rs.rand()*300) for i in range(13)]
[ (put(sfx,np.sin(2*np.pi*1500*tt(.5))*np.exp(-tt(.5)*16),101.3+i*.36,.08*(.9**i),.4*(-1)**i)) for i in range(3)];vento(101.12,1.2,.04,300);x=no(1.25);put(sfx,(lp(x,2600)+hp(x,2500)*.3)*env(len(x),.15,.3),102.2,.13);plop(102.6,.12)
motor(103.4,3,44,.05,-.8,-.3);whoosh(106.42);motor(106.5,2,46,.08,-.4,.2);whoosh(108.5);arara(109.0,.05);agua(108.5,1.8,.04);whoosh(110.25);vento(110.2,1.5,.06,500)
passaro(112.6,2900,3,.04);whoosh(112.75,.3,.06);whoosh(115.36);pop(115.5,400);[pop(116.0+i*.476,560+60*(i%3),.045) for i in range(7)];pop(118.85,380);put(sfx,hp(no(.03),2000)*np.exp(-tt(.03)*150),119.56,.3);[put(sfx,np.sin(2*np.pi*F(m)*tt(.9))*np.exp(-tt(.9)*6),119.68+i*.07,.06,.3*(-1)**i) for i,m in enumerate([86,90,93,98])]
# ---- reverberação + mix
ir=no(1.7)*np.exp(-tt(1.7)*3.6);ir=lp(hp(ir,250),5200);ir/=np.sqrt((ir**2).sum());ir2=np.roll(ir,331)
rev=lambda b,w:b+w*np.stack([fftconvolve(b[:,0],ir)[:N],fftconvolve(b[:,1],ir2)[:N]],1)
mus=rev(mus,.24);sfx=rev(sfx,.1)
raw=subprocess.run(['ffmpeg','-loglevel','error','-i','voz.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout
v=np.frombuffer(raw,np.float32).astype(float);v=np.pad(v,(0,max(0,N-len(v))))[:N]
e=np.sqrt(np.maximum(lp(v**2,6,1),0));du=np.clip(e/.05,0,1);du=lfilter([1-np.exp(-1/(.12*SR))],[1,-np.exp(-1/(.12*SR))],du)
rmsv=np.sqrt((v[np.abs(v)>.01]**2).mean());mus/=np.sqrt((mus**2).mean());sfx/=np.abs(sfx).max()
T=np.arange(N)/SR;dyn=np.interp(T,[0,4,41.5,42,45.4,46,62,64,84,86.5,92,93,97,111,119,121],[1.1,1,1,1.3,1.3,.95,.95,.8,.85,1.05,1.35,1.2,1.05,1.05,1.15,1.1])
fade=np.interp(T,[0,.05,120.3,120.98],[0,1,1,0])
m=mus*(rmsv*.30*dyn*(1-.42*du)*fade)[:,None];s=sfx*((rmsv*3.2)*(1-.3*du)*fade)[:,None]
mix=v[:,None]+m+s
vv=du>.6;db=lambda a:20*np.log10(np.sqrt((a**2).mean()));print('voz-música dB',db(v[vv])-db(m[vv]),'voz-sfx',db(v[vv])-db(s[vv]),'pico',np.abs(mix).max())
import wave
def wr(p,x):
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
wr('trilha.wav',mus/np.abs(mus).max()*.7);wr('efeitos.wav',sfx*.9);wr('mix_bruto.wav',mix/max(1,np.abs(mix).max()/.98))
