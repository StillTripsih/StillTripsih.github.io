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
async function refresh(){
 if(!config||refresh.run||document.hidden)return;refresh.run=true;
 try{const out=await call("list");note("Live • demo only");const key=JSON.stringify(out.tickets);
 if(key===last)return;last=key;tickets.replaceChildren();
 if(!out.tickets.length)tickets.append(el("p","No test orders yet."));
 for(const t of out.tickets){const card=el("article");card.append(el("h2","Order "+t.id.slice(-5).toUpperCase()));
 for(const [i,m] of t.items.entries()){const row=el("div","","item");row.append(el("span",m.name+" · ฿"+m.price),el("strong",steps[m.state],"state s"+m.state));
 if(role==="kitchen"&&m.state<2){const n=el("button",m.state===0?"Start cooking":"Mark ready","quiet");n.onclick=async()=>{n.disabled=true;try{await call("state",{id:t.id,i,from:m.state,to:m.state+1});await refresh()}catch(e){note(e.message);n.disabled=false}};row.append(n)}
 card.append(row)}tickets.append(card)}
 }catch(e){note(e.message);if(e.status===401){config=null;mount();note(e.message)}}finally{refresh.run=false}}
read();mount();refresh();setInterval(refresh,800);document.addEventListener("visibilitychange",refresh);
window.addEventListener("hashchange",()=>{read();last="";cart=[];pending=null;mount();refresh()});
