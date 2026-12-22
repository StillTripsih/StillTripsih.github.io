'use strict'
const $=s=>document.getElementById(s),dialog=$('editor')
const staff=/\/kitchen\/(index\.html)?$/.test(location.pathname)
const base=new URL(staff?'../':'./',location.href).href, api='https://mali-live-demo-backend.tripsih.chatgpt.site/api'
const params=new URLSearchParams(location.hash.split('?')[1]||'')
const room=params.get('s'),token=params.get('key'),guest=params.get('guest')
const valid=x=>/^[a-f0-9]{32}$/.test(x||'')
const paired=valid(room)&&valid(token)&&(!staff||valid(guest))
const suffix=paired?'?s='+room+'&key='+token+(staff?'&guest='+guest:''):''
const invite=()=>base+'#home?s='+room+'&key='+guest
const key='mali-abc-v7-'+(staff?'k':'g')+'-'+room
let data={cart:[],orders:[]},pending='',last='',rev=0,expires=0,expired=false
const notes=()=>t(['No note','On the side','Serve first','Serve together'],['ไม่ระบุ','แยกใส่ถ้วย','เสิร์ฟก่อน','เสิร์ฟพร้อมกัน'])
const noteText=n=>n?notes()[n]:''
function read(){try{let x=JSON.parse(sessionStorage.getItem(key)||'null');if(x){data.cart=x.cart;pending=x.pending||''}}catch{}}
function save(){try{sessionStorage.setItem(key,JSON.stringify({cart:data.cart,pending}))}catch{}}
read()
const notice=(s='',error=false)=>{let x=$('notice');x.textContent=s;x.hidden=!s;x.classList.toggle('bad',error)}
async function call(action,body={}){
 const c=new AbortController(),tm=setTimeout(()=>c.abort(),12000)
 try{
 const r=await fetch(api,{method:'POST',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({s:room,key:token,action,...body}),signal:c.signal})
 if(r.status===401)expired=true
 if(!r.ok)throw Object.assign(new Error(),{code:r.status})
 return await r.json()
 }finally{clearTimeout(tm)}
}
function problem(e){
 if(expired){render();return}
 notice(e.code===429?t('Demo limit reached. Start another pair.','ถึงขีดจำกัดแล้ว กรุณาเริ่มคู่ใหม่'):e.code===409?t('Ticket changed. Check the current status.','สถานะเปลี่ยน กรุณาตรวจสอบ'):t('Could not sync. Reconnecting… Check the order before retrying.','ซิงค์ไม่ได้ กำลังเชื่อมต่อใหม่ ตรวจสอบรายการก่อนลองอีกครั้ง'),true)
}
function applyList(r,force=false){
 const stamp=JSON.stringify(r.tickets)
 expires=r.expires
 if(!force&&stamp===last)return
 last=stamp
 const orders=r.tickets.map((o,index)=>{
  const a=o.items.map(l=>({i:l.i??[240,220,260,150,90,110].indexOf(l.price),m:l.m||0,note:l.note||0,chef:l.chef||'',phase:l.state}))
  const servedAt=o.items[0].servedAt
  return {id:o.id,n:70+r.tickets.length-index,a,at:o.created,billRequested:o.billRequested,servedAt,s:servedAt?3:a.every(l=>l.phase===2)?2:a.some(l=>l.phase)?1:0}
 })
 data.orders=orders
 const sent=pending&&orders.some(o=>o.id===pending)
 if(sent){pending='';data.cart=[];save()}
 if(!dialog.open)render()
 if(sent&&page==='cart')go('status')
}
let polling=false
async function poll(){
 if(!paired||locked||expired||polling||document.hidden)return
 const n=rev; polling=true
 try{let r=await call('list');if(n===rev){applyList(r);if($('notice').classList.contains('bad')&&!pending)notice()}}
 catch(e){if(n===rev)problem(e)}
 finally{polling=false}
}
async function change(action,body){
 if(locked)return false
 locked=true;rev++;notice(t('Syncing…','กำลังซิงค์…'))
 try{
 await call(action,body)
 applyList(await call('list'),true);notice();return true
 }catch(e){
 if(pending&&[400,403,429].includes(e.code)){pending='';save()}
 problem(e);return false
 }finally{locked=false;render()}
}
function start(){
 return `<section class="welcome"><div class="over">Mali Bistro · ${table()} · DEMO</div><h1>${expired?t('Link expired','ลิงก์หมดอายุ'):t('One table, two phones.','หนึ่งโต๊ะ สองโทรศัพท์')}</h1><p>${expired&&!staff?t('Ask the kitchen for a new guest invitation.','ขอลิงก์ใหม่จากครัว'):t('Open the kitchen here. Copy the guest invitation to the other phone for Paper, Rush or Doodle.','เปิดครัวที่นี่ คัดลอกลิงก์ให้ลูกค้าเลือกเมนู กระดาษ ฉับไว หรือลายเส้น')}</p>
 ${expired&&!staff?'':'<button id="start" class="pill">'+t('Start kitchen · 1 hour','เปิดครัว · 1 ชั่วโมง')+'</button>'}</section>`
}
function sharing(){
 return `<details class="invite panel" id="pair" ${!status()?'open':''}><summary>${t('Guest invitation','ลิงก์สำหรับลูกค้า')} · ${new Date(expires||Date.now()+3600000).toLocaleTimeString(th?'th-TH':'en-GB',{hour:'2-digit',minute:'2-digit'})}</summary>
 <p>${t('Send only the link below. Keep this kitchen tab open.','ส่งเฉพาะลิงก์ด้านล่าง เปิดแท็บครัวนี้ไว้')}</p>
 <input readonly aria-label="Guest invitation" id="invite" value="${esc(invite())}"><button class="pill" id="copyGuest">${t('Copy guest invitation','คัดลอกลิงก์ลูกค้า')}</button>
 <a href="${base}kitchen/" class="plain" target="_blank" rel="noopener">${t('New pair','เริ่มคู่ใหม่')}</a></details>`
}
async function updatePortion(el,assign){
 const uid=el.closest('[data-uid]').dataset.uid
 const o=data.orders.find(x=>x.n===Number(el.dataset.chef||el.dataset.order))
 if(!o||o.s===3||locked)return render()
 const i=partsFor(o).findIndex(l=>l.uid===uid),from=o.a[i].phase
 await change(assign?'chef':'state',{id:o.id,i,...(assign?{chef:el.value}:{from,to:from+1})})
 if(!assign)($('step-'+uid)||$('progress-'+uid))?.focus({preventScroll:true})
}
let th=false
try{th=localStorage.getItem(key+'lang')==='th'}catch{}
const t=(a,b)=>th?b:a,esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let v='',page='',filter=0,draft=[],editing=-1,from=null
const total=a=>a.reduce((sum,l)=>sum+rows[l.i][4],0), money=n=>n+' ฿'
const flower=`<svg class="flower" viewBox="0 0 48 48" aria-hidden="true">${Array.from({length:8},(_,i)=>`<ellipse fill="currentColor" cx="24" cy="13" rx="5.2" ry="12" transform="rotate(${i*45} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="5" fill="var(--paper)"/></svg>`
const food=i=>`<span class="food" aria-hidden="true" style="background-position:center ${i*20}%"></span>`
const title=i=>rows[i][+th],desc=i=>rows[i][2+Number(th)]
const table=()=>t('Table 7','โต๊ะ 7'),kitchen=()=>t('Kitchen','ครัว')
const states=()=>t(['Sent','Accepted','Ready','Served'],['ส่งแล้ว','รับแล้ว','พร้อมเสิร์ฟ','เสิร์ฟแล้ว'])
const mod=i=>[t('Regular','ปกติ'),...(i<3?t(['Less spicy','No chilli'],['เผ็ดน้อย','ไม่ใส่พริก']):i===3?t(['Less coconut cream','Cream on the side'],['กะทิน้อย','แยกกะทิ']):t(['Less ice','No ice'],['น้ำแข็งน้อย','ไม่ใส่น้ำแข็ง']))]
const link=(path,name,id='',cls='')=>`<a id="${id}" class="${cls}" href="#${v}/${path}">${name}</a>`
const status=()=>data.orders[0]
const guestPath=()=>status()?'status':'menu'
function header(){
 return `<header><a class="brand" href="#home" aria-label="Mali · A B C">${flower}MALI</a><div class="utils">${v&&!staff?'<a href="#home" id="styles">A / B / C</a>':''}<button id="lang" aria-label="English / ไทย">${th?'EN':'ไทย'}</button></div></header>`
}
function home(){
 let names=t(['Paper','Rush','Doodle'],['กระดาษ','ฉับไว','ลายเส้น'])
 return `<section class="welcome"><div class="over">Mali Bistro &nbsp; / &nbsp; ${table()}</div><h1>${t('Pick a menu.','เลือกเมนู')}</h1><p>${t('One Thai kitchen, three ways to order.','หนึ่งครัวไทย สามรูปแบบเมนู')}</p></section>
 <div class="collection">${['A','B','C'].map((a,i)=>`<a href="#${a}/menu" id="pick${a}" class="poster ${a}"><span class="art"><span class="letter">${a}</span><span class="star">${flower}</span>${food([0,2,3][i])}</span><span class="caption"><span><strong>${names[i]}</strong><small>${t(['A bistro journal','A kitchen ticket','A playful sketchbook'][i],['บันทึกบิสโทร','ใบสั่งครัว','สมุดสเก็ตช์'][i])}</small></span><b>${t('Try','ลอง')}</b></span></a>`).join('')}</div>
 <div class="shortcut">${status()?'<a href="#A/status">'+t('View orders','ดูรายการ')+'</a>':''}</div>`
}
function rushDish(i){
 const price=money(rows[i][4])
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
 let cats=t(['All','Mains','Dessert','Drinks'],['ทั้งหมด','จานหลัก','ของหวาน','เครื่องดื่ม'])
 return `<div class="menuLayout"><section><div class="row intro"><h1>${t('Menu','เมนู')}</h1><span class="tag">${table()}</span></div>
 <button id="combo"><span><small class="over">${t('Bistro combo','ชุดแนะนำ')}</small><strong>${t('Pad thai + iced tea','ผัดไทย + ชาไทย')}</strong><b>330 ฿ &nbsp; ＋</b></span><span class="pair">${food(0)}${food(4)}</span></button>
 <nav>${cats.map((x,i)=>`<button data-cat="${i}" aria-pressed="${filter===i}">${x}</button>`).join('')}</nav>
 <div class="list">${rows.map((r,i)=>filter&&filter!==r[5]?'':v==='B'?rushDish(i):`<button class="dish" id="dish${i}" data-add="${i}">${food(i)}<span class="info"><strong>${title(i)}</strong><span>${desc(i)}</span><b>${money(r[4])}</b></span><i aria-hidden="true">+</i></button>`).join('')}</div></section>
 <aside class="panel"><div class="over">${table()}</div><h2>${t('Your order','รายการของคุณ')}</h2>${data.cart.length?lines(data.cart,true):`<p>${t('Choose a dish to add a portion and a kitchen note.','เลือกอาหารและเพิ่มข้อความถึงครัว')}</p>`}</aside></div>
 ${data.cart.length?`<div class="dock">${link('cart',t('Your order','รายการของคุณ')+' ('+data.cart.length+') <em>'+money(total(data.cart))+'</em>','cart','pill')}</div>`:''}`
}
function lines(a,canEdit=false){
 return a.map((l,j)=>{
 let body=`${food(l.i)}<span class="info"><strong>${title(l.i)}</strong><b>${mod(l.i)[l.m]}</b>${l.note?`<span class="note">“${esc(noteText(l.note))}”</span>`:''}<small>${money(rows[l.i][4])} ${canEdit?' · '+t('Edit','แก้ไข'):''}</small></span>`
 return canEdit?`<div class="line"><button class="edit" data-edit="${j}">${body}</button><button class="remove" aria-label="${t('Remove','ลบ')} ${title(l.i)}" data-remove="${j}">×</button></div>`:`<div class="line">${body}</div>`
 }).join('')
}
function cart(){
 return `<section class="narrow"><div class="over">${table()} · ${data.cart.length} ${t(data.cart.length===1?'item':'items','รายการ')}</div><h1>${t('Your order','รายการของคุณ')}</h1>
 ${lines(data.cart,true)}<div class="row bill"><strong>${t('Total','รวม')}</strong><strong>${money(total(data.cart))}</strong></div>
 ${link('menu',t('Back to menu','กลับไปเมนู'),'more','plain')}
 ${data.cart.length?`<div class="dock"><button id="send" class="pill">${t('Send demo order','ส่งรายการเดโม')}<em>${money(total(data.cart))}</em></button></div>`:''}</section>`
}
let cartSnapshot=''
function edit(ids,j=-1){
 cartSnapshot=JSON.stringify(data.cart)
 editing=j;from=document.activeElement
 draft=ids.map(i=>j<0?{i,m:0,note:0}:{...data.cart[j]})
 dialog.innerHTML=`<div class="row"><h2 id="heading">${j>=0?t('Edit portion','แก้ไข'):ids.length===2?t('Bistro combo','ชุดแนะนำ'):title(ids[0])}</h2><button id="close" aria-label="${t('Close','ปิด')}">×</button></div>
 ${draft.map(({i,m,note},k)=>`<section class="portion"><div class="row">${food(i)}<div><strong>${title(i)} · ${money(rows[i][4])}</strong><p>${desc(i)}</p></div></div>
 <div class="mods">${mod(i).map((s,n)=>`<button id="opt${k?k+'-':''}${n}" data-option="${n}" data-k="${k}" aria-pressed="${n===m}">${s}</button>`).join('')}</div>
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
 <div class="row"><strong>${index+1}. ${title(l.i)}</strong><small>${money(rows[l.i][4])}</small></div>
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
 const sum=total(o.a),payload='DEMO ONLY - NO MONEY TRANSFER - THB '+sum+' - MALI ORDER '+o.n
 return button+`<section class="demo-bill" id="demo-bill-${o.n}"><div class="over">${table()} · #${o.n}</div><h3>${t('Sample bill — unpaid','บิลตัวอย่าง — ยังไม่ชำระเงิน')}</h3>${o.a.map((l,i)=>`<div class="bill-line"><span><b>1 × ${title(l.i)}</b><small>${mod(l.i)[l.m]}${l.note?' · '+esc(noteText(l.note)):''}</small></span><strong>${money(rows[l.i][4])}</strong></div>`).join('')}<div class="row bill"><strong>${t('Total for this order only','ยอดรวมเฉพาะออเดอร์นี้')}</strong><strong>${money(sum)}</strong></div><h3>${t('QR for this order only (DEMO)','QR เฉพาะออเดอร์นี้ (ตัวอย่าง)')}</h3><div class="demo-code" role="img" aria-label="${t('Non-payment demonstration QR code','รหัส QR ตัวอย่างเท่านั้น')}">${qrSvg(payload)}</div><p class="demo-warning">${t('DEMO ONLY - NO MONEY TRANSFER','ตัวอย่างเท่านั้น · ไม่โอนเงินจริง')}</p><p class="demo-payload">${esc(payload)}</p><button class="plain demo-copy" data-demo-copy="${o.n}">${t('Copy demo reference','คัดลอกหมายเลขตัวอย่าง')}</button></section>`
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

function activeTicket(o){
 const a=partsFor(o)
 const time=new Date(o.at).toLocaleTimeString(th?'th-TH':'en-GB',{hour:'2-digit',minute:'2-digit'})
 return `<article id="order-${o.n}" class="panel ticket"><div class="row"><b>${table()} · #${o.n}</b><small>${time}</small></div>
 <div class="row stateRow"><h2>${states()[o.s]}</h2><strong class="readyCount">${countReady(a)}</strong></div>
 ${a.map((l,i)=>kitchenLine(o,l,i)).join('')}
 ${billFlag(o)}<div class="row bill"><b>${a.length} ${t(a.length===1?'item':'items','รายการ')}</b><strong>${money(total(o.a))}</strong></div>
 ${o.s===2&&a.every(l=>l.phase===2)?`<button class="pill advance" data-serve="${o.n}">${t('Served','เสิร์ฟแล้ว')}</button>`:''}</article>`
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
  <b>${money(rows[l.i][4])}</b></li>`).join('')
 const date=new Date(o.servedAt??o.at)
 const locale=th?'th-TH':'en-GB'
 const stamp=date.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'})
 const day=date.toLocaleDateString(locale,{day:'numeric',month:'short'})
 return `<details class="receipt" id="receipt-${o.n}">
 <summary id="summary-${o.n}">
 <strong>#${o.n} · ${table()}</strong><time>${day} · ${stamp}</time>
 <span class="who">${who}</span>
 <span class="served">${states()[o.s]}</span><b>${money(total(o.a))}</b>
 </summary>
 <div class="breakdown">${billFlag(o)}<ul>${items}</ul><div class="row"><b>${t('Total','รวม')} · ${o.a.length} ${t(o.a.length===1?'item':'items','รายการ')}</b><strong>${money(total(o.a))}</strong></div></div>
 </details>`
}
function ticket(o,staff){
 if(staff)return activeTicket(o)
 let time=new Date(o.at).toLocaleTimeString(th?'th-TH':'en-GB',{hour:'2-digit',minute:'2-digit'})
 return `<article class="panel ticket"><div class="row"><b>${table()} · #${o.n}</b><small>${time}</small></div>
 <h2 id="current">${states()[o.s]}</h2>
 <div class="progress">${states().map((s,i)=>`<span class="${i<=o.s?'done':''}" ${i===o.s?'aria-current="step"':''}>${s}</span>`).join('')}</div>
 ${partsFor(o).map(l=>`<div class="guest-portion">${lines([l])}${badge(l)}</div>`).join('')}<div class="row bill"><b>${o.a.length} ${t(o.a.length===1?'item':'items','รายการ')}</b><strong>${money(total(o.a))}</strong></div>
 ${demoBill(o)}</article>`
}
function orders(){
 let h=page==='history',a=data.orders.filter(o=>(o.s===3)===h)
 if(!h)a.reverse()
 else a.sort((x,y)=>(y.servedAt??y.at)-(x.servedAt??x.at)||y.n-x.n)
 return `<div class="over">${t('Live demo','เดโม')} · Mali Bistro</div><h1>${kitchen()}</h1>
 <nav class="queue">${link('kitchen',t('Queue','คิว')+' ('+data.orders.filter(o=>o.s<3).length+')','queue',h?'':'selected')}${link('history',t('History','ประวัติ'),'history',h?'selected':'')}</nav>
 ${a.length?h?`<div class="receipts">${a.map(receipt).join('')}</div>`:`<div class="tickets">${a.map(o=>ticket(o,true)).join('')}</div>`:`<p>${h?t('Served orders will appear here.','ยังไม่มีรายการที่เสิร์ฟแล้ว'):t('No orders waiting.','ไม่มีรายการรอ')}</p>`}`
}
function tracking(){
 return `<section class="narrow"><div class="row"><h1>${t('Order status','สถานะ')}</h1>${link('menu',t('Menu','เมนู'),'','plain')}</div>
 ${status()?ticket(status(),false):link('menu',t('Open Table 7','เปิดโต๊ะ 7'),'','pill')}
 ${data.orders.slice(1).map(o=>`<details id="guest-${o.n}"><summary>#${o.n} · ${states()[o.s]} · ${money(total(o.a))}</summary>${partsFor(o).map(l=>`<div class="guest-portion">${lines([l])}${badge(l)}</div>`).join('')}${demoBill(o)}</details>`).join('')}</section>`
}
function render(move=false){
 const expanded=move?[]:Array.from(document.querySelectorAll('details[open]'),d=>d.id)
 const parts=location.hash.slice(1).split('?')[0].split('/')
 v=paired&&!expired?(staff?'A':['A','B','C'].includes(parts[0])?parts[0]:''):''
 const views={menu,cart,kitchen:orders,history:orders,status:tracking,home,start}
 page=!paired||expired?'start':staff?(parts[1]==='history'?'history':'kitchen'):v&&['menu','cart','status'].includes(parts[1])?parts[1]:'home'
 const pairOpen=$('pair')?.open
 document.body.className=(v||'gallery')+' '+page
 document.documentElement.lang=th?'th':'en'
 document.title='Mali · '+table()+' · '+(page==='kitchen'||page==='history'?kitchen():t('Order demo','เดโม'))
 $('app').innerHTML=header()+`<main>${staff&&page==='kitchen'?sharing():''}${page==='menu'&&status()?link('status','#'+status().n+' · '+states()[status().s]+' · '+t('View order','ดูรายการ'),'','last'):''}${views[page]()}</main>
 <footer>${v&&!staff?'<a href="#home">A / B / C</a> &nbsp; · &nbsp; ':''}Mali · v7.1 · ${t('Live demo · No real orders or payments','เดโม · ไม่มีการสั่งหรือชำระเงินจริง')}</footer>`
 if(expired)notice()
 for(const a of $('app').querySelectorAll('a[href^="#"]'))a.setAttribute('href',a.getAttribute('href')+suffix)
 if($('pair')&&pairOpen!==undefined&&!status())$('pair').open=pairOpen
 for(const id of expanded)if($(id))$(id).open=true
 $('live').textContent=status()?'#'+status().n+' · '+states()[status().s]:''
 if(move){scrollTo(0,0);let h=document.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
}
function go(p){location.hash=v+'/'+p+suffix}
window.addEventListener('hashchange',()=>{if((location.hash.split('?')[1]||'')!==suffix.slice(1)){location.reload();return}dialog.close();filter=0;render(true)})
dialog.addEventListener('close',()=>from?.focus({preventScroll:true}))
let locked=false
document.addEventListener('click',async e=>{
 let b=e.target.closest('button')
 if(!b||!b.isConnected||locked)return
 let d=b.dataset
 if(b.id==='start'){
 locked=true;b.disabled=true;notice(t('Connecting…','กำลังเชื่อมต่อ…'))
 try{const x=await call('create');if(![x.s,x.k,x.g].every(valid))throw Error()
 location.replace(base+'kitchen/#A/kitchen?s='+x.s+'&key='+x.k+'&guest='+x.g)
 }catch(e){problem(e);b.disabled=false;locked=false}return
 }
 if(b.id==='copyGuest'){
 try{await navigator.clipboard.writeText(invite());b.textContent=t('Copied ✓','คัดลอกแล้ว ✓')}
 catch{$('invite').select();$('invite').setSelectionRange(0,invite().length);b.textContent=t('Select & copy above','คัดลอกลิงก์ด้านบน')}
 return
 }
 if(pending&&(d.quick!==undefined||d.add!==undefined||d.edit!==undefined||d.remove!==undefined||b.id==='combo'))return notice(t('Check your sent order or retry sending the cart.','ตรวจสอบรายการหรือลองส่งซ้ำ'),true)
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
  const o=data.orders.find(item=>item.n===Number(d.demoCopy));if(!o)return
  const payload='DEMO ONLY - NO MONEY TRANSFER - THB '+total(o.a)+' - MALI ORDER '+o.n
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
 case 'lang':th=!th;try{localStorage.setItem(key+'lang',th?'th':'en')}catch{}render();$('lang').focus({preventScroll:true});break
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
  if(!data.cart.length)return
  if(!pending){pending=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');save()}
  if(!await change('order7',{id:pending,items:data.cart}))return
  if(v==='B'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const stub=document.createElement('div');stub.className='flying';stub.textContent='#'+status()?.n+' · '+kitchen();document.body.append(stub)
   setTimeout(()=>stub.remove(),600)
  }
 }
})
render()
poll()
setInterval(poll,1800)
document.addEventListener('visibilitychange',poll)
window.addEventListener('online',poll)
