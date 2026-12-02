import catalogue from './catalogue.json' with {type:'json'};
export const RARITIES = {
 N: { label: '普通', color: '#a0a9b5', rate: 50 },
 R: { label: '稀有', color: '#76b8dd', rate: 30 },
 SR: { label: '史诗', color: '#b29bea', rate: 14 },
 SSR: { label: '传说', color: '#edc77a', rate: 5 },
 UR: { label: '神话', color: '#f2d99b', rate: 1 },
};
export const ERAS = {
 eastblue:{name:'东海启航',short:'东海',en:'EAST BLUE',order:1,desc:'风车村、海上餐厅与阿龙乐园。每一个梦想，都从这片海开始。',color:'#7cb6b1'},
 alabasta:{name:'沙漠王国',short:'阿拉巴斯坦',en:'ALABASTA',order:2,desc:'穿过双子岬、小花园与磁鼓岛，奔向沙漠王国的决战。',color:'#d0ae73'},
 skypiea:{name:'空岛黄金乡',short:'空岛',en:'SKY ISLAND',order:3,desc:'神之试炼、香狄亚的战士与响彻天空的黄金钟。',color:'#a9c3cf'},
 waterseven:{name:'水之都与司法岛',short:'司法岛',en:'WATER SEVEN',order:4,desc:'海上列车驶过暴风雨。向世界宣战，把伙伴带回来。',color:'#8aaec9'},
 thriller:{name:'恐怖三桅帆船',short:'恐怖三桅',en:'THRILLER BARK',order:5,desc:'僵尸、幽灵与遗失的影子，迷雾中也有音乐与约定。',color:'#a093bd'},
 summit:{name:'顶上战争',short:'大事件',en:'THE SUMMIT WAR',order:6,desc:'香波地的超新星、推进城的越狱者与马林梵多的时代风暴。',color:'#b88e81'},
 fishman:{name:'鱼人岛的约定',short:'鱼人岛',en:'FISH-MAN ISLAND',order:7,desc:'两年后的伙伴在深海重聚，跨越鱼人与人类之间的隔阂。',color:'#71b7c3'},
 punkhazard:{name:'庞克哈萨德',short:'冰火之岛',en:'PUNK HAZARD',order:8,desc:'冰与火分割岛屿，科学实验与海贼同盟开启新的风暴。',color:'#a1b9c9'},
 dressrosa:{name:'德雷斯罗萨',short:'德雷斯罗萨',en:'DRESSROSA',order:9,desc:'玩具的秘密、斗牛竞技场与鸟笼。四档在王国上空苏醒。',color:'#cf9a9d'},
 zou:{name:'巨象之国',short:'佐乌',en:'ZOU & THE MINKS',order:10,desc:'巨象背上的毛皮族，以及满月之下继承的战士之力。',color:'#9eb28a'},
 wholecake:{name:'万国茶话会',short:'万国',en:'WHOLE CAKE ISLAND',order:11,desc:'杰尔马、甜点将星与镜中世界，在甜蜜的陷阱中找回伙伴。',color:'#c89fb4'},
 wano:{name:'和之国决战',short:'和之国',en:'LAND OF WANO',order:12,desc:'赤鞘九侠、飞六胞与鬼岛屋顶。流樱、阎王与太阳神的黎明。',color:'#c19b88'},
 egghead:{name:'未来岛',short:'蛋头岛',en:'EGGHEAD',order:13,desc:'科学家、炽天使与CP0的暗流。新时代的答案藏在未来岛。',color:'#9bc4bd'},
 legends:{name:'时代的记忆',short:'传说往事',en:'LEGENDS & ORIGINS',order:0,desc:'罗杰团、奥哈拉与哥亚王国。那些改变时代的相遇与童年。',color:'#d5bb7c'},
 film:{name:'银幕冒险',short:'剧场版',en:'THE FILM ARCHIVE',order:14,desc:'从金狮子、泽法到乌塔，收集剧场版中的强敌与伙伴。',color:'#b59bc9'},
};
export const CARDS = catalogue;
const CARD_MAP=new Map(CARDS.map(c=>[c.id,c]));
export const byId=id=>CARD_MAP.get(id);
export const CHARACTER_IDS=[...new Set(CARDS.map(c=>c.characterId))];
export const CHARACTER_COUNT=CHARACTER_IDS.length;
export const characterName=id=>(byId(id)||CARDS.find(c=>c.characterId===id))?.name||id;
export const getForms=id=>CARDS.filter(c=>c.characterId===id).sort((a,b)=>ERAS[a.era].order-ERAS[b.era].order||a.power-b.power);
const eraPool=(id)=>{
 const meta=ERAS[id];
 const cards=CARDS.filter(c=>c.era===id||(id==='zou'&&(c.characterId==='jack'||(['inuarashi','nekomamushi','carrot'].includes(c.characterId)&&c.form.includes('月狮')))));
 const strongest=[...cards].sort((a,b)=>b.power-a.power);
 return {id:`chapter-${id}`,era:id,category:'chapter',name:meta.name,en:meta.en,desc:meta.desc,label:id==='legends'?'传说档案':id==='film'?'剧场版':'主线篇章',featured:[strongest[1]?.id||strongest[0].id,strongest[0].id,strongest[2]?.id||strongest[0].id],accent:meta.color,note:'本池十连必得 SR 及以上 · 共享传奇保底',ids:cards.map(c=>c.id)};
};
export const POOLS = [
 {id:'era',category:'featured',name:'新世界的黎明',en:'DAWN OF A NEW ERA',desc:'集结所有时代的伙伴，见证从启航到觉醒的每一步。',label:'全图鉴卡池',featured:['ace','luffy','shanks'],accent:'#ddbc7e',note:'全篇章卡牌可获得 · 十连必得 SR 及以上',ids:CARDS.map(c=>c.id)},
 {id:'strawhat',category:'featured',name:'草帽的成长航线',en:'THE STRAW HAT CHRONICLES',desc:'同一位伙伴，不同的时代。收集草帽一伙的成长与觉醒。',label:'伙伴集结',featured:['zoro-eastblue','luffy-gear2','sanji-ifrit'],accent:'#83b8bb',note:'草帽一伙与成长形态 · 十连必得 SR 及以上',ids:CARDS.filter(c=>['luffy','zoro','nami','sanji','chopper','usopp','robin','franky','brook','jinbe'].includes(c.characterId)).map(c=>c.id)},
 {id:'emperor',category:'featured',name:'海上皇帝',en:'EMPERORS OF THE SEA',desc:'从见习海贼到时代的王者，追寻震撼大海的名字。',label:'四皇与传说',featured:['whitebeard-prime','roger','shanks'],accent:'#c89087',note:'四皇与传说船员 · 十连必得 SR 及以上',ids:CARDS.filter(c=>['roger','shanks','whitebeard','kaido','bigmom','blackbeard','buggy','ace','rayleigh','scopper','bennbeckman','yasopp','luckyroux'].includes(c.characterId)).map(c=>c.id)},
 ...Object.keys(ERAS).map(eraPool),
];
export const ACHIEVEMENTS = [
 {id:'first',title:'扬帆起航',desc:'完成第一次悬赏招募',target:1,type:'draws',reward:200,icon:'compass'},
 {id:'ten',title:'新世界的来客',desc:'累计招募 10 次',target:10,type:'draws',reward:500,icon:'ship'},
 {id:'crew',title:'伙伴的羁绊',desc:'收藏 8 张不同的悬赏卡',target:8,type:'unique',reward:800,icon:'users'},
 {id:'legend',title:'传说的见证者',desc:'获得 1 张 SSR 或 UR 卡牌',target:1,type:'legends',reward:1000,icon:'crown'},
 {id:'fifty',title:'伟大航路的冒险家',desc:'累计招募 50 次',target:50,type:'draws',reward:1500,icon:'anchor'},
 {id:'all',title:'最初的二十四封悬赏',desc:'收藏 24 张不同的悬赏卡',target:24,type:'unique',reward:10000,icon:'trophy'},
 {id:'faces50',title:'大海不会忘记小人物',desc:'结识 50 位不同角色',target:50,type:'characters',reward:5000,icon:'users'},
 {id:'forms100',title:'时代的见证者',desc:'收藏 100 张不同时期的卡牌',target:100,type:'unique',reward:10000,icon:'compass'},
 {id:'eras10',title:'跨越十条航线',desc:'收藏来自 10 个篇章的卡牌',target:10,type:'eras',reward:5000,icon:'ship'},
 {id:'archive',title:'属于我们的 ONE PIECE',desc:`集齐全部 ${CARDS.length} 张悬赏卡`,target:CARDS.length,type:'unique',reward:50000,icon:'trophy'},
];
export const formatBounty=n=>n ? '฿ '+n.toLocaleString('en-US') : 'BOUNTY UNKNOWN';
export const rarityOrder=Object.keys(RARITIES);
export function getPoolCards(pool){return pool.ids.map(byId).filter(Boolean);}
export function getPoolRates(pool){
 const cards=getPoolCards(pool);const tiers=rarityOrder.filter(r=>cards.some(c=>c.rarity===r));const rates=Object.fromEntries(rarityOrder.map(r=>[r,0]));
 for(const [i,r] of rarityOrder.entries()){
  // Missing tiers transfer to the nearest higher available tier, or the highest
  // available tier if there is none above it. No out-of-pool cards are introduced.
  const target=tiers.find(t=>rarityOrder.indexOf(t)>=i)||tiers.at(-1);if(target)rates[target]+=RARITIES[r].rate;
 }
 return rates;
}
export function drawFromPool(pool,{guarantee=false,pity=0}={},rng=Math.random){
 const cards=getPoolCards(pool);if(!cards.length)throw new Error('Empty card pool');
 const rates=getPoolRates(pool);let rarity;
 if(pity>=49)rarity=cards.some(c=>c.rarity==='SSR')?'SSR':'UR';
 else{let roll=rng()*100;rarity=rarityOrder.find(r=>{roll-=rates[r];return roll<0;})||rarityOrder.filter(r=>rates[r]>0).at(-1);}
 if(guarantee&&rarityOrder.indexOf(rarity)<2)rarity=rarityOrder.slice(2).find(r=>cards.some(c=>c.rarity===r));
 const choices=cards.filter(c=>c.rarity===rarity);if(!choices.length)throw new Error(`Unsupported guarantee in ${pool.id}`);
 return choices[Math.min(choices.length-1,Math.floor(rng()*choices.length))];
}
