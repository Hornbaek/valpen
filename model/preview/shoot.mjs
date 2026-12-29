// node model/preview/shoot.mjs <outdir> <version> '<json list of [name,state,pos,target,fov,ground]>'
import http from 'http';import fs from 'fs';import path from 'path';import p from 'puppeteer-core';
const root=process.cwd(),mt={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];const f=u.startsWith('/out/')?path.join(process.env.OUT||path.join(root,'public/models'),u.slice(5)):path.join(root,u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const g=await b.newPage();await g.setViewport({width:1200,height:800});g.on('console',m=>console.log('page:',m.text()));g.on('pageerror',e=>console.log('ERR',e.message));
await g.goto(`http://localhost:${s.address().port}/model/preview/index.html?v=${process.argv[3]}`);await g.waitForFunction('window.ready',{timeout:120000});
for(const [n,st,pos,t,f,gr] of JSON.parse(process.argv[4])){const i=await g.evaluate((...a)=>{const r=shot(...a);return[r.calls,r.triangles,JSON.stringify(pickAt(0,0))]},st,pos,t,f||30,gr!==false);await g.screenshot({path:`${process.argv[2]}/${n}.png`});console.log(n,...i)}
await b.close();s.close();
