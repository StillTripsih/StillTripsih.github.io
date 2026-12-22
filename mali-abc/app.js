'use strict'
const $=s=>document.getElementById(s),dialog=$('editor')
const base=new URL(/\/kitchen\/(index\.html)?$/.test(location.pathname)?'../':'./',location.href).href
const languages={en:'English',th:'ไทย',ru:'Русский',uk:'Українська',he:'עברית',fr:'Français'}
let lang=new URLSearchParams(location.search).get('lang')
if(!Object.hasOwn(languages,lang))try{lang=sessionStorage.getItem('mali-language')}catch{}
if(!Object.hasOwn(languages,lang))lang='en'
const storeLang=()=>{try{sessionStorage.setItem('mali-language',lang)}catch{}}
storeLang()
const localeName=()=>lang==='en'?'en-GB':lang
const languagePicker=()=>`<select id="lang" aria-label="${t('Language','ภาษา')}" dir="auto">${Object.entries(languages).map(([code,name])=>'<option lang="'+code+'" value="'+code+'" '+(lang===code?'selected':'')+'>'+name+'</option>').join('')}</select>`
const words={
 Pork:['Pork','หมู','Свинина','Свинина','חזיר','Porc'],Chicken:['Chicken','ไก่','Курица','Курка','עוף','Poulet'],Shrimp:['Shrimp','กุ้ง','Креветки','Креветки','שרימפס','Crevettes'],Squid:['Squid','ปลาหมึก','Кальмар','Кальмар','קלמרי','Calmar'],Seafood:['Seafood','ทะเล','Морепродукты','Морепродукти','פירות ים','Fruits de mer'],Mixed:['Mixed','รวม','Ассорти','Асорті','מבחר מעורב','Assortiment'],Small:['Small','เล็ก','Маленькая','Мала','קטן','Petite'],Large:['Large','ใหญ่','Большая','Велика','גדול','Grande'],
 separate:['D has its own basket. Your A/B/C basket stays saved.','ตะกร้า D แยกต่างหาก รายการ A/B/C ยังอยู่','У D своя корзина. Корзина A/B/C сохранена.','D має окремий кошик. Кошик A/B/C збережено.','ל־D סל נפרד. הסל של A/B/C נשמר.','D a son propre panier. Votre panier A/B/C reste enregistré.'],
 back:['Basket D saved separately','เก็บตะกร้า D แยกไว้แล้ว','Корзина D сохранена отдельно','Кошик D збережено окремо','הסל של D נשמר בנפרד','Panier D enregistré séparément'],
 sample:['Unofficial demo · Prices unconfirmed','เดโมไม่เป็นทางการ · ราคายังไม่ได้ยืนยัน','Неофициальное демо · Цены не подтверждены','Неофіційне демо · Ціни не підтверджені','הדגמה לא רשמית · המחירים טרם אושרו','Démo non officielle · Tarifs à confirmer'],
 caption:['AI illustrations. Presentation may vary.','ภาพประกอบจาก AI อาหารจริงอาจต่างออกไป','Иллюстрации созданы ИИ. Подача может отличаться.','Ілюстрації створено ШІ. Подача може відрізнятися.','איורים שנוצרו בבינה מלאכותית. ההגשה עשויה להשתנות.','Illustrations par IA. La présentation peut varier.'],
 find:['Search by name or number','ค้นหาชื่อหรือหมายเลข','Поиск по названию или номеру','Пошук за назвою чи номером','חיפוש לפי שם או מספר','Rechercher par nom ou numéro'],
 all:['All','ทั้งหมด','Все','Усі','הכול','Tout'],
 empty:['No dishes found','ไม่พบเมนู','Блюд не найдено','Страв не знайдено','לא נמצאו מנות','Aucun plat trouvé'],
 prep:['Typical preparation','วิธีปรุงโดยทั่วไป','Как обычно готовят','Як зазвичай готують','אופן ההכנה המקובל','Préparation habituelle'],
 choose:['Choose an option','เลือกตัวเลือก','Выберите вариант','Виберіть варіант','בחירת אפשרות','Choisir une option'],
 price:['Ask staff','สอบถามพนักงาน','Уточните у персонала','Уточніть у персоналу','יש לשאול את הצוות','Demander au personnel'],
 known:['Known prices only','เฉพาะราคาที่ระบุ','Только известные цены','Лише відомі ціни','רק מחירים ידועים','Prix indiqués uniquement'],
 gallery:['All designs','รูปแบบทั้งหมด','Все дизайны','Усі дизайни','כל העיצובים','Tous les styles'],
 note:['Demo reference','รหัสตัวอย่าง','Номер демозаказа','Номер демозамовлення','מספר הזמנת הדגמה','Référence de démonstration'],
 four:['One kitchen, four ways to order.','หนึ่งครัว สี่รูปแบบการสั่ง','Одна кухня, четыре способа заказать.','Одна кухня, чотири способи замовити.','מטבח אחד, ארבע דרכים להזמין.','Une cuisine, quatre façons de commander.'],
 photo:['Photo','ภาพถ่าย','Фото','Фото','תמונות','Photo'],
 photoMenu:['A photo menu','เมนูรูปภาพ','Фотоменю','Фотоменю','תפריט מצולם','Menu en photos']
}
const W=k=>words[k][Object.keys(languages).indexOf(lang)]
const photo=i=>photoCatalog[i-100]
const asset=new URL('../mom-kitchen-preview/',base).href
const imageFor=(i,m=null)=>{const d=photo(i),choice=d.opts[m];return asset+'food/'+String(d.n).padStart(2,'0')+(choice&&(d.n===90||m>0)?'-'+choice.toLowerCase():'')+'.jpg?v=mk599'}
const pic=(i,m=null,cls='food')=>'<img class="'+cls+'" src="'+imageFor(i,m)+'" alt="" loading="'+(cls==='selectedPhoto'?'eager':'lazy')+'">'
let abc=abcRows(lang),catalog='abc',baskets={abc:[],photo:[]},pendingKind='',term='',category=''
const unit=i=>i>100?photo(i).p:abc[i][4]
const priceText=n=>n===null?W('price'):'\u2066'+n+' ฿\u2069'
const amount=a=>a.some(l=>unit(l.i)===null)?null:a.reduce((s,l)=>s+unit(l.i),0)
const subtotal=a=>{const n=a.reduce((s,l)=>s+(unit(l.i)||0),0);return amount(a)===null&&n?'<p class="partial">'+W('known')+' · '+priceText(n)+' — '+W('price')+'</p>':''}
const reference=o=>'DEMO ONLY - NO MONEY TRANSFER - '+(amount(o.a)===null?'ASK STAFF':'THB '+amount(o.a))+' - MALI ORDER '+o.n
const typeOf=o=>o.a[0].i>100?'D · Mom’s Kitchen':'Mali Bistro'
function chooseCart(){
 catalog=v==='D'?'photo':'abc'
 data.cart=baskets[catalog]
}
function photoCards(){
 const search=term.toLocaleLowerCase().trim()
 let dishes=Object.values(photoCatalog).filter(d=>(!category||d.c===category)&&(!search||(d.n+' '+d.names[lang]+' '+d.l+' '+d.e).toLocaleLowerCase().includes(search)))
 if(!category&&!search)dishes.sort((a,b)=>Number(b.p!==null)-Number(a.p!==null)||a.n-b.n)
 return dishes.map(d=>{const i=d.n+100,n=String(d.n).padStart(2,'0')
 return `<article class="dish"><button class="dish-summary" id="dish${i}" data-add="${i}"><img class="dish-photo" loading="lazy" decoding="async" width="340" height="340" src="${asset}thumbs/${n}.webp" alt=""><span class="num">${n} / ${categories[d.c][lang]}</span><span class="name">${title(i)}</span><span class="customize-link">${t('Customize','ปรับแต่ง')} ›</span></button><div class="pricebar"><span class="${d.p===null?'ask':''}">${priceText(d.p)}</span><button class="plus" aria-label="${t('Customize','ปรับแต่ง')} ${esc(title(i))}" data-${d.opts.length?'add':'quick'}="${i}">+</button></div></article>`}).join('')||'<p>'+W('empty')+'</p>'
}
function photoMenu(){
 const tabs=['',...Object.keys(categories)]
 return `<section class="mom">
 <div class="notice"><strong>${W('sample')}</strong></div>
 <div class="hero"><div><svg class="stamp" viewBox="0 0 100 55" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 49c10-7 16 2 25-2 10-5 16-3 24 0 10 3 17-6 27-2 6 2 11 3 16 0M37 41v-9c-6 1-12-4-10-10 1-5 6-7 10-5-1-5 4-10 9-10 6 0 10 4 11 9 6-3 12 1 12 7 0 6-5 9-11 8v9M37 39h21M45 32l-2-5m9 5 2-5"/></g></svg><p class="tag">${table()} · D</p><h1>Mom’s <i>Kitchen</i></h1><p class="sub">${W('separate')}</p></div><figure><img src="${asset}food.jpg?v=mk599" alt="" width="1536" height="1024"><figcaption>${W('caption')}</figcaption></figure></div>
 <div class="tools"><label class="search">⌕<input id="find" type="search" value="${esc(term)}" placeholder="${W('find')}" aria-label="${W('find')}"></label>
 <div class="tabs">${tabs.map((c,j)=>'<button data-tab="'+j+'" aria-pressed="'+(category===c)+'">'+(c?categories[c][lang]:W('all'))+'</button>').join('')}</div></div>
 <h2 class="heading">${category?categories[category][lang]:t('Menu','เมนู')}</h2>
 <div id="photos" class="grid">${photoCards()}</div></section>
 ${data.cart.length?'<div class="dock">'+link('cart',t('Your order','รายการของคุณ')+' ('+data.cart.length+') <em>'+priceText(amount(data.cart))+'</em>','cart','pill')+'</div>':''}`
}
document.addEventListener('input',e=>{if(e.target.id==='find'){term=e.target.value;$('photos').innerHTML=photoCards()}})

