# legendas palavra a palavra: transcrição + ajuste às pausas reais do áudio. Uso: python3 legendar.py
import json,re,os,itertools
os.chdir(os.path.dirname(os.path.abspath(__file__)))
P=[float(l.split()[1]) for l in open('pausas.txt')];PA=[p for p in zip(P[0::2],P[1::2])]
W=[[w['word'].strip(),w['start'],w['end']] for g in json.load(open('transcricao.json'))['segments'] for w in g['words']]
aj=0
for i,w in enumerate(W):
    for a,b in PA:
        if b-a>.2 and a-.12<=w[1]<b-.03 and b<w[2]+.02: aj+=1; w[1]=round(b-.02,2)
        if a-.02<w[2] and w[1]<a<w[2]<=b+.05: w[2]=round(a+.02,2)
ant=json.loads(re.search(r'=(.*);',open('../cenas/legendas_dados.js').read(),re.S)[1]);norm=lambda w:re.sub(r'[^\wà-ú]','',w.lower())
cor={norm(w['w']):w['c'] for o in ant for l in o['l'] for w in l if 'c' in w}
Q={'mate','indígenas','vegetação','sobá','contrabando','comércio','parte118','gado','urbanos'}
fr=[];cur=[]
for w in W:
    cur.append(w)
    if w[0][-1] in ',.?!' or norm(w[0]) in Q or (norm(w[0])=='parte' and w[1]>110): fr.append(cur);cur=[]
LIG=set('a o e de da do dos das no na em um uma pelas pela pelos pelo por com que as os à ou você para se mais'.split())
T=lambda q:' '.join(w[0] for w in q);bl=[]
for f in fr:
    k=max(1,-(-len(T(f))//25));best=None
    for kk in(k,k+1):
        for cuts in itertools.combinations(range(1,len(f)),kk-1):
            p=[f[a:b] for a,b in zip((0,)+cuts,cuts+(len(f),))];L=[len(T(q)) for q in p]
            co=sum(max(0,x-27)*20+(x-20)**2*.1 for x in L)+sum(14 for q in p[:-1] if norm(q[-1][0]) in LIG)+sum(12 for x in L if x<7)+kk*4
            if best is None or co<best[0]: best=(co,p)
    bl+=best[1]
out=[]
for i,q in enumerate(bl):
    ws=[{'w':w[0].upper(),'a':w[1],**({'c':cor[norm(w[0])]} if norm(w[0]) in cor else {})} for w in q];l=[ws];t=' '.join(w['w'] for w in ws)
    if len(t)>17 and len(ws)>1:
        c=min(range(1,len(ws)),key=lambda c:abs(len(' '.join(w['w'] for w in ws[:c]))-len(' '.join(w['w'] for w in ws[c:])))+(5 if norm(ws[c-1]['w']) in LIG else 0));l=[ws[:c],ws[c:]]
    nx=bl[i+1][0][1] if i+1<len(bl) else 121
    out.append({'a':q[0][1],'b':round(min(nx-.03,q[-1][2]+.28),2),'l':l})
open('../cenas/legendas_dados.js','w').write('window.LEG='+json.dumps(out,ensure_ascii=False)+';')
def f(t): m=round(t*1000);return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
open('legendas.srt','w').write('\n'.join(f"{i+1}\n{f(o['a'])} --> {f(o['b'])}\n"+'\n'.join(' '.join(w['w'] for w in l) for l in o['l'])+'\n' for i,o in enumerate(out)))
assert [w['w'] for o in out for l in o['l'] for w in l]==[w[0].upper() for w in W]
print('ajustadas',aj,'blocos',len(out),[' '.join(w['w'] for l in o['l'] for w in l) for o in out if 33<o['a']<35 or 50<o['a']<53 or 59<o['a']<69 or 78<o['a']<82 or o['a']>117])
