// checa.cjs <arquivo.html> : rolagem lateral em 320/360/390/768/1280, erros de JS e altura da página
const puppeteer = require('/home/kennedy/lh-tools/node_modules/puppeteer-core'); const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]);const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'chr-'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-component-update','--disable-background-networking','--allow-file-access-from-files','--user-data-dir='+perfil]});
try{for(const w of [320,360,390,768,1280]){const p=await b.newPage();const erros=[];p.on('pageerror',e=>erros.push(String(e)));await p.setViewport({width:w,height:800});
await p.goto('file://'+f,{waitUntil:'networkidle0',timeout:60000});await p.evaluate(()=>document.fonts.ready);
const r=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const largos=[...document.querySelectorAll('body *')].filter(e=>{if(e.closest('[hidden]'))return false;const b=e.getBoundingClientRect();return b.width&&b.right>W+1&&getComputedStyle(e).position!=='fixed';}).slice(0,4).map(e=>e.tagName+'.'+(e.className||''));return {sw:document.documentElement.scrollWidth,W,H:document.documentElement.scrollHeight,largos};});
console.log(path.basename(f),w,r.sw>r.W?'ROLAGEM '+r.sw+' '+r.largos.join(' | '):'ok','altura',r.H,erros.length?'ERROS '+erros.join(' ; '):'');await p.close();}}
finally{await b.close();fs.rmSync(perfil,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exit(1)});
