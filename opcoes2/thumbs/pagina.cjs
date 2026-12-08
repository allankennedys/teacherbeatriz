const puppeteer = require('/home/kennedy/lh-tools/node_modules/puppeteer-core'); const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]),pre=process.argv[3];const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'chr-'));
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-component-update','--allow-file-access-from-files','--user-data-dir='+perfil]});
try{for(const [w,s,t] of [[1366,1,'desk'],[390,1,'mob']]){const p=await b.newPage();await p.setViewport({width:w,height:900,deviceScaleFactor:s});
await p.goto('file://'+f,{waitUntil:'networkidle0',timeout:60000});await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:`${pre}-${t}.jpg`,type:'jpeg',quality:70,fullPage:true});await p.close();}}finally{await b.close();fs.rmSync(perfil,{recursive:true,force:true});}})();
