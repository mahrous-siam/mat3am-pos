/* Customer menu page — /menu/<slug> */
(function(){
'use strict';
const SB_URL='https://dlpmovqakyblphhhweku.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRscG1vdnFha3libHBoaGh3ZWt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MTk1MDYsImV4cCI6MjExMTk5NTUwNn0.3i5Ef9xwA0eA37ynOhT7W4A0sqgNO0ZBHY0r6hBjeco';
if(!window.__MENU)return;
const sb=supabase.createClient(SB_URL,SB_KEY);
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>{const n=Number(v||0);return (Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2})};
function slugFromPath(){
  const m=location.pathname.match(/^\/menu\/([^\/?#]+)/);
  if(m)return decodeURIComponent(m[1]);
  return new URLSearchParams(location.search).get('menu')||'';
}
const SLUG=slugFromPath();
const S={m:null,cart:[],type:'delivery',name:'',phone:'',address:'',notes:'',q:'',cat:'all',sheet:null,cartOpen:false,busy:false,done:null};
const cur=()=>S.m?S.m.currency:'ج.م';
const M=v=>`<span class="num">${money(v)}</span> ${esc(cur())}`;
const prod=id=>(S.m.products||[]).find(p=>p.id===id);
const keyOf=(pid,size)=>pid+'|'+(size||'');
const unit=(p,size)=>{if(size){const s=(p.sizes||[]).find(x=>x.name===size);if(s)return Number(s.price)}return Number(p.price)};
const lineOf=(pid,size)=>S.cart.find(l=>keyOf(l.pid,l.size)===keyOf(pid,size));
function toast(msg){let t=$('#mtoast');if(!t){t=document.createElement('div');t.id='mtoast';document.body.appendChild(t)}t.textContent=msg;t.className='mtoast on';clearTimeout(t._h);t._h=setTimeout(()=>t.className='mtoast',3200)}
function calc(){
  let sub=0,count=0;
  S.cart.forEach(l=>{const p=prod(l.pid);if(!p)return;sub+=unit(p,l.size)*l.qty;count+=l.qty});
  const tax=Math.round(sub*(Number(S.m.tax_percent)||0))/100;
  const fee=S.type==='delivery'?Number(S.m.delivery_fee||0):0;
  return {sub,tax,fee,total:sub+tax+fee,count};
}
function cartClear(){S.cart=[];S.cartOpen=false;drawBar();drawCartLines()}

/* ---------- page ---------- */
function shell(html){$('#root').innerHTML=html}

function render404(){
  shell(`<div class="mwrap"><div class="mmsg"><div class="mico">🍽</div><h1>المنيو غير موجود</h1><p>اللينك ده مش شغال. راجع اللينك اللي وصلك من المطعم.</p></div></div>`);
}
function renderErr(e){
  shell(`<div class="mwrap"><div class="mmsg"><div class="mico">!</div><h1>تعذر تحميل المنيو</h1><p>${esc((e&&e.message)||'حاول تاني بعد شوية')}</p><button class="btn accent" onclick="location.reload()">حاول تاني</button></div></div>`);
}

function renderPage(){
  const m=S.m;
  const cats=[...new Set(m.products.map(p=>p.category))];
  const head=`<header class="mhero">
    ${m.logo?`<img class="mhlogo" src="${esc(m.logo)}" alt="">`:`<div class="mhlogo ph">🍽</div>`}
    <h1>${esc(m.name)}</h1>
    ${m.header_text?`<p class="mhtag">${esc(m.header_text)}</p>`:''}
    <div class="mhinfo">${m.address?`<span>${esc(m.address)}</span>`:''}${m.phone?`<a href="tel:${esc(m.phone)}" class="num">${esc(m.phone)}</a>`:''}</div>
  </header>`;
  const bar=`<div class="msticky"><div class="msearch"><input class="inp" id="mq" placeholder="ابحث في المنيو..." autocomplete="off"></div>
    <div class="mchips" id="mchips">${['all',...cats].map(c=>`<button class="chip ${c==='all'?'on':''}" data-c="${esc(c)}">${c==='all'?'الكل':esc(c)}</button>`).join('')}</div></div>`;
  shell(`<div class="mwrap">${head}${bar}<main class="mlist" id="mlist"></main>
    <footer class="mfoot">${esc(m.name)}${m.phone?` · <a class="num" href="tel:${esc(m.phone)}">${esc(m.phone)}</a>`:''}<div class="msmall">الطلب بيوصل للمطعم على طول</div></footer>
    <div class="mcartbar" id="mbar"></div></div>
    <div class="msheet-bg" id="msbg"></div><div class="msheet" id="msheet"></div>`);
  $('#mq').oninput=e=>{S.q=e.target.value;drawList()};
  $$('#mchips .chip').forEach(b=>b.onclick=()=>{S.cat=b.dataset.c;$$('#mchips .chip').forEach(x=>x.classList.toggle('on',x===b));drawList()});
  $('#msbg').onclick=closeSheet;
  drawList();drawBar();
}
function $$(s,r=document){return [...r.querySelectorAll(s)]}

function drawList(){
  const box=$('#mlist');if(!box)return;
  const q=S.q.trim();
  const list=(S.m.products||[]).filter(p=>(S.cat==='all'||p.category===S.cat)&&(!q||p.name.includes(q)));
  if(!list.length){box.innerHTML=`<div class="mmsg sm"><p>مفيش نتائج للبحث ده</p></div>`;return}
  const groups=[];
  list.forEach(p=>{let g=groups.find(x=>x[0]===p.category);if(!g){g=[p.category,[]];groups.push(g)}g[1].push(p)});
  box.innerHTML=groups.map(([cat,items])=>`<section class="msec"><h2>${esc(cat)}</h2>${items.map(p=>{
    const hasSizes=(p.sizes||[]).length>0;
    const from=hasSizes?Math.min(...p.sizes.map(s=>Number(s.price))):Number(p.price);
    const inCart=S.cart.filter(l=>l.pid===p.id).reduce((a,l)=>a+l.qty,0);
    return `<button class="mp ${p.available?'':'out'}" data-p="${p.id}">
      <span class="mpb"><b>${esc(p.name)}</b><span class="mpc">${hasSizes?`يبدأ من ${M(from)}`:M(from)}</span></span>
      <span class="mpadd">${p.available?(inCart?`<i class="num">${inCart}</i>`:'+'):'خلص'}</span></button>`}).join('')}</section>`).join('');
  $$('#mlist .mp').forEach(b=>b.onclick=()=>openProduct(b.dataset.p));
}

function openProduct(id){
  const p=prod(id);if(!p||!p.available)return;
  const sizes=p.sizes||[];
  S.sheet={pid:id,size:sizes.length?sizes[0].name:null,qty:1,notes:''};
  const body=`<div class="msh-grab"></div>
   <div class="msh-head"><div><h3>${esc(p.name)}</h3><span class="mpc">${esc(p.category)}</span></div><button class="icon-btn" onclick="__mClose()">✕</button></div>
   ${sizes.length?`<div class="msh-lab">الحجم</div><div class="seg" id="msizes">${sizes.map(s=>`<button data-s="${esc(s.name)}" class="${s.name===S.sheet.size?'on':''}">${esc(s.name)} · <span class="num">${money(s.price)}</span></button>`).join('')}</div>`:''}
   <div class="msh-lab">الكمية</div>
   <div class="qty big"><button data-q="-1">−</button><span class="num" id="mqty">1</span><button data-q="1">+</button></div>
   <div class="msh-lab">ملاحظة (اختياري)</div>
   <input class="inp" id="mnote" placeholder="مثال: من غير سكر">
   <button class="btn accent block lg" id="madd">أضف للسلة · <span id="maddtot"></span></button>`;
  $('#msheet').innerHTML=body;$('#msheet').classList.add('on');$('#msbg').classList.add('on');
  const price=()=>unit(p,S.sheet.size)*S.sheet.qty;
  const upd=()=>{$('#mqty').textContent=S.sheet.qty;$('#maddtot').innerHTML=M(price())};
  $$('#msizes button').forEach(b=>b.onclick=()=>{S.sheet.size=b.dataset.s;$$('#msizes button').forEach(x=>x.classList.toggle('on',x===b));upd()});
  $$('#msheet [data-q]').forEach(b=>b.onclick=()=>{S.sheet.qty=Math.max(1,Math.min(99,S.sheet.qty+ +b.dataset.q));upd()});
  $('#mnote').oninput=e=>{S.sheet.notes=e.target.value};
  $('#madd').onclick=()=>{
    const l=lineOf(id,S.sheet.size);
    if(l)l.qty+=S.sheet.qty;else S.cart.push({pid:id,size:S.sheet.size,qty:S.sheet.qty,notes:S.sheet.notes.trim()});
    closeSheet();drawBar();drawList();toast('تمت الإضافة للسلة');
  };
  upd();
}
window.__mClose=()=>closeSheet();
function closeSheet(){$('#msheet').classList.remove('on');$('#msbg').classList.remove('on');S.sheet=null}

function drawBar(){
  const bar=$('#mbar');if(!bar)return;
  const t=calc();
  bar.innerHTML=t.count?`<div class="mbar-in"><div class="mbar-t"><b>السلة (<span class="num">${t.count}</span>)</b><span>${M(t.total)}</span></div><button class="btn accent" id="mopen">إتمام الطلب</button></div>`:'';
  bar.classList.toggle('on',!!t.count);
  const b=$('#mopen');if(b)b.onclick=openCart;
}

/* ---------- cart ---------- */
function openCart(){
  if(!S.cart.length)return;
  const tt=$('#mtoast');if(tt)tt.className='mtoast';
  S.cartOpen=true;
  $('#msheet').innerHTML=`<div class="msh-grab"></div>
   <div class="msh-head"><div><h3>السلة</h3><span class="mpc">${esc(S.m.name)}</span></div><button class="icon-btn" onclick="__mClose()">✕</button></div>
   <div class="seg" id="mtype"><button data-t="delivery" class="${S.type==='delivery'?'on':''}">توصيل</button><button data-t="takeaway" class="${S.type==='takeaway'?'on':''}">استلام من الفرع</button></div>
   <div id="citems" class="citems"></div>
   <div class="cform">
     <div class="msh-lab">اسمك</div><input class="inp" id="cname" value="${esc(S.name)}" placeholder="الاسم" autocomplete="name">
     <div class="msh-lab">رقم الموبايل</div><input class="inp" id="cphone" value="${esc(S.phone)}" placeholder="01xxxxxxxxx" inputmode="tel" autocomplete="tel">
     <div id="caddrwrap"><div class="msh-lab">العنوان</div><input class="inp" id="caddr" value="${esc(S.address)}" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"></div>
     <div class="msh-lab">ملاحظات على الطلب (اختياري)</div><input class="inp" id="cnotes" value="${esc(S.notes)}" placeholder="مثال: من غير شطة">
   </div>
   <div class="ctot" id="ctot"></div>
   <button class="btn accent block lg" id="csend">إرسال الطلب</button>
   <p class="mhint">الدفع كاش عند ${S.type==='delivery'?'الاستلام':'الاستلام من الفرع'}</p>`;
  $('#msheet').classList.add('on');$('#msbg').classList.add('on');
  $$('#mtype button').forEach(b=>b.onclick=()=>{S.type=b.dataset.t;$$('#mtype button').forEach(x=>x.classList.toggle('on',x===b));$('#caddrwrap').style.display=S.type==='delivery'?'':'none';$('#csend').nextElementSibling.textContent=`الدفع كاش عند ${S.type==='delivery'?'الاستلام':'الاستلام من الفرع'}`;drawTotals()});
  const bind=(id,k)=>{const e=$(id);if(e)e.oninput=()=>{S[k]=e.value}};
  bind('#cname','name');bind('#cphone','phone');bind('#caddr','address');bind('#cnotes','notes');
  $('#csend').onclick=send;
  drawCartLines();drawTotals();
}
function drawCartLines(){
  const box=$('#citems');if(!box)return;
  if(!S.cart.length){box.innerHTML='';drawTotals();return}
  box.innerHTML=S.cart.map((l,i)=>{const p=prod(l.pid);if(!p)return '';
    return `<div class="cline"><div class="cn"><b>${esc(p.name)}</b>${l.size?`<span>${esc(l.size)}</span>`:''}${l.notes?`<span class="nt">${esc(l.notes)}</span>`:''}<span class="cp">${M(unit(p,l.size)*l.qty)}</span></div>
    <div class="cq"><button data-i="${i}" data-d="-1">−</button><span class="num">${l.qty}</span><button data-i="${i}" data-d="1">+</button></div></div>`}).join('');
  $$('#citems [data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,l=S.cart[i];l.qty+= +b.dataset.d;if(l.qty<=0)S.cart.splice(i,1);drawCartLines();drawTotals();drawBar();drawList();if(!S.cart.length)closeSheet()});
}
function drawTotals(){
  const t=calc();const box=$('#ctot');if(!box)return;
  box.innerHTML=`<div class="r"><span>الإجمالي الفرعي</span><b>${M(t.sub)}</b></div>
   ${t.fee?`<div class="r"><span>الدليفري</span><b>${M(t.fee)}</b></div>`:''}
   ${t.tax?`<div class="r"><span>ضريبة ${money(S.m.tax_percent)}%</span><b>${M(t.tax)}</b></div>`:''}
   <div class="r big"><span>الإجمالي</span><b>${M(t.total)}</b></div>`;
}

async function send(){
  if(S.busy)return;
  if(!S.cart.length)return toast('السلة فاضية');
  if(S.name.trim().length<2)return toast('اكتب اسمك');
  if(!/^[0-9+\- ]{8,20}$/.test(S.phone.trim()))return toast('اكتب رقم موبايل صحيح');
  if(S.type==='delivery'&&S.address.trim().length<6)return toast('اكتب العنوان بالتفصيل');
  const btn=$('#csend');S.busy=true;btn.disabled=true;btn.textContent='جاري إرسال الطلب...';
  try{
    const items=S.cart.map(l=>({product_id:l.pid,qty:l.qty,size:l.size||null,notes:l.notes||null}));
    const {data,error}=await sb.rpc('place_menu_order',{p_slug:SLUG,p_type:S.type,p_name:S.name.trim(),p_phone:S.phone.trim(),p_address:S.address.trim(),p_notes:S.notes.trim(),p_items:items});
    if(error)throw error;
    const tt=$('#mtoast');if(tt)tt.className='mtoast';S.done=data;S.cart=[];S.notes='';S.address='';S.busy=false;closeSheet();renderDone();
  }catch(e){
    S.busy=false;btn.disabled=false;btn.textContent='إرسال الطلب';
    toast((e&&e.message)||'تعذر إرسال الطلب، حاول تاني');
  }
}
function renderDone(){
  const d=S.done,m=S.m;
  shell(`<div class="mwrap"><div class="mmsg done">
    <div class="mok">✓</div><h1>تم إرسال طلبك</h1>
    <p>المطعم استلم الطلب وهيبدأ يجهزه.</p>
    <div class="mdsum"><div class="r"><span>رقم الطلب</span><b class="num">#${d.number}</b></div>
      <div class="r"><span>النوع</span><b>${S.type==='delivery'?'توصيل':'استلام من الفرع'}</b></div>
      <div class="r big"><span>الإجمالي</span><b>${M(d.total)}</b></div></div>
    ${m.phone?`<p class="mhint">لو محتاج تكلم المطعم: <a class="num" href="tel:${esc(m.phone)}">${esc(m.phone)}</a></p>`:''}
    <button class="btn block" id="mnew">عمل طلب جديد</button></div></div>`);
  $('#mnew').onclick=()=>{S.done=null;S.type='delivery';renderPage()};
}

/* ---------- boot ---------- */
(async function(){
  try{
    const {data,error}=await sb.rpc('get_menu',{p_slug:SLUG});
    if(error)throw error;
    if(!data){render404();return}
    S.m=data;
    document.title=data.name+' · المنيو';
    renderPage();
  }catch(e){renderErr(e)}
})();
})();
