const puppeteer=require('puppeteer-core');const OUT='/downloads/resto/shots';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
 const ctx=await br.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:900});
 p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
 await p.goto('http://localhost:8099/',{waitUntil:'networkidle2'});
 await p.type('#lu','demo-staff');await p.type('#lp','Staff@1234');await p.click('#lb');await p.waitForSelector('.app');await sleep(1200);
 // staff must not see admin nav
 console.log('nav',await p.evaluate(()=>[...document.querySelectorAll('.nav a')].map(a=>a.textContent.trim())));
 console.log('staff url settings ->',await p.evaluate(()=>{location.hash='#/settings';return new Promise(r=>setTimeout(()=>r(document.querySelector('h1')&&document.querySelector('.page')?location.hash+' '+(document.querySelector('.nav a.on')||{}).textContent:''),500))}));
 await p.evaluate(()=>location.hash='#/pos');await sleep(800);
 // order: delivery type, items
 await p.evaluate(()=>{[...document.querySelectorAll('#tseg button')].find(b=>b.dataset.t==='takeaway').click()});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('.prod')];b[1].click();b[1].click();b[4].click()});await sleep(300);
 await p.type('#mc','اختبار');
 await p.click('#place');await sleep(2500);
 console.log('toast',await p.evaluate(()=>[...document.querySelectorAll('.toast')].map(t=>t.textContent)));
 await p.evaluate(()=>location.hash='#/orders');await sleep(1500);
 const before=await p.evaluate(()=>[...document.querySelectorAll('.col')].map(c=>c.dataset.s+':'+c.querySelectorAll('.ocard').length));console.log('cols',before);
 await p.evaluate(()=>{const c=[...document.querySelectorAll('.col[data-s=new] .ocard')].pop();c.querySelector('[data-act=next]').click()});await sleep(1800);
 console.log('after',await p.evaluate(()=>[...document.querySelectorAll('.col')].map(c=>c.dataset.s+':'+c.querySelectorAll('.ocard').length)));
 // attendance
 await p.evaluate(()=>location.hash='#/attendance');await sleep(1200);
 await p.click('#ci');await sleep(1500);console.log('att',await p.evaluate(()=>document.querySelector('.shift .big').textContent));
 await p.click('#ci');await sleep(1500);console.log('att2',await p.evaluate(()=>document.querySelector('.shift .big').textContent));
 // print view
 await p.evaluate(()=>location.hash='#/orders');await sleep(1200);
 await p.evaluate(()=>{window.print=()=>{};const b=document.querySelector('.ocard [data-act=print]');b.click()});await sleep(600);
 await p.setViewport({width:340,height:700});await p.emulateMediaType('print');await sleep(300);
 const el=await p.$('#print-area .rcpt');await el.screenshot({path:OUT+'/receipt-print.png'});
 await p.emulateMediaType('screen');
 await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