function prep(i,m){
 const d=photo(i),opt=d.opts[m]||''
 return d.prep[lang].replace('{protein}',opt.toLowerCase()).replace('{choice}',opt==='Mixed'?'A mix of meat and seafood':opt).replace(/^The shrimp is/,'Shrimp are')
}
document.addEventListener('change',e=>{
 if(e.target.id!=='lang')return
 lang=e.target.value;storeLang();abc=abcRows(lang)
 const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)
 render();$('lang').focus({preventScroll:true})
})
let staff=/\/kitchen\/(index\.html)?$/.test(location.pathname)
const api='https://mali-live-demo-backend.tripsih.chatgpt.site/api'
const params=new URLSearchParams(location.hash.split('?')[1]||'')
const valid=x=>/^[a-f0-9]{32}$/.test(x||'')
let data={cart:[],orders:[]},pending='',last='',rev=0,expires=0,expired=false
const notes=()=>t(['No note','On the side','Serve first','Serve together'],['ไม่ระบุ','แยกใส่ถ้วย','เสิร์ฟก่อน','เสิร์ฟพร้อมกัน'])
const noteText=n=>n?notes()[n]:''
const ownerSlot='mali.abc.owner.v72', suffix=location.hash.includes('?')?'?'+location.hash.split('?')[1]:''
const invited=!!suffix
let managerKey='',lastGuest='home'
const lx=(...entries)=>entries[['en','th','ru','uk','he','fr'].indexOf(lang)]
const guestText=()=>lx('Guest','ลูกค้า','Гость','Гість','אורח','Client')
const scopeText=()=>lx('Demo view','มุมมองเดโม','Режим демо','Режим демо','תצוגת הדגמה','Vue démo')
function switcher(){
 if(invited)return ''
 return `<div class="roles"><div role="group" aria-label="${scopeText()}">
 <button type="button" id="openGuest" aria-pressed="${!staff}" ${!confirmed?'disabled':''}>${guestText()}</button>
 <button type="button" id="openKitchen" aria-pressed="${staff}" ${!confirmed?'disabled':''}>${kitchen()}</button>
 </div></div>`
}
function changeRole(next){
 if(invited||locked||!confirmed||next===staff)return
 if(!staff){
  lastGuest=location.hash.slice(1)||'home'
  try{sessionStorage.setItem('return-'+room,lastGuest)}catch{}
 }else{
  try{lastGuest=sessionStorage.getItem('return-'+room)||'home'}catch{}
 }
 if(!/^[ABCD]\/(menu|cart|status)$/.test(lastGuest))lastGuest='home'
 rev++;staff=next;token=staff?kitchenKey:guest
 key='mali-abc-v7-'+(staff?'k':'g')+'-'+room
 if(!staff){read();$('toast').hidden=true}
 if(staff){try{seen=new Set(JSON.parse(sessionStorage.getItem(key+'seen')||'[]'))}catch{}alertOrders(data.orders)}
 history.replaceState(null,'',base+(staff?'kitchen/':'')+'?lang='+lang+'#'+(staff?'A/kitchen':lastGuest))
 filter=0;term=category='';notice();render(true);poll()
}
const stageNames=()=>[t('New','ใหม่'),states()[1],lx('Preparing','กำลังปรุง','Готовится','Готується','בהכנה','En préparation'),lx('Partly ready','พร้อมบางส่วน','Частично готов','Частково готове','מוכן חלקית','Partiellement prêt'),states()[2],states()[3]]
function stageOf(o){
 if(o.s===3)return 5
 if(o.s===2)return 4
 if(o.a.some(x=>x.phase===2))return 3
 if(o.a.some(x=>x.phase===1))return 2
 return o.s===1?1:0
}
function stageChip(o){
 const i=stageOf(o)
 return '<span class="stageChip" data-step="'+i+'"><span aria-hidden="true">'+['✦','✓','◷','◐','✓✓','✧'][i]+'</span> '+stageNames()[i]+'</span>'
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open&&!$('analysisDialog')?.open&&window.parent!==window){
  e.preventDefault();window.parent.postMessage('mali-close',location.origin)
 }
})

