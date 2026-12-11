(function(){
'use strict';
const SB_URL='https://dlpmovqakyblphhhweku.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRscG1vdnFha3libHBoaGh3ZWt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MTk1MDYsImV4cCI6MjExMTk5NTUwNn0.3i5Ef9xwA0eA37ynOhT7W4A0sqgNO0ZBHY0r6hBjeco';
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
pos:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',
orders:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2 .7 3.5 2.4 3.5 5.6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
cash:'<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 10.5v3M18 10.5v3"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7.5"/>',
print:'<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
check:'<path d="M5 13l4 4L19 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/>',
vol:'<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
mute:'<path d="M11 5L6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
chart:'<path d="M4 20V11M10 20V5M16 20v-6"/><path d="M2 20h20"/>',
screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
dl:'<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>'
};
const ic=n=>`<svg class="i" viewBox="0 0 24 24">${ICONS[n]||''}</svg>`;
const TYPES={dine_in:'صالة',takeaway:'تيك أواي',delivery:'دليفري'};
const STAGES=[['new','جديد'],['preparing','في التحضير'],['ready','جاهز'],['delivered','تم التسليم']];
const STAGE_NAME=Object.fromEntries(STAGES.concat([['cancelled','ملغي']]));
const NEXT={new:'preparing',preparing:'ready',ready:'delivered'};
const GO_LABEL={new:'ابدأ التحضير',preparing:'جاهز',ready:'تم التسليم'};
const PAY={cash:'نقدي',card:'بطاقة',wallet:'محفظة'};
const DEF_SET={paper:'80',show_logo:true,show_name:true,show_contact:true,show_tax_number:true,show_order_no:true,show_date:true,show_cashier:true,show_type:true,show_table:true,show_customer:true,show_item_notes:true,show_totals_breakdown:true,header_text:'',footer_text:'شكراً لزيارتكم',phone:'',address:'',tax_number:'',service_percent:0,tax_percent:0,delivery_fee:0,currency:'ج.م'};
const S={session:null,profile:null,rest:null,products:[],orders:[],staff:[],route:'pos',cart:[],pos:{type:'dine_in',table:'',customer:'',phone:'',address:'',notes:'',discount:'',payment:'cash',cat:'all',q:''},boardTab:'new',boardFilter:'all',sound:localStorage.getItem('snd')!=='0',autoPrint:localStorage.getItem('ap')==='1',cartOpen:false,att:{open:null,mine:[],day:null,team:[],tab:'me'},rep:{p:'7',from:'',to:'',data:null},shift:null,shifts:[],inv:{q:'',low:false},busy:false};
const cfg=()=>Object.assign({},DEF_SET,(S.rest&&S.rest.settings)||{});
const isAdmin=()=>S.profile&&S.profile.role==='admin';
const money=v=>{const n=Number(v||0);return (Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2})};
const cur=()=>cfg().currency||'ج.م';
const M=v=>`<span class="num">${money(v)}</span> ${esc(cur())}`;
const TZ='Africa/Cairo';
const fTime=t=>new Date(t).toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit',timeZone:TZ});
const fDate=t=>new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'short',year:'numeric',timeZone:TZ});
const fDateN=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:TZ});
const fDay=t=>new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long',timeZone:TZ});
const cairoToday=()=>new Date().toLocaleDateString('en-CA',{timeZone:TZ});
const startOfTodayISO=()=>{const d=cairoToday();const off=new Date().toLocaleString('en-US',{timeZone:TZ,timeZoneName:'longOffset'}).match(/GMT([+-]\d\d:\d\d)/);return new Date(d+'T00:00:00'+(off?off[1]:'+02:00')).toISOString()};
function toast(msg,kind){const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),kind==='err'?5000:2600)}
function errMsg(e){return (e&&e.message)||'حصل خطأ، حاول تاني'}
function modal(html,opts={}){close_modal();const m=document.createElement('div');m.className='mback';m.innerHTML=`<div class="modal ${opts.wide?'w':''}" role="dialog">${html}</div>`;m.addEventListener('mousedown',e=>{if(e.target===m&&!opts.sticky)close_modal()});$('#modal-root').appendChild(m);const f=m.querySelector('[autofocus]');if(f)setTimeout(()=>f.focus(),50);return m}
function close_modal(){$('#modal-root').innerHTML=''}
window.__closeModal=close_modal;
function confirmBox(title,msg,okLabel,danger){return new Promise(res=>{const m=modal(`<header>${esc(title)}</header><div class="body">${esc(msg)}</div><footer><button class="btn ${danger?'danger':''}" id="cy">${esc(okLabel||'تأكيد')}</button><button class="btn ghost" id="cn">إلغاء</button></footer>`);m.querySelector('#cy').onclick=()=>{close_modal();res(true)};m.querySelector('#cn').onclick=()=>{close_modal();res(false)}})}
async function rpc(name,args){const {data,error}=await sb.rpc(name,args||{});if(error)throw error;return data}
let beepCtx;function beep(){if(!S.sound)return;try{beepCtx=beepCtx||new (window.AudioContext||window.webkitAudioContext)();const o=beepCtx.createOscillator(),g=beepCtx.createGain();o.connect(g);g.connect(beepCtx.destination);o.type='sine';o.frequency.setValueAtTime(880,beepCtx.currentTime);o.frequency.setValueAtTime(1175,beepCtx.currentTime+.15);g.gain.setValueAtTime(.18,beepCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,beepCtx.currentTime+.5);o.start();o.stop(beepCtx.currentTime+.5)}catch(e){}}

