# Trilha original e efeitos sintetizados (numpy) + mix com ducking. A narração não é alterada (só ganho fixo).
import numpy as np, subprocess, os, sys
D=os.path.dirname(os.path.abspath(__file__)); SR=48000; DUR=2858/30; N=int(DUR*SR)+SR
R=np.random.default_rng(7); mus=np.zeros((N,2)); fx=np.zeros((N,2)); amb=np.zeros((N,2)); C={}
def put(b,t,s,v=1,p=0):
    i=int(t*SR)
    if i<0: s=s[-i:]; i=0
    s=s[:max(0,N-i)]; b[i:i+len(s),0]+=s*v*np.sqrt((1-p)/2)*1.2; b[i:i+len(s),1]+=s*v*np.sqrt((1+p)/2)*1.2
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo,hi):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/np.sqrt(1+(np.maximum(lo,1)/np.maximum(f,1))**4)/np.sqrt(1+(f/hi)**4); return np.fft.irfft(X,len(x))
noise=lambda d,lo,hi:(lambda y:y/(np.abs(y).max()+1e-9))(filt(R.standard_normal(int(d*SR)),lo,hi))
hz=lambda m:440*2**((m-69)/12)
def env(n,a,r): e=np.ones(n);a=min(int(a*SR),n//2);r=min(int(r*SR),n//2);e[:a]=np.linspace(0,1,a);e[n-r:]*=np.linspace(1,0,r)**1.5;return e
def note(ins,m,d):
    k=(ins,m,round(d,3))
    if k in C:return C[k]
    f=hz(m)
    if ins=='piano': t=T(d+1.0); s=sum(np.sin(2*np.pi*f*h*(1+.0004*h*h)*t)*np.exp(-t*(1.6+.9*h))/h**1.25 for h in range(1,9)); s*=env(len(t),.004,.3)
    elif ins=='pizz': t=T(.55); s=sum(np.sin(2*np.pi*f*h*t)*np.exp(-t*(7+3.2*h))/h for h in range(1,8)); s*=env(len(t),.002,.1)
    elif ins=='bell': t=T(1.8); s=np.sin(2*np.pi*f*t)*np.exp(-t*2.4)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*4.5)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*8); s*=env(len(t),.002,.2)
    elif ins=='pad':
        t=T(d+.5); s=0
        for q in(-.06,0,.07):
            for h in range(1,7): s=s+np.sin(2*np.pi*f*2**(q/12)*h*t+h*q*40)/h**1.7
        s=s/3*env(len(t),.35,.6)
    elif ins=='cordas':
        t=T(d+.1); vib=1+.004*np.sin(2*np.pi*5.4*t)*np.minimum(1,t*3); ph=2*np.pi*f*np.cumsum(vib)/SR; s=sum(np.sin(ph*h)/h**1.15 for h in range(1,11))*.7*env(len(t),.05,.1)
    elif ins=='metal': t=T(d+.08); a=np.minimum(1,t*16); s=sum(np.sin(2*np.pi*f*h*t)/h**(1.9-.9*a) for h in range(1,10))*.6*env(len(t),.025,.1)
    elif ins=='baixo': t=T(d+.05); s=(np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)+.22*np.sin(6*np.pi*f*t))*np.exp(-t*1.4)*env(len(t),.006,.08)
    C[k]=s; return s