const compact=x=>btoa(String.fromCharCode(...x.match(/../g).map(h=>parseInt(h,16)))).replaceAll('+','-').replaceAll('/','_').slice(0,22)
function decodeKey(x){
 if(valid(x))return x
 if(!/^[\w-]{22}$/.test(x||''))return ''
 return Array.from(atob(x.replaceAll('-','+').replaceAll('_','/')+'=='),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')
}
let room=decodeKey(params.get('s')),token=decodeKey(params.get('key')),guest=staff?'':token,kitchenKey=staff?token:''
let confirmed=false,offline=false,connecting=false,seen=new Set(),toastTimer
let key='mali-abc-v7-'+(staff?'k':'g')+'-'+(room||'draft')
const pairURL=k=>'?s='+compact(room)+'&key='+compact(k)
const invite=()=>base+'?lang='+lang+'#home'+pairURL(guest)
const kitchenURL=()=>base+'kitchen/?lang='+lang+'#A/kitchen'+pairURL(kitchenKey)
function loadOwner(){
 try{const p=JSON.parse(localStorage.getItem(ownerSlot))
 if(p?.expires>Date.now()&&[p.s,p.k,p.g].every(valid))return p}catch{}
}
function setOwner(p){
 managerKey=valid(p.manager)?p.manager:'';room=p.s;guest=p.g;kitchenKey=p.k;token=staff?p.k:p.g;expires=p.expires
 key='mali-abc-v7-'+(staff?'k':'g')+'-'+room
}
async function createOwner(){
 const p=loadOwner()||await call('create',{owner:true})
 if(![p.s,p.g,p.k].every(valid))throw Error()
 setOwner(p)
 try{localStorage.setItem(ownerSlot,JSON.stringify(p))}catch{}
 if(baskets.abc.length||baskets.photo.length)save();else read()
}
async function connect(){
 if(connecting||expired||locked)return
 connecting=true
 try{
 if(!invited&&!room){
 if(navigator.locks)await navigator.locks.request(ownerSlot,createOwner)
 else await createOwner()
 }
 if(!valid(room)||!valid(token))throw {code:401}
 applyList(await list(),true);notice()
 }catch(e){problem(e)}
 finally{connecting=false}
}
function problem(e){
 if([401,403].includes(e.code)){expired=true;confirmed=false;$('analysisDialog').close();notice();render();return}
 if(e.code===429){notice(t('Demo limit reached. Try later.','ถึงขีดจำกัดแล้ว โปรดลองภายหลัง'),true)}
 else if(e.code===409){notice(t('Another cook updated this order. Review the latest version.','มีการอัปเดตแล้ว โปรดตรวจสอบรายการล่าสุด'),true);return}
 else notice()
 offline=true;confirmed=false;render()
}
const list=()=>call('list8',{staff})
function connection(){
 if(expired)return `<div class="sync">${invited?t('Invitation expired or invalid. Ask the host for a new link.','ลิงก์หมดอายุหรือไม่ถูกต้อง โปรดขอลิงก์ใหม่'):t('Demo ended.','หมดเวลาเดโมแล้ว')}${invited?'':' <button class="pill" id="renew">'+t('New session','เริ่มใหม่')+'</button>'}</div>`
 if(confirmed)return ''
 return `<div class="sync">${offline?t('Connection lost. Sending paused. Check order status after reconnecting.','ขาดการเชื่อมต่อ หยุดส่งชั่วคราว ตรวจสอบสถานะเมื่อเชื่อมต่อใหม่'):t('Connecting · Browse while we connect','กำลังเชื่อมต่อ เลือกชมเมนูได้')}${offline?' <button class="pill" id="retry">'+t('Retry','ลองอีกครั้ง')+'</button>':''}</div>`
}
function alertOrders(orders){
 if(!staff)return
 const fresh=orders.filter(o=>!o.s&&!seen.has(o.id))
 for(const o of orders)seen.add(o.id)
 try{sessionStorage.setItem(key+'seen',JSON.stringify([...seen]))}catch{}
 if(!fresh.length)return
 const x=$('toast')
 x.textContent=t('New order ','ออเดอร์ใหม่ ')+fresh.map(o=>'#'+o.n).join(', ')+' · '+table()
 x.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>x.hidden=true,5500)
}
function sharing(){
 if(!confirmed)return ''
 const until=new Date(expires).toLocaleTimeString(localeName(),{hour:'2-digit',minute:'2-digit'})
 const copy='<button id="copyGuest" class="plain">'+t('Copy guest link','คัดลอกลิงก์ลูกค้า')+'</button>'
 const fallback='<input id="fallback" readonly hidden aria-label="'+t('Copy link','คัดลอกลิงก์')+'">'
 if(staff)return `<section class="staffShare"><div>${copy}<small>${t('Until','ถึง')} ${until}</small></div><div><button id="copyStaff" class="plain">${t('Copy kitchen link','คัดลอกลิงก์ครัว')}</button><small>${t('Share with staff only','สำหรับพนักงานเท่านั้น')}</small></div>${fallback}</section>`
 return `<section class="handoff panel"><div><div class="over">MALI · ${table()} · ${until}</div><h2>${t('Guest menu','เมนูลูกค้า')}</h2><p>${t('Scan / choose a design / order','สแกน / เลือกแบบ / สั่งอาหาร')}</p><div class="shareActions">${copy}</div>${fallback}</div><div id="guestQR" role="img" aria-label="${t('Scan to join as a guest','สแกนเพื่อเข้าร่วมเป็นลูกค้า')}">${qrSvg(invite())}</div></section>`
}
async function copyLink(b){
 if(!confirmed)return
 const s=b.id==='copyGuest'?invite():staff?kitchenURL():''
 if(!s)return
 try{await navigator.clipboard.writeText(s);let x=b.textContent;b.textContent=t('Copied ✓','คัดลอกแล้ว ✓');setTimeout(()=>b.textContent=x,1800)}
 catch{const el=$('fallback');el.hidden=false;el.value=s;el.focus();el.select();el.setSelectionRange(0,s.length)}
}
function read(){try{const x=JSON.parse(sessionStorage.getItem(key)||'null');if(x){baskets=x.baskets||{abc:x.cart||[],photo:[]};data.cart=baskets[catalog];pending=x.pending||'';pendingKind=x.pendingKind||'abc'}}catch{}}
function save(){try{sessionStorage.setItem(key,JSON.stringify({baskets,pending,pendingKind}))}catch{}}
if(!invited){const p=loadOwner();if(p)setOwner(p)}
if(room)read()
const notice=(s='',error=false)=>{let x=$('notice');x.textContent=s;x.hidden=!s;x.classList.toggle('bad',error)}
async function call(action,body={}){
 const c=new AbortController(),tm=setTimeout(()=>c.abort(),12000)
 try{
 const r=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({s:room,key:token,action,...body}),signal:c.signal})
 if(!r.ok)throw Object.assign(new Error(),{code:r.status})
 return await r.json()
 }finally{clearTimeout(tm)}
}
function applyList(r,force=false){
 const stamp=JSON.stringify(r.tickets)
 expires=r.expires
 if(staff)guest=r.guest
 if(!confirmed)force=true
 confirmed=true;offline=false
 if(!force&&stamp===last)return
 last=stamp
 const orders=r.tickets.map((o,index)=>{
  const a=o.items.map(l=>({i:l.i??[240,220,260,150,90,110].indexOf(l.price),m:l.m||0,note:l.note||0,chef:l.chef||'',phase:l.state,startedAt:l.startedAt,readyAt:l.readyAt}))
  const servedAt=o.items[0].servedAt
  const {rev:version,acceptedAt}=o.items[0]
  return {id:o.id,n:70+r.tickets.length-index,a,at:o.created,version,billRequested:o.billRequested,servedAt,s:servedAt?3:a.every(l=>l.phase===2)?2:acceptedAt||a.some(l=>l.phase)?1:0}
 })
 if(staff&&seen.size===0)try{seen=new Set(JSON.parse(sessionStorage.getItem(key+'seen')||'[]'))}catch{}
 alertOrders(orders)
 data.orders=orders
 const sent=pending&&orders.some(o=>o.id===pending)
 if(sent){pending='';baskets[pendingKind].length=0;save()}
 if(!dialog.open)render()
 if(sent&&page==='cart')go('status')
}
let polling=false
async function poll(){
 if(locked||expired||polling||document.hidden||connecting||!confirmed)return
 const n=rev;polling=true
 try{let r=await list();if(n===rev)applyList(r)}
 catch(e){if(n===rev)problem(e)}
 finally{polling=false}
}
async function change(action,body){
 if(locked||!confirmed)return false
 const ticket=data.orders.find(x=>x.id===body.id)
 if(ticket&&staff)body.rev=ticket.version
 locked=true;rev++;notice(t('Syncing…','กำลังซิงค์…'))
 try{
 await call(action,body)
 applyList(await list(),true);notice();return true
 }catch(e){
 if(e.code===409)try{applyList(await list(),true)}catch(problemReading){problem(problemReading);return false}
 if(pending&&[400,403,429].includes(e.code)){pending='';save()}
 problem(e);return false
 }finally{locked=false;render()}
}
async function updatePortion(el,assign){
 const uid=el.closest('[data-uid]').dataset.uid
 const o=data.orders.find(x=>x.n===Number(el.dataset.chef||el.dataset.order))
 if(!o||o.s===3||locked)return render()
 const i=partsFor(o).findIndex(l=>l.uid===uid),from=o.a[i].phase
 await change(assign?'chef':'state',{id:o.id,i,...(assign?{chef:el.value}:{from,to:from+1})})
 if(!assign)($('step-'+uid)||$('progress-'+uid))?.focus({preventScroll:true})
}


