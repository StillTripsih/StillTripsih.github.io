"use strict";
const $=id=>document.getElementById(id);
const LANGS=window.TRIPSIH_LANGS, LOCALES=window.TRIPSIH_LOCALES;
const DEMO_BASE="../mali-abc/"; // Public sibling path; change only when integration route changes.
const params=new URLSearchParams(location.search);
let lang=LANGS.includes(params.get("lang"))?params.get("lang"):"en",selected=0;
const t=key=>{const value=LOCALES[lang][key];if(typeof value!=="string")throw new Error("Untranslated text: "+key);return value};
const images=[
 {file:"scene-01.jpg"},{file:"scene-02.jpg"},{file:"scene-03.jpg"},
 {file:"scene-04.jpg",screen:"mali-guest-actual.png",quad:[[615,166],[866,161],[871,714],[618,716]],clip:"polygon(0 0,22% 0,22% 4%,77% 4%,77% 0,100% 0,100% 100%,78% 100%,69% 93%,62% 90%,57% 89%,50% 89%,43% 93%,39% 100%,0 100%)"},
 {file:"scene-05.jpg"},
 {file:"scene-06.jpg",screen:"mali-kitchen-actual.png",quad:[[816,344],[1233,340],[1219,649],[802,624]]},
 {file:"scene-07.jpg"},{file:"scene-08.jpg"},
 {file:"scene-09.jpg",screen:"mali-status-actual.png",quad:[[1047,466],[1165,479],[1136,752],[1020,732]],clip:"polygon(0 0,22% 0,22% 6%,77% 6%,77% 0,100% 0,100% 100%,0 100%)"},
 {file:"scene-10.jpg",screen:"mali-bill-actual.png",quad:[[864,268],[1002,260],[1013,557],[870,563]],clip:"polygon(0 0,25% 0,25% 6%,77% 6%,77% 0,100% 0,100% 100%,0 100%)"}
];
const image=$("slideImage"),frame=$("slideFrame"),thumbs=$("thumbs"),overlay=$("screenOverlay");
function projectScreen(){
 const scene=images[selected];if(!scene?.quad){overlay.hidden=true;return}
 const width=frame.clientWidth,height=frame.clientHeight;if(!width||!height){overlay.hidden=true;return}
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=scene.quad.map(q=>[q[0]*width/1536,q[1]*height/1024]);
 const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,dx3=x0-x1+x2-x3,dy3=y0-y1+y2-y3,denom=dx1*dy2-dx2*dy1;
 const g=(dx3*dy2-dx2*dy3)/denom,h=(dx1*dy3-dx3*dy1)/denom;
 const a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
 const sw=scene.screen==="mali-kitchen-actual.png"?1024:390,sh=scene.screen==="mali-kitchen-actual.png"?768:844;
 overlay.src="assets/"+scene.screen;overlay.style.clipPath=scene.clip||"none";overlay.style.width=sw+"px";overlay.style.height=sh+"px";
 overlay.style.transform="matrix3d("+[a/sw,d/sw,0,g/sw,b/sh,e/sh,0,h/sh,0,0,1,0,x0,y0,0,1].join(",")+")";overlay.hidden=false
}
if(typeof ResizeObserver!=="undefined")new ResizeObserver(projectScreen).observe(frame);else window.addEventListener("resize",projectScreen);
function galleryText(){const n=selected+1;$("sceneType").textContent=t("galleryKicker");$("sceneTitle").textContent=t("scene"+n);$("sceneDescription").textContent=t("scene"+n+"d");image.alt=t("scene"+n+"d");$("sceneCount").textContent=String(n).padStart(2,"0")+" / "+images.length;Array.from(thumbs.children).forEach((button,i)=>{button.setAttribute("aria-current",i===selected?"true":"false");button.setAttribute("aria-label",t("selectScene")+" "+(i+1)+": "+t("scene"+(i+1)));})}
function select(i,animate=true){selected=(i+images.length)%images.length;image.src="assets/"+images[selected].file;galleryText();projectScreen();if(animate){image.classList.remove("changed");void image.offsetWidth;image.classList.add("changed")}}
images.forEach((scene,n)=>{const button=document.createElement("button");button.type="button";const mini=document.createElement("img");mini.src="assets/"+scene.file;mini.alt="";mini.loading="lazy";const number=document.createElement("span");number.textContent=String(n+1).padStart(2,"0");button.append(mini,number);button.addEventListener("click",()=>select(n));thumbs.append(button)});
$("prev").addEventListener("click",()=>select(selected-1));$("next").addEventListener("click",()=>select(selected+1));
const carousel=document.querySelector(".carousel");carousel.addEventListener("keydown",event=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();select(selected+(event.key==="ArrowLeft"?-1:1))}});
let start=null;frame.addEventListener("touchstart",e=>{start=e.changedTouches[0].clientX},{passive:true});frame.addEventListener("touchend",e=>{if(start===null)return;const delta=e.changedTouches[0].clientX-start;if(Math.abs(delta)>50)select(selected+(delta>0?-1:1));start=null},{passive:true});
image.addEventListener("error",()=>{overlay.hidden=true;image.src="assets/mali-screen.jpg";image.alt=t("guestScreen")},{once:true});
const goal=$("goal"),kind=$("kind"),feedback=$("feedback"),result=$("result"),out=$("output");let feedbackKey=null;
function setFeedback(key){feedbackKey=key;feedback.textContent=key?t(key):""}
function reset(){result.hidden=true;out.value="";setFeedback(null);goal.removeAttribute("aria-invalid")}
function briefText(){return ["Tripsih Studio",t("yourBrief"),t("interest")+": "+kind.selectedOptions[0].textContent,"",t("goal"),goal.value.trim()].join("\n")}
function applyLanguage(next,updateUrl=false){
 if(!LANGS.includes(next))next="en";lang=next;document.documentElement.lang=lang;document.documentElement.dir=lang==="he"?"rtl":"ltr";
 $("language").value=lang;document.title=t("title");document.querySelector('meta[name="description"]').content=t("description");
 document.querySelectorAll("[data-t]").forEach(el=>el.textContent=t(el.dataset.t));
 document.querySelectorAll("[data-a]").forEach(el=>el.setAttribute("aria-label",t(el.dataset.a)));
 document.querySelectorAll("[data-alt]").forEach(el=>el.alt=t(el.dataset.alt));
 document.querySelectorAll("[data-placeholder]").forEach(el=>el.placeholder=t(el.dataset.placeholder));
 document.querySelectorAll("[data-demo]").forEach(link=>{const variant=link.dataset.demo;link.href=DEMO_BASE+"?lang="+encodeURIComponent(lang)+(variant?"#"+variant+"/menu":"")});
 carousel.removeAttribute("aria-roledescription");galleryText();projectScreen();
 if(!result.hidden)out.value=briefText();setFeedback(feedbackKey);
 if(updateUrl){const url=new URL(location.href);url.searchParams.set("lang",lang);history.replaceState(null,"",url.href)}
}
$("language").addEventListener("change",()=>applyLanguage($("language").value,true));
goal.addEventListener("input",reset);kind.addEventListener("change",reset);
$("preview").addEventListener("click",()=>{const value=goal.value.trim();reset();if(!value){goal.setAttribute("aria-invalid","true");setFeedback("missing");goal.focus();return}out.value=briefText();result.hidden=false;out.focus();setFeedback("prepared")});
$("copy").addEventListener("click",async()=>{if(!out.value)return;try{await navigator.clipboard.writeText(out.value);setFeedback("copied")}catch{out.focus();out.select();setFeedback("selected")}});
select(0,false);applyLanguage(lang);
if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof IntersectionObserver!=="undefined"){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("shown");observer.unobserve(entry.target)}}),{threshold:.07,rootMargin:"0px 0px 20px 0px"});document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));document.documentElement.classList.add("motion-ready")
}
