// quadros rápidos: node q.mjs "t1,t2,.." saida.png [colunas] [query] [escala]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const R=path.resolve(import.meta.dirname,'../..');const [,,ts,out,cols=4,q='',sc=.5]=process.argv;
const mt={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
const srv=http.createServer((a,b)=>{const p=path.join(R,new URL(a.url,'http://x').pathname);if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){b.writeHead(404);return b.end()}b.writeHead(200,{'Content-Type':mt[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(b)}).listen(0,async()=>{
const br=await chromium.launch();const pg=await br.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>console.log('ERRO',e.stack));pg.on('console',m=>m.type()=='error'&&!/404/.test(m.text())&&console.log(m.text()));
await pg.goto(`http://127.0.0.1:${srv.address().port}/producoes/mato-grosso-do-sul/cenas/cena.html?${q}`);await pg.waitForFunction('window.__pronto===true',null,{timeout:20000});
if(ts==='validar'){console.log(JSON.stringify(await pg.evaluate('__cena.validar()'),null,1))}else{
const L=ts.split(',').map(Number);const u=await pg.evaluate(async([L,cols,sc])=>{const n=L.length,w=1080*sc,h=1920*sc,o=document.createElement('canvas');o.width=w*Math.min(cols,n);o.height=h*Math.ceil(n/cols);const x=o.getContext('2d');let m=0;for(let i=0;i<n;i++){const a=performance.now();try{__cena.seek(L[i])}catch(e){console.error('t='+L[i]+' '+e.stack)}m+=performance.now()-a;x.drawImage(document.getElementById('cv'),(i%cols)*w,Math.floor(i/cols)*h,w,h)}console.error('ms/quadro '+(m/n).toFixed(0));return o.toDataURL('image/jpeg',.9)},[L,+cols,+sc]);fs.writeFileSync(out,Buffer.from(u.split(',')[1],'base64'))}
await br.close();srv.close()});