const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let v='',page='',filter=0,draft=[],editing=-1,from=null
const total=amount,money=priceText
const flower=`<svg class="flower" viewBox="0 0 48 48" aria-hidden="true">${Array.from({length:8},(_,i)=>`<ellipse fill="currentColor" cx="24" cy="13" rx="5.2" ry="12" transform="rotate(${i*45} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="5" fill="var(--paper)"/></svg>`
const food=(i,m=null)=>i>100?pic(i,m):`<span class="food" aria-hidden="true" style="background-position:center ${i*20}%"></span>`
const title=i=>i>100?photo(i).names[lang]+(i===164&&lang==='th'?' (คำแปลเบื้องต้น)':''):abc[i][0],desc=i=>i>100?prep(i,0):abc[i][2]
const table=()=>t('Table 7','โต๊ะ 7'),kitchen=()=>t('Kitchen','ครัว')
const states=()=>t(['Sent','Accepted','Ready','Served'],['ส่งแล้ว','รับแล้ว','พร้อมเสิร์ฟ','เสิร์ฟแล้ว'])
const mod=i=>i>100?(photo(i).opts.length?photo(i).opts.map(W):[t('Regular','ปกติ')]):[t('Regular','ปกติ'),...(i<3?t(['Less spicy','No chilli'],['เผ็ดน้อย','ไม่ใส่พริก']):i===3?t(['Less coconut cream','Cream on the side'],['กะทิน้อย','แยกกะทิ']):t(['Less ice','No ice'],['น้ำแข็งน้อย','ไม่ใส่น้ำแข็ง']))]
const link=(path,name,id='',cls='')=>`<a id="${id}" class="${cls}" href="#${v}/${path}">${name}</a>`
const status=()=>data.orders[0]
const guestPath=()=>status()?'status':'menu'
function header(){
 return `<header><a class="brand" href="${staff?'#A/kitchen':'#home'}" aria-label="Mali · A B C D">${flower}MALI</a><div class="utils">${v&&!staff?'<a href="#home" dir="ltr" id="styles" aria-label="'+W('gallery')+'">A/B/C/D</a>':''}${languagePicker()}</div></header>${switcher()}`
}
function home(){
 let names=t(['Paper','Rush','Doodle'],['กระดาษ','ฉับไว','ลายเส้น'])
 return `${!invited?sharing():''}<section class="welcome"><div class="over">Mali Bistro &nbsp; / &nbsp; ${table()}</div><h1>${t('Pick a menu.','เลือกเมนู')}</h1><p>${W('four')}</p></section>
 <div class="collection">${['A','B','C'].map((a,i)=>`<a href="#${a}/menu" id="pick${a}" class="poster ${a}"><span class="art"><span class="letter">${a}</span><span class="star">${flower}</span>${food([0,2,3][i])}</span><span class="caption"><span><strong>${names[i]}</strong><small>${t(['A bistro journal','A kitchen ticket','A playful sketchbook'][i],['บันทึกบิสโทร','ใบสั่งครัว','สมุดสเก็ตช์'][i])}</small></span><b>${t('Try','ลอง')}</b></span></a>`).join('')}<a href="#D/menu" id="pickD" class="poster D"><span class="art"><span class="letter">D</span><img class="coverPhoto" src="${asset}food.jpg?v=mk599" alt=""></span><span class="caption"><span><strong>${W('photo')}</strong><small>Mom’s Kitchen</small></span><b>${t('Try','ลอง')}</b></span></a></div>
 <div class="shortcut">${baskets.photo.length||baskets.abc.length?'<small>'+W('separate')+'</small>':''}${status()?'<a href="#A/status">'+t('View orders','ดูรายการ')+'</a>':''}</div>${invited?sharing():''}`
}
function rushDish(i){
 const price=money(unit(i))
 return `<div class="dish">
  <button class="customize" id="dish${i}" data-add="${i}" aria-label="${t('Customize','ปรับแต่ง')} ${title(i)} · ${price}">
   ${food(i)}<span class="info"><strong>${title(i)}</strong><span>${desc(i)}</span></span>
  </button>
  <div class="priceRow"><b>${price}</b>
   <button class="quick" id="quick${i}" data-quick="${i}" aria-label="${t('Add one regular portion of','เพิ่มหนึ่งที่แบบปกติ')} ${title(i)} · ${price}">+</button>
  </div>
 </div>`
}
function menu(){
 if(v==='D')return photoMenu()
 let cats=t(['All','Mains','Dessert','Drinks'],['ทั้งหมด','จานหลัก','ของหวาน','เครื่องดื่ม'])
 return `<div class="menuLayout"><section><div class="row intro"><h1>${t('Menu','เมนู')}</h1><span class="tag">${table()}</span></div>
 <button id="combo"><span><small class="over">${t('Bistro combo','ชุดแนะนำ')}</small><strong>${t('Pad thai + iced tea','ผัดไทย + ชาไทย')}</strong><b><bdi dir="ltr">330 ฿</bdi> &nbsp; ＋</b></span><span class="pair">${food(0)}${food(4)}</span></button>
 <nav>${cats.map((x,i)=>`<button data-cat="${i}" aria-pressed="${filter===i}">${x}</button>`).join('')}</nav>
 <div class="list">${abc.map((r,i)=>filter&&filter!==r[5]?'':v==='B'?rushDish(i):`<button class="dish" id="dish${i}" data-add="${i}">${food(i)}<span class="info"><strong>${title(i)}</strong><span>${desc(i)}</span><b>${money(r[4])}</b></span><i aria-hidden="true">+</i></button>`).join('')}</div></section>
 <aside class="panel"><div class="over">${table()}</div><h2>${t('Your order','รายการของคุณ')}</h2>${data.cart.length?lines(data.cart,true):`<p>${t('Choose a dish to add a portion and a kitchen note.','เลือกอาหารและเพิ่มข้อความถึงครัว')}</p>`}</aside></div>
 ${data.cart.length?`<div class="dock">${link('cart',t('Your order','รายการของคุณ')+' ('+data.cart.length+') <em>'+money(total(data.cart))+'</em>','cart','pill')}</div>`:''}`
}
function lines(a,canEdit=false){
 return a.map((l,j)=>{
 let body=`${food(l.i,l.m)}<span class="info"><strong>${title(l.i)}</strong><b>${mod(l.i)[l.m]}</b>${l.note?`<span class="note">“${esc(noteText(l.note))}”</span>`:''}<small>${money(unit(l.i))} ${canEdit?' · '+t('Edit','แก้ไข'):''}</small></span>`
 return canEdit?`<div class="line"><button class="edit" data-edit="${j}">${body}</button><button class="remove" aria-label="${t('Remove','ลบ')} ${title(l.i)}" data-remove="${j}">×</button></div>`:`<div class="line">${body}</div>`
 }).join('')
}
function cart(){
 return `<section class="narrow"><div class="over">${table()} · ${v==='D'?'Mom’s Kitchen':'Mali'} · ${itemCount(data.cart.length)}</div><h1>${t('Your order','รายการของคุณ')}</h1>
 ${lines(data.cart,true)}${subtotal(data.cart)}<div class="row bill"><strong>${t('Total','รวม')}</strong><strong>${money(total(data.cart))}</strong></div>
 ${link('menu',t('Back to menu','กลับไปเมนู'),'more','plain')}
 ${data.cart.length?`<div class="dock"><button id="send" class="pill">${t('Send demo order','ส่งรายการเดโม')}<em>${money(total(data.cart))}</em></button></div>`:''}</section>`
}
let cartSnapshot=''
function edit(ids,j=-1){
 cartSnapshot=JSON.stringify(data.cart)
 editing=j;from=document.activeElement
 draft=ids.map(i=>j<0?{i,m:0,note:0}:{...data.cart[j]})
 dialog.innerHTML=`<div class="row"><h2 id="heading">${j>=0?t('Edit portion','แก้ไข'):ids.length===2?t('Bistro combo','ชุดแนะนำ'):title(ids[0])}</h2><button id="close" aria-label="${t('Close','ปิด')}">×</button></div>
 ${draft.map(({i,m,note},k)=>`<section class="portion">${i>100?'<div class="photoFocus">'+pic(i,m,'selectedPhoto')+'<strong>'+money(unit(i))+'</strong><p>'+W('choose')+'</p></div>':`<div class="row">${food(i)}<div><strong>${title(i)} · ${money(unit(i))}</strong><p>${desc(i)}</p></div></div>`}
 <div class="mods">${mod(i).map((s,n)=>`<button id="opt${k?k+'-':''}${n}" data-option="${n}" data-k="${k}" aria-pressed="${n===m}">${s}</button>`).join('')}</div>
 ${i>100?'<div class="method"><h3>'+W('prep')+'</h3><p id="preparation">'+esc(prep(i,m))+'</p></div>':''}
 <label>${t('Kitchen note · sample','ข้อความตัวอย่างถึงครัว')}<select class="sample" id="note${k||''}">${notes().map((name,n)=>`<option value="${n}" ${n===note?'selected':''}>${name}</option>`).join('')}</select></label></section>`).join('')}
 <div class="savebar"><span id="conflict" role="alert"></span><button id="save" class="pill">${j<0?t('Add to order','เพิ่มรายการ'):t('Save changes','บันทึก')}<em>${money(total(draft))}</em></button></div>`
 dialog.showModal();dialog.scrollTop=0
}
const cooks=['mai','nok','ton']
function chefName(id){
 const index=cooks.indexOf(id)
 return index<0?t('Unassigned','ยังไม่มีผู้รับผิดชอบ'):t(['Mai','Nok','Ton'],['ไหม','นก','ต้น'])[index]
}
function partsFor(o){
 // The order of sent portions never changes. Legacy rows get stable keys without rewriting storage.
 return o.a.map((l,i)=>({...l, uid:l.uid||o.n+'-'+(i+1), chef:l.chef??o.chef??'',phase:l.phase??Math.min(o.s,2)}))
}
const phaseName=n=>t(['Waiting','Cooking','Ready'],['รอ','กำลังปรุง','พร้อมเสิร์ฟ'])[n]
const badge=l=>`<span class="phase phase${l.phase}">${phaseName(l.phase)}</span>`
const countReady=a=>a.filter(l=>l.phase===2).length+t(' of ',' จาก ')+a.length+t(' ready',' พร้อม')
function kitchenLine(o,l,index){
 const ref='#'+o.n+' · '+(index+1)+' · '+title(l.i)
 const action=l.phase===0?t('Start cooking','เริ่มปรุง'):t('Mark ready','พร้อมเสิร์ฟ')
 return `<section class="cookline" data-uid="${l.uid}">
 <div class="row"><strong>${index+1}. ${title(l.i)}</strong><small class="${unit(l.i)===null?'unknown':''}">${money(unit(l.i))}</small></div>
 <b class="season">${mod(l.i)[l.m]}</b>${l.note?`<p class="note">“${esc(noteText(l.note))}”</p>`:''}
 <label class="chef"><b>${t('Chef','เชฟ')}</b>
 <select id="chef-${l.uid}" data-chef="${o.n}" aria-label="${t('Chef','เชฟ')} · ${ref}">
 ${['',...cooks].map(id=>`<option value="${id}" ${l.chef===id?'selected':''}>${chefName(id)}</option>`).join('')}
 </select></label>
 <div class="phaseRow" id="progress-${l.uid}" tabindex="-1">${badge(l)}
 ${l.phase===2?'':`<button class="nextPhase" id="step-${l.uid}" data-order="${o.n}" data-phase="${l.phase}" aria-label="${action} · ${ref}">${action}</button>`}</div>
 </section>`
}
function billFlag(o){return o.billRequested?'<p class="bill-requested">'+t('Demo bill requested · No real payment','ขอใบเสร็จตัวอย่าง · ไม่มีการชำระเงินจริง')+'</p>':''}
function demoBill(o){
 const button='<button class="pill demo-request" data-bill-order="'+o.n+'">'+t(o.billRequested?'View / refresh demo bill':'Request demo bill',o.billRequested?'ดูใบเสร็จตัวอย่าง':'ขอใบเสร็จตัวอย่าง')+'</button>'
 if(!o.billRequested)return button
 const sum=total(o.a),payload=reference(o)
 return button+`<section class="demo-bill" id="demo-bill-${o.n}"><div class="over">${typeOf(o)} · ${table()} · #${o.n}</div><h3>${t('Sample bill — unpaid','บิลตัวอย่าง — ยังไม่ชำระเงิน')}</h3>${o.a.map((l,i)=>`<div class="bill-line"><span><b>1 × ${title(l.i)}</b><small>${mod(l.i)[l.m]}${l.note?' · '+esc(noteText(l.note)):''}</small></span><strong class="${unit(l.i)===null?'unknown':''}">${money(unit(l.i))}</strong></div>`).join('')}${subtotal(o.a)}<div class="row bill"><strong>${t('Total for this order only','ยอดรวมเฉพาะออเดอร์นี้')}</strong><strong>${money(sum)}</strong></div>${sum===null?'<p class="demo-warning">'+W('price')+'</p>':`<h3>${t('QR for this order only (DEMO)','QR เฉพาะออเดอร์นี้ (ตัวอย่าง)')}</h3><div class="demo-code" role="img" aria-label="${t('Non-payment demonstration QR code','รหัส QR ตัวอย่างเท่านั้น')}">${qrSvg(payload)}</div><p class="demo-warning">${t('DEMO ONLY - NO MONEY TRANSFER','ตัวอย่างเท่านั้น · ไม่โอนเงินจริง')}</p><p class="demo-payload">${W('note')} · #${o.n}</p><button class="plain demo-copy" data-demo-copy="${o.n}">${t('Copy demo reference','คัดลอกหมายเลขตัวอย่าง')}</button>`}</section>`
}
function qrSvg(text){
 const bytes=[...new TextEncoder().encode(text)];if(bytes.length>106)return '';
 const bits=[];const add=(n,len)=>{for(let i=len-1;i>=0;i--)bits.push(n>>i&1)};add(4,4);add(bytes.length,8);for(const b of bytes)add(b,8);add(0,Math.min(4,864-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((n,b)=>n*2+b,0));for(let i=0;data.length<108;i++)data.push(i%2?17:236);
 const mul=(a,b)=>{let x=0;while(b){if(b&1)x^=a;b>>=1;a<<=1;if(a&256)a^=285}return x};
 let gen=[1],root=1;for(let i=0;i<26;i++){const next=Array(gen.length+1).fill(0);for(let j=0;j<gen.length;j++){next[j]^=gen[j];next[j+1]^=mul(gen[j],root)}gen=next;root=mul(root,2)}
 let ecc=Array(26).fill(0);for(const b of data){let f=b^ecc.shift();ecc.push(0);for(let i=0;i<26;i++)ecc[i]^=mul(gen[i+1],f)}
 const words=[...data,...ecc],n=37,m=Array.from({length:n},()=>Array(n).fill(null));const set=(x,y,v)=>{if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=v?1:0};
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){let r=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,r!==2&&r!==4)}
 for(let i=8;i<n-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(30+x,30+y,Math.max(Math.abs(x),Math.abs(y))!==1);
 let f=0x77c4,b=i=>(f>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));for(let i=0;i<8;i++)set(n-1-i,8,b(i));for(let i=8;i<15;i++)set(8,n-15+i,b(i));set(8,n-8,true);
 let pos=0,up=true;for(let right=n-1;right>0;right-=2){if(right===6)right=5;for(let vert=0;vert<n;vert++){let y=up?n-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(m[y][x]===null){let bit=pos<words.length*8?(words[pos>>3]>>(7-pos%8))&1:0;set(x,y,bit^((x+y)%2===0?1:0));pos++}}}up=!up}
 let path='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(m[y][x])path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h45v45H0z"/><path fill="#111" d="'+path+'"/></svg>';
}

