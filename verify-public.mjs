import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base='https://stilltripsih.github.io/';
const paths=['index.html','styles.css','app.mjs','previews.mjs','copy-link.mjs','locales.mjs','i18n.mjs','favicon.svg','social-card.svg','404.html','robots.txt','sitemap.xml'];
const results=[];
for(const path of paths){const r=await fetch(base+path,{signal:AbortSignal.timeout(20000),headers:{'Cache-Control':'no-cache'}});const remote=Buffer.from(await r.arrayBuffer());const local=await readFile(new URL(path,import.meta.url));const hash=b=>createHash('sha256').update(b).digest('hex');results.push({path,status:r.status,match:hash(remote)===hash(local)});}
const home=await fetch(base,{signal:AbortSignal.timeout(20000)});const html=await home.text();
const absent=await fetch(base+'missing-page-check-20261207',{signal:AbortSignal.timeout(20000)});const missing=await absent.text();
const report={checkedAt:new Date().toISOString(),base,home:{status:home.status,title:html.match(/<title[^>]*>(.*?)<\/title>/)?.[1],english:html.includes('<html lang="en">'),radioFirst:html.indexOf('id="radio-title"')<html.indexOf('id="wimm-title"'),noGithubLinks:!html.includes('https://github.com/')},files:results,notFound:{status:absent.status,custom:missing.includes('Nothing here yet.')},browserVerified:false};
await writeFile(new URL('public-verification.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(home.status!==200||!html.includes('Useful apps.')||!report.home.english||!report.home.radioFirst||!report.home.noGithubLinks||(html.match(/data-preview-card/g)||[]).length!==4||results.some(r=>r.status!==200||!r.match)||absent.status!==404||!report.notFound.custom)process.exitCode=1;
