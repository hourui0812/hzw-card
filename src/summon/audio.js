// A small, self-contained cinematic score. All nodes are cancelled on skip/unmount.
export class SummonAudio {
  constructor(){this.context=null;this.nodes=new Set();this.enabled=true;}
  unlock(){if(!this.enabled)return;try{this.context ||= new (window.AudioContext||window.webkitAudioContext)();this.context.resume().catch(()=>{});}catch{}}
  stop(){for(const n of this.nodes){try{n.stop();}catch{}}this.nodes.clear();}
  tone(freq,start,duration,volume=.04,type='sine',endFreq=freq){
    const a=this.context;if(!a||!this.enabled)return;
    const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(Math.max(10,endFreq),start+duration);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+.025);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(g);g.connect(a.destination);o.start(start);o.stop(start+duration+.02);this.nodes.add(o);o.onended=()=>{this.nodes.delete(o);o.disconnect();g.disconnect();};
  }
  noise(start,duration,volume,from,to){
    const a=this.context;if(!a||!this.enabled)return;
    const b=a.createBuffer(1,Math.ceil(a.sampleRate*duration),a.sampleRate),data=b.getChannelData(0);let last=0;
    for(let i=0;i<data.length;i++){last=(last+.04*(Math.random()*2-1))/1.04;data[i]=last*3.2;}
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain();source.buffer=b;filter.type='lowpass';filter.frequency.setValueAtTime(from,start);filter.frequency.exponentialRampToValueAtTime(to,start+duration);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(volume,start+duration*.3);g.gain.exponentialRampToValueAtTime(.0001,start+duration);source.connect(filter);filter.connect(g);g.connect(a.destination);source.start(start);this.nodes.add(source);source.onended=()=>{this.nodes.delete(source);source.disconnect();filter.disconnect();g.disconnect();};
  }
  cue(name,rank=0){
    this.unlock();const a=this.context;if(!a||!this.enabled)return;const t=a.currentTime;
    if(name==='arrival'){this.tone(55,t,1.8,.07);this.tone(110,t+.2,1.4,.018);this.noise(t,1.7,.09,300,1100);}
    if(name==='charge'){this.stop();this.tone(42,t,1.6,.085,'sine',92);this.tone(110,t+.15,1.35,.025,'triangle',440);this.noise(t,1.45,.16,250,2800);[0,.3,.6,.9,1.1].forEach((d,i)=>this.tone(220+i*55,t+d,.2,.018,'sine'));}
    if(name==='breach'){this.stop();this.tone(145,t,.85,.12,'sine',30);this.noise(t,.8,.16,3000,150);this.tone(880,t+.12,1.2,.025);}
    if(name==='attune'){this.stop();this.tone(60,t,.8+rank*.25,.04+rank*.01,'sine',110+rank*30);this.noise(t,.5+rank*.3,.045+rank*.012,250,1000+rank*700);if(rank>1)this.tone(330,t+.3,.8,.018,'triangle',660);}
    if(name==='reveal'){
      this.stop();this.tone(rank>=3?90:130,t,.9+rank*.13,rank>=3?.12:.065,'sine',36);this.noise(t,.45,.07+rank*.015,1800,220);
      const notes=[[0,7],[0,7,12],[0,3,7,12],[0,4,7,12,16],[0,7,12,16,19,24]][rank];
      notes.forEach((n,i)=>this.tone(220*2**(n/12),t+.1+i*.095,1.4+rank*.2,.028/(1+i*.12),'sine'));
      if(rank===4){this.tone(55,t,2.2,.08);this.tone(82.4,t+.08,2,.035);this.noise(t+.2,1.5,.07,180,1500);}
    }
    if(name==='next')this.tone(440,t,.22,.015,'sine',660);
  }
  dispose(){this.stop();this.context?.close().catch(()=>{});}
}
