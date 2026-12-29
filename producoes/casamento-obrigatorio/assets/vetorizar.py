# Converte os sprites oficiais da skill em vetores (JSON de paths) para ficarem nítidos em qualquer zoom.
import sys,json,re,vtracer,numpy as np
from PIL import Image,ImageDraw,ImageFilter
S=sys.argv[1]
def trace(im,out,prec=6,speck=6,k=1,layer=14):
    a=np.array(im); 
    im.save('/tmp/_t.png'); vtracer.Config(filter_speckle=speck,color_precision=prec,layer_difference=layer,corner_threshold=60,length_threshold=4.0,splice_threshold=45,path_precision=1).convert_file('/tmp/_t.png','/tmp/_t.svg')
    s=open('/tmp/_t.svg').read(); L=[];
    for m in re.finditer(r'<path d="([^"]+)" fill="([^"]+)"',s): L.append([m[1],m[2]])
    json.dump({'k':k,'w':im.width,'h':im.height,'p':L},open(out,'w')); print(out,len(L),len(s))
# cabeça do protagonista sem olhos/boca/sobrancelhas
im=Image.open(S+'/protagonista/protagonista-oficial.png').convert('RGBA'); a=np.array(im).astype(int)
skin=a[560,545].copy(); print('skin',skin)
f=im.copy(); d=ImageDraw.Draw(f); sk=tuple(int(v) for v in a[585,545])
d.ellipse((350,384,528,576),fill=sk); d.ellipse((556,380,730,568),fill=sk); d.ellipse((465,570,625,640),fill=sk)
d.polygon([(596,372),(600,352),(622,338),(655,336),(686,348),(702,378),(690,390),(600,385)],fill=sk)
d.polygon([(402,376),(440,362),(478,350),(486,378),(470,392),(402,392)],fill=sk)
m=Image.new('L',im.size,0); dm=ImageDraw.Draw(m); dm.rectangle((0,0,1024,520),fill=255); dm.ellipse((286,210,790,728),fill=255); dm.rectangle((210,480,300,615),fill=255); dm.rectangle((770,480,830,590),fill=255)
al=np.array(f)[...,3]; al=np.where(np.array(m)>0,al,0); al=np.where(al>128,255,0).astype('uint8'); g=np.array(f); g[...,3]=al
Image.fromarray(g).save('/tmp/head.png'); trace(Image.fromarray(g),'assets/cabeca.json',prec=5,speck=30)
def cell(sheet,c,r,name):
    s=Image.open(f'{S}/veiculos/{sheet}.webp').convert('RGBA'); w,h=s.width/5,s.height/2
    from scipy.ndimage import label
    A=np.array(s); lb,n=label(A[...,3]>60); cx,cy=int((c+.5)*w),int((r+.5)*h); v=lb[cy-60:cy+60,cx-60:cx+60].ravel(); v=np.bincount(v[v>0]).argmax()
    A[...,3]=np.where(lb==v,A[...,3],0); q=Image.fromarray(A); q=q.crop(q.getbbox())
    q=q.resize((q.width*3,q.height*3),Image.LANCZOS); A=np.array(q); A[...,3]=np.where(A[...,3]>128,255,0); q=Image.fromarray(A)
    q.save(f'/tmp/v_{name}.png'); trace(q,f'assets/v_{name}.json',prec=5,speck=10,k=3)
cell('luxuosos',0,0,'super'); cell('luxuosos',0,1,'seda'); cell('luxuosos',4,0,'moto'); cell('intermediarios',0,0,'vermelho'); cell('intermediarios',0,1,'suv'); cell('populares',0,1,'hatch'); cell('servicos-publicos',3,0,'viatura')
