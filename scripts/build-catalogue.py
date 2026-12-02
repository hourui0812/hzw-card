"""Compile curated characters/forms against the public card index. No guessed URLs."""
import json,re,collections,os
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
RAW=Path('/tmp/hzw-cards-expanded.json')
if not RAW.exists():raise SystemExit('Fetch https://optcgapi.com/api/allSetCards/ to /tmp/hzw-cards-expanded.json first')
source=json.loads(RAW.read_text())
normalize=lambda s:re.sub('[^a-z0-9]','',s.lower())
index=collections.defaultdict(list);by_source={}
for c in source:
 by_source[c['card_image_id']]=c
 if c['card_type'] in ('Character','Leader'):
  index[normalize(re.split(r' \(| - ',c['card_name'])[0])].append(c)
ERA_TAGS={'eastblue':['East Blue'],'alabasta':['Alabasta','Drum Kingdom','Baroque Works'],'skypiea':['Sky Island','Shandian'],'waterseven':['Water Seven','CP9','Galley-La'],'thriller':['Thriller Bark'],'summit':['Impel Down','Whitebeard Pirates','Navy'],'fishman':['Fish-Man Island','The Sun Pirates','New Fish-Man Pirates'],'punkhazard':['Punk Hazard'],'dressrosa':['Dressrosa','Donquixote Pirates'],'zou':['Minks','Mink Tribe'],'wholecake':['Big Mom Pirates','The Vinsmoke Family'],'wano':['Land of Wano','Animal Kingdom Pirates'],'egghead':['Egghead'],'film':['FILM','Film'],'legends':['Roger Pirates']}
def select(name,era):
 options=index[normalize(name)]
 if not options:raise ValueError('Unmatched source name '+name)
 def score(c):
  sub=c.get('sub_types') or '';image=c['card_image_id']
  return sum(20 for t in ERA_TAGS.get(era,[]) if t.lower() in sub.lower())+(10 if c['card_type']=='Character' else 0)+(5 if '_' not in image else 0)+(-30 if era!='film' and any(t in sub.upper() for t in ['FILM','ODYSSEY']) else 0)+(-4 if '_r' in image else 0)
 return max(options,key=score)
def rarity(p):return 'UR' if p>=9800 else 'SSR' if p>=7400 else 'SR' if p>=4300 else 'R' if p>=1800 else 'N'
def row_file(file):
 for n,line in enumerate((ROOT/'content'/file).read_text().splitlines(),1):
  if line and not line.startswith('#'):yield n,line.split('|')
legacy=json.loads((ROOT/'content/legacy-cards.json').read_text())
legacy_meta={
 'luffy':('wano',9900,'五档 · 太阳神尼卡','果实觉醒带来自由的橡胶变化，结合三色霸气展开战斗。'),
 'roger':('legends',10000,'海贼王','抵达伟大航路终点的传奇，精湛剑术与霸王色缠绕。'),
 'shanks':('legends',9800,'四皇 · 红发','强大的霸王色与剑术，以霸气压制强敌。'),
 'zoro':('wano',9200,'阎王 · 三刀流','驯服阎魔，使用霸王色缠绕强化三刀流。'),
 'ace':('summit',8500,'火拳 · 二番队队长','烧烧果实的高温火焰与火拳。'),
 'whitebeard':('summit',9700,'顶上战争 · 白胡子','震震果实撼动大气与海洋，以意志守护家人。'),
 'kaido':('wano',9800,'百兽 · 最强生物','青龙幻兽种、强劲体魄与霸王色缠绕。'),
 'law':('wano',9000,'手术果实 · 觉醒','觉醒手术果实，将领域附着于刀刃发起内部冲击。'),
 'sanji':('wano',8800,'黑足 · 魔神风脚','外骨骼与武装色使双腿承受更高温的蓝色火焰。'),
 'sabo':('egghead',9100,'炎帝','烧烧果实、龙爪拳与革命军的战术经验。'),
 'hancock':('summit',8200,'海贼女帝','甜甜果实的石化能力与九蛇战士的霸气。'),
 'yamato':('wano',9000,'和之国 · 守护者','大口真神幻兽种与霸王色缠绕。'),
 'kid':('wano',8900,'磁磁果实 · 觉醒','赋予目标磁极，聚集金属发起大规模攻击。'),
 'marco':('summit',8800,'不死鸟','不死鸟幻兽种的再生火焰与空战。'),
 'nami':('wano',6100,'天候棒 · 宙斯','与宙斯协同，以可改变轨迹的雷电进行攻击。'),
 'robin':('fishman',5700,'千紫万红','两年修行后的花花果实，以巨型肢体进行压制。'),
 'jinbe':('wano',8500,'海侠 · 鱼人空手道','武装色与鱼人空手道结合，操纵水分传递冲击。'),
 'perona':('thriller',3300,'幽灵公主','幽灵果实以消极幽灵削弱对手斗志。'),
 'crocodile':('egghead',8400,'十字公会 · 沙鳄鱼','沙沙果实的大范围沙暴与枭雄的战术判断。'),
 'chopper':('alabasta',1500,'蓝波球 · 变形','以蓝波球改变形态，借助医术分析弱点。'),
 'usopp':('waterseven',2700,'狙击王','以兜与燃烧弹进行远程支援。'),
 'brook':('fishman',5500,'灵魂之王','黄泉果实的魂魄能力与寒气剑术。'),
 'franky':('egghead',7200,'铁人 · 激光炮','科学改造身体，使用激光与重型拳击。'),
 'buggy':('egghead',2300,'十字公会 · 四皇的招牌','四分五裂果实与意外聚集的声望；悬赏高不等同于个人战力。'),
}
assets=json.loads((ROOT/'public/art/sources.json').read_text())
assets={k:v['url'] if isinstance(v,dict) else v for k,v in assets.items()}
cards=[];families={}
for i,c in enumerate(legacy):
 era,power,form,ability=legacy_meta[c['id']]
 c={**c,'characterId':c['id'],'era':era,'form':form,'power':power,'ability':ability,'rarity':rarity(power),'art':c['id'],'sourceCard':assets[c['id']].split('/')[-1].replace('.jpg',''),'legacy':True}
 cards.append(c);families[c['id']]=c
