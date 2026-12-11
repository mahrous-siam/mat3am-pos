const puppeteer=require('puppeteer-core');
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
 const p=await br.newPage();
 p.on('response',r=>console.log(r.status(),r.request().resourceType(),r.url()));
 await p.goto('http://localhost:8099/menu/elite-cafe',{waitUntil:'networkidle2'});
 const txt=await p.evaluate(async()=>{const r=await fetch('/app.js');return (await r.text()).slice(0,60)});
 console.log('APPJS:',JSON.stringify(txt));
 await br.close();
})();