const openRows=new Set()
function activeTicket(o){
 const a=partsFor(o),open=openRows.has(o.id),fresh=o.s===0&&o.version!==undefined
 const summary=[...new Set(a.map(l=>l.i))].map(i=>a.filter(x=>x.i===i).length+' × '+title(i)).join(' · ')
 const time=new Date(o.at).toLocaleTimeString(localeName(),{hour:'2-digit',minute:'2-digit'})
 return `<article id="order-${o.n}" data-stage="${stageOf(o)}" class="panel compactOrder ${fresh?'fresh':'accepted'}">
 <div class="topline"><button class="fold" aria-expanded="${open}" aria-controls="body-${o.n}" data-fold="${o.n}">
 <span class="orderMeta"><b>#${o.n} · ${table()} · ${typeOf(o)}</b>${stageChip(o)}<time>${time}</time></span>
 <span class="names">${summary}</span>${billFlag(o)}</button>
 ${fresh?'<button class="pill accept" data-accept="'+o.n+'">'+t('Accept','รับออเดอร์')+'</button>':'<small class="count">'+countReady(a)+'</small>'}</div>
 <div class="foldBody" id="body-${o.n}" ${open?'':'inert'}><div><fieldset ${fresh?'disabled':''}>
 ${a.map((l,i)=>kitchenLine(o,l,i)).join('')}
 ${subtotal(o.a)}<div class="row bill"><b>${itemCount(a.length)}</b><strong>${money(total(o.a))}</strong></div>
 ${o.s===2&&a.every(l=>l.phase===2)?`<button class="pill advance" data-serve="${o.n}">${t('Served','เสิร์ฟแล้ว')}</button>`:''}</fieldset></div></div></article>`
}
document.addEventListener('change',e=>{
 const el=e.target
 if(page==='kitchen'&&el.matches('select[data-chef]')&&['',...cooks].includes(el.value))updatePortion(el,true)
})
function receipt(o){
 const a=partsFor(o)
 const who=[...new Set(a.map(l=>chefName(l.chef)))].join(', ')
 const items=a.map(l=>`<li>
  <div><strong>1 × ${title(l.i)}</strong><span>${mod(l.i)[l.m]}</span>${l.note?`<span class="note">“${esc(noteText(l.note))}”</span>`:''}
  <div class="byChef">${chefName(l.chef)} ${badge(l)}</div></div>
  <b>${money(unit(l.i))}</b></li>`).join('')
 const date=new Date(o.servedAt??o.at)
 const locale=localeName()
 const stamp=date.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'})
 const day=date.toLocaleDateString(locale,{day:'numeric',month:'short'})
 return `<details class="receipt" data-stage="5" id="receipt-${o.n}">
 <summary id="summary-${o.n}">
 <strong>#${o.n} · ${table()} · ${typeOf(o)}</strong><time>${day} · ${stamp}</time>
 <span class="who">${who}</span>
 <span class="served">${stageChip(o)}</span><b>${money(total(o.a))}</b>
 </summary>
 <div class="breakdown">${billFlag(o)}<ul>${items}</ul><div class="row"><b>${t('Total','รวม')} · ${itemCount(o.a.length)}</b><strong>${money(total(o.a))}</strong></div></div>
 </details>`
}
function ticket(o,staff){
 if(staff)return activeTicket(o)
 let time=new Date(o.at).toLocaleTimeString(localeName(),{hour:'2-digit',minute:'2-digit'})
 return `<article class="panel ticket"><div class="row"><b>${table()} · ${typeOf(o)} · #${o.n}</b><small>${time}</small></div>
 <h2 id="current">${o.s===1?stageNames()[stageOf(o)]:states()[o.s]}</h2>
 <div class="progress">${states().map((s,i)=>`<span class="${i<=o.s?'done':''}" ${i===o.s?'aria-current="step"':''}>${s}</span>`).join('')}</div>
 ${partsFor(o).map(l=>`<div class="guest-portion">${lines([l])}<span class="chefState">${l.chef?chefName(l.chef)+' · ':''}${badge(l)}</span></div>`).join('')}<div class="row bill"><b>${itemCount(o.a.length)}</b><strong>${money(total(o.a))}</strong></div>
 ${demoBill(o)}</article>`
}
function orders(){
 let h=page==='history',a=data.orders.filter(o=>(o.s===3)===h)
 if(!h)a.reverse()
 else a.sort((x,y)=>(y.servedAt??y.at)-(x.servedAt??x.at)||y.n-x.n)
 const fresh=data.orders.filter(x=>!x.s&&x.version!==undefined).length
 return `<div class="over">${t('Live demo','เดโม')} · Mali Bistro</div><div class="row kitchenHead"><h1>${kitchen()}</h1><strong id="newCount" class="${fresh?'hot':''}">${t('New','ใหม่')} · ${fresh}</strong></div>
 ${sharing()}
 <nav class="queue">${link('kitchen',t('Queue','คิว')+' ('+data.orders.filter(o=>o.s<3).length+')','queue',h?'':'selected')}${link('history',t('History','ประวัติ'),'history',h?'selected':'')}${!invited&&managerKey?'<button type="button" id="insights">'+insightsTitle()+'</button>':''}</nav>
 ${a.length?h?`<div class="receipts">${a.map(receipt).join('')}</div>`:`<div class="tickets">${a.map(o=>ticket(o,true)).join('')}</div>`:`<p>${h?t('Served orders will appear here.','ยังไม่มีรายการที่เสิร์ฟแล้ว'):t('No orders waiting.','ไม่มีรายการรอ')}</p>`}`
}
function tracking(){
 return `<section class="narrow"><div class="row"><h1>${t('Order status','สถานะ')}</h1>${link('menu',t('Menu','เมนู'),'','plain')}</div>
 ${status()?ticket(status(),false):link('menu',t('Open Table 7','เปิดโต๊ะ 7'),'','pill')}
 ${data.orders.slice(1).map(o=>`<details id="guest-${o.n}"><summary>#${o.n} · ${states()[o.s]} · ${money(total(o.a))}</summary>${partsFor(o).map(l=>`<div class="guest-portion">${lines([l])}<span class="chefState">${l.chef?chefName(l.chef)+' · ':''}${badge(l)}</span></div>`).join('')}${demoBill(o)}</details>`).join('')}</section>`
}
function render(move=false){
 const expanded=move?[]:Array.from(document.querySelectorAll('details[open]'),d=>d.id)
 const parts=location.hash.slice(1).split('?')[0].split('/')
 v=staff?'A':['A','B','C','D'].includes(parts[0])?parts[0]:''
 const views={menu,cart,kitchen:orders,history:orders,status:tracking,home}
 page=staff?(parts[1]==='history'?'history':'kitchen'):v&&['menu','cart','status'].includes(parts[1])?parts[1]:'home'
 chooseCart()
 document.body.className=(v||'gallery')+' '+page
 document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr'
 document.title='Mali · '+table()+' · '+(page==='kitchen'||page==='history'?kitchen():t('Order demo','เดโม'))
 $('app').innerHTML=header()+`<main>${connection()}${!staff&&v&&v!=='D'&&baskets.photo.length?'<div class="sync">'+W('back')+'</div>':''}${page==='menu'&&status()?link('status','#'+status().n+' · '+states()[status().s]+' · '+t('View order','ดูรายการ'),'','last'):''}${views[page]()}</main>
 <footer>${v&&!staff?'<a href="#home">A / B / C / D</a> &nbsp; · &nbsp; ':''}Mali · v8.0 · ${t('Live demo · No real orders or payments','เดโม · ไม่มีการสั่งหรือชำระเงินจริง')}</footer>`
 if(expired)notice()
 for(const a of $('app').querySelectorAll('a[href^="#"]'))a.setAttribute('href',a.getAttribute('href')+suffix)
 if(!confirmed)for(const el of document.querySelectorAll('#send,.accept,.nextPhase,[data-chef],[data-serve],.demo-request'))el.disabled=true
 for(const id of expanded)if($(id))$(id).open=true
 $('live').textContent=status()?'#'+status().n+' · '+states()[status().s]:''
 if(move){scrollTo(0,0);let h=document.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
}
function go(p){location.hash=v+'/'+p+suffix}
window.addEventListener('hashchange',()=>{if(staff!==/\/kitchen\/(index\.html)?$/.test(location.pathname)){location.reload();return}if((location.hash.split('?')[1]||'')!==suffix.slice(1)){location.reload();return}dialog.close();filter=0;category=term='';render(true)})
dialog.addEventListener('close',()=>from?.focus({preventScroll:true}))
let locked=false
document.addEventListener('click',async e=>{
 let b=e.target.closest('button')
 if(!b||!b.isConnected||locked)return
 let d=b.dataset
 if(b.id==='openGuest'||b.id==='openKitchen')return changeRole(b.id==='openKitchen')
 if(b.id==='insights')return openInsights()
 if(b.id==='closeInsights')return $('analysisDialog').close()
 if(b.id==='downloadDraft')return downloadDraft()
 if(b.id==='copyGuest'||b.id==='copyStaff')return copyLink(b)
 if(b.id==='retry')return connect()
 if(b.id==='renew'&&!invited){
 try{if(loadOwner()?.s===room)localStorage.removeItem(ownerSlot)}catch{}
 location.replace(base);if(!location.hash)location.reload();return
 }
 if(d.fold){
 const o=data.orders.find(x=>x.n===+d.fold)
 if(!o)return
 const open=!openRows.has(o.id)
 if(open)openRows.add(o.id);else openRows.delete(o.id)
 b.setAttribute('aria-expanded',String(open));$('body-'+o.n).inert=!open
 return
 }
 if(d.accept){
 const o=data.orders.find(x=>x.n===+d.accept)
 if(o&&!o.s)await change('accept',{id:o.id})
 return
 }
 if(pending&&(d.quick!==undefined||d.add!==undefined||d.edit!==undefined||d.remove!==undefined||b.id==='combo'))return notice(t('Check your sent order or retry sending the cart.','ตรวจสอบรายการหรือลองส่งซ้ำ'),true)
 if(d.tab!==undefined){category=['',...Object.keys(categories)][+d.tab];const pos=document.querySelector('.tabs').scrollLeft;render();document.querySelector('.tabs').scrollLeft=pos;return}
 if((d.quick!==undefined&&data.cart.length>=12)||(b.id==='save'&&editing<0&&draft.length+data.cart.length>12)){
 const msg=t('Max 12 portions per ticket.','สูงสุด 12 รายการต่อออเดอร์')
 if(dialog.open)$('conflict').textContent=msg;else notice(msg,true)
 return
 }
 if(d.cat!==undefined){filter=+d.cat;render();document.querySelector('[aria-pressed="true"]').focus({preventScroll:true});return}
 if(d.quick!==undefined){
  const i=Number(d.quick)
  read()
  data.cart.push({i,m:0,note:0})
  save()
  render()
  $('quick'+i)?.focus({preventScroll:true})
  $('live').textContent=title(i)+' · '+t('Added','เพิ่มแล้ว')+' · '+money(total(data.cart))
  return
 }
 if(d.add!==undefined)return edit([+d.add])
 if(d.edit!==undefined)return edit([data.cart[+d.edit].i],+d.edit)
 if(d.remove!==undefined){data.cart.splice(+d.remove,1);save();render();if(!data.cart.length&&page==='cart')go('menu');return}
 if(d.option!==undefined){
  draft[+d.k].m=+d.option
  const line=draft[+d.k]
  if(line.i>100){dialog.querySelector('.selectedPhoto').src=imageFor(line.i,line.m);$('preparation').textContent=prep(line.i,line.m)}
  for(let el of b.parentElement.children)el.setAttribute('aria-pressed',el===b)
  return
 }
 if(d.billOrder){
  read();const o=data.orders.find(item=>item.n===Number(d.billOrder));if(!o)return
  if(!o.billRequested&&!await change('bill',{id:o.id}))return
  const receipt=$('demo-bill-'+o.n);if(receipt){receipt.closest('details')?.setAttribute('open','');receipt.scrollIntoView({block:'nearest',behavior:'smooth'})}
  return
 }
 if(d.demoCopy){
  const o=data.orders.find(item=>item.n===Number(d.demoCopy));if(!o||amount(o.a)===null)return
  const payload=reference(o)
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(payload).then(()=>$('live').textContent=t('Copied','คัดลอกแล้ว')).catch(()=>{$('live').textContent=t('Select the reference to copy','เลือกหมายเลขเพื่อคัดลอก')})
  return
 }
 if(d.order){updatePortion(b,false);return}
 if(d.serve){
  const o=data.orders.find(x=>x.n===+d.serve)
  if(o)await change('serve',{id:o.id})
  return
 }
 switch(b.id){

 case 'combo':edit([0,4]);break
 case 'close':dialog.close();break
 case 'save':
  read()
  if(editing>=0&&JSON.stringify(data.cart)!==cartSnapshot){
   $('conflict').textContent=t('Order changed in another tab. Close and select the portion again.','รายการเปลี่ยนในแท็บอื่น กรุณาปิดแล้วเลือกใหม่')
   b.disabled=true;render();return
  }
  draft.forEach((l,k)=>l.note=+$('note'+(k||'')).value)
  if(editing>=0)data.cart[editing]=draft[0];else data.cart.push(...draft)
  save();dialog.close();render()
  const focus=editing>=0?document.querySelectorAll('.edit')[editing]:$('cart')
  focus?.focus({preventScroll:true})
  $('live').textContent=t('Order updated','อัปเดตแล้ว')+' · '+money(total(data.cart));break
 case 'send':
  if(!data.cart.length||!confirmed)return
  if(pending&&pendingKind!==catalog){location.hash=(pendingKind==='photo'?'D':'A')+'/cart'+suffix;return}
  pendingKind=catalog
  if(!pending){pending=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');save()}
  const photoOrder=catalog==='photo'
  const items=photoOrder?data.cart.map(({i,m,note})=>({sku:'D:'+(i-100),m,note})):data.cart
  if(!await change(photoOrder?'photo':'order8',{id:pending,items}))return
  if(v==='B'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const stub=document.createElement('div');stub.className='flying';stub.textContent='#'+status()?.n+' · '+kitchen();document.body.append(stub)
   setTimeout(()=>stub.remove(),600)
  }
 }
})
const insightLabels={
 title:['Insights','วิเคราะห์','Аналитика','Аналітика','תובנות','Analyse'],
 scope:['Synthetic sample · Mali QR orders only','ข้อมูลจำลอง · เฉพาะออเดอร์ Mali QR','Учебная выборка · Только QR-заказы Mali','Навчальні дані · Лише QR-замовлення Mali','נתוני דוגמה · רק הזמנות QR של Mali','Simulation · Commandes QR Mali uniquement'],
 intro:['Separate training history. Calculated on the server without an AI model.','ประวัติจำลองแยกต่างหาก คำนวณบนเซิร์ฟเวอร์โดยไม่ใช้ AI','Отдельная учебная история. Расчёты выполняет сервер без ИИ.','Окрема навчальна історія. Розрахунки на сервері без ШІ.','היסטוריית תרגול נפרדת. החישוב מתבצע בשרת ללא בינה מלאכותית.','Historique fictif distinct. Calculs sur le serveur sans IA.'],
 financial:['Paid revenue, costs and margins unavailable.','ไม่มีข้อมูลรายรับที่ชำระจริง ต้นทุน และกำไร','Нет данных об оплате, себестоимости и марже.','Немає даних про оплату, собівартість і маржу.','אין נתונים על הכנסות ששולמו, עלויות או רווחיות.','Encaissements, coûts et marges indisponibles.'],
 today:['Today · Bangkok','วันนี้ · กรุงเทพฯ','Сегодня · Бангкок','Сьогодні · Бангкок','היום · בנגקוק','Aujourd’hui · Bangkok'],
 prep:['Prep for tomorrow','เตรียมของพรุ่งนี้','Подготовка на завтра','Підготовка на завтра','הכנה למחר','Préparer demain'],
 menu:['Last 30 full days','30 วันเต็มที่ผ่านมา','Последние 30 полных дней','Останні 30 повних днів','30 הימים המלאים האחרונים','30 derniers jours complets'],
 peak:['Busiest order hour','ชั่วโมงที่สั่งมากที่สุด','Пиковый час заказов','Пікова година замовлень','שעת השיא','Heure de pointe'],
 orders:['Tickets','ใบสั่ง','Заказов','Замовлень','הזמנות','Commandes'],
 units:['Served portions','จำนวนจานที่เสิร์ฟ','Выдано порций','Подано порцій','מנות שהוגשו','Portions servies'],
 cancelled:['Cancelled','ยกเลิก','Отменено','Скасовано','בוטלו','Annulées'],
 refunded:['Refunded','คืนเงิน','Возвраты','Повернення','הוחזרו','Remboursées'],
 known:['Known menu value · served','มูลค่าจานที่ทราบราคาและเสิร์ฟแล้ว','Выдано по известным ценам','Подано за відомими цінами','שווי מנות שהוגשו במחיר ידוע','Valeur servie aux prix connus'],
 unknown:['Portions without price','จานไม่ระบุราคา','Порций без цены','Порцій без ціни','מנות ללא מחיר','Portions sans prix'],
 times:['Start → ready · minutes','เริ่ม → พร้อม · นาที','От начала до готовности · мин','Від початку до готовності · хв','מהתחלה עד מוכן · דקות','Début → prêt · min'],
 exact:['Timed portions only','เฉพาะจานที่จับเวลา','Только порции с обеими отметками','Лише порції з обома позначками','רק מנות עם שני הזמנים','Portions chronométrées uniquement'],
 forecast:['Median of 4 matching weekdays · observed range','มัธยฐานวันเดียวกัน 4 สัปดาห์ · ช่วงที่พบ','Медиана за 4 таких дня недели · разброс','Медіана за 4 такі дні тижня · розкид','חציון של אותו יום ב־4 שבועות · טווח','Médiane sur 4 jours comparables · étendue'],
 worse:['Last week was more accurate. Check stock before relying on this estimate.','สัปดาห์ก่อนแม่นกว่า ตรวจสต็อกก่อนใช้ตัวเลขนี้','Прошлая неделя дала более точный ориентир. Проверьте остатки вручную.','Минулий тиждень дав точніший орієнтир. Перевірте залишки вручну.','השבוע הקודם היה מדויק יותר. יש לבדוק מלאי ידנית.','La semaine passée était plus précise. Vérifiez le stock manuellement.'],
 evidence:['Calculation details','รายละเอียดการคำนวณ','Как считали','Як рахували','פרטי החישוב','Détail du calcul'],
 errors:['7-day test · median / previous week','ทดสอบ 7 วัน · มัธยฐาน / สัปดาห์ก่อน','Тест за 7 дней · медиана / прошлая неделя','Тест за 7 днів · медіана / минулий тиждень','בדיקת 7 ימים · חציון / שבוע קודם','Test sur 7 jours · médiane / semaine passée'],
 stock:['Stock','คงเหลือ','Остаток','Залишок','מלאי','Stock'],
 inbound:['Inbound','กำลังมา','В пути','У дорозі','בדרך','En transit'],
 safety:['Reserve','สำรอง','Запас','Запас','רזרבה','Réserve'],
 pack:['Pack','ขนาดแพ็ก','Упаковка','Паковання','אריזה','Conditionnement'],
 need:['Need','ต้องใช้','Потребность','Потреба','כמות דרושה','Besoin'],
 yield:['Yield','ผลผลิตสุทธิ','Выход','Вихід','תפוקה','Rendement'],
 lead:['Lead time · days','ระยะส่ง · วัน','Поставка · дней','Постачання · днів','אספקה · ימים','Délai · jours'],
 gram:['g','กรัม','г','г','גרם','g'],
 rice:['Rice','ข้าว','Рис','Рис','אורז','Riz'],
 tea:['Tea','ชา','Чай','Чай','תה','Thé'],
 prawn:['Prawns','กุ้ง','Креветки','Креветки','שרימפס','Crevettes'],
 lime:['Lime','มะนาว','Лайм','Лайм','ליים','Citron vert'],
 ingredient:['Ingredient','วัตถุดิบ','Ингредиент','Складник','מרכיב','Ingrédient'],
 buy:['Draft quantity','ปริมาณร่าง','В черновик','До чернетки','כמות בטיוטה','Quantité proposée'],
 missing:['Incomplete recipe','สูตรไม่ครบ','Неполная рецептура','Неповна рецептура','מתכון לא מלא','Recette incomplète'],
 draft:['Download sample CSV','ดาวน์โหลด CSV ตัวอย่าง','Скачать учебный CSV','Завантажити навчальний CSV','הורדת דוגמה ב־CSV','Télécharger le CSV fictif'],
 demo:['Sample recipes and stock. No orders sent.','สูตรและสต็อกจำลอง ไม่มีการสั่งซื้อ','Рецептуры и остатки учебные. Ничего не заказано.','Рецептури й залишки навчальні. Нічого не замовлено.','המתכונים והמלאי לדוגמה. לא נשלחה הזמנת רכש.','Recettes et stocks fictifs. Aucun achat effectué.'],
 details:['Dishes and categories','เมนูและหมวดหมู่','Блюда и категории','Страви й категорії','מנות וקטגוריות','Plats et catégories'],
 combo:['Possible pairing','เมนูที่ควรลองจับคู่','Возможное сочетание','Можливе поєднання','שילוב אפשרי','Association à tester'],
 attach:['Visits with both / visits with the first dish','ครั้งที่สั่งทั้งคู่ / ครั้งที่สั่งจานแรก','Визиты с обоими блюдами / визиты с первым','Візити з обома стравами / візити з першою','ביקורים עם שתי המנות / עם הראשונה','Visites avec les deux / avec le premier plat'],
 support:['Share of visits','สัดส่วนการมาใช้บริการ','Доля всех визитов','Частка всіх візитів','שיעור מכלל הביקורים','Part des visites'],
 lift:['Lift','อัตราลิฟต์','Коэффициент связи','Коефіцієнт зв’язку','מקדם קשר','Indice d’affinité'],
 advice:['Test the pairing for 7–14 days. Compare the share ordered together. Keep prices unchanged.','ลองจับคู่ 7–14 วัน เทียบสัดส่วนที่สั่งคู่กันโดยไม่เปลี่ยนราคา','Проверьте сочетание 7–14 дней. Сравните долю совместных заказов при тех же ценах.','Перевірте поєднання 7–14 днів. Порівняйте частку спільних замовлень за тих самих цін.','בדקו את השילוב במשך 7–14 ימים. השוו את שיעור ההזמנה המשותפת ללא שינוי מחיר.','Testez cette association 7 à 14 jours. Comparez la fréquence des commandes groupées à prix constants.'],
 small:['No pairing above the threshold','ไม่มีคู่ที่ผ่านเกณฑ์','Нет сочетаний выше порога','Немає поєднань вище порога','אין צמדים מעל הסף','Aucune association au-dessus du seuil'],
 sample:['Visits · minimum visits / joint visits','ครั้งที่มา · ขั้นต่ำทั้งหมด / ที่สั่งคู่','Визиты · минимум всего / вместе','Візити · мінімум усіх / спільних','ביקורים · סף כללי / משותף','Visites · minimum total / conjointes'],
 error:['Analysis unavailable','การวิเคราะห์ไม่พร้อม','Аналитика недоступна','Аналітика недоступна','הניתוח לא זמין','Analyse indisponible'],
}

const I=k=>lx(...insightLabels[k])
const insightsTitle=()=>I('title')
const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat(localeName(),{maximumFractionDigits:2}).format(n):'—'
const pairLine=(a,b)=>'<div class="insLine"><span>'+a+'</span><bdi>'+b+'</bdi></div>'
const kg=n=>fmt(n)+' '+I('gram')
let report8=null
function reportHTML(r){
 const m=r.menu,a=r.today,b=r.buy
 const stamp=new Date(r.asOf).toLocaleDateString(localeName(),{timeZone:'Asia/Bangkok',day:'numeric',month:'short'})
 const combo=m.pairs.find(p=>p.lift>1)
 const cat=t(['All','Mains','Dessert','Drinks'],['ทั้งหมด','จานหลัก','ของหวาน','เครื่องดื่ม'])
 function stats(s){
  return pairLine(I('orders'),fmt(s.orders))+pairLine(states()[3],fmt(s.served))+pairLine(I('cancelled'),fmt(s.cancelled))+pairLine(I('refunded'),fmt(s.refunded))+
   pairLine(I('known'),priceText(s.knownTHB))+pairLine(I('unknown'),fmt(s.unknownUnits))+
   pairLine(I('peak'),s.peakHour==null?'—':String(s.peakHour).padStart(2,'0')+':00 ICT')+
   pairLine(I('times')+' · P50 / P90',fmt(s.p50Min)+' / '+fmt(s.p90Min))+pairLine(I('exact'),fmt(s.timedUnits)+' / '+fmt(s.units))
 }
 const dishes=[...m.top,...m.categories].map(x=>'<li><b>'+(x.c?cat[x.c]:title(x.i))+'</b>'+pairLine(I('units')+' / '+I('orders'),x.units+' / '+x.orders)+pairLine(I('known'),priceText(x.knownTHB))+pairLine(I('unknown'),x.unknownUnits)+'</li>').join('')
 const day=s=>'<div class="insMain"><strong>'+fmt(s.units)+'</strong> '+I('units')+'</div>'
 const comp=(p,q)=>'<bdi>'+fmt(p)+' / '+fmt(q)+'</bdi>'
 return `<div class="context8"><b>${I('scope')}</b><p>${I('intro')}</p><small>${I('financial')}</small></div>
 <section class="reportCard"><h3>${I('today')} · ${stamp}</h3>${day(a)}
 <details><summary>${I('evidence')}</summary>${stats(a)}</details></section>
 <section class="reportCard"><h3>${I('prep')}</h3>
 <div class="insMain"><strong>${fmt(b.forecastUnits)}</strong> <bdi>(${fmt(b.lowUnits)}–${fmt(b.highUnits)})</bdi></div><small>${I('forecast')}</small>
 ${b.wape!=null&&b.naiveWape!=null&&b.wape>b.naiveWape?'<p class="warn8">'+I('worse')+'</p>':''}
 <p>${I('demo')}</p>
 ${b.items.map(x=>pairLine(I(x.ingredient),x.available?kg(x.buy):I('missing'))).join('')}
 <details><summary>${I('evidence')}</summary>
 <p>${I('errors')}</p>${pairLine('MAE',comp(b.mae,b.naiveMae))}${pairLine('WAPE %',comp(b.wape,b.naiveWape))}
 ${b.items.map(x=>'<h4>'+I(x.ingredient)+'</h4>'+pairLine(I('lead'),x.leadDays)+pairLine(I('need'),x.available?kg(x.need):I('missing'))+pairLine(I('yield'),x.yieldPct+'%')+pairLine(I('stock'),kg(x.stock))+pairLine(I('inbound'),kg(x.inbound))+pairLine(I('safety'),kg(x.safety))+pairLine(I('pack'),kg(x.pack))+pairLine(I('buy'),x.available?x.packs+' × '+kg(x.pack):'—')).join('')}
 </details><button id="downloadDraft" class="pill">${I('draft')}</button></section>
 <section class="reportCard"><h3>${I('menu')}</h3>${day(m)}
 <h4>${I('combo')}</h4>
 ${combo?`<strong>${title(combo.a)} + ${title(combo.b)}</strong>
 ${pairLine(I('attach'),combo.count+' / '+combo.base+' · '+fmt(combo.confidence)+'%')}
 ${pairLine(I('support'),fmt(combo.support)+'%')}${pairLine(I('lift'),fmt(combo.lift)+'×')}<p>${I('advice')}</p>`:I('small')}
 ${pairLine(I('sample'),m.visits+' · '+m.minVisits+' / '+m.minPair)}
 <details><summary>${I('evidence')}</summary>${stats(m)}</details>
 <details><summary>${I('details')}</summary><ul>${dishes}</ul></details></section>`
}
async function openInsights(){
 if(!staff||invited||!managerKey||!confirmed)return
 const el=$('analysisDialog')
 if(el.open)return
 report8=null
 el.innerHTML='<div class="insBar"><h2 id="insightHeading">'+insightsTitle()+'</h2><button id="closeInsights" aria-label="'+t('Close','ปิด')+'">×</button></div><div id="report8" aria-live="polite">'+t('Syncing…','กำลังซิงค์…')+'</div>'
 el.showModal();el.scrollTop=0
 const body=$('report8')
 try{
  const r=await call('insights',{manager:managerKey})
  if(!el.open||!body.isConnected||expired)return
  if(!r.synthetic)throw Error()
  body.innerHTML=reportHTML(r);report8=r
 }catch{body.textContent=I('error')}
}
function downloadDraft(){
 if(!report8||expired||invited||!staff||!managerKey||Date.now()>=expires)return
 const rows=[[I('scope'),I('ingredient'),I('buy')+' ('+I('gram')+')',I('pack')+' ('+I('gram')+')',I('stock'),I('inbound'),I('safety'),I('lead')]]
 for(const x of report8.buy.items)rows.push(['DEMO',I(x.ingredient),x.available?x.buy:I('missing'),x.pack,x.stock,x.inbound,x.safety,x.leadDays])
 const text=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}))
 a.download='Mali-DEMO-'+new Date(report8.asOf+7*3600000).toISOString().slice(0,10)+'.csv'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
}
$('analysisDialog').addEventListener('close',()=>{report8=null;$('analysisDialog').replaceChildren();$('insights')?.focus({preventScroll:true})})

render()
connect()
setInterval(poll,2000)
document.addEventListener('visibilitychange',poll)
window.addEventListener('online',()=>offline?connect():poll())
window.addEventListener('offline',()=>{rev++;problem({})})
window.addEventListener('pageshow',e=>{if(e.persisted)poll()})
