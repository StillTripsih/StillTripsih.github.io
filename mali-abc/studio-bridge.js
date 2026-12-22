'use strict'
;(()=>{
 const code=document.documentElement.lang.split('-')[0]
 const words={
 en:['Live menu','Close demo','Open in a new tab'],
 th:['ทดลองเมนู','ปิดเดโม','เปิดในแท็บใหม่'],
 ru:['Демо меню','Закрыть демо','В новой вкладке'],
 uk:['Демо меню','Закрити демо','У новій вкладці'],
 he:['תפריט לדוגמה','סגירת ההדגמה','פתיחה בכרטיסייה חדשה'],
 fr:['Menu interactif','Fermer la démo','Nouvel onglet']}
 if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return
 const css=document.createElement('style')
 css.textContent=`
 html:has(#studioPhone[open]){overflow:hidden}
 #studioPhone{margin:auto;inset:0;padding:0;width:min(426px,96vw);height:min(772px,94vh);height:min(772px,94dvh);max-width:none;max-height:none;border:7px solid #232521;box-sizing:border-box;box-shadow:0 24px 100px #10120f60;border-radius:38px;background:#232521;color:#fff;overflow:hidden;overscroll-behavior:contain}
 #studioPhone::backdrop{background:rgb(18 21 17/.66);backdrop-filter:blur(6px)}
 #studioPhone[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
 #studioPhone iframe{display:block;width:100%;height:100%;border:0;background:#fff9eb;border-radius:3px 3px 30px 30px}
 #studioPhone .bar8{display:flex;align-items:center;gap:12px;justify-content:space-between;font:500 14px/1.2 system-ui;padding-inline:14px 2px}
 #studioPhone .bar8 a,#studioPhone .bar8 button{background:none;color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border:none;min-width:44px;min-height:44px;font:inherit}
 #studioPhone .bar8 a{margin-inline-start:auto;text-decoration:underline;text-underline-offset:3px}
 #studioPhone .bar8 button{font-size:25px}
 #studioPhone .bar8 :focus-visible{outline:2px solid #fff;outline-offset:-3px;border-radius:10px}
 @media(max-width:650px),(max-height:520px){#studioPhone{height:100vh;height:100dvh;width:100vw;max-width:100%;border-radius:0;border:none;padding-top:env(safe-area-inset-top)}#studioPhone iframe{border-radius:0}}
 @media(prefers-reduced-motion:no-preference){#studioPhone[open]{animation:deviceIn .28s ease-out}@keyframes deviceIn{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}}
 `
 document.head.append(css)
 const box=document.createElement('dialog')
 box.id='studioPhone'
 document.body.append(box)
 let previous,frame
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('a[data-demo]')
  if(!trigger||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const u=new URL(trigger.href)
  if(u.origin!==location.origin||u.pathname!=='/mali-abc/'||!/^([#][ABCD]\/menu)?$/.test(u.hash))return
  e.preventDefault()
  if(box.open)return
  previous=trigger
  const [name,close,expand]=words[u.searchParams.get('lang')]||words[code]||words.en
  box.setAttribute('aria-label',name)
  box.innerHTML='<div class="bar8"><span>'+name+'</span><a target="_blank" rel="noopener noreferrer">'+expand+' ↗</a><button type="button" autofocus aria-label="'+close+'">×</button></div>'
  const link=box.querySelector('a')
  link.href=u.href
  box.querySelector('button').onclick=()=>box.close()
  // A single same-origin copy of the standalone client is the entire demo.
  // No room capability, second basket or independent API client in Studio.
  frame=document.createElement('iframe')
  frame.title=name;frame.src=u.href;frame.referrerPolicy='no-referrer'
  box.append(frame);box.showModal()
 })
 window.addEventListener('message',e=>{
  if(e.origin===location.origin&&box.open&&e.source===frame?.contentWindow&&e.data==='mali-close')box.close()
 })
 box.addEventListener('click',e=>{
  if(e.target!==box)return
  const r=box.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
 })
 box.addEventListener('close',()=>{frame?.remove();frame=null;previous?.focus({preventScroll:true})})
})()
