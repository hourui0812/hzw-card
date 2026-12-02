import React,{useState,useRef,useEffect} from 'react';
import {Anchor,ArrowRight,BookOpen,Check,ChevronRight,Maximize2,Settings2,SkipForward,Sparkles,Volume2,VolumeX,X} from 'lucide-react';
import {RARITIES} from '../data';
import {createSummonScene} from './scene';
import {SummonAudio} from './audio';
import './summon.css';
const LEVELS=['N','R','SR','SSR','UR'];
const PROFILES={
 N:{name:'初遇',en:'AN ENCOUNTER AT SEA',title:'大海，让我们相遇。',color:'#a9c7ce',accent:'#64808d',attune:480,word:'ENCOUNTER'},
 R:{name:'稀有',en:'A SIGNAL IN THE BLUE',title:'航线上，新的回响。',color:'#78cafa',accent:'#3274a1',attune:750,word:'RARE'},
 SR:{name:'史诗',en:'BEYOND THE HORIZON',title:'命运，开始共鸣。',color:'#c0a0ff',accent:'#7555c3',attune:1100,word:'EPIC'},
 SSR:{name:'传说',en:'A LEGEND ANSWERS',title:'传说，从未远去。',color:'#f0c475',accent:'#ac7530',attune:1650,word:'LEGENDARY'},
 UR:{name:'神话',en:'THE DAWN OF A NEW AGE',title:'新时代，由此觉醒。',color:'#f4d59a',accent:'#bd7039',attune:2300,word:'MYTHIC'},
};
function readSettings(){try{return {motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,soft:matchMedia('(prefers-reduced-motion: reduce)').matches,simple:false,...JSON.parse(localStorage.getItem('grand-line-effects-v1')||'{}')};}catch{return {motion:true,soft:false,simple:false};}}
export default function SummonExperience({session,revealed,Card,Skull,onAdvance,onSkip,onClose,onCollection,onDetail,sound,onSound}){
 const [phase,setPhase]=useState(session.index<0?'arrival':session.index>=session.cards.length?'summary':revealed?'reveal':'card-back');
 const [settings,setSettings]=useState(readSettings),[showSettings,setShowSettings]=useState(false),[webgl,setWebgl]=useState(true);
 const canvasRef=useRef(null),rootRef=useRef(null),audioRef=useRef(null),sceneRef=useRef(null),sequence=useRef({phase:'arrival',start:performance.now(),progress:0}),virtualTime=useRef(0),propsRef=useRef(null),settingsRef=useRef(settings),callbacks=useRef(null);
 settingsRef.current=settings;propsRef.current={session,revealed,sound};
 const card=session.cards[Math.min(Math.max(0,session.index),session.cards.length-1)];const strongest=[...session.cards].sort((a,b)=>LEVELS.indexOf(b.rarity)-LEVELS.indexOf(a.rarity))[0];
 const rank=LEVELS.indexOf((session.index<0?strongest:card).rarity),profile=PROFILES[(session.index<0?strongest:card).rarity];
 const activeCard=phase==='card-back'||phase==='attune'||phase==='reveal';const busy=['arrival','charge','breach','attune'].includes(phase),summary=phase==='summary';
 const now=()=>performance.now()+virtualTime.current;
 function enter(next){sequence.current={phase:next,start:now(),progress:0};setPhase(next);const p=propsRef.current;audioRef.current.enabled=p.sound;const c=p.session.cards[Math.max(0,p.session.index)]||p.session.cards[0];const r=p.session.index<0?Math.max(...p.session.cards.map(c=>LEVELS.indexOf(c.rarity))):LEVELS.indexOf(c.rarity);if(['charge','breach','attune','reveal'].includes(next))audioRef.current.cue(next,r);if(next==='summary')audioRef.current.stop();}
 function activate(){
  if(showSettings)return;
  const state=sequence.current.phase;audioRef.current.enabled=propsRef.current.sound;audioRef.current.unlock();
  if(state==='ready'||state==='arrival')enter('charge');
  else if(state==='card-back')enter('attune');
  else if(state==='reveal'){audioRef.current.cue('next');onAdvance();}
 }
 function skip(){audioRef.current.stop();enter('summary');onSkip();}
 function close(){audioRef.current.stop();onClose();}
 callbacks.current={enter,activate,skip,onAdvance};
 function tick(){
  const p=propsRef.current,s=settingsRef.current,q=sequence.current;const c=p.session.cards[Math.min(Math.max(p.session.index,0),p.session.cards.length-1)];
  const durations={arrival:s.simple||!s.motion?250:1300,charge:s.simple?320:1450,breach:s.simple?220:780,attune:s.simple?180:PROFILES[c.rarity].attune,reveal:2400};
  const duration=durations[q.phase];q.progress=duration?Math.min(1,Math.max(0,(now()-q.start)/duration)):0;
  const root=rootRef.current;if(root){root.style.setProperty('--sequence-progress',q.progress);root.dataset.progress=q.progress.toFixed(3);}
  if(duration&&q.progress>=1){
   if(q.phase==='arrival')callbacks.current.enter('ready');
   else if(q.phase==='charge')callbacks.current.enter('breach');
   else if(q.phase==='breach'){callbacks.current.enter('card-back');callbacks.current.onAdvance();}
   else if(q.phase==='attune'){callbacks.current.enter('reveal');callbacks.current.onAdvance();}
  }
 }
 useEffect(()=>{
  audioRef.current=new SummonAudio();audioRef.current.enabled=sound;rootRef.current?.focus({preventScroll:true});
  let frame,dead=false;
  sceneRef.current=createSummonScene(canvasRef.current,()=>{
   const p=propsRef.current,q=sequence.current,s=settingsRef.current;const c=p.session.index<0?[...p.session.cards].sort((a,b)=>LEVELS.indexOf(b.rarity)-LEVELS.indexOf(a.rarity))[0]:p.session.cards[Math.min(p.session.index,p.session.cards.length-1)];
   return {phase:q.phase,progress:q.progress,rank:LEVELS.indexOf(c.rarity),motion:s.motion&&!s.simple,soft:s.soft};
  });
  if(!sceneRef.current)setWebgl(false);
  function frameLoop(t){if(dead)return;tick();sceneRef.current?.render(t+virtualTime.current);if(sceneRef.current?.contextLost()){setWebgl(false);sceneRef.current.dispose();sceneRef.current=null;}frame=requestAnimationFrame(frameLoop);}
  frame=requestAnimationFrame(frameLoop);
  window.advanceSummonTime=async(ms)=>{virtualTime.current+=ms;tick();sceneRef.current?.render(now());await new Promise(r=>requestAnimationFrame(r));};
  window.getSummonState=()=>({phase:sequence.current.phase,progress:sequence.current.progress,rank:LEVELS.indexOf(propsRef.current.session.cards[Math.min(Math.max(0,propsRef.current.session.index),propsRef.current.session.cards.length-1)].rarity),webgl:!!sceneRef.current,settings:settingsRef.current,demo:!!propsRef.current.session.demo});
  return()=>{dead=true;cancelAnimationFrame(frame);sceneRef.current?.dispose();sceneRef.current=null;audioRef.current.dispose();delete window.advanceSummonTime;delete window.getSummonState;};
 },[]);
 useEffect(()=>{
  if(session.index>=session.cards.length){if(sequence.current.phase!=='summary')enter('summary');}
  else if(session.index>=0){if(revealed){if(sequence.current.phase!=='reveal')enter('reveal');}else if(sequence.current.phase!=='card-back')enter('card-back');}
 },[session.index,revealed]);
 useEffect(()=>{audioRef.current.enabled=sound;if(!sound)audioRef.current.stop();},[sound]);
 useEffect(()=>{try{localStorage.setItem('grand-line-effects-v1',JSON.stringify(settings));}catch{}},[settings]);
 useEffect(()=>{
  function key(e){if(['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target.tagName))return;if(e.code==='Space'||e.code==='Enter'){e.preventDefault();callbacks.current.activate();}if(e.key==='Escape'){e.preventDefault();showSettings?setShowSettings(false):callbacks.current.skip();}}
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[showSettings]);
 const update=(key,value)=>setSettings(s=>({...s,[key]:value}));
 return <div ref={rootRef} className={`summon-cinema phase-${phase} tier-${session.index<0?strongest.rarity:card.rarity} ${settings.motion?'':'still-camera'} ${settings.soft?'soft-light':''} ${settings.simple?'simple-mode':''} ${!webgl?'fallback-scene':''}`} style={{'--summon-color':profile.color,'--summon-accent':profile.accent}} role="dialog" tabIndex={-1} aria-modal="true" aria-label={session.demo?'抽卡演出试映':'招募揭晓'} data-phase={phase}>
  <canvas ref={canvasRef} className="summon-world" aria-hidden="true"/>
  <div className="summon-fallback" aria-hidden="true"><div className="fallback-ring"/><div className="fallback-sea"/></div>
  <div className="summon-vignette"/><div className="cinema-grain"/><div className="cinema-letterbox top"/><div className="cinema-letterbox bottom"/>
  <header className="cinema-header"><div className="cinema-wordmark"><Anchor size={20}/><span>GRAND LINE<small>命 运 的 回 响</small></span><i/> <em>{session.demo?'LOCAL SCREENING':'BOUNTY ARCHIVE'}</em></div><div className="cinema-tools"><button aria-label={sound?'关闭音效':'开启音效'} onClick={onSound}>{sound?<Volume2 size={16}/>:<VolumeX size={16}/>}</button><button aria-label="演出设置" className={showSettings?'active':''} onClick={()=>setShowSettings(!showSettings)}><Settings2 size={16}/></button><span/><button className="cinema-skip" onClick={summary?close:skip}>{summary?'完成':'跳过动画'}{summary?<X size={16}/>:<SkipForward size={15}/>}</button></div></header>
  {showSettings&&<section className="cinema-settings" aria-label="演出设置"><div><strong>演出偏好</strong><button aria-label="关闭演出设置" onClick={()=>setShowSettings(false)}><X size={15}/></button></div><label><span>镜头运动<small>轻微推进、浮动与冲击反馈</small></span><input type="checkbox" checked={settings.motion} onChange={e=>update('motion',e.target.checked)}/></label><label><span>柔和光效<small>降低高光，关闭镜头震动</small></span><input type="checkbox" checked={settings.soft} onChange={e=>update('soft',e.target.checked)}/></label><label><span>简洁演出<small>缩短蓄势，保留揭晓与稀有度</small></span><input type="checkbox" checked={settings.simple} onChange={e=>update('simple',e.target.checked)}/></label></section>}
  {!summary&&<><div className="cinema-coordinates left">N 24° 32′<span>THE GRAND LINE</span><i/></div><div className="cinema-coordinates right">E 123° 48′<span>BEYOND THE KNOWN SEA</span><i/></div></>}
  {session.index<0&&!summary&&<div className="cinema-opening"><div className="opening-copy"><div className="cinema-eyebrow"><i/>{phase==='charge'?'THE SEA IS LISTENING':phase==='breach'?'BREAK THE SEAL':'YOUR VOYAGE BEGINS'}<i/></div><h2>{phase==='charge'?'回应，来自深海。':phase==='breach'?'封印，正在瓦解。':'让命运，回应你的呼唤。'}</h2><p>{session.pool}<span> / </span>{session.amount===10?'十连悬赏':'单次悬赏'}</p></div>
   {!webgl&&<div className="fallback-artifact"><Skull/><strong>THE GREAT<br/>PIRATE ERA</strong><small>SEALED BOUNTY ARCHIVE</small></div>}
   <button className="artifact-hitbox" aria-label="拆开卡包" onClick={activate} disabled={busy}/>
   <div className="opening-controls"><div className="seal-indicator"><span/><small>{phase==='charge'?'命运共鸣中':phase==='breach'?'悬赏即将降临':'悬赏封印 · 等待船长'}</small><span/></div><button className="cinema-primary" onClick={activate} disabled={phase==='charge'||phase==='breach'}><span className="button-corner tl"/><span className="button-corner br"/>{busy&&phase!=='arrival'?<span className="charging-symbol"/>:<Sparkles size={17}/>}<strong>{phase==='charge'?'正在共鸣':phase==='breach'?'破封之刻':'点击解封'}</strong>{!busy&&<ArrowRight size={17}/>}</button><span className="cinema-key-hint">{phase==='charge'||phase==='breach'?'请倾听大海的回响':<>按 <kbd>空格</kbd> 或点击开启</>}</span><div className="sequence-chapters">{['启航','共鸣','破封','相遇'].map((name,i)=><span key={name} className={i<=(phase==='breach'?2:phase==='charge'?1:0)?'passed':''}><i/>{name}</span>)}</div></div>
  </div>}
  {activeCard&&<div className={`cinema-encounter ${revealed?'face-up':''}`} key={session.index}>
   <div className="encounter-heading"><div className="cinema-eyebrow"><span>{String(session.index+1).padStart(2,'0')}</span><i/> {phase==='reveal'?profile.en:phase==='attune'?'A PRESENCE BEYOND THE HORIZON':'A NEW ENCOUNTER'} <i/><span>{String(session.cards.length).padStart(2,'0')}</span></div><h2>{phase==='reveal'?profile.title:phase==='attune'?(rank>=3?'一股强大的气息，正在靠近。':'悬赏的轮廓，逐渐清晰。'):'下一位伙伴，会是谁？'}</h2></div>
   <div className="cinema-rarity-word" aria-hidden="true">{phase==='reveal'?profile.word:''}</div>
   <div className="cinema-card-stage"><div className="attunement-ring"/><div className="cinema-card-flipper"><button className="cinema-card-back" aria-label="翻开悬赏卡" onClick={activate} disabled={phase==='attune'}><div className="card-back-grid"/><span className="back-archive">MARINE · CLASSIFIED ARCHIVE</span><div className="back-compass"><Skull/></div><strong>WANTED</strong><span className="back-subtitle">ONE ENCOUNTER. A NEW LEGEND.</span><span className="back-seal">✦</span></button><div className="cinema-card-front"><Card card={card} hero onClick={activate}/>{session.newFlags[session.index]&&revealed&&<span className="cinema-new"><Sparkles size={11}/>FIRST ENCOUNTER</span>}</div></div><div className="card-plinth"/><div className="encounter-impact"/><div className="cinema-shards">{Array.from({length:rank===4?32:20},(_,i)=><i key={i} style={{'--angle':`${i*137.5}deg`,'--range':`${130+i%7*24}px`,'--delay':`${i%5*.04}s`}}/>)}</div></div>
   <div className="encounter-info" aria-live="polite">{revealed?<><div className="rarity-caption"><span/>{card.rarity}<i>✦</i>{RARITIES[card.rarity].label}<span/></div><h3>{card.name}</h3><p>{card.form}</p></>:<><span className="hidden-rarity">{phase==='attune'?'共鸣正在凝聚':'未知的悬赏，等待你揭晓'}</span><div className="attune-meter"><i/></div></>}</div>
   <div className="encounter-controls"><button className="cinema-primary" onClick={activate} disabled={phase==='attune'}>{phase==='attune'?<span className="charging-symbol"/>:revealed?<ArrowRight size={16}/>:<Sparkles size={16}/>}<strong>{phase==='attune'?'命运共鸣中':!revealed?'揭晓悬赏':session.index===session.cards.length-1?'查看本次收获':'下一位伙伴'}</strong></button><div className="cinema-card-progress">{session.cards.map((c,i)=><span key={i} className={i<session.index?'seen':i===session.index?'current':''} style={{'--dot-color':i<=session.index?PROFILES[c.rarity].color:'#53636d'}}/>)}</div></div>
  </div>}
  {summary&&<div className="cinema-summary"><div className="cinema-eyebrow"><i/>THE SEA BROUGHT US TOGETHER<i/></div><h2>{session.demo?'这一刻，值得铭记。':'新的伙伴，新的冒险。'}</h2><p>{session.demo?'演出试映 · 不消耗贝里，不计入收藏':`获得 ${session.cards.length} 张悬赏卡 · ${session.newFlags.filter(Boolean).length} 张首次入藏`}</p><div className={`cinema-summary-cards ${session.amount===1?'solo':''}`}>{session.cards.map((c,i)=><div className="cinema-summary-entry" style={{'--entry-delay':`${Math.min(i,5)*.06}s`,'--entry-color':PROFILES[c.rarity].color}} key={i}><Card card={c} small onClick={()=>onDetail(c)}/><span><b>{c.rarity}</b>{c.form}</span>{session.newFlags[i]&&<em>NEW</em>}</div>)}</div><div className="cinema-summary-actions">{!session.demo&&<button className="cinema-secondary" onClick={onCollection}><BookOpen size={15}/>查看图鉴</button>}<button className="cinema-primary" onClick={close}><strong>{session.demo?'返回演出试映':'继续冒险'}</strong><ArrowRight size={17}/></button></div><span className="cinema-save"><Check size={12}/>{session.demo?'试映不会改变实际抽卡概率与结果':'所有悬赏已收入你的图鉴'}</span></div>}
  {session.demo&&<span className="cinema-demo-tag">本地试映 · {session.amount===10?'十连':card.rarity}演出</span>}
 </div>
}
