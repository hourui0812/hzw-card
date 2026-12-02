import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import {CARDS,POOLS} from '../src/data.js';
const exec=promisify(execFile);
const site='https://hzw-card.frontend-cloud.corp.kuaishou.com';
const out='output/deployment';await fs.mkdir(out,{recursive:true});
const temp=await fs.mkdtemp('/tmp/hzw-online-check-');
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
page.setDefaultTimeout(60000);const errors=[],resources=[],authFailures=[];let requestNo=0;
page.on('pageerror',e=>errors.push(e.message));
// Forward this site's real GET responses through the company's approved SSO
// requester. No credentials are exposed to page JavaScript or third-party hosts.
await page.route(`${site}/**`,async route=>{
 const url=route.request().url();const path=`${temp}/${requestNo++}.bin`;
 try{
  const args=['run','/Users/hourui05/codex-bridge/ks.py','-i','-X',route.request().method(),url,'-o',path];
  const data=route.request().postData();if(data)args.push('-d',data);
  const {stderr}=await exec('uv',args,{timeout:60000,maxBuffer:1024*1024});
  const status=Number(stderr.match(/HTTP (\d+)/)?.[1]||200);
  const contentType=stderr.match(/Content-Type:\s*([^\r\n]+)/i)?.[1]||'application/octet-stream';
  resources.push({url,status,contentType});
  await route.fulfill({status,contentType,body:await fs.readFile(path)});
 }catch(e){authFailures.push({url,message:e.message.slice(0,200)});await route.abort();}
});
const started=Date.now();await page.goto(site,{waitUntil:'domcontentloaded',timeout:90000});
await page.locator('#single-draw').waitFor({timeout:60000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1200);
const initial=await page.evaluate(()=>JSON.parse(window.render_game_to_text()));assert.equal(initial.coins,12800);assert.equal(initial.page,'draw');assert.equal(initial.catalogueSize,CARDS.length);assert.equal(initial.poolCount,POOLS.length);
await page.locator('.hero img,.spotlight img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await page.waitForTimeout(600);await page.screenshot({path:`${out}/desktop.png`,fullPage:true});
const imageInfo=await page.locator('.hero img,.spotlight img').evaluateAll(imgs=>imgs.map(i=>({src:i.src,width:i.naturalWidth,complete:i.complete,display:getComputedStyle(i).display,visibility:getComputedStyle(i).visibility,opacity:getComputedStyle(i).opacity})));console.log(JSON.stringify({imageInfo}));const loadedImages=imageInfo.every(i=>i.complete&&i.width>0);assert(loadedImages,'Production artwork must load');
assert.equal(await page.locator('.summon-screening').count(),0,'Local screening must not be published');
await page.locator('#single-draw').click();await page.waitForFunction(()=>window.getSummonState?.().phase==='ready');assert(await page.evaluate(()=>window.getSummonState().webgl));await page.screenshot({path:`${out}/cinematic-sealed.png`});
await page.getByRole('button',{name:'点击解封',exact:true}).click();await page.evaluate(async()=>{await window.advanceSummonTime(1500);await window.advanceSummonTime(900);});await page.waitForFunction(()=>window.getSummonState?.().phase==='card-back'&&JSON.parse(window.render_game_to_text()).session?.stage==='card_back');
await page.getByRole('button',{name:'翻开悬赏卡',exact:true}).click();await page.evaluate(()=>window.advanceSummonTime(2600));await page.waitForFunction(()=>window.getSummonState?.().phase==='reveal'&&JSON.parse(window.render_game_to_text()).session?.stage==='revealed');await page.waitForTimeout(1200);assert(await page.locator('.cinema-card-flipper').evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m11<-.9));await page.screenshot({path:`${out}/cinematic-reveal.png`});
await page.getByRole('button',{name:'查看本次收获',exact:true}).click();await page.getByRole('button',{name:'继续冒险',exact:true}).click();
await page.locator('#ten-draw').click();let state=await page.evaluate(()=>JSON.parse(window.render_game_to_text()));assert.equal(state.session.cards.length,10);assert(['SR','SSR','UR'].includes(state.session.cards[9].rarity));assert.equal(state.coins,11800);
await page.getByRole('button',{name:'跳过动画',exact:true}).click();await page.waitForTimeout(800);await page.screenshot({path:`${out}/ten-draw.png`});
await page.getByRole('button',{name:'查看图鉴',exact:true}).click();assert.equal(await page.locator('.collection-entry').count(),48);
await page.reload({waitUntil:'domcontentloaded'});await page.locator('#single-draw').waitFor({timeout:60000});state=await page.evaluate(()=>JSON.parse(window.render_game_to_text()));assert.equal(state.draws,11);assert.equal(state.coins,11800);
await page.setViewportSize({width:390,height:844});await page.locator('.hero img,.spotlight img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));await page.waitForTimeout(900);await page.screenshot({path:`${out}/mobile.png`,fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
// Existing owned cards receive the persistent rarity finish without migration.
await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('grand-line-cards-v1'));s.collection.luffy=2;s.collection.zoro=1;localStorage.setItem('grand-line-cards-v1',JSON.stringify(s));});
await page.setViewportSize({width:1440,height:1000});await page.reload({waitUntil:'domcontentloaded'});await page.locator('#single-draw').waitFor();await page.locator('.nav').getByRole('button',{name:/我的图鉴/}).click();
assert.equal(await page.locator('.locked .card-effects').count(),0);
for(const tier of ['SSR','UR']){
 const card=page.locator(`.collection-entry .premium-card.rarity-${tier}`).first();await card.waitFor();
 const before=await card.locator('.card-fx-rim').evaluate(e=>getComputedStyle(e,':before').transform);await page.waitForTimeout(900);assert.notEqual(await card.locator('.card-fx-rim').evaluate(e=>getComputedStyle(e,':before').transform),before);
 await card.click();await page.locator('.detail-card-wrap img').evaluate(i=>i.decode());assert.equal(await page.locator('.detail-card-wrap .card-effects').count(),1);await page.waitForTimeout(700);await page.screenshot({path:`${out}/persistent-${tier}.png`});await page.getByRole('button',{name:'关闭卡牌详情'}).click();
}
state=await page.evaluate(()=>JSON.parse(window.render_game_to_text()));assert.equal(state.coins,11800);assert.equal(state.draws,11);
assert.equal(authFailures.length,0,JSON.stringify(authFailures));assert(resources.every(r=>r.status>=200&&r.status<400));assert.deepEqual(errors,[]);
const report={site,passed:true,authenticatedTransport:'Company-approved ks.py requester; actual production responses',checks:['production HTML, JS, CSS and image loading','desktop rendering','3D ocean/charge/breach/reveal flow','WebGL and actual card face orientation','local-only screening excluded','ten draw and SR+ guarantee','495-card paginated collection','refresh persistence','390px mobile rendering','persistent owned SSR/UR animation and details','existing collection compatibility'],resources:resources.length,errors,elapsedMs:Date.now()-started};
await fs.writeFile(`${out}/result.json`,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));await browser.close();
