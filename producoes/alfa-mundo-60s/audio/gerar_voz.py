"""Gera a narração frase a frase, ajustando a taxa para caber na janela de 6 s, e monta voz.wav de 60 s."""
import sys,os,json,asyncio,subprocess
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..')); sys.path.insert(0,R+'/lib')
import tts
D=os.path.dirname(os.path.abspath(__file__)); F=[l.strip() for l in open(D+'/../roteiro/fala.txt') if l.strip()]
VOZ='pt-BR-AntonioNeural'; TOM='+14Hz'; INI=0.22; ALVO=5.45
todas=[]; frases=[]
for i,f in enumerate(F):
    taxa=0
    for _ in range(5):
        p=f'{D}/f/{i}'
        w=asyncio.run(tts.sintetizar(f,VOZ,f'{taxa:+d}%',TOM,p)); dur=w[-1]['fim']-w[0]['inicio']
        if dur<=ALVO+.05 or taxa>45: break
        taxa=int(round((1+taxa/100)*dur/ALVO*100-100))+1
    tts._anexar_pontuacao(w,f)
    off=i*6+INI-w[0]['inicio']
    for x in w: todas.append({'inicio':round(x['inicio']+off,3),'fim':round(x['fim']+off,3),'texto':x['texto'],'cena':i})
    frases.append(off); print(i,f'{taxa:+d}%',round(dur,2))
cmd=['ffmpeg','-y','-loglevel','error']
for i in range(10): cmd+=['-i',f'{D}/f/{i}.mp3']
fl=''
for i,o in enumerate(frases):
    ms=int(o*1000); fl+=f'[{i}]aresample=48000,'+(f'adelay={ms}' if ms>=0 else f'atrim=start={-ms/1000},asetpts=PTS-STARTPTS')+f'[a{i}];'
fl+=''.join(f'[a{i}]' for i in range(10))+'amix=10:normalize=0,highpass=f=70,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000,apad,atrim=0:60[o]'
subprocess.check_call(cmd+['-filter_complex',fl,'-map','[o]','-ac','2',D+'/voz.wav'])
json.dump(todas,open(D+'/palavras.json','w'),ensure_ascii=False,indent=0)
bl=tts.agrupar(todas,24,4); 
open(D+'/voz.srt','w').write(tts.srt(bl)); json.dump(bl,open(D+'/legendas.json','w'),ensure_ascii=False)
