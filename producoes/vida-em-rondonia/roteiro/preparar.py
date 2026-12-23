"""Gera cenas/dados.js: palavras alinhadas ao áudio, blocos de legenda e mapa (GeoJSON real simplificado)."""
import json,math,re,subprocess,sys,os
import numpy as np
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tr=json.load(open(D+"/audio/tr.json"))
err=subprocess.run(["ffmpeg","-hide_banner","-i",D+"/audio/narracao.mp3","-af","silencedetect=n=-38dB:d=0.2","-f","null","-"],capture_output=True,text=True).stderr
ends=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",err)]; starts=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",err)]
sil=list(zip(starts,ends))
W=[]
for s in tr["segments"]:
    for w in s["words"]: W.append([w["word"].strip(),w["start"],w["end"]])
# ajusta inícios/fins às pausas reais medidas no sinal
for w in W:
    for a,b in sil:
        if a-.12<=w[1]<b and w[2]>b: w[1]=b-.02
        if a<w[2]<=b+.1 and w[1]<a: w[2]=a+.04
sub={"estrada":"Estrada","ferro":"Ferro","Madeira":"Madeira"}
for i,w in enumerate(W):
    if w[0]=="estrada" and W[i+2][0]=="ferro": w[0]="Estrada"; W[i+2][0]="Ferro"
    if w[0]=="Mamoré,": W[i-1][0]="Madeira-Mamoré,"; W[i-1][2]=w[2]; w[0]=None
W=[w for w in W if w[0]]
# blocos: quebra em pontuação, máx. ~26 caracteres / 5 palavras
cl=[];cur=[]
for w in W:
    cur.append(w)
    nx=W[W.index(w)+1][0] if w is not W[-1] else ""
    if re.search(r"[,.?!]$",w[0]) or (w[0],nx) in {("tacacá","fariam"),("fumaça","durante"),("drogas","também"),("regiões","mais"),("afastadas","podem"),("saúde","e"),("contraste","entre"),("estado","você"),("parte","e"),("roubos","e"),("estado","localizado"),("terras","e"),("estado","formado")}: cl.append(cur);cur=[]
bl=[]
small={"a","o","e","as","os","de","da","do","em","um","no","na","com","por","que","à","às","ou","pela","pelo","para","sua","se"}
def ln(ws): return len(" ".join(x[0] for x in ws))
for ws in cl:
    n=max(1,math.ceil(ln(ws)/25),math.ceil(len(ws)/5))
    best=None
    from itertools import combinations
    for cuts in combinations(range(1,len(ws)),n-1):
        parts=[ws[i:j] for i,j in zip((0,)+cuts,cuts+(len(ws),))]
        cost=sum((ln(p)-ln(ws)/n)**2+(120 if p is not parts[-1] and p[-1][0].lower() in small else 0)+(400 if ln(p)>28 else 0) for p in parts)
        if best is None or cost<best[0]: best=(cost,parts)
    bl+=best[1]
HI={"rondônia":"y","rondônia,":"y","coração":"r","amazônia,":"g","florestas,":"g","gigantescos":"b","gado.":"y","porto":"y","velho,":"y","calor":"r","intenso,":"r","umidade":"b","fortes":"b","chuvas":"b","madeira-mamoré,":"y","ferrovia":"r","diabo,":"r","milhares":"r","mortes":"r","mistura":"y","culturas,":"y","migrantes":"y","pecuária,":"y","agricultura,":"g","café":"y","comércio.":"b","tambaqui":"y","assado,":"y","pirarucu,":"y","farinha":"y","mandioca":"y","tacacá":"y","perfeito.":"r","desmatamento,":"r","garimpo":"r","ilegal,":"r","conflitos":"r","queimadas":"r","fumaça":"r","seca.":"r","violência,":"r","roubos":"r","tráfico":"r","drogas":"r","precárias,":"r","saúde":"y","emprego.":"y","impressionantes,":"g","rio":"b","madeira,":"b","cachoeiras":"b","floresta":"g","amazônica.":"g","contraste":"y","agronegócio,":"y","riqueza":"g","natural":"g","desafios":"r","rondônia?":"y","comenta":"y","estado":"y","segue":"y","perder!":"r"}
out=[]
for i,b in enumerate(bl):
    fim=b[-1][2]+.12
    if i+1<len(bl): fim=min(fim,bl[i+1][0][1]) if bl[i+1][0][1]-b[-1][2]>.12 else bl[i+1][0][1]
    ac=HI
    out.append(dict(a=round(b[0][1],3),b=round(fim,3),w=[[x[0].upper(),round(x[1],3),(None if (x[0]=="Rio" and False) else ac.get(x[0].lower()))] for x in b]))
g=json.load(open(sys.argv[1])); M={}
def simp(p,eps):
    if len(p)<3: return p
    a,b=np.array(p[0]),np.array(p[-1]); q=np.array(p); d=b-a; n=np.hypot(*d)
    dist=np.abs(d[0]*(q[:,1]-a[1])-d[1]*(q[:,0]-a[0]))/n if n>1e-9 else np.hypot(*(q-a).T)
    k=int(dist.argmax())
    return simp(p[:k+1],eps)[:-1]+simp(p[k:],eps) if dist[k]>eps else [p[0],p[-1]]
sys.setrecursionlimit(9999)
for f in g["features"]:
    ge=f["geometry"]; ps=[ge["coordinates"]] if ge["type"]=="Polygon" else ge["coordinates"]
    r=max((p[0] for p in ps),key=len); r=[(x,-y*1.02) for x,y,*_ in r]
    M[f["properties"]["sigla"]]=[[round(x,3),round(y,3)] for x,y in simp(r,.02 if f["properties"]["sigla"]=="RO" else .07)]
amp=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",D+"/audio/narracao.mp3","-f","f32le","-ac","1","-ar","3000","-"],capture_output=True).stdout,np.float32)
env=[round(float(min(1,np.sqrt((amp[i:i+100]**2).mean())/.13)),2) for i in range(0,len(amp),100)]
open(D+"/cenas/dados.js","w").write("const LEG="+json.dumps(out,ensure_ascii=False)+";\nconst MAPA="+json.dumps(M)+";\nconst VOZ="+json.dumps(env)+";\n")
def ts(t): return f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t%1*1000):03}"
open(D+"/saida/vida-em-rondonia.srt","w").write("\n".join(f"{i+1}\n{ts(o['a'])} --> {ts(o['b'])}\n{' '.join(x[0] for x in b)}\n" for i,(o,b) in enumerate(zip(out,bl))))
for o in out: print(f"{o['a']:.2f}-{o['b']:.2f}"," ".join(w[0] for w in o["w"]),end=" | ")
print(len(out),{k:len(v) for k,v in M.items()}, M["RO"][:3])
