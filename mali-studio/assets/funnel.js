'use strict';
(()=>{
const $=id=>document.getElementById(id);
const languages=$('language');
document.addEventListener('click',e=>{if(!languages.contains(e.target))languages.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&languages.open){languages.open=false;languages.querySelector('summary').focus()}});
const field=document.querySelector('.fields'),data=field.dataset;
const goal=$('goal'),kind=$('kind'),feedback=$('feedback'),out=$('output'),copy=$('copy'),initial=feedback.textContent;
const label=input=>input.labels[0].textContent;
function reset(){feedback.textContent=initial;out.value='';out.hidden=true;goal.removeAttribute('aria-invalid')}
goal.addEventListener('input',reset);
kind.addEventListener('change',reset);
copy.hidden=false;
copy.addEventListener('click',async()=>{
 reset();
 if(!goal.value.trim()){feedback.textContent=data.missing;goal.setAttribute('aria-invalid','true');goal.focus();return}
 const text=['Tripsih Studio',data.title,'',label(kind),kind.selectedOptions[0].textContent,'',label(goal),goal.value.trim()].join('\n');
 out.value=text;out.hidden=false;
 try{await navigator.clipboard.writeText(text);if(out.value===text)feedback.textContent=data.copied}
 catch{if(out.value===text){out.focus();out.select();out.setSelectionRange(0,text.length);feedback.textContent=data.selected}}
});
const quads={4:[[615,166],[866,161],[871,714],[618,716]],6:[[816,344],[1233,340],[1219,649],[802,624]],10:[[864,268],[1002,260],[1013,557],[870,563]]};
function fit(frame){
 const overlay=frame.querySelector('.projection'),width=parseFloat(getComputedStyle(frame).width),height=parseFloat(getComputedStyle(frame).height);
 if(!width||!height)return;
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=quads[frame.dataset.scene].map(([x,y])=>[x*width/1536,y*height/1024]);
 const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,dx3=x0-x1+x2-x3,dy3=y0-y1+y2-y3,denom=dx1*dy2-dx2*dy1;
 const g=(dx3*dy2-dx2*dy3)/denom,h=(dx1*dy3-dx3*dy1)/denom;
 const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
 const sw=Number(overlay.getAttribute('width')),sh=Number(overlay.getAttribute('height'));
 Object.assign(overlay.style,{width:sw+'px',height:sh+'px',top:'0',left:'0',transform:'matrix3d('+[a/sw,d/sw,0,g/sw,b/sh,e/sh,0,h/sh,0,0,1,0,x0,y0,0,1].join(',')+')'});
}
for(const screen of document.querySelectorAll('.projection')){
 const frame=screen.parentElement;
 fit(frame);
 if(window.ResizeObserver)new ResizeObserver(()=>fit(frame)).observe(frame);
 else window.addEventListener('resize',()=>fit(frame));
}
if(window.IntersectionObserver&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>{
  for(const row of entries)if(row.isIntersecting){row.target.classList.add('entered');observer.unobserve(row.target)}
 },{rootMargin:'0px 0px 38px 0px',threshold:0});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 document.documentElement.classList.add('ready');
}
})();
