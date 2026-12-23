import {chromium} from 'playwright';import {spawn} from 'child_process';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';const R=process.cwd();
const srv=http.createServer((q,r)=>{const p=path.join(R,q.url);if(!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'}[path.extname(p)]});fs.createReadStream(p).pipe(r)}).listen(0,async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-sandbox']});const p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/producoes/vida-em-rondonia/cenas/index.html`);await p.waitForFunction(()=>window.__pronto);
console.log(await p.evaluate(()=>{const e={};let n=0;const t0=performance.now();for(let T=0;T<119.07;T+=1/6){try{__cena.seek(T)}catch(x){e[x.message]=T}n++}
 // continuidade temporal entre planos e legenda cobrindo todas as palavras
 const gaps=SH.slice(1).filter((s,i)=>Math.abs(s.a-SH[i].b)>1e-6).map(s=>s.a);
 // deslizamento real do pé de apoio no mundo
 let slip=0;for(const leg of[165-22,255-22])for(const k of[0,1]){let a=null;for(let d=0;d<900;d+=2){const q=passo(d,k,leg);if(q.ap){const w=d+q.cx-(q.ang>0?46:-18);if(a!==null)slip=Math.max(slip,Math.abs(w-a));a=w}else a=null}}
 return JSON.stringify({erros:e,n,planos:SH.length,gaps,extensaoMax:WALK.max,joelhosParaTras:WALK.back,ikSlip_px:WALK.slip,peApoioSlip:slip,palavras:LEG.reduce((s,b)=>s+b.w.length,0)})}));await b.close();process.exit()});
