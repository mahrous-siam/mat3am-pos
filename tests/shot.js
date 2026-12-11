const puppeteer=require('puppeteer-core');
const OUT='/downloads/resto/shots';require('fs').mkdirSync(OUT,{recursive:true});
const URL=process.argv[2]||'http://localhost:8099/';
(async()=>{
 const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none'],headless:'new'});
 async function session(name,w,h,user,pass,pages,mobile){
  const ctx=await (br.createBrowserContext?br.createBrowserContext():br.createIncognitoBrowserContext());const p=await ctx.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:mobile?2:1,isMobile:!!mobile,hasTouch:!!mobile});
  p.on('pageerror',e=>console.log(name,'PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log(name,'CONSOLE',m.text())});
  await p.goto(URL,{waitUntil:'networkidle2'});
  await p.type('#lu',user);await p.type('#lp',pass);await p.click('#lb');
  await p.waitForSelector('.app',{timeout:20000});await new Promise(r=>setTimeout(r,1200));
  for(const [route,file,fn] of pages){await p.evaluate(r=>{location.hash='#/'+r},route);await new Promise(r=>setTimeout(r,1500));if(fn)await fn(p);await p.screenshot({path:`${OUT}/${name}-${file}.png`});}
  return p;
 }
 const addItems=async p=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('.prod')];[0,2,9,10,13].forEach(i=>b[i]&&b[i].click())});await new Promise(r=>setTimeout(r,300))};
 const only=process.argv[3];
 await session('desktop',1440,900,'demo-admin','Admin@1234',[['pos','pos',addItems],['orders','orders'],['inventory','inventory'],['attendance','attendance'],['staff','staff'],['settings','settings']]);
 await session('phone',390,844,'demo-staff','Staff@1234',[['pos','pos'],['orders','orders'],['attendance','attendance']],true);
 await br.close();
})().catch(e=>{console.error(e);process.exit(1)});
