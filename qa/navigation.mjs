import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { lessons } from '../src/lessons.js';

const base=process.env.BASE_URL||'http://127.0.0.1:4186/';
const browser=await chromium.launch({headless:true,channel:'msedge'});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const old=lessons[0];
const initial={version:1,current:old.id,drafts:{[old.id]:'已有初中草稿保留在设备上，不因目录扩容而清空'},results:{},wrong:{},words:{},opened:[old.id],completed:{[old.id]:'2026-11-29'},days:['2026-11-29']};
await context.addInitScript(saved=>{if(!localStorage.getItem('shigu-v1'))localStorage.setItem('shigu-v1',JSON.stringify(saved));},initial);
const page=await context.newPage();
const errors=[];page.on('pageerror',error=>errors.push(error.message));
try{
 await page.goto(base,{waitUntil:'networkidle'});
 await page.locator('.bottom-nav [data-nav="library"]').click();
 assert.equal(await page.locator('[data-progress="已完成"]').count(),1,'library needs learning-state filters');
 assert.equal(await page.locator('.book-chapter').count(),new Set(lessons.map(l=>l.grade)).size,'books are grouped by their real grade');
 await page.locator('[data-progress="已完成"]').click();
 assert.equal(await page.locator('.book-card').count(),1);
 assert.equal(await page.locator('.book-card').getAttribute('data-open'),old.id);
 await page.locator('[data-progress="全部"]').click();
 for(const width of [320,390,768,1280]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`library overflow at ${width}`);
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('#search').fill('苏轼');
 assert.equal(await page.locator('#search').evaluate(e=>document.activeElement===e),true,'search keeps focus');
 assert.equal(await page.locator('.book-card').count(),lessons.filter(l=>l.author.includes('苏轼')).length);
 await page.locator('#search').fill('');
 if(lessons.some(l=>l.grade.startsWith('高中·'))){
  await page.locator('[data-filter="高中"]').click();
  assert.equal(await page.locator('.book-card').count(),lessons.filter(l=>l.grade.startsWith('高中·')).length);
  await page.locator('[data-filter="高中·必修上"]').click();
  const hs=lessons.find(l=>l.grade==='高中·必修上');
  await page.locator(`[data-open="${hs.id}"]`).click();
  assert.equal(await page.locator('.reader-title').textContent(),hs.title);
  await page.getByRole('tab',{name:'理解表达'}).click();
  await page.locator('#draft').fill(hs.writing.reference);
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#start').click();
  await page.getByRole('tab',{name:'理解表达'}).click();
  assert.equal(await page.locator('#draft').inputValue(),hs.writing.reference);
 }
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('shigu-v1')));
 assert.equal(saved.drafts[old.id],initial.drafts[old.id]);
 assert.equal(saved.completed[old.id],initial.completed[old.id]);
 assert.deepEqual(errors,[]);
 await mkdir('artifacts',{recursive:true});
 await page.locator('.bottom-nav [data-nav="library"]').click();
 await page.screenshot({path:'artifacts/iphone-library-expanded.png'});
 console.log(JSON.stringify({status:'EDGE_LIBRARY_NAVIGATION_PASS',base,lessons:lessons.length,checks:['book grouping','learning-state filters','320/390/768/1280 widths','search focus','old progress retained','high-school draft persistence when present']}));
}finally{await browser.close();}
