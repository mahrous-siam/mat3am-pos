const puppeteer=require('puppeteer-core');const OUT='/downloads/resto/shots';require('fs').mkdirSync(OUT,{recursive:true});
const URL='https://mat3am-pos.surge.sh/';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
 async function sess(name,w,h,user,pass,mobile){
  const ctx=await br.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:mobile?2:1,isMobile:!!mobile,hasTouch:!!mobile});
  p.on('pageerror',e=>console.log(name,'PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(name,'CONSOLE',m.text())});
  await p.goto(URL,{waitUntil:'networkidle2'});await p.type('#lu',user);await p.type('#lp',pass);await p.click('#lb');await p.waitForSelector('.app');await sleep(1500);
  const go=async r=>{await p.evaluate(r=>{location.hash='#/'+r},r);await sleep(1500)};
  const shot=async f=>p.screenshot({path:`${OUT}/${name}-${f}.png`});
  await go('pos');await p.evaluate(()=>{const b=[...document.querySelectorAll('.prod')];[0,2,9,10,13].forEach(i=>b[i]&&b[i].click())});await sleep(300);
  if(mobile){await shot('pos-menu');await p.evaluate(()=>document.querySelector('#cbar').click());await sleep(500);await shot('pos-cart');await p.evaluate(()=>document.querySelector('#cc').click());}
  else await shot('pos');
  await go('orders');await shot('orders');
  await p.evaluate(()=>{const c=document.querySelector('.col[data-s=ready] .ocard')||document.querySelector('.ocard');c.click()});await sleep(900);
  await p.evaluate(()=>document.querySelector('#pv').click());await sleep(700);await shot('receipt');
  await p.evaluate(()=>window.__closeModal());
  if(!mobile){for(const r of ['inventory','attendance','staff','settings']){await go(r);await shot(r)}
   await p.evaluate(()=>{window.print=()=>{};});
   await go('orders');await p.evaluate(()=>document.querySelector('.ocard [data-act=print]').click());await sleep(600);
   await p.setViewport({width:340,height:700});await p.emulateMediaType('print');await sleep(300);
   await (await p.$('#print-area .rcpt')).screenshot({path:OUT+'/printed-receipt-80mm.png'});await p.emulateMediaType('screen');}
  else{await go('attendance');await shot('attendance')}
 }
 await sess('desktop',1440,900,'demo-admin','Admin@1234',false);
 await sess('phone',390,844,'demo-staff','Staff@1234',true);
 await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