aliases={'misswednesday':'vivi','missallsunday':'robin','sogeking':'usopp','hakuba':'cavendish'}
for line,r in row_file('characters.tsv'):
 id,zh,en,era,crew,power,ability=r;id=re.sub(r'\s+','',id);power=int(power)
 chosen=select(en,era)
 c={'id':id,'characterId':aliases.get(id,id),'name':zh,'en':en.upper(),'era':era,'form':{'eastblue':'东海初遇','alabasta':'沙漠航线','skypiea':'空岛往事','waterseven':'水之都风云','thriller':'魔之三角','summit':'大事件','fishman':'深海之约','punkhazard':'冰火之岛','dressrosa':'王国之战','zou':'巨象之国','wholecake':'万国风云','wano':'和之国决战','egghead':'未来岛风云','legends':'时代的记忆','film':'银幕冒险'}[era],'title':zh,'power':power,'rarity':rarity(power),'crew':crew,'bounty':0,'quote':'','ability':ability,'hue':(len(cards)*37)%360,'art':id,'sourceCard':chosen['card_image_id'],'sourceUrl':chosen['card_image']}
 cards.append(c);families[id]=c
missing=[];wrong=[]
for line,r in row_file('forms.tsv'):
 id,family,era,form,power,sourceid,bounty,ability=r;power=int(power)
 if sourceid not in by_source:missing.append((id,sourceid));continue
 if family not in families:raise ValueError('Missing family '+family)
 base=families[family];chosen=by_source[sourceid]
 expected=normalize(base['en']);actual=normalize(re.split(r' \(| - ',chosen['card_name'])[0])
 if actual not in expected and expected not in actual and family not in ['zoro','nami','kid']:wrong.append((id,sourceid,chosen['card_name']))
 c={**base,'id':id,'characterId':family,'era':era,'form':form,'title':form,'power':power,'rarity':rarity(power),'bounty':int(bounty),'quote':'','ability':ability,'art':id,'sourceCard':sourceid,'sourceUrl':chosen['card_image'],'legacy':False}
 cards.append(c)
if missing or wrong:
 print('MISSING FORM SOURCES',missing);print('WRONG CHARACTER SOURCES',wrong)
 raise SystemExit(1)
ids=[c['id'] for c in cards]
if len(set(ids))!=len(ids):raise ValueError('Duplicate IDs '+str([id for id,count in collections.Counter(ids).items() if count>1]))
for i,c in enumerate(cards):
 c['number']=i+1
 p=c['power'];bias=sum(map(ord,c['id']))%9-4
 c['stats']={'力量':max(1,min(100,round(p/100)+bias)),'技巧':max(1,min(100,round(p/105)+4-bias)),'速度':max(1,min(100,round(p/110)+7+bias)),'耐力':max(1,min(100,round(p/108)+3-bias))}
 if c.get('legacy'):c['sourceUrl']=assets[c['id']]
# A source manifest travels with every optimized image.
manifest={c['id']:{'url':c['sourceUrl'],'cardId':c['sourceCard'],'characterId':c['characterId'],'era':c['era'],'form':c['form']} for c in cards}
(ROOT/'src/catalogue.json').write_text(json.dumps(cards,ensure_ascii=False,indent=2))
(ROOT/'content/asset-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
summary={'cards':len(cards),'characters':len(set(c['characterId'] for c in cards)),'formsAdded':len(cards)-len(legacy),'rarities':dict(collections.Counter(c['rarity'] for c in cards)),'eras':dict(collections.Counter(c['era'] for c in cards))}
(ROOT/'content/catalogue-report.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2));print(json.dumps(summary,ensure_ascii=False,indent=2))
