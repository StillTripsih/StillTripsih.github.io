const role=document.body.dataset.role, api="https://mali-live-demo-backend.tripsih.chatgpt.site/api", base="/mali-live/";
const qs=s=>document.querySelector(s), el=(tag,text,cls)=>Object.assign(document.createElement(tag),{textContent:text??"",className:cls??""});
const menu={padthai:["Prawn pad thai",240],curry:["Green curry",220],tea:["Thai iced tea",90],rice:["Mango sticky rice",150]};
const steps=["Waiting","Cooking","Ready"];let cart=[], config=null, busy=false, last="", pending=null;
const hex=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
const w=qs("#status"), room=qs("#room"), main=qs("#main"), tickets=qs("#tickets");
async function call(action,data={}){const res=await fetch(api,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,s:config?.s,key:config?.key,...data}),signal:AbortSignal.timeout(5000)});const out=await res.json();if(!res.ok){const e=new Error(out.error??"Demo service unavailable.");e.status=res.status;throw e}return out}
function note(t){w.textContent=t}
function read(){const f=new URLSearchParams(location.hash.slice(1)),s=f.get("s"),key=f.get("key");const ok=v=>/^[a-f0-9]{32}$/.test(v??"");config=ok(s)&&ok(key)?{s,key,guest:f.get("guest")}:null}
function guestLink(s,key){return location.origin+base+"guest/#s="+s+"&key="+key}
function drawCart(){
 const total=cart.reduce((n,k)=>n+menu[k][1],0), box=qs("#cart");box.replaceChildren(el("strong",cart.length+" items · ฿"+total));
 if(cart.length){const undo=el("button","Remove last","quiet");undo.disabled=busy;undo.onclick=()=>{cart.pop();pending=null;drawCart()};box.append(undo)}
 const send=el("button",busy?"Sending…":"Send demo order");send.disabled=!cart.length||busy;send.onclick=async()=>{busy=true;pending??=hex();drawCart();try{await call("order",{items:cart.slice(),id:pending});cart=[];pending=null;await refresh()}catch(e){note(e.message+" You can retry safely.")}finally{busy=false;drawCart()}};box.append(send)}
function mount(){
 main.replaceChildren();room.replaceChildren();
 if(!config){if(role==="kitchen"){const b=el("button","Start demo pair");b.onclick=async()=>{b.disabled=true;try{const a=await call("create");location.hash="s="+a.s+"&key="+a.k+"&guest="+a.g;read();mount();refresh()}catch(e){note(e.message);b.disabled=false}};main.append(b,el("p","Start here, then send the guest link to the second phone."))}else{main.append(el("p","Open this screen using the guest link created on the kitchen phone."));const a=el("a","Open kitchen setup");a.href=base+"kitchen/";main.append(a)}note("Not paired");return}
 if(role==="kitchen"&&/^[a-f0-9]{32}$/.test(config.guest??"")){const a=el("a","Open guest link");a.href=guestLink(config.s,config.guest);const cp=el("button","Copy guest link","quiet");cp.onclick=async()=>{try{await navigator.clipboard.writeText(a.href);cp.textContent="Copied"}catch{a.focus()}};room.append(a,cp)}
 if(role==="guest"){
 const grid=el("div","","grid");
 for(const [id,[name,price]] of Object.entries(menu)){const card=el("article");card.append(el("h2",name),el("span","฿"+price));const b=el("button","Add");b.setAttribute("aria-label","Add "+name);b.onclick=()=>{if(busy||cart.length>=12)return;cart.push(id);pending=null;drawCart()};card.append(b);grid.append(card)}
 const c=el("section","","cart");c.id="cart";main.append(grid,c);drawCart();
 }}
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

function appendBill(card,t){
 const amount=t.items.reduce((n,m)=>n+m.price,0), ref=t.id.slice(-8).toUpperCase(), payload='DEMO ONLY - NO MONEY TRANSFER - THB '+amount+' - MALI ORDER '+ref
 if(role==='kitchen'){if(t.billRequested)card.append(el('p','Demo bill requested · ขอใบเสร็จตัวอย่าง · No real payment','bill-requested'));return}
 const b=el('button',t.billRequested?'View demo bill / ดูใบเสร็จตัวอย่าง':'Request demo bill / ขอใบเสร็จตัวอย่าง','quiet demo-request')
 b.onclick=async()=>{b.disabled=true;try{await call('bill',{id:t.id});last='';await refresh()}catch(e){note(e.message);b.disabled=false}};card.append(b)
 if(!t.billRequested)return
 const panel=el('section','','demo-bill');panel.append(el('h3','Sample bill — unpaid / บิลตัวอย่าง — ยังไม่ชำระเงิน'))
 for(const m of t.items){const row=el('div','','item');row.append(el('span','1 × '+m.name),el('strong','฿'+m.price));panel.append(row)}
 panel.append(el('strong','Total for this order only / ยอดรวมเฉพาะออเดอร์นี้: ฿'+amount),el('h3','QR for this order only (DEMO) / QR เฉพาะออเดอร์นี้ (ตัวอย่าง)'))
 const code=el('div','','demo-code');code.innerHTML=qrSvg(payload);panel.append(code,el('p','DEMO ONLY - NO MONEY TRANSFER / ตัวอย่างเท่านั้น','demo-warning'),el('p',payload,'demo-payload'));card.append(panel)
}
async function refresh(){
 if(!config||refresh.run||document.hidden)return;refresh.run=true;
 try{const out=await call("list");note("Live • demo only");const key=JSON.stringify(out.tickets);
 if(key===last)return;last=key;tickets.replaceChildren();
 if(!out.tickets.length)tickets.append(el("p","No test orders yet."));
 for(const t of out.tickets){const card=el("article");card.append(el("h2","Order "+t.id.slice(-8).toUpperCase()));
 for(const [i,m] of t.items.entries()){const row=el("div","","item");row.append(el("span",m.name+" · ฿"+m.price),el("strong",steps[m.state],"state s"+m.state));
 if(role==="kitchen"&&m.state<2){const n=el("button",m.state===0?"Start cooking":"Mark ready","quiet");n.onclick=async()=>{n.disabled=true;try{await call("state",{id:t.id,i,from:m.state,to:m.state+1});await refresh()}catch(e){note(e.message);n.disabled=false}};row.append(n)}
 card.append(row)}appendBill(card,t);tickets.append(card)}
 }catch(e){note(e.message);if(e.status===401){config=null;mount();note(e.message)}}finally{refresh.run=false}}
read();mount();refresh();setInterval(refresh,800);document.addEventListener("visibilitychange",refresh);
window.addEventListener("hashchange",()=>{read();last="";cart=[];pending=null;mount();refresh()});
