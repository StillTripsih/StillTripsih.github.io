import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import { dictionaries } from './locales.mjs';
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
assert.equal((html.match(/class="project-card /g)||[]).length,4);
assert.ok(html.indexOf('id="radio-title"')<html.indexOf('id="wimm-title"'),'Radio must be first');
assert.ok(!html.includes('https://github.com/'),'No repository links in UI');
assert.ok(html.includes('<html lang="en">'),'English default');
assert.equal((html.match(/data-preview-card/g)||[]).length,4);
assert.equal((html.match(/data-preview-toggle/g)||[]).length,4);
assert.equal((html.match(/data-preview-panel/g)||[]).length,4);
assert.ok(!html.includes('<iframe'),'Apps are created only when a card is opened');
assert.ok(!html.includes('id="approach"'),'Repeated marketing section removed');
for(const source of [html,await readFile(new URL('404.html',import.meta.url),'utf8')]) {
  for(const match of source.matchAll(/data-i18n(?:-aria-label|-content)?="([^"]+)"/g)) for(const lang of Object.keys(dictionaries)) assert.ok(dictionaries[lang][match[1]],`Missing ${lang} translation ${match[1]}`);
}
assert.ok(css.includes('prefers-reduced-motion:reduce'));
assert.ok(css.includes(':focus-visible'));
assert.ok(!html.includes('serviceWorker.register'));
function linear(value){value/=255;return value<=.04045?value/12.92:((value+.055)/1.055)**2.4;}
function luminance(hex){return [0.2126,0.7152,0.0722].reduce((sum,w,i)=>sum+w*linear(parseInt(hex.slice(1+i*2,3+i*2),16)),0);}
const foreground=luminance('#f5f4f5');
for(const stop of ['#cf2937','#a91f2c'])assert.ok((foreground+.05)/(luminance(stop)+.05)>=4.5,'Primary text contrast');
for(const selector of ['.card-description','.tag','.section-title','.live-caption'])assert.ok(css.includes(selector));
console.log('PASS: 4 real product cards, radio first, no repository links, complete locale hooks, unique IDs, local assets, matching copy URLs, keyboard focus, reduced motion, contrast. Source verification, not browser QA.');
