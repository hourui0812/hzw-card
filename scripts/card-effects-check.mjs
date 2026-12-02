import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const out='output/card-effects';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1440,height:1000}});page.setDefaultTimeout(60000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.goto('http://localhost:5173');
await page.evaluate(()=>localStorage.setItem('grand-line-cards-v1',JSON.stringify({coins:5300,collection:{luffy:2,zoro:1,nami:3},draws:27,sound:false})));
await page.reload();await page.locator('#single-draw').waitFor();
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));
async function collection(){await page.locator('.nav').getByRole('button',{name:/我的图鉴/}).click();}
async function detail(tier){await page.locator(`.collection-entry .premium-card.rarity-${tier}`).first().click();await page.waitForTimeout(500);await page.locator('.detail-card-wrap img').evaluate(i=>i.decode());await page.screenshot({path:`${out}/detail-${tier}.png`});assert.equal(await page.locator('.detail-card-wrap .card-effects').count(),1);await page.getByRole('button',{name:'关闭卡牌详情'}).click();}
await collection();
assert.equal(await page.locator('.collection-entry .premium-card').count(),2);
assert.equal(await page.locator('.locked .card-effects').count(),0);
assert.equal(await page.locator('.rarity-SR .card-effects').count(),0);
for(const tier of ['SSR','UR']){
 const card=page.locator(`.collection-entry .premium-card.rarity-${tier}`).first();
 const before=await card.locator('.card-fx-rim').evaluate(e=>getComputedStyle(e,':before').transform);
 await page.waitForTimeout(1000);
 const after=await card.locator('.card-fx-rim').evaluate(e=>getComputedStyle(e,':before').transform);
 assert.notEqual(before,after,`${tier} card must keep animating in collection`);
 assert.equal(await card.locator('.card-fx-orbit').count(),tier==='UR'?1:0);
 await detail(tier);
}
await page.screenshot({path:`${out}/collection.png`});
assert.equal((await state()).coins,5300);assert.equal((await state()).draws,27);
await page.reload();await page.locator('#single-draw').waitFor();await collection();assert.equal(await page.locator('.collection-entry .premium-card').count(),2);assert.equal((await state()).collection.luffy,2);
// The shared finish must survive the reveal and remain on the result card.
await page.locator('.nav').getByRole('button',{name:'悬赏招募',exact:true}).click();
for(const tier of ['SSR','UR']){
 await page.getByRole('button',{name:`试映${tier}演出`,exact:true}).click();await page.waitForFunction(()=>window.getSummonState?.().phase==='ready');
 await page.getByRole('button',{name:'点击解封',exact:true}).click();await page.evaluate(async()=>{await window.advanceSummonTime(1500);await window.advanceSummonTime(900);});await page.waitForFunction(()=>window.getSummonState().phase==='card-back');
 await page.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await page.evaluate(()=>window.advanceSummonTime(2600));await page.waitForFunction(()=>window.getSummonState().phase==='reveal');await page.waitForTimeout(1400);
 assert.equal(await page.locator('.cinema-card-front .card-effects').count(),1);await page.screenshot({path:`${out}/reveal-${tier}.png`});
 await page.getByRole('button',{name:'查看本次收获',exact:true}).click();await page.waitForTimeout(1400);
 assert.equal(await page.locator('.cinema-summary-entry .card-effects').count(),1);
 const animation=await page.locator('.cinema-summary-entry .card-fx-rim').evaluate(e=>getComputedStyle(e,':before').animationIterationCount);assert.equal(animation,'infinite');
 await page.screenshot({path:`${out}/result-${tier}.png`});await page.getByRole('button',{name:'返回演出试映',exact:true}).click();
}
await page.getByRole('button',{name:'试映十连演出',exact:true}).click();await page.getByRole('button',{name:'跳过动画',exact:true}).click();await page.waitForFunction(()=>window.getSummonState().phase==='summary');assert.equal(await page.locator('.cinema-summary-entry .card-effects').count(),2);await page.waitForTimeout(2300);await page.screenshot({path:`${out}/ten-result.png`});await page.getByRole('button',{name:'返回演出试映',exact:true}).click();
await collection();await page.setViewportSize({width:390,height:844});await page.screenshot({path:`${out}/mobile-collection.png`});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await detail('UR');
await page.emulateMedia({reducedMotion:'reduce'});const animations=await page.locator('.collection-entry .premium-card').first().evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length);assert.equal(animations,0);
await page.screenshot({path:`${out}/reduced-motion.png`});assert.equal((await state()).coins,5300);assert.equal((await state()).draws,27);assert.deepEqual(errors,[]);
await fs.writeFile(`${out}/report.json`,JSON.stringify({passed:true,checks:['SSR gold and UR prism remain animated in collection','distinct UR orbit','single reveal and result effects','mixed ten result effects','locked/ordinary cards excluded','detail finish','refresh compatibility','mobile layout','reduced motion','no currency or history changes'],errors},null,2));
await browser.close();console.log('Persistent card effects checks passed. No browser errors.');