def kick(): t=T(.32); return np.sin(2*np.pi*(46*t+30*(1-np.exp(-t*24))/8))*np.exp(-t*11)
def snare(d=.16): n=noise(d,900,9000); t=T(d); return n*np.exp(-t*24)*.8+np.sin(2*np.pi*190*t)*np.exp(-t*34)*.6
def hat(): t=T(.05); return noise(.05,6500,16000)*np.exp(-t*90)
def tom(f=70): t=T(.7); return np.sin(2*np.pi*(f*t+f*.25*(1-np.exp(-t*12))))*np.exp(-t*5.5)+.15*noise(.7,80,900)*np.exp(-t*20)
KK,SN,HH,TM=kick(),snare(),hat(),tom()
m=lambda *a:a
# (início, fim, bpm, acordes [baixo, notas], estilo, volume)
Am=(45,(57,60,64));F=(41,(57,60,65));Cc=(48,(60,64,67));Gg=(43,(59,62,67));Dm=(50,(57,62,65));E7=(40,(56,59,62));Em=(40,(59,64,67));A_=(45,(57,61,64));Dd=(50,(57,62,66));Bm=(47,(59,62,66));Eb=(39,(58,63,67));Cm=(36,(60,63,67));Ab=(44,(60,63,68));Bb=(46,(58,62,65))
S=[(0,7.0,112,[Am,Dm,E7,Am],'misterio',.9),(7.0,11.05,118,[Cc,F,Gg,Cc],'luxo',.9),(11.05,15.2,84,[Cm,Ab,Cm,Gg],'pesado',1),(15.2,18.9,80,[F,Cc,Dm,Bb],'ternura',.9),(18.9,22.08,80,[Am,E7],'sombrio',1),(22.08,25.05,132,[Cc,Gg,Cc,F,Gg,Cc],'comico',.9),(25.05,29.35,88,[F,Cc,Dm,Bb],'sonho',.95),(29.35,36.8,76,[Dm,Bb,F,Cc,Dm],'noite',.95),(36.8,42.05,104,[Dm,Bb,F,Cc],'jornada',.95),(42.05,45.85,126,[Cc,F,Gg,Cc],'desfile',.85),(46.4,52.0,120,[Cm,Cm,Ab,Cm],'tensao',1),(52.0,57.5,138,[Am,F,Dm,E7],'acao',.95),(57.6,59.4,80,[Dm],'espera',.8),(59.4,61.75,112,[Cc,F],'vitoria',.95),(61.75,65.55,84,[F,Cc,Dm],'ternura',.9),(65.55,67.95,84,[Dm,Am],'triste',.95),(67.95,69.6,96,[Gg,Gg],'marcha',.8),(69.67,72.35,116,[Cc,Gg,F],'vitoria',1),(72.35,79.2,100,[F,Cc,Gg,Am,F,Gg],'emocao',1),(79.2,84.35,116,[Cc,Gg,Am,F],'vitoria',.95),(84.35,88.08,140,[Am,Dm,E7,Am,E7],'roleta',.9),(89.65,95.24,118,[Cc,Am,F,Gg,Cc],'final',.95)]
for a,b,bpm,ch,st,v in S:
    bt=60/bpm; n=int(np.ceil((b-a)/bt)); per=max(2,int(np.ceil(n/len(ch))))
    sec=np.zeros_like(mus); P=lambda ins,mm,t,d,vv,p=0: put(sec,t,note(ins,mm,d),vv,p) if t<b-.03 else None
    X=lambda s,t,vv,p=0: put(sec,t,s,vv,p) if t<b-.03 else None
    for i in range(n):
        t=a+i*bt; r,c=ch[min(i//per,len(ch)-1)]; fst=i%per==0; bar=per*bt
        if st in('misterio','comico','roleta'):
            P('pizz',r,t,.3,.42); [P('pizz',x,t+bt/2,.3,.18,(j-1)*.4) for j,x in enumerate(c)]
            mel=[c[2]+12,c[1]+12,c[0]+12,c[1]+12]; P('pizz',mel[i%4]+(1 if st=='misterio' and i%8==7 else 0),t,.3,.2,.3); 
            if st!='misterio': P('pizz',mel[(i+1)%4],t+bt/2,.3,.16,-.3); X(HH,t+bt/2,.12)
            if st=='roleta': X(KK,t,.45); X(HH,t,.1); X(SN,t+bt/2,.13)
            if fst and st=='misterio': [P('pad',x-12,t,bar,.05) for x in c]
        if st=='luxo':
            [P('bell',c[j%3]+12*(1+j//3),t+j*bt/4,.4,.09,(j-1.5)*.4) for j in range(4)]; P('baixo',r,t,bt,.3); X(SN,t+bt/2,.08); 
            if fst: [P('cordas',x,t,bar,.05,(x%3-1)*.5) for x in c]
        if st in('pesado','sombrio'):
            X(TM,t,.75 if i%2==0 else .4); X(noise(.18,1800,7000)*np.exp(-T(.18)*22),t+bt/2,.12,.4)
            if fst: [P('cordas',x-12,t,bar,.11,(x%3-1)*.4) for x in c]; P('metal',r,t,bar,.16)
        if st in('ternura','triste','noite','sonho','emocao'):
            q=[c[0],c[1],c[2],c[1]+12]; [P('piano',q[(i*2+j)%4]+(12 if st=='sonho' else 0),t+j*bt/2,bt,.17,.2) for j in(0,1)]
            if i%2==0: P('piano',r,t,bt*2,.24,-.2)
            if fst: [P('pad',x,t,bar,.05,(x%3-1)*.5) for x in c]
            if st=='sonho': P('bell',c[(i*2)%3]+24,t+bt/2,.5,.07,.5)
            if st=='emocao':
                if fst:[P('cordas',x+(12 if a+i*bt>75.5 else 0),t,bar,.08,(x%3-1)*.5) for x in c]
                if t>75.8: X(KK,t,.5); X(SN,t+bt/2,.12); P('metal',c[(i*2)%3]+12,t,bt,.06)
        if st=='jornada':
            P('baixo',r,t,bt,.32); [P('pizz',c[j%3]+12*(j//3),t+j*bt/4,.2,.17,(j-1.5)*.4) for j in range(4)]; X(KK,t,.4); X(HH,t+bt/2,.12)
            if fst: [P('cordas',x+12,t,bar,.05,(x%3-1)*.5) for x in c]
        if st in('desfile','marcha'):
            P('metal',r,t,bt*.4,.24); [P('metal',x,t+bt/2,bt*.3,.08) for x in c]; X(SN,t,.24); X(SN,t+bt/2,.13); X(SN,t+bt*.75,.13); X(KK,t,.5)
            if st=='desfile': P('metal',[c[2]+12,c[2]+12,c[1]+12,c[0]+12][i%4],t,bt*.7,.15,.2); P('bell',c[2]+24,t+bt/2,.2,.05)
        if st=='tensao':
            for j in range(4): P('cordas',(c[0]-12 if j%2==0 else c[0]-11),t+j*bt/4,bt/5,.13,(j%2-.5)*.6)
            X(TM,t,.6 if i%2==0 else .25)
            if fst:[P('cordas',x+12,t,bar,.05) for x in c]
        if st=='acao':
            for j in range(4): P('cordas',[c[0],c[1],c[2],c[1]][j],t+j*bt/4,bt/5,.13,(j-1.5)*.3)
            P('baixo',r,t,bt*.5,.3);P('baixo',r,t+bt/2,bt*.4,.22); X(KK,t,.6); X(SN,t+bt/2,.2); X(HH,t+bt/4,.1);X(HH,t+bt*.75,.1)
            if fst:[P('metal',x,t,bt*1.6,.09) for x in c]
        if st=='espera' and fst: [P('cordas',x+12,t,b-t,.06) for x in c]
        if st in('vitoria','final'):
            X(KK,t,.6); X(SN,t+bt/2,.22); X(HH,t+bt/4,.09); X(HH,t+bt*.75,.09); P('baixo',r,t,bt*.8,.32); [P('piano',x+12,t+(j%2)*bt/2,bt/2,.1,(j-1)*.4) for j,x in enumerate(c)]
            P('bell' if st=='final' else 'metal',[c[0],c[1],c[2],c[1]][i%4]+12,t,bt*.8,.1,.3)
            if fst:[P('cordas',x+12,t,bar,.07,(x%3-1)*.5) for x in c]
    t=np.arange(N)/SR; g=np.clip((t-a+.03)/.05,0,1)*np.clip((b+.28-t)/.35,0,1); mus+=sec*g[:,None]*v
for j,x in enumerate((60,64,67,72,76)): put(mus,94.75+j*.035,note('bell',x,1),.16)
# reverberação simples
ir=np.stack([noise(1.1,200,6000)*np.exp(-T(1.1)*5.5) for _ in(0,1)],1); L=1<<int(np.ceil(np.log2(N+len(ir))))
for c_ in(0,1): mus[:,c_]+=.035*np.fft.irfft(np.fft.rfft(mus[:,c_],L)*np.fft.rfft(ir[:,c_],L),L)[:N]
# ---------- efeitos ----------
def dec(s,k): return s*np.exp(-T(len(s)/SR+1e-6)[:len(s)]*k)
def swe(f0,f1,d,k=0): t=T(d); f=f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)*env(len(t),.004,.03)
def whoosh(d=.45): n=len(T(d)); w=np.hanning(n)**1.5; return (noise(d,300,1500)*w+noise(d,1500,6000)*w**3*.7)
def pop(): return swe(380,980,.09,14)
def thud(): return dec(noise(.35,40,300),12)*.8+swe(130,45,.35,9)
def passo(hard=1): return dec(noise(.09,150,2200),48)*.7+swe(120,70,.09,30)*.5
def pag(): d=.28;return noise(d,2500,9000)*np.hanning(len(T(d)))**2*(1+.6*np.sin(2*np.pi*38*T(d)))
def choro(d=.9,f=430): t=T(d); ff=f*(1+.22*np.sin(np.pi*t/d))*(1+.02*np.sin(2*np.pi*7*t)); ph=2*np.pi*np.cumsum(ff)/SR; s=sum(np.sin(ph*h)*w for h,w in((1,.5),(2,1),(3,.9),(4,.5),(5,.3),(6,.15))); return s/2.6*np.sin(np.pi*t/d)**.6
def balb(f=520): return np.concatenate([choro(.16,f),np.zeros(1500),choro(.2,f*1.15)])
def latido(f=230): t=T(.17); ff=f*(1+1.1*np.exp(-((t-.05)/.035)**2)); ph=2*np.pi*np.cumsum(ff)/SR; return (sum(np.sin(ph*h)/h**.7 for h in range(1,9))*.35+noise(.17,500,3000)*.3)*np.sin(np.pi*t/.17)
def miau(): t=T(.6); ff=560*(1+.5*np.sin(np.pi*t/.6)); ph=2*np.pi*np.cumsum(ff)/SR; return sum(np.sin(ph*h)*w for h,w in((1,.7),(2,1),(3,.6),(4,.3)))/2.4*np.sin(np.pi*t/.6)
def passaro(): s=np.zeros(int(.6*SR)); 
def ave(b0): 
    o=[]; 
    for i in range(R.integers(2,5)): f=R.uniform(2600,4200); o+=[swe(f,f*R.uniform(.75,1.35),R.uniform(.05,.11)),np.zeros(int(R.uniform(.03,.08)*SR))]
    return np.concatenate(o)
def motor(d,f=48): t=T(d); return (sum(np.sin(2*np.pi*f*h*t+np.sin(2*np.pi*3*t)*.4)/h for h in range(1,9))*.35+noise(d,60,500)*.35)*env(len(t),.4,.5)
def sirene(d): t=T(d); f=np.where((t*1.6)%1<.5,620,830); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),.2,.3)*.6
def vozes(d,n=26,lo=110,hi=260,ale=0): # burburinho/ovação por formantes
    s=np.zeros(int(d*SR))
    for _ in range(n):
        f=R.uniform(lo,hi); p=0
        while p<d-.15:
            l=R.uniform(.12,.4) if not ale else R.uniform(.5,1.4); t=T(min(l,d-p)); ff=f*(1+(.35 if ale else .12)*np.sin(np.pi*t/l+R.uniform(0,1))); ph=2*np.pi*np.cumsum(ff)/SR+R.uniform(0,6); F1=R.uniform(400,850); F2=R.uniform(1000,2200); x=sum(np.sin(ph*h)*(1/(1+((f*h-F1)/140)**2)+.5/(1+((f*h-F2)/220)**2)) for h in range(1,15)); i=int(p*SR); s[i:i+len(t)]+=x*np.sin(np.pi*np.arange(len(t))/len(t)); p+=l*R.uniform(.7,1.4)
    return s/np.abs(s).max()
def palmas(d,n=60):
    s=np.zeros(int(d*SR)+4000); c=[dec(noise(.03,900,1500+R.uniform(0,3000)),120) for _ in range(12)]
    for i in(R.uniform(0,d,int(d*n))*SR).astype(int): q=c[R.integers(12)]; s[i:i+len(q)]+=q*R.uniform(.3,1)
    return s/np.abs(s).max()
def susto(): return vozes(.9,16,180,330,1)*env(int(.9*SR),.03,.7)*.8+noise(.9,1200,5000)[:int(.9*SR)]*np.exp(-T(.9)*6)*.25
def tick(): return dec(noise(.02,2500,8000),200)
def carimbo(): x=thud(); y=dec(noise(.2,1200,6000),30)*.6; x[:len(y)]+=y; return x
def metal(f=1800): t=T(.5); return sum(np.sin(2*np.pi*f*q*t)*np.exp(-t*(9+3*i)) for i,q in enumerate((1,1.47,2.09,2.56,3.3)))/4
def rasgo(): d=.5; n=len(T(d)); g=(R.random(n//220+1)>.35).repeat(220)[:n]; return noise(d,1200,9000)*(.35+.65*g)*env(n,.02,.12)
def ding(): return note('bell',84,1)*.6+np.pad(note('bell',88,1),(0,0))*.4
def vento(d): t=T(d); return noise(d,120,700)*(.6+.4*np.sin(2*np.pi*.35*t))*env(len(t),.4,.4)
def grilos(d): t=T(d); return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t)>0)*(np.sin(2*np.pi*1.7*t)>.1)*env(len(t),.4,.4)
def cidade(d): t=T(d); return (noise(d,50,450)*.9+noise(d,450,1800)*.12)*env(len(t),.3,.3)
f=lambda t,s,v=1,p=0: put(fx,t,s,v,p)
A=lambda t,s,v=1,p=0: put(amb,t,s,v,p)
cen=[4.1,7,11.05,15.2,22.08,25.05,29.35,34,36.8,42.05,47.5,51.95,55.5,61.75,67.95,72.35,75.9,79.2,84.35,89.65]
for t in cen: f(t-.08,whoosh(.42),.17)
# 1 maternidade
A(0,noise(4.2,80,500)*env(int(4.2*SR),.05,.3),.05); 
for q in(.42,1.5,2.58,3.6): f(q-.13,swe(900,260,.13),.1); f(q,carimbo(),.55); f(q+.12,dec(noise(.4,3000,9000),9),.09); f(q+.28,motor(.55,70),.1)
f(.0,swe(300,1200,.4),.05); f(.75,choro(.7,440),.12,.3); f(2.0,choro(.8,480),.12,.4); f(3.75,choro(.55,520),.12)
# 2 cancela
A(4.1,cidade(2.9),.12); A(4.1,vento(2.9),.06)
[f(4.1+i*.32,passo(),.16) for i in range(4)]; f(4.1+.98,metal(700),.2,.4); f(5.08,thud(),.4); f(5.1,swe(520,260,.25),.1)
# 3 ricos
[A(7.1+R.uniform(0,3.6),ave(0),.05,R.uniform(-.8,.8)) for _ in range(6)]; f(7.0,motor(2.6,62),.13,-.2); 
for q in(.95,2.0,2.85): f(7+q-.1,pop(),.2); f(7+q,ding(),.18)
# 4 pesados
A(11.05,cidade(4.2),.14); A(11.05,vento(4.2),.1); A(11.05,motor(4.2,38),.07,.5)
q=11.05+.92*.7
while q<15.1: 
    if q>11.5: f(q,metal(1500),.2); f(q,dec(noise(.2,200,2500),18),.3)
    q+=.92
[f(11.1+i*.3,passo(),.1,.3*(-1)**i) for i in range(13)]
# 5/6 casa
A(15.2,noise(6.9,60,300),.03); f(15.6,balb(560),.09); f(16.5,miau(),.07,-.6); f(17.5,passo(),.3); f(17.75,passo(),.3); f(18.0,passo(),.3); f(18.2,pag(),.3); f(19.05,carimbo(),.8); f(19.3,susto(),.12); f(19.7,choro(.9,450),.15,-.4); f(20.9,choro(1.0,470),.13,-.4)
# 7 bebê
[A(22.1+R.uniform(0,2.7),ave(0),.05,R.uniform(-.8,.8)) for _ in range(5)]; A(22.08,cidade(3),.08); f(22.5,balb(600),.13); [f(22.2+i*.2,dec(noise(.05,300,1500),70),.1) for i in range(14)]; f(23.3,latido(),.13,-.6); f(23.55,latido(),.13,-.6); f(23.6,pop(),.25); f(24.2,balb(640),.13)
# 8 sonho
A(25.05,cidade(4.4),.07); f(26.55,swe(500,1400,.35),.1); [f(26.6+j*.07,note('bell',72+x,1),.07,(j%3-1)*.5) for j,x in enumerate((0,4,7,12,16,19,24))]; [A(25.3+R.uniform(0,3.5),ave(0),.04,.6) for _ in range(3)]
# 9 noite
A(29.35,grilos(4.8),.022,.3); A(29.35,vento(4.8),.05); f(29.5,passo(),.2); f(29.7,passo(),.2); f(29.75,metal(420),.16,.3); f(30.9,pag(),.2); f(31.3,ding(),.13); [f(31.75+i*.3,dec(noise(.12,200,2500),28),.3,.4) for i in range(6)]; f(33.3,miau(),.1,.7)
# 10 quarto
A(34,grilos(2.9),.014,-.4); [f(34.05+i*1.82,pag(),.25) for i in range(2)]; [f(35.0+i*.3,passo(),.16,-.8+i*.2) for i in range(4)]; f(34.95,swe(120,90,.6),.06)
# 11 anos
A(36.8,cidade(5.3),.13); [f(36.85+i*.31,passo(),.17) for i in range(17)]; [f(36.9+i*.328,pag(),.13,.6) for i in range(14)]; f(37.75,whoosh(.8),.2); A(39.4,noise(2.0,900,9000)*env(int(2*SR),.4,.5),.13); f(39.9,dec(noise(1.8,35,220),2.2),.35); A(36.8,noise(5.2,300,900)*.5,.03)
# 12-13 desfile e queda
A(42.05,vozes(3.9,24),.13); A(42.05,palmas(3.9,40),.07); f(42.2,motor(2.6,55),.07); f(45.35,susto(),.1); f(45.8,swe(700,140,.5),.13); f(46.32,thud(),.9); f(46.35,susto(),.3); f(46.4,dec(noise(.6,60,500),7),.3)
# 14 desespero
A(47.5,vozes(4.5,30,130,330),.17); [f(47.55+i*.17,passo(),.17,.6*np.sin(i)) for i in range(25)]; A(48.2,sirene(3.6),.035,.7); f(49.85,pop(),.2); f(50.1,swe(330,200,.3)+swe(247,150,.3),.12); [f(47.6+i*.62,swe(62,45,.14,12),.5) for i in range(7)]
# 15-16 decisão e corrida
A(51.95,vozes(3.5,26),.12); f(52.45,metal(500),.13); f(52.5,motor(.7,60),.08); f(52.85,whoosh(.5),.25); [f(52.95+i*.165,passo(),.27) for i in range(15)]; [f(54+i*.33,whoosh(.35),.14,(-1)**i*.7) for i in range(5)]; f(54.2,susto(),.1)
# 17 primeiros socorros (batidas nas compressões)
[f(55.5+(i+.25)/1.85,thud(),.3) for i in range(4)]; [f(55.6+i*.38,np.sin(2*np.pi*1000*T(.07))*env(int(.07*SR),.005,.02),.05) for i in range(6)]; A(55.5,vozes(2,14),.06)
# 18
f(58.05,susto(),.22); f(59.35,dec(noise(.35,300,3000),9)*.8,.2); f(59.75,ding(),.2); f(60.15,whoosh(.4),.15); A(60.35,vozes(1.7,34,170,380,1),.2); A(60.35,palmas(1.6,110),.2)
# 19
A(61.75,noise(6.2,60,300),.025); [f(61.8+i,tick(),.09,.5) for i in range(7)]; [f(q,pop(),.22,p) for q,p in((63.4,-.5),(63.9,0),(64.4,.5))]; f(65.5,swe(520,150,1.0),.09); A(65.5,vento(2.3),.13)
# 20
A(67.95,vozes(1.8,18),.07); f(69.67,rasgo(),.55); f(69.72,thud(),.4); A(69.8,vozes(2.8,36,170,380,1),.21); A(69.8,palmas(2.7,120),.19)
# 21-22
A(72.35,palmas(3.6,90),.13); A(74.7,vozes(1.3,28,170,380,1),.14); f(74.8,whoosh(.5),.25); A(75.9,cidade(3.3),.07); f(76.72,metal(2600)*.7,.25); f(76.75,tick(),.6); f(77.02,ding(),.22); A(76.8,vozes(2.5,34,170,380,1),.17); A(76.8,palmas(2.4,110),.16); [A(76+R.uniform(0,3),ave(0),.04,.6) for _ in range(4)]
# 23
[f(79.5+i*.2,pop(),.17,(-1)**i*.4) for i in range(5)]
for q,p in((81.25,-.6),(81.8,-.2),(82.25,.3),(82.7,.6)): f(q-.05,dec(noise(.3,800,6000),12),.2,p); f(q,ding(),.17,p)
A(82.8,vozes(1.6,30,170,380,1),.13); [A(79.3+R.uniform(0,4.5),ave(0),.05,R.uniform(-.8,.8)) for _ in range(7)]
# 24 roleta
f(85.25,metal(600),.2,.6); p0=0
for k in np.arange(85.45,88.1,.004):
    u=(k-85.45)/2.65; p=(1-(1-u)**2.4)*27
    if int(p)!=p0: p0=int(p); f(k,tick(),.4); 
[f(85.9+i*.235,dec(noise(.12,600,4000),26),.13) for i in range(9)]
f(88.1,thud(),.5); [f(88.15+i*.26,note('metal',m_,.22 if i<3 else .7),.2) for i,m_ in enumerate((58,57,56,55))]; [f(88.4+i*.5,swe(220,260,.4)*(noise(.4,100,900)[:int(.4*SR)]),.12) for i in range(2)]
# 25
A(89.65,cidade(3),.05); [f(89.7+i*.1,pop(),.17,(-.6,.6,.2)[i]) for i in range(3)]; f(90.65,pop(),.25,-.5); [f(90.95+i*.36,pop(),.1,-.6) for i in range(5)]; f(91.65,pop(),.25,.5); f(92.05,tick(),1,.5); f(92.08,ding(),.25,.5); f(92.45,whoosh(.5),.2); f(92.6,ding(),.2,-.5); f(93.0,ding(),.2,.5); f(94.55,vozes(.6,16,200,380,1),.12)
# ---------- mix ----------
def ler(p): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
v=ler(D+'/narracao.mp3'); vz=np.zeros(N); vz[:len(v)]=v[:N]
rms=np.sqrt(np.convolve(vz**2,np.ones(2400)/2400,'same')); vl=np.sqrt(np.mean(vz[rms>.02]**2)); e=np.clip(rms/(vl*.5),0,1); k=np.ones(9600)/9600; e=np.convolve(e,k,'same')
rm=lambda x:np.sqrt(np.mean(x[np.abs(x).sum(1)>1e-4]**2))
# nivela a música em janelas longas para que nenhuma seção salte
w=SR*3; mr=np.sqrt(np.convolve((mus**2).mean(1),np.ones(w)/w,'same'))+1e-4; mus*=(np.median(mr)/mr)[:,None]**.6
mus*=vl*.30/rm(mus)
duck=(1-.42*e)[:,None]; fx*=vl*1.5; amb*=vl*1.35
bed=mus*duck+fx*(1-.25*e)[:,None]+amb*(1-.3*e)[:,None]; bed=np.tanh(bed/(vl*4))*(vl*4)
out=bed+vz[:,None]; n=int(round(DUR*SR)); out=out[:n]; out[-int(.35*SR):]*=1; fd=int(.12*SR); out[-fd:]*=np.linspace(1,0,fd)[:,None]
print('voz/fundo durante fala (dB):',round(20*np.log10(vl/np.sqrt(np.mean(bed[:n][rms[:n]>.02]**2))),1))
raw=(out/max(1,np.abs(out).max()/.95)).astype(np.float32).tobytes()
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_f32le',D+'/mix_bruto.wav'],input=raw)
r=subprocess.run(['ffmpeg','-i',D+'/mix_bruto.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; I=float(r.split('I:')[-1].split('LUFS')[0]); g=-14-I
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',D+'/mix_bruto.wav','-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.80:level=0:attack=2:release=60,aresample=48000','-c:a','pcm_s24le',D+'/mix.wav'])
print('LUFS bruto',I,'ganho',round(g,1))
