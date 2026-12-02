"""Download sourced card artwork, cache originals, export locally optimized crops."""
import concurrent.futures,urllib.request,json,io,time,threading
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw
ROOT=Path(__file__).resolve().parent.parent
spec=json.loads((ROOT/'content/asset-manifest.json').read_text())
cache=ROOT/'.cache/art-originals';cache.mkdir(parents=True,exist_ok=True)
out=ROOT/'public/art';out.mkdir(parents=True,exist_ok=True)
legacy={x['id'] for x in json.loads((ROOT/'content/legacy-cards.json').read_text())}
failures=[];successes=[];counter=0;lock=threading.Lock()
# Top-of-card crops preserve the illustration within the original wanted layout.
def fetch(pair):
 global counter
 id,entry=pair
 if id in legacy and (out/f'{id}.webp').exists():return id,True,'legacy'
 file=cache/f"{entry['cardId']}.png"
 try:
  if file.exists():data=file.read_bytes()
  else:
   req=urllib.request.Request(entry['url'],headers={'User-Agent':'Mozilla/5.0'})
   for attempt in range(3):
    try:data=urllib.request.urlopen(req,timeout=30).read();break
    except Exception:
     if attempt==2:raise
     time.sleep(.6*(attempt+1))
   if len(data)<5000:raise ValueError('Image response too small')
   Image.open(io.BytesIO(data)).verify();file.write_bytes(data)
  im=Image.open(io.BytesIO(data)).convert('RGB');w,h=im.size
  overrides={'luffy-child':(.08,.08,.92,.42),'robin-ohara':(.08,.04,.92,.42),'chopper-drum':(.08,.05,.92,.415),'koby':(.08,.02,.92,.415),'koby-eastblue':(.08,.02,.92,.415)}
  box=overrides.get(id,(.08,.055,.92,.415))
  im=im.crop(tuple(round(v*(w if i%2==0 else h)) for i,v in enumerate(box)))
  im.thumbnail((560,400),Image.Resampling.LANCZOS)
  im.save(out/f'{id}.webp',quality=84,method=4)
  with lock:
   counter+=1
   if counter%40==0:print(f'Collected {counter} artworks',flush=True)
  return id,True,entry['cardId']
 except Exception as e:return id,False,str(e)
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
 for id,ok,note in pool.map(fetch,spec.items()):
  (successes if ok else failures).append({'id':id,'note':note})
print(json.dumps({'successful':len(successes),'failed':failures},ensure_ascii=False),flush=True)
(ROOT/'content/asset-report.json').write_text(json.dumps({'successful':len(successes),'failed':failures},ensure_ascii=False,indent=2))
(out/'sources.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2))
if failures:raise SystemExit(1)
# Reviewable contact sheets, numbered consistently with the catalogue.
cards=json.loads((ROOT/'src/catalogue.json').read_text());sheets=ROOT/'output/catalogue';sheets.mkdir(parents=True,exist_ok=True)
for start in range(0,len(cards),64):
 group=cards[start:start+64];sheet=Image.new('RGB',(8*150,8*114),'#0b131b');draw=ImageDraw.Draw(sheet)
 for i,c in enumerate(group):
  im=Image.open(out/f"{c['id']}.webp");im=ImageOps.fit(im,(146,88))
  x=(i%8)*150;y=(i//8)*114;sheet.paste(im,(x,y));draw.text((x+3,y+91),f"{c['number']:03d} {c['id'][:21]}",fill='#e4c991')
 sheet.save(sheets/f'contact-{start//64+1}.jpg',quality=86)
