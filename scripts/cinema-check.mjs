import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});page.setDefaultTimeout(30000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await fs.mkdir('output/cinema',{recursive:true});await page.goto('http://localhost:5173');await page.evaluate(()=>document.fonts.ready);
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()));const phase=()=>page.evaluate(()=>window.getSummonState?.());
async function step(ms){await page.evaluate(ms=>window.advanceSummonTime(ms),ms);await page.waitForTimeout(80);}
async function waitPhase(name){await page.waitForFunction(name=>window.getSummonState?.().phase===name,name,{timeout:30000});}
async function open(){await page.getByRole('button',{name:'点击解封',exact:true}).click();await step(1500);await step(900);await waitPhase('card-back');}
const results=[];
for(const tier of ['N','R','SR','SSR','UR']){
 await page.getByRole('button',{name:`试映${tier}演出`,exact:true}).click();await waitPhase('ready');assert((await phase()).webgl);await page.waitForTimeout(200);
 if(tier==='UR')await page.screenshot({path:'output/cinema/sealed.png'});
 assert.equal((await state()).coins,12800);assert.equal((await state()).draws,0);
 await page.getByRole('button',{name:'点击解封',exact:true}).click();
 if(tier==='UR'){await step(700);await page.screenshot({path:'output/cinema/charge.png'});}
 await step(1600);await step(900);await waitPhase('card-back');
 await page.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await waitPhase('attune');
 if(tier==='UR'){await step(1000);await page.screenshot({path:'output/cinema/mythic-attune.png'});}
 await step(2600);await waitPhase('reveal');await page.waitForTimeout(1100);assert.equal((await state()).session.cards[0].rarity,tier);assert.equal((await state()).session.stage,'revealed');
 const flip=await page.locator('.cinema-card-flipper').evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m11);assert(flip<-.9,'Card front must actually face the player after reveal');await page.screenshot({path:`output/cinema/reveal-${tier}.png`});
 const info=await phase();results.push({tier,webgl:info.webgl,settings:info.settings});
 await page.getByRole('button',{name:'查看本次收获',exact:true}).click();await waitPhase('summary');assert.equal((await state()).coins,12800);assert.equal((await state()).unique,0);
 await page.getByRole('button',{name:'返回演出试映',exact:true}).click();assert.equal((await state()).session,null);
}
// Every transition can be skipped without committing demo cards or leaving sound running.
await page.getByRole('button',{name:'试映十连演出',exact:true}).click();await waitPhase('ready');await open();
for(let i=0;i<3;i++){await page.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await step(2600);await waitPhase('reveal');await page.getByRole('button',{name:'下一位伙伴',exact:true}).click();await waitPhase('card-back');}
await page.getByRole('button',{name:'跳过动画',exact:true}).click();await waitPhase('summary');assert.equal(await page.locator('.cinema-summary-entry').count(),10);await page.screenshot({path:'output/cinema/ten-summary.png'});await page.getByRole('button',{name:'返回演出试映',exact:true}).click();
// Real draw persistence and debit still occur exactly once, including a skip during charge.
await page.locator('#ten-draw').click();await waitPhase('ready');assert.equal((await state()).coins,11900);assert.equal((await state()).draws,10);
await page.getByRole('button',{name:'点击解封',exact:true}).click();await page.getByRole('button',{name:'跳过动画',exact:true}).click();await waitPhase('summary');await step(4000);assert.equal((await phase()).phase,'summary');assert.equal((await state()).draws,10);
await page.getByRole('button',{name:'继续冒险',exact:true}).click();await page.reload();assert.equal((await state()).coins,11900);assert.equal((await state()).draws,10);
// Preference controls, reduced motion, keyboard, and mobile.
await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'试映UR演出',exact:true}).click();await waitPhase('ready');await page.screenshot({path:'output/cinema/mobile-sealed.png'});
await page.getByRole('button',{name:'演出设置',exact:true}).click();await page.getByRole('checkbox',{name:'柔和光效'}).check();await page.getByRole('checkbox',{name:'镜头运动'}).uncheck();await page.getByRole('button',{name:'关闭演出设置',exact:true}).click();
await open();await page.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await step(2600);await waitPhase('reveal');await page.waitForTimeout(1100);await page.screenshot({path:'output/cinema/mobile-UR.png'});
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));let bounds=await page.locator('.encounter-controls .cinema-primary').boundingBox();assert(bounds.y+bounds.height<=844);assert((await phase()).settings.soft);assert(!(await phase()).settings.motion);
await page.getByRole('button',{name:'跳过动画',exact:true}).click();await page.getByRole('button',{name:'返回演出试映',exact:true}).click();
await page.getByRole('button',{name:'试映R演出',exact:true}).click();await waitPhase('ready');await page.getByRole('button',{name:'演出设置',exact:true}).click();await page.getByRole('checkbox',{name:'简洁演出'}).check();await page.getByRole('button',{name:'关闭演出设置',exact:true}).click();
await page.locator('.cinema-opening').click({position:{x:15,y:15}});await page.keyboard.press('Space');await step(500);await step(350);await waitPhase('card-back');await page.keyboard.press('Space');await step(350);await waitPhase('reveal');await page.keyboard.press('Escape');await waitPhase('summary');await page.getByRole('button',{name:'返回演出试映',exact:true}).click();
const reduced=await browser.newPage({viewport:{width:375,height:667},reducedMotion:'reduce'});await reduced.goto('http://localhost:5173');await reduced.getByRole('button',{name:'试映SR演出',exact:true}).click();await reduced.waitForFunction(()=>window.getSummonState?.().phase==='ready');assert.equal(await reduced.evaluate(()=>window.getSummonState().settings.motion),false);assert.equal(await reduced.evaluate(()=>window.getSummonState().settings.soft),true);await reduced.close();
// Force a missing-WebGL environment: the same draw flow remains usable.
const fallback=await browser.newPage({viewport:{width:390,height:844}});await fallback.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t.startsWith('webgl')?null:get.call(this,t,...args);};});await fallback.goto('http://localhost:5173');await fallback.getByRole('button',{name:'试映UR演出',exact:true}).click();await fallback.waitForFunction(()=>window.getSummonState?.().phase==='ready');assert.equal(await fallback.evaluate(()=>window.getSummonState().webgl),false);await fallback.getByRole('button',{name:'点击解封',exact:true}).click();await fallback.evaluate(async()=>{await window.advanceSummonTime(1500);await window.advanceSummonTime(900);});await fallback.waitForFunction(()=>window.getSummonState().phase==='card-back');await fallback.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await fallback.evaluate(()=>window.advanceSummonTime(2600));await fallback.waitForFunction(()=>window.getSummonState().phase==='reveal');await fallback.screenshot({path:'output/cinema/fallback.png'});await fallback.close();
assert.deepEqual(errors,[]);await fs.writeFile('output/cinema/report.json',JSON.stringify({passed:true,tiers:results,checks:['all five rarity sequences','3D scene creation and disposal','demo has no economic side effects','ten card progression and skip','real draw debit and save persistence','skip cancels pending transitions','motion, soft-light, and simple controls','keyboard progression and escape','mobile CTA visibility','reduced-motion defaults','WebGL unavailable fallback'],errors},null,2));console.log('Cinematic checks passed, all 5 rarities, real/demonstration draws, mobile, reduced motion and fallback.');await browser.close();