/* ---------- signup ---------- */
const slugify=s=>String(s||'').toLowerCase().trim().replace(/[^a-z0-9-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,40);
function renderSignup(msg){
  $('#root').innerHTML=`<div class="login"><form class="box wide" id="sf">
  <h1>افتح مطعمك على النظام</h1><p class="s">دقيقة واحدة وتطلع بلينك منيو خاص بيك</p>
  ${msg?`<div class="err">${esc(msg)}</div>`:''}
  <div class="fld"><label class="f">اسم المطعم أو الكافيه</label><input class="inp" id="sn" placeholder="مثال: كافيه النخبة" autocomplete="organization"></div>
  <div class="fld"><label class="f">لينك المنيو</label>
    <div style="display:flex;gap:6px;align-items:center;direction:ltr">
      <span style="color:var(--muted);font-size:13px">/menu/</span>
      <input class="inp" id="ss" placeholder="elite-cafe" dir="ltr" style="text-align:left" autocomplete="off">
    </div>
    <div id="smsg" style="font-size:12.5px;margin-top:4px;color:var(--muted)">حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف</div>
  </div>
  <div class="row2"><div class="fld"><label class="f">اسمك</label><input class="inp" id="sfn" placeholder="اسم المسؤول" autocomplete="name"></div>
  <div class="fld"><label class="f">اسم المستخدم</label><input class="inp" id="su" placeholder="admin" dir="ltr" style="text-align:right" autocomplete="username" autocapitalize="none"></div></div>
  <div class="row2"><div class="fld"><label class="f">كلمة السر</label><input class="inp" id="spw" type="password" dir="ltr" style="text-align:right" autocomplete="new-password"></div>
  <div class="fld"><label class="f">تأكيد كلمة السر</label><input class="inp" id="spw2" type="password" dir="ltr" style="text-align:right" autocomplete="new-password"></div></div>
  <button class="btn accent lg block" id="sb">إنشاء الحساب</button>
  <button type="button" class="btn ghost block" id="sback" style="margin-top:8px">عندي حساب بالفعل</button>
  <p class="s" style="margin:12px 0 0;font-size:12px;line-height:1.6">الحساب بيبدأ فاضي: تضيف المنتجات من المخزون، والموظفين من صفحة الموظفين، وتظبط اسم المطعم والفاتورة من الإعدادات.</p>
  </form></div>`;
  $('#sback').onclick=()=>renderLogin();
  let lastCheck=0,okSlug=false;
  const sMsg=(t,kind)=>{const el=$('#smsg');el.textContent=t;el.style.color=kind==='ok'?'var(--ok)':(kind==='bad'?'var(--danger)':'var(--muted)')};
  const checkSlug=async(v,force)=>{
    const s=slugify(v);
    if(s!==v)$('#ss').value=s;
    if(!s){okSlug=false;sMsg('حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف');return false}
    if(s.length<3||s.length>40){okSlug=false;sMsg('اللينك لازم يكون من ٣ لـ ٤٠ حرف','bad');return false}
    const mine=++lastCheck;
    try{
      const {data,error}=await sb.rpc('slug_available',{p_slug:s});
      if(mine!==lastCheck)return okSlug;
      if(error)throw error;
      okSlug=!!data;
      if(data)sMsg('اللينك متاح: /menu/'+s,'ok');else sMsg('اللينك ده محجوز، جرّب حاجة تانية','bad');
      return okSlug;
    }catch(e){okSlug=false;sMsg('تعذر التأكد من اللينك، حاول تاني','bad');return false}
  };
  let t=null;
  $('#ss').oninput=e=>{e.target.value=slugify(e.target.value);clearTimeout(t);t=setTimeout(()=>checkSlug(e.target.value),450)};
  $('#su').oninput=e=>{e.target.value=String(e.target.value||'').toLowerCase().replace(/[^a-z0-9._-]/g,'');if(!$('#ss').value&&e.target.value)$('#ss').value=slugify(e.target.value)};
  $('#sf').onsubmit=async ev=>{
    ev.preventDefault();
    const name=$('#sn').value.trim(),slug=slugify($('#ss').value),full=$('#sfn').value.trim(),user=$('#su').value.trim().toLowerCase(),pw=$('#spw').value,pw2=$('#spw2').value;
    if(name.length<2)return sMsg('اكتب اسم المطعم','bad');
    if(full.length<2)return toast('اكتب اسمك','err');
    if(user.length<3)return toast('اسم المستخدم ٣ حروف على الأقل','err');
    if(pw.length<6)return toast('كلمة السر ٦ حروف على الأقل','err');
    if(pw!==pw2)return toast('كلمتين السر مش متطابقتين','err');
    const b=$('#sb');b.disabled=true;b.textContent='بنجهز مطعمك...';
    const avail=await checkSlug(slug,true);
    if(!avail){b.disabled=false;b.textContent='إنشاء الحساب';return}
    const {data,error}=await sb.auth.signUp({email:user+'@rstpos.app',password:pw});
    if(error){
      b.disabled=false;b.textContent='إنشاء الحساب';
      const m=/already|registered|exists/i.test(error.message)?'اسم المستخدم ده محجوز، جرّب اسم تاني':errMsg(error);
      return renderSignup(m);
    }
    if(!data||!data.session){
      b.disabled=false;b.textContent='إنشاء الحساب';
      return renderSignup('الحساب اتعمل بس محتاج تأكيد. كلمنا على الرقم اللي في الموقع.');
    }
    const {data:res,error:e2}=await sb.rpc('create_restaurant',{p_name:name,p_slug:slug,p_full_name:full});
    if(e2){
      await sb.auth.signOut();
      b.disabled=false;b.textContent='إنشاء الحساب';
      return renderSignup(e2.message||errMsg(e2));
    }
    toast('تم إنشاء المطعم، أهلاً بيك','ok');
    boot();
  };
}

/* ---------- auth ---------- */
async function boot(){
  const {data}=await sb.auth.getSession();
  S.session=data.session;
  if(!S.session){renderLogin();return}
  try{await loadAll()}catch(e){console.error(e);await sb.auth.signOut();S.session=null;renderLogin('تعذر تحميل بيانات الحساب. سجل الدخول تاني.');return}
  startRealtime();routeInit();
}
function renderLogin(err){
  $('#root').innerHTML=`<div class="login"><form class="box" id="lf">
  <svg class="lg-logo" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#1f3d36"/><circle cx="60" cy="60" r="52" fill="none" stroke="#e8b04a" stroke-width="2"/><path d="M34 52h44v14c0 12-9 21-22 21s-22-9-22-21z" fill="#e8b04a"/><path d="M78 56h6a7 7 0 0 1 0 14h-7" fill="none" stroke="#e8b04a" stroke-width="5" stroke-linecap="round"/><path d="M48 46c0-6 6-6 6-12M60 46c0-6 6-6 6-12" fill="none" stroke="#f3e3bd" stroke-width="3.5" stroke-linecap="round"/></svg>
  <h1>تسجيل الدخول</h1><p class="s">نظام إدارة المطعم والكافيه</p>
  ${err?`<div class="err">${esc(err)}</div>`:''}
  <div class="fld"><label class="f">اسم المستخدم</label><input class="inp" id="lu" autocomplete="username" autocapitalize="none" dir="ltr" style="text-align:right" required autofocus></div>
  <div class="fld"><label class="f">كلمة السر</label><input class="inp" id="lp" type="password" autocomplete="current-password" dir="ltr" style="text-align:right" required></div>
  <button class="btn lg block" id="lb">دخول</button>
  <button type="button" class="btn ghost block" id="lgo" style="margin-top:8px">مطعم جديد؟ افتح حساب</button></form></div>`;
  $('#lgo').onclick=()=>renderSignup();
  $('#lf').onsubmit=async e=>{e.preventDefault();const b=$('#lb');b.disabled=true;b.textContent='جاري الدخول...';
    let u=$('#lu').value.trim().toLowerCase();if(!u.includes('@'))u+='@rstpos.app';
    const {error}=await sb.auth.signInWithPassword({email:u,password:$('#lp').value});
    if(error){renderLogin('اسم المستخدم أو كلمة السر غير صحيحة');return}
    boot()}
}
async function logout(){stopRealtime();await sb.auth.signOut();S.session=null;S.profile=null;S.rest=null;S.cart=[];history.replaceState(null,'',location.pathname);renderLogin()}
async function loadAll(){
  const uid=S.session.user.id;
  const {data:p,error}=await sb.from('profiles').select('*').eq('id',uid).single();
  if(error||!p||!p.active)throw error||new Error('inactive');
  S.profile=p;
  const {data:r}=await sb.from('restaurants').select('*').eq('id',p.restaurant_id).single();
  S.rest=r;
  await Promise.all([loadProducts(),loadOrders(),loadStaff(),loadMyAttendance(),loadShifts()]);
}
async function loadProducts(){const {data}=await sb.from('products').select('*').order('category').order('name');S.products=data||[]}
async function loadOrders(){
  const {data,error}=await sb.from('orders').select('*, order_items(*)').or(`status.in.(new,preparing,ready),created_at.gte.${startOfTodayISO()}`).order('created_at',{ascending:true}).limit(400);
  if(error){console.error(error);return}
  S.orders=data||[];
}
async function loadStaff(){const {data}=await sb.from('profiles').select('*').order('created_at');S.staff=data||[]}
async function loadMyAttendance(){
  const {data}=await sb.from('attendance').select('*').eq('user_id',S.profile.id).order('check_in',{ascending:false}).limit(45);
  S.att.mine=data||[];S.att.open=(data||[]).find(a=>!a.check_out)||null;
}
async function loadShifts(){
  const {data,error}=await sb.from('shifts').select('*').order('opened_at',{ascending:false}).limit(30);
  if(error){console.error(error);return}
  S.shifts=data||[];
  S.shift=(data||[]).find(x=>x.status==='open')||null;
}
/* ---------- realtime ---------- */
let chan,rtTimer;
function startRealtime(){
  stopRealtime();
  chan=sb.channel('rt-'+S.profile.restaurant_id)
   .on('postgres_changes',{event:'*',schema:'public',table:'orders'},p=>{
      if(p.eventType==='INSERT'&&p.new.created_by!==S.profile.id)beep();
      clearTimeout(rtTimer);rtTimer=setTimeout(async()=>{await loadOrders();if(S.route==='orders')renderBoard();if(S.route==='kitchen')renderKDSBody();updateBadges()},250)})
   .on('postgres_changes',{event:'*',schema:'public',table:'products'},async()=>{await loadProducts();if(S.route==='pos')renderPOSGrid();if(S.route==='inventory')renderInventory()})
   .on('postgres_changes',{event:'*',schema:'public',table:'attendance'},async()=>{await loadMyAttendance();if(S.route==='attendance'){if(S.att.tab==='team')await loadTeam();renderAttendance()}})
   .on('postgres_changes',{event:'*',schema:'public',table:'shifts'},async()=>{await loadShifts();if(S.route==='shift')renderShift()})
   .subscribe();
}
function stopRealtime(){if(chan){sb.removeChannel(chan);chan=null}}
/* ---------- shell/router ---------- */
const NAV=[['pos','نقطة البيع','pos',0],['orders','الطلبات','orders',0],['inventory','المخزون','box',0],['attendance','الحضور','clock',0],['shift','الشيفت','cash',1],['reports','التقارير','chart',1],['staff','الموظفين','users',1],['settings','الإعدادات','gear',1]];
function navItems(){return NAV.filter(n=>!n[3]||isAdmin())}
let tick,kdsTick;
function routeInit(){window.onhashchange=route;
  if(!location.hash)location.hash='#/pos';
  renderShell();route();
  clearInterval(tick);tick=setInterval(()=>{if(S.route==='orders'&&!document.hidden)renderBoard()},30000);
  clearInterval(kdsTick);kdsTick=setInterval(()=>{document.querySelectorAll('[data-el]').forEach(el=>{const t=elapsedText(el.dataset.el);el.textContent=t;el.classList.toggle('late',parseInt(t,10)>=15)})},1000)}
function route(){
  if(!S.profile)return;
  let r=(location.hash||'#/pos').replace('#/','').split('?')[0];
  const ok=navItems().map(n=>n[0]).concat(['kitchen']);if(!ok.includes(r))r='pos';
  S.route=r;
  document.body.classList.toggle('kds',r==='kitchen');
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===r));
  const m=$('#main');m.scrollTop=0;
  ({pos:renderPOS,orders:renderOrdersPage,inventory:renderInventory,attendance:renderAttendancePage,staff:renderStaffPage,shift:renderShift,reports:renderReports,kitchen:renderKitchen,settings:renderSettings})[r]();
  updateBadges();
}
function logoImg(){const r=S.rest;return r&&r.logo?`<img src="${esc(r.logo)}" alt="">`:`<div class="logo-ph">🍽</div>`}
function renderShell(){
  const nav=navItems();const initials=(S.profile.full_name||'?').trim().charAt(0);
  const badge=n=>n[0]==='orders'?'<span class="badge" data-badge style="display:none"></span>':'';
  $('#root').innerHTML=`<div class="app">
  <aside class="side"><div class="brand">${logoImg()}<div><b id="bname">${esc(S.rest.name)}</b><small>${isAdmin()?'مدير':'موظف'}</small></div></div>
   <nav class="nav">${nav.map(n=>`<a href="#/${n[0]}" data-nav="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${badge(n)}</a>`).join('')}</nav>
   <div class="me"><div class="av">${esc(initials)}</div><div><b>${esc(S.profile.full_name)}</b><small>${esc(S.profile.username)}</small></div><div class="btns"><button title="كلمة السر" id="pw">${ic('key')}<span>كلمة السر</span></button><button title="خروج" id="lo">${ic('out')}<span>خروج</span></button></div></div></aside>
  <div class="mtop">${logoImg()}<b>${esc(S.rest.name)}</b><button id="pw2">${ic('key')}</button><button id="lo2">${ic('out')}</button></div>
  <main id="main"></main>
  <nav class="bnav">${nav.map(n=>`<a href="#/${n[0]}" data-nav="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${badge(n)}</a>`).join('')}</nav></div>`;
  $('#lo').onclick=$('#lo2').onclick=logout;$('#pw').onclick=$('#pw2').onclick=pwModal;
}
function updateBadges(){const n=S.orders.filter(o=>o.status==='new').length;document.querySelectorAll('[data-badge]').forEach(b=>{b.style.display=n?'':'none';b.textContent=n})}
function pwModal(){
  const m=modal(`<header>تغيير كلمة السر<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body"><div class="fld"><label class="f">كلمة السر الجديدة</label><input class="inp" id="np" type="password" dir="ltr" style="text-align:right" autofocus></div><div class="fld"><label class="f">تأكيد كلمة السر</label><input class="inp" id="np2" type="password" dir="ltr" style="text-align:right"></div></div><footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  m.querySelector('#sv').onclick=async()=>{const a=m.querySelector('#np').value,b=m.querySelector('#np2').value;if(a.length<6)return toast('كلمة السر 6 حروف على الأقل','err');if(a!==b)return toast('كلمتين السر مش متطابقتين','err');
    const {error}=await sb.auth.updateUser({password:a});if(error)return toast(errMsg(error),'err');close_modal();toast('تم تغيير كلمة السر','ok')}
}
/* ---------- receipt ---------- */
function receiptHTML(o,items){
  const c=cfg(),r=S.rest,cu=esc(c.currency||'ج.م');
  const p58=c.paper==='58';
  const lines=items.map(i=>`<tr><td>${esc(i.name)}${c.show_item_notes&&i.notes?`<div class="it-note">- ${esc(i.notes)}</div>`:''}</td><td class="n"><span class="num">${money(i.qty)}</span></td><td class="n"><span class="num">${money(i.price)}</span></td><td class="n"><span class="num">${money(i.price*i.qty)}</span></td></tr>`).join('');
  const kv=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`;
  let meta='';
  if(c.show_order_no)meta+=kv('رقم الطلب',`<span class="num">#${o.number}</span>`);
  if(c.show_date)meta+=kv('التاريخ',`<span class="num">${fDateN(o.created_at)}</span> <span class="num">${fTime(o.created_at)}</span>`);
  if(c.show_type)meta+=kv('النوع',TYPES[o.type]);
  if(c.show_table&&o.table_no)meta+=kv('الطاولة',`<span class="num">${esc(o.table_no)}</span>`);
  if(c.show_customer&&o.customer_name)meta+=kv('العميل',esc(o.customer_name));
  if(c.show_customer&&o.type==='delivery'){if(o.customer_phone)meta+=kv('الموبايل',`<span class="num">${esc(o.customer_phone)}</span>`);if(o.address)meta+=kv('العنوان',esc(o.address))}
  if(c.show_cashier&&o.created_by_name)meta+=kv('الكاشير',esc(o.created_by_name));
  const showBreak=c.show_totals_breakdown&&(Number(o.discount)>0||Number(o.service)>0||Number(o.tax)>0||Number(o.delivery_fee)>0);
  let tot='';
  if(showBreak){tot+=kv('الإجمالي الفرعي',`<span class="num">${money(o.subtotal)}</span>`);
    if(Number(o.discount)>0)tot+=kv('خصم',`<span class="num">-${money(o.discount)}</span>`);
    if(Number(o.service)>0)tot+=kv(`خدمة ${money(c.service_percent)}%`,`<span class="num">${money(o.service)}</span>`);
    if(Number(o.tax)>0)tot+=kv(`ضريبة ${money(c.tax_percent)}%`,`<span class="num">${money(o.tax)}</span>`);
    if(Number(o.delivery_fee)>0)tot+=kv('الدليفري',`<span class="num">${money(o.delivery_fee)}</span>`)}
  return `<div class="rcpt ${p58?'p58':''}">
   ${c.show_logo&&r.logo?`<img class="lg" src="${esc(r.logo)}" alt="">`:''}
   ${c.show_name?`<h2>${esc(r.name)}</h2>`:''}
   ${c.header_text?`<div class="c" style="white-space:pre-line">${esc(c.header_text)}</div>`:''}
   ${c.show_contact&&(c.phone||c.address)?`<div class="c">${c.address?esc(c.address):''}${c.phone&&c.address?'<br>':''}${c.phone?`<span class="num">${esc(c.phone)}</span>`:''}</div>`:''}
   ${c.show_tax_number&&c.tax_number?`<div class="c">الرقم الضريبي: <span class="num">${esc(c.tax_number)}</span></div>`:''}
   <hr>${meta}${meta?'<hr>':''}
   <table><thead><tr><th>الصنف</th><th class="n">كمية</th><th class="n">سعر</th><th class="n">إجمالي</th></tr></thead><tbody>${lines}</tbody></table>
   <hr>${tot}${kv('<span class="grand">الإجمالي</span>',`<span class="grand"><span class="num">${money(o.total)}</span> ${cu}</span>`)}
   <div class="kv"><span>الدفع</span><span>${PAY[o.payment_method]||''}</span></div>
   <hr><div class="foot">${esc(c.footer_text||'')}</div></div>`;
}
function printOrder(o,rest){
  const keep=S.rest;if(rest)S.rest=rest;
  $('#print-area').className='';$('#print-area').innerHTML=receiptHTML(o,o.order_items||[]);
  const c=cfg();S.rest=keep;
  let st=$('#pg-style');if(!st){st=document.createElement('style');st.id='pg-style';document.head.appendChild(st)}
  st.textContent=`@media print{@page{size:${c.paper==='58'?'58':'80'}mm auto;margin:0}}`;
  setTimeout(()=>window.print(),80);
}
function receiptModal(o){
  const m=modal(`<header>معاينة الإيصال #${o.number}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body" style="background:#d9d4c5;display:flex;justify-content:center">${receiptHTML(o,o.order_items||[])}</div><footer><button class="btn" id="pr">${ic('print')} طباعة</button><button class="btn ghost" onclick="__closeModal()">إغلاق</button></footer>`);
  m.querySelector('#pr').onclick=()=>printOrder(o);
}
/* ---------- POS ---------- */
function cartCalc(){
  const c=cfg();let sub=0;S.cart.forEach(l=>{const p=S.products.find(x=>x.id===l.pid);if(p)sub+=Number(p.price)*l.qty});
  const disc=Math.min(Math.max(Number(S.pos.discount)||0,0),sub),base=sub-disc;
  const sv=S.pos.type==='dine_in'?Math.round(base*Number(c.service_percent||0))/100:0;
  const tx=Math.round((base+sv)*Number(c.tax_percent||0))/100;
  return {sub,disc,sv,tx,total:base+sv+tx,count:S.cart.reduce((a,l)=>a+l.qty,0)};
}
function renderPOS(){
  $('#main').innerHTML=`<div class="page pospage">
  <div class="pos"><section><div class="pos-tools"><input class="inp" id="pq" placeholder="ابحث عن صنف..." value="${esc(S.pos.q)}"></div><div class="cats" id="cats"></div><div class="grid" id="pgrid"></div></section>
  <aside class="card cart" id="cartp"><h3><span>الطلب الحالي</span><span style="display:flex;gap:6px"><button class="btn ghost sm" id="clr">مسح</button><button class="icon-btn cart-close" id="cc">${ic('x')}</button></span></h3><div class="meta" id="meta"></div><div class="lines" id="lines"></div><div class="tot" id="tot"></div></aside></div>
  <button class="cartbar" id="cbar"></button></div>`;
  $('#pq').oninput=e=>{S.pos.q=e.target.value;renderPOSGrid()};
  $('#clr').onclick=()=>{S.cart=[];renderCart();renderPOSGrid()};
  $('#cc').onclick=()=>{S.cartOpen=false;$('#cartp').classList.remove('open');renderTotals()};
  $('#cbar').onclick=()=>{S.cartOpen=true;$('#cartp').classList.add('open');renderTotals()};
  renderPOSGrid();renderMeta();renderCart();
  $('#cartp').classList.toggle('open',S.cartOpen);
}
function renderPOSGrid(){
  const g=$('#pgrid');if(!g)return;
  const cats=['all',...new Set(S.products.filter(p=>p.active).map(p=>p.category))];
  $('#cats').innerHTML=cats.map(c=>`<button class="chip ${S.pos.cat===c?'on':''}" data-c="${esc(c)}">${c==='all'?'الكل':esc(c)}</button>`).join('');
  $('#cats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{S.pos.cat=b.dataset.c;renderPOSGrid()});
  const q=S.pos.q.trim();
  const list=S.products.filter(p=>p.active&&(S.pos.cat==='all'||p.category===S.pos.cat)&&(!q||p.name.includes(q)));
  g.innerHTML=list.length?list.map(p=>{const inCart=(S.cart.find(l=>l.pid===p.id)||{}).qty||0;
    const low=p.track_stock&&Number(p.stock)>0&&Number(p.stock)<=Number(p.low_stock);
    return `<button class="prod ${p.track_stock&&Number(p.stock)<=0?'out':''}" data-id="${p.id}">${inCart?`<span class="qb">${inCart}</span>`:''}<b>${esc(p.name)}</b><span class="st">${p.track_stock?(Number(p.stock)<=0?'نفد':(low?`<span style="color:#b42f27">باقي ${money(p.stock)}</span>`:`المخزون ${money(p.stock)}`)):esc(p.category)}</span><span class="pr">${M(p.price)}</span></button>`}).join(''):`<div class="empty" style="grid-column:1/-1">مفيش أصناف — ضيف منتجاتك من <a href="#/inventory">المخزون</a></div>`;
  g.querySelectorAll('.prod').forEach(b=>b.onclick=()=>addToCart(b.dataset.id));
}
function addToCart(pid){
  const p=S.products.find(x=>x.id===pid);const l=S.cart.find(x=>x.pid===pid);const q=(l?l.qty:0)+1;
  if(p.track_stock&&q>Number(p.stock))return toast('المخزون غير كافي: '+p.name,'err');
  if(l)l.qty=q;else S.cart.push({pid,qty:1,notes:''});
  renderCart();renderPOSGrid();
}
function renderMeta(){
  const P=S.pos;
  $('#meta').innerHTML=`<div class="seg" id="tseg">${Object.entries(TYPES).map(([k,v])=>`<button data-t="${k}" class="${P.type===k?'on':''}">${v}</button>`).join('')}</div>
  <div style="margin-top:10px">${P.type==='dine_in'?`<div class="row2"><input class="inp" id="mt" placeholder="رقم الطاولة" inputmode="numeric" value="${esc(P.table)}"><input class="inp" id="mc" placeholder="اسم العميل (اختياري)" value="${esc(P.customer)}"></div>`
   :P.type==='takeaway'?`<input class="inp" id="mc" placeholder="اسم العميل" value="${esc(P.customer)}">`
   :`<div class="row2"><input class="inp" id="mc" placeholder="اسم العميل" value="${esc(P.customer)}"><input class="inp" id="mp" placeholder="الموبايل" inputmode="tel" value="${esc(P.phone)}"></div><input class="inp" id="ma" style="margin-top:8px" placeholder="العنوان" value="${esc(P.address)}">`}</div>`;
  $('#tseg').querySelectorAll('button').forEach(b=>b.onclick=()=>{P.type=b.dataset.t;renderMeta();renderTotals()});
  const bind=(id,k)=>{const e=$('#'+id);if(e)e.oninput=()=>{P[k]=e.value}};bind('mt','table');bind('mc','customer');bind('mp','phone');bind('ma','address');
}
function renderCart(){
  const L=$('#lines');if(!L)return;
  L.innerHTML=S.cart.length?S.cart.map((l,i)=>{const p=S.products.find(x=>x.id===l.pid);return `<div class="line"><div class="nm">${esc(p.name)}</div><div style="text-align:end;font-weight:800">${M(p.price*l.qty)}</div>
   <div style="display:flex;gap:8px;align-items:center"><div class="qty"><button data-a="m" data-i="${i}">−</button><span class="num">${l.qty}</span><button data-a="p" data-i="${i}">+</button></div><button class="icon-btn" style="width:32px;height:32px" data-a="n" data-i="${i}" title="ملاحظة">${ic('note')}</button></div>
   <div style="text-align:end"><button class="icon-btn" style="width:32px;height:32px;color:var(--danger)" data-a="d" data-i="${i}">${ic('trash')}</button></div>${l.notes?`<div class="nt">${esc(l.notes)}</div>`:''}</div>`}).join(''):`<div class="empty">${ic('cart')}<div>اضغط على صنف عشان تضيفه</div></div>`;
  L.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,l=S.cart[i],a=b.dataset.a,p=S.products.find(x=>x.id===l.pid);
    if(a==='p'){if(p.track_stock&&l.qty+1>Number(p.stock))return toast('المخزون غير كافي','err');l.qty++}
    else if(a==='m'){l.qty--;if(l.qty<=0)S.cart.splice(i,1)}
    else if(a==='d')S.cart.splice(i,1);
    else if(a==='n'){noteModal(l);return}
    renderCart();renderPOSGrid()});
  renderTotals();
}
function noteModal(l){
  const m=modal(`<header>ملاحظة على الصنف</header><div class="body"><input class="inp" id="nt" value="${esc(l.notes)}" placeholder="مثال: من غير سكر" autofocus></div><footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  const go=()=>{l.notes=m.querySelector('#nt').value.trim();close_modal();renderCart()};m.querySelector('#sv').onclick=go;m.querySelector('#nt').onkeydown=e=>{if(e.key==='Enter')go()};
}
function renderTotals(){
  const t=cartCalc(),c=cfg(),P=S.pos;const el=$('#tot');if(!el)return;
  el.innerHTML=`<div class="r"><span>الإجمالي الفرعي</span><b>${M(t.sub)}</b></div>
  <div class="r" style="align-items:center"><span>خصم</span><input class="inp" id="dc" inputmode="decimal" placeholder="0" value="${esc(P.discount)}" style="width:100px;min-height:34px;padding:4px 10px;text-align:center"></div>
  ${t.sv?`<div class="r"><span>خدمة ${money(c.service_percent)}%</span><b>${M(t.sv)}</b></div>`:''}${t.tx?`<div class="r"><span>ضريبة ${money(c.tax_percent)}%</span><b>${M(t.tx)}</b></div>`:''}
  <div class="r big"><span>الإجمالي</span><b>${M(t.total)}</b></div>
  <div class="seg" id="pay" style="margin-bottom:10px">${Object.entries(PAY).map(([k,v])=>`<button data-p="${k}" class="${P.payment===k?'on':''}">${v}</button>`).join('')}</div>
  <textarea class="inp" id="on" placeholder="ملاحظات على الطلب (اختياري)" style="min-height:44px;height:44px;margin-bottom:10px">${esc(P.notes)}</textarea>
  <button class="btn lg block accent" id="place" ${S.cart.length?'':'disabled'}>${ic('check')} تأكيد الطلب</button>`;
  const d=$('#dc');d.oninput=()=>{P.discount=d.value;const pos=d.selectionStart;renderTotals();const n=$('#dc');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
  $('#pay').querySelectorAll('button').forEach(b=>b.onclick=()=>{P.payment=b.dataset.p;$('#pay').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#on').oninput=e=>{P.notes=e.target.value};
  $('#place').onclick=placeOrder;
  const bar=$('#cbar');if(bar){bar.innerHTML=`<span>${ic('cart')} الطلب (<span class="num">${t.count}</span>)</span><span>${M(t.total)}</span>`;bar.style.display=S.cart.length&&!S.cartOpen?'':'none'}
}
async function placeOrder(){
  if(S.busy||!S.cart.length)return;const P=S.pos;
  if(P.type==='delivery'&&!P.address.trim())return toast('اكتب عنوان التوصيل','err');
  S.busy=true;const b=$('#place');b.disabled=true;b.textContent='جاري الحفظ...';
  try{
    const items=S.cart.map(l=>({product_id:l.pid,qty:l.qty,notes:l.notes}));
    const id=await rpc('place_order',{p_type:P.type,p_table:P.table,p_customer:P.customer,p_phone:P.phone,p_address:P.address,p_notes:P.notes,p_discount:Number(P.discount)||0,p_payment:P.payment,p_items:items});
    S.cart=[];Object.assign(P,{table:'',customer:'',phone:'',address:'',notes:'',discount:''});S.cartOpen=false;
    await Promise.all([loadOrders(),loadProducts()]);
    const o=S.orders.find(x=>x.id===id);
    toast(`تم تسجيل الطلب #${o?o.number:''}`,'ok');
    if(S.route==='pos')renderPOS();updateBadges();
    if(o&&S.autoPrint)printOrder(o);else if(o)offerPrint(o);
  }catch(e){toast(errMsg(e),'err');await loadProducts();if(S.route==='pos'){renderPOSGrid();renderTotals()}}
  S.busy=false;
}
function offerPrint(o){
  const t=document.createElement('div');t.className='toast ok';t.style.pointerEvents='auto';t.innerHTML=`<span>طباعة الإيصال؟</span><button class="btn sm accent" style="min-height:30px">طباعة</button>`;
  t.querySelector('button').onclick=()=>{t.remove();printOrder(o)};$('#toasts').appendChild(t);setTimeout(()=>t.remove(),7000);
}
/* ---------- orders board ---------- */
function age(o){const m=Math.floor((Date.now()-new Date(o.created_at))/60000);const cls=(o.status==='delivered'||o.status==='cancelled')?'':(m>=25?'late':m>=12?'warn':'');
  return `<span class="age ${cls}">${m<1?'الآن':m<60?`منذ <span class="num">${m}</span> د`:`منذ <span class="num">${Math.floor(m/60)}</span> س <span class="num">${m%60}</span> د`}</span>`}
