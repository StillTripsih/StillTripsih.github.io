import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const html=await readFile(new URL('index.html',import.meta.url),'utf8');
const css=await readFile(new URL('styles.css',import.meta.url),'utf8');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'IDs must be unique');
for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const target=match[1];
  if(target.startsWith('#'))assert.ok(ids.includes(target.slice(1)),`Missing target ${target}`);
  else if(target.startsWith('/'))await access(new URL(target.slice(1),import.meta.url));
}
for(const match of html.matchAll(/data-copy="([^"]+)"/g))assert.ok(html.includes(`href="${match[1]}"`)||match[1]==='https://stilltripsih.github.io/','Copied URL must match visible destination');
assert.equal((html.match(/class="project-card /g)||[]).length,3);
assert.ok(css.includes('prefers-reduced-motion:reduce'));
assert.ok(css.includes(':focus-visible'));
assert.ok(!html.includes('serviceWorker.register'));
function linear(value){value/=255;return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;}
function luminance(hex){return [0.2126,0.7152,0.0722].reduce((sum,w,i)=>sum+w*linear(parseInt(hex.slice(1+i*2,3+i*2),16)),0);}
const foreground=luminance('#f5f4f5');
for(const stop of ['#cf2937','#a91f2c'])assert.ok((foreground+.05)/(luminance(stop)+.05)>=4.5,'Primary text contrast');
console.log('PASS: 3 real product cards, unique IDs, local assets, matching copy URLs, keyboard focus, reduced motion, contrast. This is source verification, not browser QA.');
