const puppeteer=require('puppeteer-core');const OUT='/downloads/resto/shots';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.BASE||'http://localhost:8099';
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],headless:'new'});
 const ctx=await br.createBrowserContext();const p=await ctx.newPage();
 await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});
 await p.goto(BASE+'/menu/elite-cafe',{waitUntil:'networkidle2'});
 await p.waitForSelector('.mp',{timeout:15000});await sleep(700);
 await p.screenshot({path:OUT+'/menu-phone.png'});
 // add a sized item
 await p.evaluate(()=>{const b=[...document.querySelectorAll('.mp')].find(x=>x.textContent.includes('كابتشينو'));b.click()});
 await sleep(500);
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#msizes button')].find(x=>x.textContent.includes('كبير'));b&&b.click()});
 await sleep(200);
 await p.screenshot({path:OUT+'/menu-size-sheet.png'});
 await p.click('#madd');await sleep(500);
 // add two more
 for(const n of ['كلوب ساندوتش','تشيز كيك']){
   await p.evaluate(n=>{const b=[...document.querySelectorAll('.mp')].find(x=>x.textContent.includes(n));b&&b.click()},n);
   await sleep(400);await p.click('#madd');await sleep(400);
 }
 await p.screenshot({path:OUT+'/menu-phone-cartbar.png'});
 await p.click('#mopen');await sleep(600);
 await p.type('#cname','منى عبد الله');await p.type('#cphone','01012345678');await p.type('#caddr','١٢ شارع الجلاء، المعادي، الدور الثالث');
 await p.type('#cnotes','من غير سكر');
 await sleep(300);await p.screenshot({path:OUT+'/menu-phone-cart.png'});
 await p.click('#csend');
 await p.waitForSelector('.mmsg.done',{timeout:20000});await sleep(600);
 const num=await p.evaluate(()=>document.querySelector('.mdsum .num').textContent.trim());
 await p.screenshot({path:OUT+'/menu-phone-done.png'});
 console.log('ORDER',num);
 // admin board
 const p2=await ctx.newPage();await p2.setViewport({width:1440,height:900});
 await p2.goto(BASE+'/',{waitUntil:'networkidle2'});await p2.waitForSelector('#lu',{timeout:15000});await p2.type('#lu','demo-admin');await p2.type('#lp','Admin@1234');await p2.click('#lb');
 await p2.waitForSelector('.app');await sleep(1500);
 await p2.evaluate(()=>{location.hash='#/orders'});await sleep(2000);
 await p2.screenshot({path:OUT+'/board-online.png'});
 await p2.evaluate(()=>{const c=[...document.querySelectorAll('.col[data-s=new] .ocard')].find(x=>x.textContent.includes('أونلاين'));c&&c.click()});await sleep(900);
 await p2.screenshot({path:OUT+'/board-online-order.png'});
 const p3=await ctx.newPage();await p3.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await p3.goto(BASE+'/',{waitUntil:'networkidle2'});await sleep(1500);if(await p3.$('#lu')){await p3.type('#lu','demo-admin');await p3.type('#lp','Admin@1234');await p3.click('#lb');}
 await p3.waitForSelector('.app');await sleep(1500);await p3.evaluate(()=>{location.hash='#/orders'});await sleep(2000);
 await p3.screenshot({path:OUT+'/board-online-phone.png'});
 await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
