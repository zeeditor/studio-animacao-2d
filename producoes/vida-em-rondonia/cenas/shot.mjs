// uso: node shot.mjs <pagina> <saida.jpg> <t1,t2,...> [colunas] [escala]
import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const [pg,out,ts,col='4',sc='0.45']=process.argv.slice(2),R=process.cwd();
const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const p=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(0,async()=>{
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERRO',e.message,e.stack?.split('\n')[1]));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/${pg}`);await p.waitForFunction(()=>window.__pronto===true,null,{timeout:20000});
const d=await p.evaluate(async([ts,col,sc])=>{const k=document.getElementById('k'),w=k.width*sc|0,h=k.height*sc|0,o=document.createElement('canvas');o.width=w*Math.min(col,ts.length);o.height=h*Math.ceil(ts.length/col);const x=o.getContext('2d');x.imageSmoothingQuality='high';const er=[];
 ts.forEach((t,i)=>{try{__cena.seek(t)}catch(e){er.push(t+': '+e.stack.split('\n').slice(0,3).join('|'))}x.drawImage(k,(i%col)*w,(i/col|0)*h,w,h);x.fillStyle='#000';x.fillRect((i%col)*w,(i/col|0)*h,52,18);x.fillStyle='#fff';x.font='14px sans-serif';x.fillText(t,(i%col)*w+3,(i/col|0)*h+14)});return{u:o.toDataURL('image/jpeg',.9),er}},[ts.split(',').map(Number),+col,+sc]);
d.er.forEach(e=>console.log('ERRO',e));fs.writeFileSync(out,Buffer.from(d.u.split(',')[1],'base64'));await b.close();srv.close();process.exit(0)});
