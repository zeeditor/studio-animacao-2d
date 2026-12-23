import json,re,subprocess
W=[w for s in json.load(open('audio/tr.json'))['segments'] for w in s['words'] if w['start']<123.5]
# corrige inícios que o reconhecedor colocou dentro de um silêncio medido no áudio
o=subprocess.run(['ffmpeg','-hide_banner','-i','audio/narracao.mp3','-af','silencedetect=-38dB:d=0.18','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)];en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
w=[dict(t=x['word'].strip(),a=x['start'],b=x['end']) for x in W]
for x in w:
    for s,e in zip(st,en):
        if s-.05<=x['a']<e and e-x['a']<.7: x['a']=e-.02
for i,x in enumerate(w):
    if i+1<len(w): x['b']=min(max(x['b'],x['a']+.08),w[i+1]['a'])
YEL='nevar zero frios enorme rivalidade tradições chimarrão bombacha churrasco agrícola pecuária industrial vinhos carreteiro galeto cuca fortes impressionantes gramado canela cânions pampa contraste diversidade arquitetura culinária festas vida família estado segue comenta serra gaúcha'.split()
RED='perfeito violência roubos tráfico drogas desigualdade social extremos preocupação 2024 enchentes devastadoras desabrigadas destruindo casas estradas comércios desafios centenas milhares'.split()
COR={'grêmio':'#6cc4ff','internacional':'#ff5a55','italiana':'#6fe08f','alemã':'#ffd23f'}
def cor(t):
    k=re.sub(r'[^\wà-ú]','',t.lower())
    return COR.get(k) or ('#ff5a4d' if k in RED else '#ffd23f' if k in YEL else '#ffffff')
fraco='e de do da dos das em na no nas nos a o as os um uma com por para que se pela pelo pelos ser qual mais entre como não'.split()
def L(q): return len(' '.join(x['t'] for x in q))
# segmentação ótima: prefere terminar em vírgula/pausa, nunca em palavra fraca
n=len(w);C=[0]+[1e9]*n;P=[0]*(n+1)
for j in range(1,n+1):
    for i in range(max(0,j-8),j):
        q=w[i:j];l=L(q)
        if l>31 and j-i>1: continue
        if any(x['t'][-1] in '.?!' for x in q[:-1]): continue
        k=((l-20)/9)**2+1+7*sum(x['t'][-1]==',' for x in q[:-1])
        if l<8:k+=2
        e=q[-1]
        if e['t'][-1] not in '.,?!': k+=1.2+(6 if e['t'].lower() in fraco else 0)-min(1.5,(w[j]['a']-e['b'])*6 if j<n else 0)
        if C[i]+k<C[j]:C[j]=C[i]+k;P[j]=i
bl=[];j=n
while j: bl.insert(0,w[P[j]:j]);j=P[j]
out=[]
for i,q in enumerate(bl):
    # quebra em até 2 linhas equilibradas
    ts=[x['t'] for x in q];n=len(ts);br=n
    if L(q)>17: br=min(range(1,n),key=lambda k:abs(len(' '.join(ts[:k]))-len(' '.join(ts[k:])))+(3 if ts[k-1].lower() in fraco else 0))
    fim=q[-1]['b']+.22
    if i+1<len(bl): fim=min(fim,bl[i+1][0]['a'])
    out.append(dict(a=q[0]['a'],b=fim,br=br,w=[dict(t=x['t'].upper(),a=round(x['a'],3),cor=cor(x['t'])) for x in q]))
out[-1]['b']=min(out[-1]['b'],123.86)
json.dump(out,open('audio/legendas.json','w'),ensure_ascii=False,indent=0)
f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000)
open('out/legendas.srt','w').write('\n'.join(f"{i+1}\n{f(b['a'])} --> {f(b['b'])}\n{' '.join(x['t'] for x in q)}\n" for i,(b,q) in enumerate(zip(out,bl))))
print(len(out));print(' | '.join(' '.join(x['t'] for x in b['w'][:b['br']])+('/'+' '.join(x['t'] for x in b['w'][b['br']:]) if b['br']<len(b['w']) else '') for b in out))
assert ' '.join(x['t'] for b in out for x in b['w'])==' '.join(x['t'].upper() for x in w)
