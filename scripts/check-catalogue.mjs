import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CARDS,POOLS,ERAS,RARITIES,getPoolRates,drawFromPool,getForms,byId,CHARACTER_COUNT} from '../src/data.js';
const legacy=JSON.parse(fs.readFileSync('content/legacy-cards.json','utf8'));
const sources=JSON.parse(fs.readFileSync('content/asset-manifest.json','utf8'));
assert(CARDS.length>=450);assert(CHARACTER_COUNT>=350);assert.equal(POOLS.length,18);assert.equal(new Set(CARDS.map(c=>c.id)).size,CARDS.length);
for(const c of legacy)assert(byId(c.id),`Legacy save ID missing: ${c.id}`);
for(const c of CARDS){assert(ERAS[c.era]);assert(RARITIES[c.rarity]);assert(c.power>=1&&c.power<=10000);assert(c.ability.length>5);assert(sources[c.id]);assert(fs.statSync(`public/art/${c.art}.webp`).size>1500);}
let seed=90210;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const distribution={};
for(const pool of POOLS){
 const ids=new Set(pool.ids);assert.equal(ids.size,pool.ids.length);assert([...ids].every(byId));
 const rates=getPoolRates(pool);assert.equal(Object.values(rates).reduce((a,b)=>a+b,0),100);
 const counts=Object.fromEntries(Object.keys(RARITIES).map(r=>[r,0]));
 for(let i=0;i<6000;i++){const c=drawFromPool(pool,{},rng);assert(ids.has(c.id));counts[c.rarity]++;}
 for(const [r,rate] of Object.entries(rates)){const expected=6000*rate/100;assert(Math.abs(counts[r]-expected)<Math.max(35,6*Math.sqrt(expected*(1-rate/100))),`${pool.id} ${r} distribution`);}
 for(let i=0;i<150;i++){assert(['SR','SSR','UR'].includes(drawFromPool(pool,{guarantee:true},rng).rarity));assert(['SSR','UR'].includes(drawFromPool(pool,{pity:49},rng).rarity));}
 distribution[pool.id]={size:ids.size,rates};
}
const luffy=getForms('luffy');assert(luffy.length>=14);assert(byId('luffy-eastblue').power<byId('luffy-gear2').power);assert(byId('luffy-gear2').power<byId('luffy-boundman').power);assert(byId('luffy-boundman').power<byId('luffy').power);
assert(getForms('robin').some(c=>c.id==='missallsunday'));assert(getForms('usopp').some(c=>c.id==='sogeking'));
fs.mkdirSync('output/expansion',{recursive:true});fs.writeFileSync('output/expansion/catalogue-check.json',JSON.stringify({passed:true,cards:CARDS.length,characters:CHARACTER_COUNT,sourceIllustrations:new Set(CARDS.map(c=>c.sourceCard)).size,pools:distribution,samples:108000,legacyCardsPreserved:legacy.length},null,2));
console.log(`Passed: ${CARDS.length} cards, ${CHARACTER_COUNT} characters, ${POOLS.length} pools, 108,000 sample draws, all guarantees and legacy IDs.`);