function renderOrdersPage(){
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>لوحة الطلبات</h1><p>تتحدث مباشرة لكل الفريق</p></div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="icon-btn" id="snd" title="صوت التنبيه">${ic(S.sound?'vol':'mute')}</button><a class="btn ghost" href="#/kitchen" target="_blank" rel="noopener">${ic('screen')} شاشة المطبخ</a><a class="btn accent" href="#/pos">${ic('plus')} طلب جديد</a></div></div>
   <div class="stats" id="stats"></div>
   <div class="toolbar" style="margin-bottom:10px"><button class="chip" data-f="all">الكل</button>${Object.entries(TYPES).map(([k,v])=>`<button class="chip" data-f="${k}">${v}</button>`).join('')}</div>
   <div class="tabs" id="btabs"></div><div class="board" id="board"></div></div>`;
  $('#snd').onclick=()=>{S.sound=!S.sound;localStorage.setItem('snd',S.sound?'1':'0');$('#snd').innerHTML=ic(S.sound?'vol':'mute');if(S.sound)beep()};
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{S.boardFilter=b.dataset.f;renderBoard()});
  renderBoard();
}
function renderBoard(){
  const B=$('#board');if(!B)return;
  const f=S.boardFilter;document.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f===f));
  const all=S.orders.filter(o=>f==='all'||o.type===f);
  const since=startOfTodayISO();
  const today=S.orders.filter(o=>o.created_at>=since&&o.status!=='cancelled');
  $('#stats').innerHTML=`<div class="card stat"><small>طلبات اليوم</small><b class="num">${today.length}</b></div><div class="card stat"><small>قيد التنفيذ</small><b class="num">${S.orders.filter(o=>['new','preparing','ready'].includes(o.status)).length}</b></div>${isAdmin()?`<div class="card stat"><small>مبيعات اليوم</small><b>${M(today.reduce((a,o)=>a+Number(o.total),0))}</b></div>`:`<div class="card stat"><small>تم تسليمها</small><b class="num">${today.filter(o=>o.status==='delivered').length}</b></div>`}`;
  $('#btabs').innerHTML=STAGES.map(([k,v])=>`<button data-tb="${k}" class="${S.boardTab===k?'on':''}"><b class="num">${all.filter(o=>o.status===k).length}</b>${v}</button>`).join('');
  $('#btabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.boardTab=b.dataset.tb;renderBoard()});
  B.innerHTML=STAGES.map(([k,v])=>{
    let list=all.filter(o=>o.status===k);if(k==='delivered')list=list.slice().reverse().slice(0,25);
    return `<div class="col ${S.boardTab===k?'show':''}" data-s="${k}"><div class="col-h"><i style="background:var(--s-${k})"></i>${v}<span class="n num">${list.length}</span></div>${list.length?list.map(orderCard).join(''):`<div class="colempty">لا توجد طلبات</div>`}</div>`}).join('');
  B.querySelectorAll('.ocard').forEach(c=>{
    c.onclick=e=>{if(e.target.closest('[data-act]'))return;openOrder(c.dataset.id)};
    c.ondragstart=e=>{e.dataTransfer.setData('text/plain',c.dataset.id);c.classList.add('drag')};c.ondragend=()=>c.classList.remove('drag');
  });
  B.querySelectorAll('[data-act]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const id=b.closest('.ocard').dataset.id,a=b.dataset.act,o=S.orders.find(x=>x.id===id);
    if(a==='next')setStatus(id,NEXT[o.status]);else if(a==='print')printOrder(o)});
  B.querySelectorAll('.col').forEach(col=>{col.ondragover=e=>{e.preventDefault();col.classList.add('over')};col.ondragleave=()=>col.classList.remove('over');
    col.ondrop=e=>{e.preventDefault();col.classList.remove('over');const id=e.dataTransfer.getData('text/plain');const o=S.orders.find(x=>x.id===id);if(o&&o.status!==col.dataset.s)setStatus(id,col.dataset.s)}});
}
function orderCard(o){
  const who=o.type==='dine_in'?(o.table_no?`طاولة <span class="num">${esc(o.table_no)}</span>`:(o.customer_name?esc(o.customer_name):'بدون طاولة'))+(o.table_no&&o.customer_name?` · ${esc(o.customer_name)}`:''):(esc(o.customer_name||TYPES[o.type]));
  const items=(o.order_items||[]);
  return `<div class="ocard" draggable="true" data-id="${o.id}" style="--sc:var(--s-${o.status})"><div class="t"><span class="no num">#${o.number}</span><span class="tag ${o.type}">${TYPES[o.type]}</span>${o.source==='menu'?`<span class="tag menu">أونلاين</span>`:''}${age(o)}</div>
  <div class="who">${who}</div>${o.source==='menu'&&o.customer_phone?`<div style="font-size:13px;color:var(--muted);margin-bottom:4px">موبايل: <a class="num" href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div>`:''}${o.type==='delivery'&&o.address?`<div style="font-size:13px;color:var(--muted);margin-bottom:4px">العنوان: ${esc(o.address)}</div>`:''}
  <ul>${items.map(i=>`<li><b class="num">${money(i.qty)}×</b><span>${esc(i.name)}${i.notes?` <em>(${esc(i.notes)})</em>`:''}</span></li>`).join('')}</ul>
  ${o.notes?`<div class="onote">${esc(o.notes)}</div>`:''}
  <div class="ft"><span class="pr">${M(o.total)}</span><button class="icon-btn" data-act="print" title="طباعة">${ic('print')}</button>${NEXT[o.status]?`<button class="btn sm go" data-act="next" style="background:var(--s-${NEXT[o.status]})">${GO_LABEL[o.status]}</button>`:`<span class="pill ok">تم</span>`}</div></div>`;
}
async function setStatus(id,st){
  const o=S.orders.find(x=>x.id===id);if(!o)return;const old=o.status;o.status=st;if(S.route==='orders')renderBoard();if(S.route==='kitchen')renderKDSBody();updateBadges();
  try{await rpc('set_order_status',{p_id:id,p_status:st});if(st==='cancelled')loadProducts()}catch(e){o.status=old;if(S.route==='orders')renderBoard();if(S.route==='kitchen')renderKDSBody();updateBadges();toast(errMsg(e),'err')}
}
async function openOrder(id){
  const o=S.orders.find(x=>x.id===id);if(!o)return;
  const {data:log}=await sb.from('order_log').select('*').eq('order_id',id).order('at');
  const items=o.order_items||[];
  const m=modal(`<header><span>طلب #${o.number} <span class="tag ${o.type}">${TYPES[o.type]}</span>${o.source==='menu'?` <span class="tag menu">أونلاين</span>`:''}</span><button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header>
  <div class="body"><div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">${STAGES.map(([k,v])=>`<button class="chip ${o.status===k?'on':''}" data-st="${k}" style="${o.status===k?`background:var(--s-${k});border-color:var(--s-${k})`:''}">${v}</button>`).join('')}${o.status==='cancelled'?'<span class="pill bad">ملغي</span>':''}</div>
  ${o.table_no?`<p>الطاولة: <b class="num">${esc(o.table_no)}</b></p>`:''}${o.customer_name?`<p>العميل: <b>${esc(o.customer_name)}</b> ${o.customer_phone?`<a class="num" href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a>`:''}</p>`:''}${o.address?`<p>العنوان: ${esc(o.address)}</p>`:''}
  <table class="tbl"><tbody>${items.map(i=>`<tr><td><b class="num">${money(i.qty)}×</b> ${esc(i.name)}${i.notes?`<div style="color:#a2641b;font-size:13px">${esc(i.notes)}</div>`:''}</td><td style="text-align:end">${M(i.price*i.qty)}</td></tr>`).join('')}
  ${Number(o.discount)>0?`<tr><td>خصم</td><td style="text-align:end">-${M(o.discount)}</td></tr>`:''}${Number(o.service)>0?`<tr><td>خدمة</td><td style="text-align:end">${M(o.service)}</td></tr>`:''}${Number(o.tax)>0?`<tr><td>ضريبة</td><td style="text-align:end">${M(o.tax)}</td></tr>`:''}${Number(o.delivery_fee)>0?`<tr><td>دليفري</td><td style="text-align:end">${M(o.delivery_fee)}</td></tr>`:''}
  <tr><td><b>الإجمالي (${PAY[o.payment_method]||''})</b></td><td style="text-align:end"><b>${M(o.total)}</b></td></tr></tbody></table>
  ${o.notes?`<div class="onote" style="margin-top:10px">${esc(o.notes)}</div>`:''}
  <h4 style="margin:16px 0 6px">سجل الطلب</h4><ul class="timeline">${(log||[]).map(l=>`<li><i style="background:var(--s-${l.status})"></i><span><b>${STAGE_NAME[l.status]}</b> · ${fTime(l.at)}${l.by_name?` · ${esc(l.by_name)}`:''}</span></li>`).join('')}</ul></div>
  <footer><button class="btn" id="pv">${ic('print')} إيصال</button>${o.status!=='cancelled'&&o.status!=='delivered'?`<button class="btn danger ghost" id="cx">إلغاء الطلب</button>`:''}<button class="btn ghost" onclick="__closeModal()">إغلاق</button></footer>`);
  m.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{close_modal();if(b.dataset.st!==o.status)setStatus(id,b.dataset.st)});
  m.querySelector('#pv').onclick=()=>{close_modal();receiptModal(o)};
  const cx=m.querySelector('#cx');if(cx)cx.onclick=async()=>{if(await confirmBox('إلغاء الطلب',`هتلغي الطلب #${o.number} وترجع الكميات للمخزون. متأكد؟`,'إلغاء الطلب',true)){setStatus(id,'cancelled')}};
}
/* ---------- inventory ---------- */
function renderInventory(){
  const adm=isAdmin();const q=S.inv.q.trim();
  let list=S.products.filter(p=>(!q||p.name.includes(q)||p.category.includes(q))&&(!S.inv.low||(p.track_stock&&Number(p.stock)<=Number(p.low_stock))));
  const low=S.products.filter(p=>p.active&&p.track_stock&&Number(p.stock)<=Number(p.low_stock)).length;
  const val=S.products.filter(p=>p.track_stock).reduce((a,p)=>a+Number(p.stock)*Number(p.cost),0);
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>المخزون</h1><p>الأصناف والأسعار والكميات</p></div>${adm?`<button class="btn accent" id="addp">${ic('plus')} صنف جديد</button>`:''}</div>
  <div class="stats"><div class="card stat"><small>عدد الأصناف</small><b class="num">${S.products.filter(p=>p.active).length}</b></div><div class="card stat"><small>مخزون منخفض</small><b class="num" style="color:${low?'var(--danger)':'inherit'}">${low}</b></div>${adm?`<div class="card stat"><small>قيمة المخزون (بالتكلفة)</small><b>${M(val)}</b></div>`:''}</div>
  <div class="toolbar"><input class="inp" id="iq" placeholder="ابحث..." value="${esc(S.inv.q)}"><button class="chip ${S.inv.low?'on':''}" id="ilow">المخزون المنخفض فقط</button></div>
  <div class="card scroll-x"><table class="tbl"><thead><tr><th>الصنف</th><th class="hide-m">التصنيف</th><th>السعر</th>${adm?'<th class="hide-m">التكلفة</th>':''}<th>المخزون</th><th></th></tr></thead><tbody>
  ${list.map(p=>{const lowp=p.track_stock&&Number(p.stock)<=Number(p.low_stock);return `<tr style="${p.active?'':'opacity:.5'}"><td><b>${esc(p.name)}</b>${p.active?'':' <span class="pill">موقوف</span>'}</td><td class="hide-m">${esc(p.category)}</td><td>${M(p.price)}</td>${adm?`<td class="hide-m">${M(p.cost)}</td>`:''}
   <td>${p.track_stock?`<span class="pill ${Number(p.stock)<=0?'bad':lowp?'warn':'ok'} num">${money(p.stock)}</span>`:'<span class="pill">غير محسوب</span>'}</td>
   <td style="text-align:end;white-space:nowrap">${adm?`${p.track_stock?`<button class="btn ghost sm" data-adj="${p.id}">تعديل الكمية</button> `:''}<button class="icon-btn" data-edit="${p.id}">${ic('edit')}</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="6" class="empty">مفيش أصناف</td></tr>`}</tbody></table></div></div>`;
  $('#iq').oninput=e=>{S.inv.q=e.target.value;const pos=e.target.selectionStart;renderInventory();const n=$('#iq');n.focus();n.setSelectionRange(pos,pos)};
  $('#ilow').onclick=()=>{S.inv.low=!S.inv.low;renderInventory()};
  if(adm){$('#addp').onclick=()=>productModal();document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>productModal(S.products.find(p=>p.id===b.dataset.edit)));document.querySelectorAll('[data-adj]').forEach(b=>b.onclick=()=>adjustModal(S.products.find(p=>p.id===b.dataset.adj)))}
}
function productModal(p){
  const e=!!p;p=p||{name:'',category:'',price:'',cost:'',stock:0,track_stock:true,low_stock:5,active:true};
  const cats=[...new Set(S.products.map(x=>x.category))];
  const m=modal(`<header>${e?'تعديل صنف':'صنف جديد'}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <div class="fld"><label class="f">اسم الصنف</label><input class="inp" id="pn" value="${esc(p.name)}" autofocus></div>
  <div class="fld"><label class="f">التصنيف</label><input class="inp" id="pc" list="cl" value="${esc(p.category)}" placeholder="مثال: قهوة"><datalist id="cl">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="row2"><div class="fld"><label class="f">سعر البيع</label><input class="inp" id="pp" inputmode="decimal" value="${esc(p.price)}"></div><div class="fld"><label class="f">التكلفة</label><input class="inp" id="pk" inputmode="decimal" value="${esc(p.cost)}"></div></div>
  <div class="tog"><span>تتبع المخزون (ينقص مع كل طلب)</span><label class="switch"><input type="checkbox" id="pt" ${p.track_stock?'checked':''}><span></span></label></div>
  <div class="row2" id="stk" style="margin-top:12px"><div class="fld"><label class="f">${e?'الكمية الحالية (من زر تعديل الكمية)':'الكمية الافتتاحية'}</label><input class="inp" id="ps" inputmode="decimal" value="${esc(p.stock)}" ${e?'disabled':''}></div><div class="fld"><label class="f">تنبيه عند أقل من</label><input class="inp" id="pl" inputmode="decimal" value="${esc(p.low_stock)}"></div></div>
  ${e?`<div class="tog"><span>الصنف متاح للبيع</span><label class="switch"><input type="checkbox" id="pa" ${p.active?'checked':''}><span></span></label></div>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  const tg=()=>m.querySelector('#stk').style.display=m.querySelector('#pt').checked?'':'none';m.querySelector('#pt').onchange=tg;tg();
  m.querySelector('#sv').onclick=async()=>{
    const name=m.querySelector('#pn').value.trim(),price=Number(m.querySelector('#pp').value),cost=Number(m.querySelector('#pk').value||0);
    if(!name)return toast('اكتب اسم الصنف','err');if(!(price>=0)||m.querySelector('#pp').value==='')return toast('اكتب السعر','err');
    const row={name,category:m.querySelector('#pc').value.trim()||'عام',price,cost,track_stock:m.querySelector('#pt').checked,low_stock:Number(m.querySelector('#pl').value||0)};
    let r;
    if(e){row.active=m.querySelector('#pa').checked;r=await sb.from('products').update(row).eq('id',p.id)}
    else{row.restaurant_id=S.profile.restaurant_id;row.stock=Number(m.querySelector('#ps').value||0);r=await sb.from('products').insert(row)}
    if(r.error)return toast(errMsg(r.error),'err');
    close_modal();await loadProducts();renderInventory();toast('تم الحفظ','ok')};
}
async function adjustModal(p){
  const {data:mv}=await sb.from('stock_movements').select('*').eq('product_id',p.id).order('created_at',{ascending:false}).limit(8);
  const m=modal(`<header>تعديل كمية: ${esc(p.name)}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <p>الكمية الحالية: <b class="num">${money(p.stock)}</b></p>
  <div class="seg" id="ad" style="margin-bottom:12px"><button class="on" data-s="1">إضافة (توريد)</button><button data-s="-1">خصم (تالف/جرد)</button></div>
  <div class="row2"><div class="fld"><label class="f">الكمية</label><input class="inp" id="aq" inputmode="decimal" autofocus></div><div class="fld"><label class="f">السبب</label><input class="inp" id="ar" placeholder="توريد جديد"></div></div>
  ${mv&&mv.length?`<h4 style="margin:10px 0 4px">آخر الحركات</h4><ul class="timeline">${mv.map(x=>`<li><i style="background:${x.delta>0?'var(--ok)':'var(--danger)'}"></i><span><b class="num" dir="ltr">${x.delta>0?'+':''}${money(x.delta)}</b> · ${esc(x.reason||'')} · ${fDate(x.created_at)} ${fTime(x.created_at)}</span></li>`).join('')}</ul>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  let sign=1;m.querySelectorAll('#ad button').forEach(b=>b.onclick=()=>{sign=+b.dataset.s;m.querySelectorAll('#ad button').forEach(x=>x.classList.toggle('on',x===b))});
  m.querySelector('#sv').onclick=async()=>{const q=Number(m.querySelector('#aq').value);if(!(q>0))return toast('اكتب كمية صحيحة','err');
    try{await rpc('adjust_stock',{p_product:p.id,p_delta:sign*q,p_reason:m.querySelector('#ar').value.trim()||(sign>0?'توريد':'خصم يدوي')});close_modal();await loadProducts();renderInventory();toast('تم تعديل الكمية','ok')}catch(e){toast(errMsg(e),'err')}};
}
/* ---------- staff ---------- */
function renderStaffPage(){
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الموظفين</h1><p>إضافة الموظفين وتحديد الصلاحيات</p></div><button class="btn accent" id="adds">${ic('plus')} موظف جديد</button></div>
  <div class="card scroll-x"><table class="tbl"><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الصلاحية</th><th>الحالة</th><th></th></tr></thead><tbody>
  ${S.staff.map(s=>`<tr style="${s.active?'':'opacity:.55'}"><td><b>${esc(s.full_name)}</b>${s.id===S.profile.id?' <span class="pill info">أنت</span>':''}</td><td><span class="num">${esc(s.username)}</span></td><td><span class="pill ${s.role==='admin'?'warn':''}">${s.role==='admin'?'مدير':'موظف'}</span></td><td><span class="pill ${s.active?'ok':'bad'}">${s.active?'نشط':'موقوف'}</span></td><td style="text-align:end"><button class="icon-btn" data-es="${s.id}">${ic('edit')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
  $('#adds').onclick=()=>staffModal();document.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>staffModal(S.staff.find(s=>s.id===b.dataset.es)));
}
function staffModal(s){
  const e=!!s;s=s||{full_name:'',username:'',role:'staff',active:true};
  const m=modal(`<header>${e?'تعديل موظف':'موظف جديد'}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <div class="fld"><label class="f">الاسم</label><input class="inp" id="sn" value="${esc(s.full_name)}" autofocus></div>
  <div class="fld"><label class="f">اسم المستخدم (إنجليزي، بدون مسافات)</label><input class="inp" id="su" dir="ltr" style="text-align:right" value="${esc(s.username)}" ${e?'disabled':''} autocapitalize="none"></div>
  <div class="fld"><label class="f">${e?'كلمة سر جديدة (سيبها فاضية لو مش هتغيرها)':'كلمة السر (6 حروف على الأقل)'}</label><input class="inp" id="sp" dir="ltr" style="text-align:right" type="text" autocomplete="new-password"></div>
  <div class="fld"><label class="f">الصلاحية</label><div class="seg" id="sr"><button data-r="staff" class="${s.role==='staff'?'on':''}">موظف</button><button data-r="admin" class="${s.role==='admin'?'on':''}">مدير</button></div></div>
  ${e?`<div class="tog"><span>الحساب نشط</span><label class="switch"><input type="checkbox" id="sa" ${s.active?'checked':''}><span></span></label></div>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  let role=s.role;m.querySelectorAll('#sr button').forEach(b=>b.onclick=()=>{role=b.dataset.r;m.querySelectorAll('#sr button').forEach(x=>x.classList.toggle('on',x===b))});
  m.querySelector('#sv').onclick=async()=>{const name=m.querySelector('#sn').value.trim();if(!name)return toast('اكتب الاسم','err');
    try{
      if(e)await rpc('update_staff',{p_id:s.id,p_name:name,p_role:role,p_active:m.querySelector('#sa').checked,p_password:m.querySelector('#sp').value||null});
      else await rpc('create_staff',{p_username:m.querySelector('#su').value,p_password:m.querySelector('#sp').value,p_name:name,p_role:role});
      close_modal();await loadStaff();renderStaffPage();toast('تم الحفظ','ok')}catch(er){toast(errMsg(er),'err')}};
}
/* ---------- attendance ---------- */
const hrs=(a,b)=>{const ms=(b?new Date(b):new Date())-new Date(a);const m=Math.max(0,Math.round(ms/60000));return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
async function loadTeam(){
  const {data}=await sb.from('attendance').select('*').eq('work_date',S.att.day).order('check_in');S.att.team=data||[];
}
async function renderAttendancePage(){
  S.att.day=S.att.day||cairoToday();
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الحضور والانصراف</h1><p>${fDay(new Date())}</p></div></div>
  <div id="shift"></div>${isAdmin()?`<div class="seg" style="max-width:340px;margin:18px 0"><button data-t="me" class="${S.att.tab==='me'?'on':''}">سجلي</button><button data-t="team" class="${S.att.tab==='team'?'on':''}">الفريق</button></div>`:''}<div id="attbody"></div></div>`;
  document.querySelectorAll('.seg [data-t]').forEach(b=>b.onclick=()=>{S.att.tab=b.dataset.t;renderAttendancePage()});
  if(isAdmin()&&S.att.tab==='team')await loadTeam();
  renderAttendance();
}
function renderAttendance(){
  const sh=$('#shift');if(!sh)return;const o=S.att.open;
  sh.innerHTML=`<div class="card shift"><div style="flex:1;min-width:200px"><small style="color:var(--muted);font-weight:700">حالتك الآن</small><div class="big">${o?`<span class="dot" style="background:var(--ok)"></span>حاضر`:`<span class="dot" style="background:#b8b29f"></span>غير مسجل`}</div>${o?`<div style="color:var(--muted)">من الساعة <b class="num">${fTime(o.check_in)}</b> · <span class="num">${hrs(o.check_in)}</span> ساعة</div>`:''}</div>
  <button class="btn lg ${o?'danger':''}" id="ci">${o?'تسجيل انصراف':'تسجيل حضور'}</button></div>`;
  $('#ci').onclick=async()=>{const b=$('#ci');b.disabled=true;try{await rpc(o?'check_out':'check_in');await loadMyAttendance();if(S.att.tab==='team')await loadTeam();toast(o?'تم تسجيل الانصراف':'تم تسجيل الحضور','ok');renderAttendance()}catch(e){toast(errMsg(e),'err');b.disabled=false}};
  const body=$('#attbody');
  if(S.att.tab==='team'&&isAdmin()){
    const recs=S.att.team;
    body.innerHTML=`<div class="toolbar"><input class="inp" type="date" id="ad" value="${S.att.day}" style="max-width:200px"><button class="chip" id="td">اليوم</button></div>
    <div class="card scroll-x"><table class="tbl"><thead><tr><th>الموظف</th><th>الحالة</th><th>حضور</th><th>انصراف</th><th>الساعات</th></tr></thead><tbody>
    ${S.staff.filter(s=>s.active||recs.some(r=>r.user_id===s.id)).map(s=>{const rs=recs.filter(r=>r.user_id===s.id);const openR=rs.find(r=>!r.check_out);
      const mins=rs.reduce((a,r)=>a+Math.round(((r.check_out?new Date(r.check_out):new Date())-new Date(r.check_in))/60000),0);
      return `<tr><td><b>${esc(s.full_name)}</b><div style="font-size:12px;color:var(--muted)">${s.role==='admin'?'مدير':'موظف'}</div></td><td><span class="pill ${openR?'ok':rs.length?'info':'bad'}">${openR?'حاضر الآن':rs.length?'انصرف':'غائب'}</span></td>
      <td>${rs.map(r=>`<div class="num">${fTime(r.check_in)}</div>`).join('')||'—'}</td><td>${rs.map(r=>r.check_out?`<div class="num">${fTime(r.check_out)}</div>`:'<div>—</div>').join('')||'—'}</td><td>${rs.length?`<b class="num">${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}</b>`:'—'}</td></tr>`}).join('')}</tbody></table></div>`;
    $('#ad').onchange=async e=>{S.att.day=e.target.value||cairoToday();await loadTeam();renderAttendance()};$('#td').onclick=async()=>{S.att.day=cairoToday();await loadTeam();renderAttendance()};
  }else{
    body.innerHTML=`<h3 style="margin:6px 0 10px">سجل حضوري</h3><div class="card scroll-x"><table class="tbl"><thead><tr><th>اليوم</th><th>حضور</th><th>انصراف</th><th>الساعات</th></tr></thead><tbody>
    ${S.att.mine.map(a=>`<tr><td>${fDay(a.check_in)}</td><td class="num">${fTime(a.check_in)}</td><td>${a.check_out?`<span class="num">${fTime(a.check_out)}</span>`:'<span class="pill ok">حاضر</span>'}</td><td><b class="num">${hrs(a.check_in,a.check_out)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="empty">لا يوجد سجل بعد</td></tr>'}</tbody></table></div>`;
  }
}
/* ---------- shift close ---------- */
function shiftWindowOrders(){
  if(!S.shift)return [];
  const from=new Date(S.shift.opened_at).getTime();
  return S.orders.filter(o=>o.status!=='cancelled'&&new Date(o.created_at).getTime()>=from);
}
function shiftLive(){
  const os=shiftWindowOrders();const map=new Map();
  let qty=0,sub=0,disc=0,svc=0,tax=0,total=0;
  os.forEach(o=>{
    sub+=Number(o.subtotal)||0;disc+=Number(o.discount)||0;svc+=Number(o.service)||0;tax+=Number(o.tax)||0;total+=Number(o.total)||0;
    (o.order_items||[]).forEach(i=>{
      const k=i.name+'|'+i.price;const l=map.get(k)||{name:i.name,price:Number(i.price)||0,qty:0};
      l.qty+=Number(i.qty)||0;map.set(k,l);qty+=Number(i.qty)||0;
    });
  });
  const lines=[...map.values()].map(l=>({name:l.name,price:l.price,qty:l.qty,total:Math.round(l.qty*l.price*100)/100}))
    .sort((a,b)=>b.total-a.total||String(a.name).localeCompare(String(b.name),'ar'));
  return {count:os.length,qty,sub,disc,svc,tax,total,lines};
}
function renderShift(){
  const live=shiftLive();
  const closed=S.shifts.filter(x=>x.status==='closed').slice(0,15);
  const head=`<div class="ph"><div><h1>الشيفت</h1><p>${S.shift?'الشيفت شغال — الأرقام بتتحدث مع كل طلب':'مفيش شيفت مفتوح'}</p></div>${S.shift?`<button class="btn accent" id="sclose">${ic('print')} تقفيل الشيفت وطباعة</button>`:''}</div>`;
  const statusCard=S.shift?`<div class="card pad sec">
    <div class="sh-hd"><div><span class="pill ok">مفتوح</span> <b>${esc(S.shift.opened_by_name||'')}</b> <span class="sh-meta">فتح ${fDate(S.shift.opened_at)} · ${fTime(S.shift.opened_at)}</span></div><button class="btn ghost sm" id="srefresh">تحديث</button></div>
    <div class="stats" style="margin:14px 0 0">
      <div class="card stat"><small>طلبات</small><b class="num">${live.count}</b></div>
      <div class="card stat"><small>أصناف مباعة</small><b class="num">${money(live.qty)}</b></div>
      <div class="card stat"><small>إجمالي الشيفت</small><b>${M(live.total)}</b></div>
    </div>
    ${live.lines.length?`<div class="scroll-x" style="margin-top:16px"><table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th><th>سعر الواحد</th><th>الإجمالي</th></tr></thead><tbody>${live.lines.map(l=>`<tr><td><b>${esc(l.name)}</b></td><td><span class="num">${money(l.qty)}</span></td><td>${M(l.price)}</td><td><b>${M(l.total)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="note">لسه مفيش طلبات في الشيفت ده.</p>`}
    <p class="note">التقفيل بيحسب الفترة من ${fTime(S.shift.opened_at)} لحد وقت التقفيل، ويطبع فاتورة A4 بكل صنف وكميته وسعره وإجمالي المبلغ.</p>
  </div>`:`<div class="card pad sec"><div class="sh-hd"><div><span class="pill bad">مقفول</span> <span class="sh-meta">افتح شيفت قبل ما تبدأ تاخد طلبات، عشان المبيعات تتجمع في فاتورة واحدة.</span></div><button class="btn accent" id="sopen">${ic('cash')} فتح شيفت</button></div></div>`;
  const hist=`<div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:14px"><h3 style="margin:0">شيفتات مقفولة</h3></div>${closed.length?`<div class="scroll-x"><table class="tbl"><thead><tr><th>الفترة</th><th>المسؤول</th><th>طلبات</th><th>الإجمالي</th><th></th></tr></thead><tbody>${closed.map(x=>{const sm=x.summary||{};return `<tr><td><span class="num">${fDateN(x.opened_at)}</span> ${fTime(x.opened_at)} → ${fTime(x.closed_at)}</td><td>${esc(x.closed_by_name||x.opened_by_name||'')}</td><td><span class="num">${sm.orders||0}</span></td><td><b>${M(sm.total||0)}</b></td><td style="text-align:end"><button class="btn ghost sm" data-ps="${x.id}">${ic('print')} طباعة</button></td></tr>`}).join('')}</tbody></table></div>`:`<p class="note" style="padding:0 18px 18px">مفيش شيفتات مقفولة بعد.</p>`}</div>`;
  $('#main').innerHTML=`<div class="page">${head}${statusCard}${hist}</div>`;
  const bOpen=$('#sopen');if(bOpen)bOpen.onclick=openShiftNow;
  const bCls=$('#sclose');if(bCls)bCls.onclick=closeShiftNow;
  const bRef=$('#srefresh');if(bRef)bRef.onclick=async()=>{await loadOrders();renderShift()};
  document.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{const x=S.shifts.find(y=>y.id===b.dataset.ps);if(x&&x.summary)printShift(x.summary);else toast('مفيش ملخص محفوظ للشيفت ده','err')});
}
async function openShiftNow(){
  try{await rpc('open_shift');await loadShifts();renderShift();toast('تم فتح الشيفت','ok')}catch(e){toast(errMsg(e),'err')}
}
async function closeShiftNow(){
  if(!S.shift)return;
  const live=shiftLive();
  const ok=await confirmBox('تقفيل الشيفت',`هيتقفل الشيفت وتطلع فاتورة فيها ${live.count} طلب بإجمالي ${money(live.total)} ${cur()}. متأكد؟`,'اقفل واطبع');
  if(!ok)return;
  const b=$('#sclose');if(b){b.disabled=true;b.textContent='جاري التقفيل...'}
  try{
    const sum=await rpc('close_shift',{p_id:S.shift.id});
    await loadShifts();renderShift();printShift(sum);toast('تم تقفيل الشيفت','ok');
  }catch(e){toast(errMsg(e),'err');const b2=$('#sclose');if(b2){b2.disabled=false;b2.innerHTML=ic('print')+' تقفيل الشيفت وطباعة'}}
}
function a4HTML(s){
  const c=cfg(),r=S.rest,cu=esc(c.currency||'ج.م');
  const rows=(s.lines||[]).map((l,i)=>`<tr><td class="c">${i+1}</td><td>${esc(l.name)}</td><td class="n">${money(l.qty)}</td><td class="n">${money(l.price)}</td><td class="n">${money(l.total)}</td></tr>`).join('');
  const payRow=Object.entries(s.pay||{}).map(([k,v])=>`<span class="a4-chip">${PAY[k]||esc(k)}: <b class="num">${money(v)}</b> ${cu}</span>`).join(' ');
  const typeRow=Object.entries(s.types||{}).map(([k,v])=>`${TYPES[k]||esc(k)}: <b class="num">${v}</b>`).join(' · ');
  return `<div class="a4doc">
  <header class="a4-h">
    <div class="a4-brand">${r.logo?`<img src="${esc(r.logo)}" alt="">`:''}<div><h1>${esc(s.restaurant||r.name)}</h1>${c.address?`<div>${esc(c.address)}</div>`:''}${c.phone?`<div class="num">${esc(c.phone)}</div>`:''}${c.tax_number?`<div>الرقم الضريبي: <span class="num">${esc(c.tax_number)}</span></div>`:''}</div></div>
    <div class="a4-t"><div class="a4-title">فاتورة تقفيل شيفت</div><div class="a4-sub">ملخص الأصناف المباعة</div></div>
  </header>
  <div class="a4-meta">
    <div><span>من</span><b><span class="num">${fDateN(s.from)}</span> ${fTime(s.from)}</b></div>
    <div><span>إلى</span><b><span class="num">${fDateN(s.to)}</span> ${fTime(s.to)}</b></div>
    <div><span>فتح الشيفت</span><b>${esc(s.opened_by||'')}</b></div>
    <div><span>قفل الشيفت</span><b>${esc(s.closed_by||'')}</b></div>
    <div><span>عدد الطلبات</span><b class="num">${s.orders||0}</b></div>
    <div><span>عدد الأصناف</span><b class="num">${money(s.qty||0)}</b></div>
  </div>
  <table class="a4-tbl"><thead><tr><th class="c">#</th><th>الصنف</th><th class="n">الكمية</th><th class="n">سعر الواحد (${cu})</th><th class="n">الإجمالي (${cu})</th></tr></thead>
  <tbody>${rows||'<tr><td colspan="5" class="c">مفيش مبيعات في الشيفت ده</td></tr>'}</tbody></table>
  <div class="a4-bottom">
    <div class="a4-side"><div class="a4-box"><div class="a4-boxh">الدفع</div><div>${payRow||'—'}</div>${typeRow?`<div style="margin-top:2mm">${typeRow}</div>`:''}${Number(s.cancelled)>0?`<div style="margin-top:2mm">طلبات ملغية (مش محسوبة): <b class="num">${s.cancelled}</b></div>`:''}</div></div>
    <div class="a4-tot">
      <div><span>إجمالي الأصناف</span><b class="num">${money(s.subtotal)} ${cu}</b></div>
      ${Number(s.discount)>0?`<div><span>الخصم</span><b class="num">- ${money(s.discount)} ${cu}</b></div>`:''}
      ${Number(s.service)>0?`<div><span>خدمة ${money(c.service_percent)}%</span><b class="num">${money(s.service)} ${cu}</b></div>`:''}
      ${Number(s.tax)>0?`<div><span>ضريبة ${money(c.tax_percent)}%</span><b class="num">${money(s.tax)} ${cu}</b></div>`:''}
      <div class="a4-grand"><span>الإجمالي العام</span><b class="num">${money(s.total)} ${cu}</b></div>
    </div>
  </div>
  <div class="a4-sign"><div>توقيع الكاشير</div><div>توقيع المدير</div></div>
  <footer class="a4-foot">فاتورة تقفيل شيفت · تقرير داخلي · طُبعت ${fDateN(new Date().toISOString())} ${fTime(new Date().toISOString())}</footer>
  </div>`;
}
function printShift(sum){
  const pa=$('#print-area');pa.className='a4';pa.innerHTML=a4HTML(sum);
  let st=$('#pg-style');if(!st){st=document.createElement('style');st.id='pg-style';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:12mm}}';
  setTimeout(()=>window.print(),150);
}

/* ---------- settings ---------- */
function renderSettings(){
  const c=cfg();const D=S._draft={name:S.rest.name,logo:S.rest.logo||'',settings:JSON.parse(JSON.stringify(c))};
  const T=(k,l)=>`<div class="tog"><span>${l}</span><label class="switch"><input type="checkbox" data-k="${k}" ${c[k]?'checked':''}><span></span></label></div>`;
  const menuUrl=()=>location.origin+'/menu/'+S.rest.slug;
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الإعدادات</h1><p>بيانات المطعم وتصميم الفاتورة</p></div><button class="btn accent" id="save">حفظ الإعدادات</button></div>
  <div class="set"><div>
   <div class="card pad sec"><h3>بيانات المطعم</h3><div class="logo-up fld"><div id="lgp">${D.logo?`<img src="${esc(D.logo)}">`:`<div class="ph0">${ic('img')}</div>`}</div><div><button class="btn ghost sm" id="lgb">${ic('img')} رفع اللوجو</button> <button class="btn ghost sm" id="lgx">حذف</button><input type="file" id="lgf" accept="image/*" hidden><div style="font-size:12px;color:var(--muted);margin-top:4px">يظهر في الإيصال وفي الشاشة</div></div></div>
    <div class="fld"><label class="f">اسم المطعم</label><input class="inp" id="rn" value="${esc(S.rest.name)}"></div>
    <div class="row2"><div class="fld"><label class="f">رقم التليفون</label><input class="inp" data-t="phone" value="${esc(c.phone)}"></div><div class="fld"><label class="f">الرقم الضريبي</label><input class="inp" data-t="tax_number" value="${esc(c.tax_number)}"></div></div>
    <div class="fld"><label class="f">العنوان</label><input class="inp" data-t="address" value="${esc(c.address)}"></div></div>
   <div class="card pad sec"><h3>منيو العملاء</h3>
    <p style="color:var(--muted);font-size:13px;margin:0 0 10px">ده اللينك اللي تبعته للعملاء. أي طلب منه بينزل على لوحة الطلبات على طول، من غير ما حد يكتبه تاني.</p>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input class="inp" id="mlink" readonly dir="ltr" style="text-align:left;flex:1;min-width:200px" value="${esc(menuUrl())}"><button class="btn ghost sm" id="mcopy">${ic('note')} نسخ اللينك</button><a class="btn ghost sm" href="${esc(menuUrl())}" target="_blank" rel="noopener">فتح المنيو</a></div>
    <div class="fld" style="margin-top:12px"><label class="f">كود المطعم في اللينك</label>
     <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;direction:ltr">
       <span style="color:var(--muted);font-size:13px">/menu/</span>
       <input class="inp" id="slg" value="${esc(S.rest.slug)}" dir="ltr" style="text-align:left;max-width:220px">
       <button class="btn ghost sm" id="slgsave">حفظ الكود</button>
     </div>
     <div id="slgmsg" style="font-size:12px;color:var(--muted);margin-top:6px">لو غيّرت الكود، اللينك القديم وأي كود QR مطبوع هيبطلوا يشتغلوا.</div></div></div>
   <div class="card pad sec"><h3>الخدمة والضريبة</h3><div class="row2"><div class="fld"><label class="f">نسبة الخدمة % (للصالة فقط)</label><input class="inp" data-n="service_percent" inputmode="decimal" value="${esc(c.service_percent)}"></div><div class="fld"><label class="f">نسبة الضريبة %</label><input class="inp" data-n="tax_percent" inputmode="decimal" value="${esc(c.tax_percent)}"></div></div>
    <div class="fld"><label class="f">العملة</label><input class="inp" data-t="currency" value="${esc(c.currency)}" style="max-width:140px"></div>
    <div class="fld"><label class="f">سعر الدليفري (يظهر في منيو العملاء)</label><input class="inp" data-n="delivery_fee" inputmode="decimal" value="${esc(c.delivery_fee)}" style="max-width:140px"></div></div>
   <div class="card pad sec"><h3>تصميم الفاتورة</h3>
    <div class="fld"><label class="f">نص أعلى الفاتورة</label><textarea class="inp" data-t="header_text" placeholder="مثال: أهلاً بيك">${esc(c.header_text)}</textarea></div>
    <div class="fld"><label class="f">نص أسفل الفاتورة</label><textarea class="inp" data-t="footer_text">${esc(c.footer_text)}</textarea></div>
    <div class="fld"><label class="f">عرض الورق</label><div class="seg" id="pp" style="max-width:260px"><button data-v="80" class="${c.paper!=='58'?'on':''}">80 مم</button><button data-v="58" class="${c.paper==='58'?'on':''}">58 مم</button></div></div>
    ${T('show_logo','إظهار اللوجو')}${T('show_name','إظهار اسم المطعم')}${T('show_contact','إظهار العنوان والتليفون')}${T('show_tax_number','إظهار الرقم الضريبي')}${T('show_order_no','رقم الطلب')}${T('show_date','التاريخ والوقت')}${T('show_type','نوع الطلب')}${T('show_table','رقم الطاولة')}${T('show_customer','بيانات العميل')}${T('show_cashier','اسم الكاشير')}${T('show_item_notes','ملاحظات الأصناف')}${T('show_totals_breakdown','تفصيل الخصم والخدمة والضريبة')}
   </div>
   <div class="card pad sec"><h3>الطباعة</h3><div class="tog"><span>طباعة الإيصال تلقائياً بعد كل طلب (على هذا الجهاز)</span><label class="switch"><input type="checkbox" id="ap" ${S.autoPrint?'checked':''}><span></span></label></div></div>
  </div>
  <div class="preview"><div class="pvt">معاينة الإيصال</div><div class="paper-wrap" id="pv"></div><button class="btn ghost sm" id="ptest">${ic('print')} طباعة تجريبية</button></div></div></div>`;
  $('#slg').oninput=e=>{e.target.value=slugify(e.target.value)};
  $('#slgsave').onclick=async()=>{
    const v=slugify($('#slg').value);const m=$('#slgmsg');
    if(!v||v===S.rest.slug){m.textContent='الكود زي ما هو.';return}
    const b=$('#slgsave');b.disabled=true;b.textContent='بيتحفظ...';
    try{
      const {data,error}=await sb.rpc('slug_available',{p_slug:v});
      if(error)throw error;
      if(!data)throw new Error('اللينك ده محجوز، جرّب اسم تاني');
      const nl=await rpc('change_slug',{p_slug:v});
      S.rest.slug=nl;
      $('#mlink').value=menuUrl();
      m.textContent='اتحفظ. اللينك الجديد: /menu/'+nl;m.style.color='var(--ok)';
      toast('تم تغيير كود المطعم','ok');
    }catch(e){m.textContent=e.message||errMsg(e);m.style.color='var(--danger)';toast(e.message||errMsg(e),'err')}
    b.disabled=false;b.textContent='حفظ الكود';
  };
  $('#mcopy').onclick=async()=>{try{await navigator.clipboard.writeText(menuUrl())}catch(e){const i=$('#mlink');i.select();document.execCommand('copy')}toast('تم نسخ لينك المنيو','ok')};
  const draftRest=()=>Object.assign({},S.rest,{name:D.name,logo:D.logo||null,settings:D.settings});
  const sample=()=>{const now=new Date().toISOString();const sv=Number(D.settings.service_percent)||0,tx=Number(D.settings.tax_percent)||0;const sub=215,dis=15,base=sub-dis,s=Math.round(base*sv)/100,t=Math.round((base+s)*tx)/100;
    return {number:128,type:'dine_in',table_no:'7',customer_name:'أحمد',created_at:now,created_by_name:S.profile.full_name,subtotal:sub,discount:dis,service:s,tax:t,total:base+s+t,payment_method:'cash',order_items:[{name:'كابتشينو',qty:2,price:55,notes:'سكر زيادة'},{name:'تشيز كيك',qty:1,price:75},{name:'كرواسون جبنة',qty:1,price:30}]}};
  const prev=()=>{const keep=S.rest;S.rest=draftRest();const o=sample();$('#pv').innerHTML=receiptHTML(o,o.order_items);S.rest=keep};
  document.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{D.settings[i.dataset.k]=i.checked;prev()});
  document.querySelectorAll('[data-t]').forEach(i=>i.oninput=()=>{D.settings[i.dataset.t]=i.value;prev()});
  document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{D.settings[i.dataset.n]=Number(i.value)||0;prev()});
  $('#rn').oninput=e=>{D.name=e.target.value;prev()};
  $('#pp').querySelectorAll('button').forEach(b=>b.onclick=()=>{D.settings.paper=b.dataset.v;$('#pp').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));prev()});
  $('#lgb').onclick=()=>$('#lgf').click();
  $('#lgx').onclick=()=>{D.logo='';$('#lgp').innerHTML=`<div class="ph0">${ic('img')}</div>`;prev()};
  $('#lgf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{D.logo=await resizeLogo(f);$('#lgp').innerHTML=`<img src="${D.logo}">`;prev()}catch(er){toast('تعذر قراءة الصورة','err')}};
  $('#ap').onchange=e=>{S.autoPrint=e.target.checked;localStorage.setItem('ap',S.autoPrint?'1':'0')};
  $('#ptest').onclick=()=>printOrder(sample(),draftRest());
  $('#save').onclick=async()=>{
    if(!D.name.trim())return toast('اكتب اسم المطعم','err');
    const b=$('#save');b.disabled=true;
    const {error}=await sb.from('restaurants').update({name:D.name.trim(),logo:D.logo||null,settings:D.settings}).eq('id',S.rest.id);
    b.disabled=false;if(error)return toast(errMsg(error),'err');
    S.rest.name=D.name.trim();S.rest.logo=D.logo||null;S.rest.settings=D.settings;renderShell();route();toast('تم حفظ الإعدادات','ok');
  };
  prev();
}
function resizeLogo(file){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const max=256,r=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/png'))};img.onerror=rej;img.src=u})}
/* ---------- reports ---------- */
const dAdd=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dShort=d=>new Date(d+'T12:00:00Z').toLocaleDateString('ar-EG-u-nu-latn',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
function repRange(){
  const t=cairoToday(),R=S.rep;
  const m={today:[t,dAdd(t,1)],yest:[dAdd(t,-1),t],'7':[dAdd(t,-6),dAdd(t,1)],'30':[dAdd(t,-29),dAdd(t,1)],month:[t.slice(0,8)+'01',dAdd(t,1)]};
  if(R.p==='custom'){const f=R.from||dAdd(t,-6),to=R.to||t;return f<=to?[f,dAdd(to,1)]:[to,dAdd(f,1)]}
  return m[R.p]||m['7'];
}
async function renderReports(){
  const R=S.rep;
  const chips=[['today','اليوم'],['yest','أمس'],['7','آخر ٧ أيام'],['30','آخر ٣٠ يوم'],['month','الشهر ده'],['custom','فترة مخصصة']];
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>التقارير</h1><p>مبيعات وأرباح أي فترة — للمدير فقط</p></div>
    <button class="btn ghost" id="rcsv">${ic('dl')} تصدير CSV</button></div>
    <div class="toolbar" style="margin-bottom:12px">${chips.map(([k,l])=>`<button class="chip${R.p===k?' on':''}" data-rp="${k}">${l}</button>`).join('')}</div>
    ${R.p==='custom'?`<div class="card pad" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px">
      <div class="fld" style="flex:1;min-width:150px"><label class="f">من</label><input class="inp" type="date" id="rfrom" value="${esc(R.from||dAdd(cairoToday(),-6))}"></div>
      <div class="fld" style="flex:1;min-width:150px"><label class="f">إلى</label><input class="inp" type="date" id="rto" value="${esc(R.to||cairoToday())}"></div>
      <button class="btn accent" id="rgo">اعرض</button></div>`:''}
    <div id="repBody"><div class="card pad note">جاري تحميل التقرير...</div></div></div>`;
  document.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{R.p=b.dataset.rp;renderReports()});
  const go=$('#rgo');if(go)go.onclick=()=>{R.from=$('#rfrom').value;R.to=$('#rto').value;renderReports()};
  $('#rcsv').onclick=repCSV;
  const [from,to]=repRange();
  try{R.data=await rpc('report_data',{p_from:from,p_to:to})}catch(e){R.data=null;toast(errMsg(e),'err')}
  renderRepBody(from,to);
}
function renderRepBody(from,to){
  const B=$('#repBody');if(!B)return;
  const D=S.rep.data;
  if(!D){B.innerHTML=`<div class="card pad note">مش قادر أجيب التقرير دلوقتي. جرّب تحدّث الصفحة.</div>`;return}
  const t=D.totals||{},days=D.days||[],items=D.items||[],hours=D.hours||[];
  const period=`من <span class="num">${dShort(from)}</span> إلى <span class="num">${dShort(dAdd(to,-1))}</span>`;
  if(!Number(t.orders)){B.innerHTML=`<div class="card pad"><h3 style="margin:0 0 6px">مفيش طلبات في الفترة دي</h3><p class="note" style="margin:0">${period}. جرّب فترة أوسع.</p></div>`;return}
  const maxD=Math.max(1,...days.map(d=>Number(d.total)));
  const maxI=Math.max(1,...items.map(i=>Number(i.total)));
  const maxH=Math.max(1,...hours.map(h=>Number(h.total)));
  const sub=Math.max(1,Number(t.subtotal));
  const margin=Number(t.subtotal)>0?Math.round(Number(t.profit)/Number(t.subtotal)*1000)/10:0;
  const kvRow=(k,v,strong)=>`<tr><td>${strong?`<b>${k}</b>`:k}</td><td style="text-align:end">${strong?`<b>${v}</b>`:v}</td></tr>`;
  const byTotal=o=>Object.entries(o||{}).sort((a,b)=>Number(b[1].total)-Number(a[1].total));
  B.innerHTML=`<p class="note" style="margin:0 0 12px">${period} · الطلبات الملغية مش محسوبة</p>
  <div class="stats">
    <div class="card stat"><small>إجمالي المبيعات</small><b>${M(t.total)}</b></div>
    <div class="card stat"><small>عدد الطلبات</small><b class="num">${t.orders}</b></div>
    <div class="card stat"><small>متوسط الطلب</small><b>${M(t.avg)}</b></div>
    <div class="card stat"><small>أصناف مباعة</small><b class="num">${money(t.qty)}</b></div>
    <div class="card stat"><small>ربح الأصناف</small><b>${M(t.profit)}</b><small class="num">${margin}% من قيمة الأصناف</small></div>
  </div>
  <div class="rgrid">
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">التفاصيل المالية</h3></div>
      <table class="tbl"><tbody>
        ${kvRow('إجمالي الأصناف',M(t.subtotal))}
        ${Number(t.discount)?kvRow('الخصومات','- '+M(t.discount)):''}
        ${Number(t.service)?kvRow('الخدمة',M(t.service)):''}
        ${Number(t.tax)?kvRow('الضريبة',M(t.tax)):''}
        ${kvRow('الإجمالي',M(t.total),true)}
        ${kvRow('تكلفة الأصناف',M(t.cogs))}
        ${kvRow('ربح الأصناف',M(t.profit),true)}
      </tbody></table></div>
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">المبيعات يوم بيوم</h3></div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th>اليوم</th><th>طلبات</th><th>الإجمالي</th><th style="width:30%"></th></tr></thead><tbody>
      ${days.map(d=>`<tr><td><span class="num">${dShort(d.d)}</span></td><td><span class="num">${d.orders}</span></td><td><b>${M(d.total)}</b></td><td><div class="rbar"><i style="width:${Math.round(Number(d.total)/maxD*100)}%"></i></div></td></tr>`).join('')}
      </tbody></table></div></div>
  </div>
  <div class="card sec" style="overflow:hidden;margin-bottom:16px"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">الأصناف الأكثر مبيعاً</h3><p class="note" style="margin:4px 0 0">${items.length} صنف في الفترة · معروض أول ${Math.min(12,items.length)}</p></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th><th>القيمة</th><th>النسبة</th><th style="width:24%"></th></tr></thead><tbody>
    ${items.slice(0,12).map(i=>`<tr><td><b>${esc(i.name)}</b></td><td><span class="num">${money(i.qty)}</span></td><td>${M(i.total)}</td><td><span class="num">${Math.round(Number(i.total)/sub*100)}%</span></td><td><div class="rbar"><i style="width:${Math.round(Number(i.total)/maxI*100)}%"></i></div></td></tr>`).join('')}
    </tbody></table></div></div>
  <div class="rgrid">
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">أنواع الطلبات</h3></div>
      <table class="tbl"><tbody>${byTotal(D.types).map(([k,v])=>`<tr><td>${TYPES[k]||esc(k)}</td><td style="text-align:end"><span class="num">${v.orders}</span> طلب</td><td style="text-align:end"><b>${M(v.total)}</b></td></tr>`).join('')}</tbody></table></div>
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">طرق الدفع</h3></div>
      <table class="tbl"><tbody>${byTotal(D.pay).map(([k,v])=>`<tr><td>${PAY[k]||esc(k)}</td><td style="text-align:end"><span class="num">${v.orders}</span> طلب</td><td style="text-align:end"><b>${M(v.total)}</b></td></tr>`).join('')}</tbody></table></div>
  </div>
  <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:6px"><h3 style="margin:0">أوقات الذروة</h3><p class="note" style="margin:4px 0 0">مبيعات كل ساعة في الفترة</p></div>
    <div class="pad" style="padding-top:4px">${hours.map(h=>`<div class="rrow" style="margin:7px 0"><b class="num" style="min-width:62px">${String(h.h).padStart(2,'0')}:00</b><div class="rbar" style="flex:1"><i style="width:${Math.round(Number(h.total)/maxH*100)}%"></i></div><b style="min-width:96px;text-align:end">${M(h.total)}</b></div>`).join('')}</div></div>`;
}
function repCSV(){
  const D=S.rep.data;if(!D)return toast('مفيش تقرير محمّل','err');
  const [from,to]=repRange();const t=D.totals||{};
  const q=v=>{const s=String(v==null?'':v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const L=[];
  L.push(['تقرير مبيعات',from,dAdd(to,-1)].map(q).join(','));
  L.push('');
  L.push(['المؤشر','القيمة'].join(','));
  [['إجمالي المبيعات',t.total],['عدد الطلبات',t.orders],['متوسط الطلب',t.avg],['أصناف مباعة',t.qty],['إجمالي الأصناف',t.subtotal],['الخصومات',t.discount],['الخدمة',t.service],['الضريبة',t.tax],['تكلفة الأصناف',t.cogs],['ربح الأصناف',t.profit]].forEach(r=>L.push(r.map(q).join(',')));
  L.push('');
  L.push(['اليوم','طلبات','الإجمالي'].join(','));
  (D.days||[]).forEach(d=>L.push([d.d,d.orders,d.total].map(q).join(',')));
  L.push('');
  L.push(['الصنف','الكمية','القيمة','التكلفة'].join(','));
  (D.items||[]).forEach(i=>L.push([i.name,i.qty,i.total,i.cogs].map(q).join(',')));
  L.push('');
  L.push(['نوع الطلب','طلبات','الإجمالي'].join(','));
  Object.entries(D.types||{}).forEach(([k,v])=>L.push([TYPES[k]||k,v.orders,v.total].map(q).join(',')));
  L.push('');
  L.push(['طريقة الدفع','طلبات','الإجمالي'].join(','));
  Object.entries(D.pay||{}).forEach(([k,v])=>L.push([PAY[k]||k,v.orders,v.total].map(q).join(',')));
  const csv='\ufeff'+L.join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`report-${from}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  toast('تم تصدير التقرير','ok');
}

/* ---------- kitchen display ---------- */
function elapsedText(iso){
  const s=Math.max(0,Math.floor((Date.now()-new Date(iso).getTime())/1000));
  const m=Math.floor(s/60),r=s%60;
  if(m>=1440){const d=Math.floor(m/1440);return d+' يوم'}
  if(m>=60){const h=Math.floor(m/60);return h+' س '+(m%60)+' د'}
  return (m<10?'0':'')+m+':'+(r<10?'0':'')+r;
}
function kdsCard(o){
  const items=(o.order_items||[]).map(i=>`<li><b class="num">${money(i.qty)}×</b><span>${esc(i.name)}${i.notes?` <em>${esc(i.notes)}</em>`:''}</span></li>`).join('');
  const who=o.type==='dine_in'?(o.table_no?`طاولة ${esc(o.table_no)}`:'صالة'):TYPES[o.type];
  const next=NEXT[o.status];
  return `<div class="kcard s-${o.status}" data-oid="${o.id}">
    <div class="kc-hd"><b class="num">#${o.number}</b><span class="kc-who">${who}</span><span class="kc-el num" data-el="${esc(o.created_at)}">${elapsedText(o.created_at)}</span></div>
    <ul class="kc-items">${items}</ul>
    ${o.notes?`<div class="kc-note">${esc(o.notes)}</div>`:''}
    ${next?`<button class="kc-go s-${next}" data-kact="${next}">${GO_LABEL[o.status]}</button>`:''}
  </div>`;
}
function renderKitchen(){
  $('#main').innerHTML=`<div class="kds-wrap">
   <div class="kds-hd">
     <div class="kds-brand">${logoImg()}<div><b>${esc(S.rest.name)}</b><small>شاشة المطبخ</small></div></div>
     <div id="kdscounts" style="display:flex;flex-wrap:wrap;gap:6px"></div>
     <div style="display:flex;gap:8px;align-items:center">
       <button class="icon-btn" id="kdssnd" title="صوت التنبيه">${ic(S.sound?'vol':'mute')}</button>
       <a class="btn ghost sm" href="#/orders" style="color:#eef3ef;border:1px solid #ffffff33;background:transparent">${ic('out')} خروج</a>
     </div>
   </div>
   <div class="kds-cols" id="kdscols"></div></div>`;
  $('#kdssnd').onclick=()=>{S.sound=!S.sound;localStorage.setItem('snd',S.sound?'1':'0');$('#kdssnd').innerHTML=ic(S.sound?'vol':'mute')};
  renderKDSBody();
}
function renderKDSBody(){
  const C=$('#kdscols');if(!C)return;
  const cols=[['new','جديد'],['preparing','في التحضير'],['ready','جاهز']];
  const cnt=$('#kdscounts');
  if(cnt)cnt.innerHTML=cols.map(([k,l])=>`<span class="kds-pill s-${k}"><b class="num">${S.orders.filter(o=>o.status===k).length}</b> ${l}</span>`).join('');
  C.innerHTML=cols.map(([k,l])=>{
    const list=S.orders.filter(o=>o.status===k).slice().sort((a,b)=>a.created_at<b.created_at?-1:1);
    return `<div class="kcol"><div class="kcol-h s-${k}"><span>${l}</span><span class="num">${list.length}</span></div>
      <div class="kcol-b">${list.length?list.map(kdsCard).join(''):'<div class="kempty">مفيش طلبات</div>'}</div></div>`;
  }).join('');
  C.querySelectorAll('[data-kact]').forEach(b=>b.onclick=()=>{
    const id=b.closest('[data-oid]').dataset.oid;
    setStatus(id,b.dataset.kact);
  });
}

window.__app={S,sb};
if(!window.__MENU)boot();
})();
