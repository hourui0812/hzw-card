import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
const mix=THREE.MathUtils.lerp;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function packTexture(){
 const c=document.createElement('canvas');c.width=768;c.height=1100;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,768,1100);g.addColorStop(0,'#162e35');g.addColorStop(.47,'#274344');g.addColorStop(1,'#0a1d26');x.fillStyle=g;x.fillRect(0,0,768,1100);
 x.strokeStyle='#9f8752';x.lineWidth=3;x.strokeRect(28,28,712,1044);x.strokeStyle='#706748';x.lineWidth=1;x.strokeRect(43,43,682,1014);
 x.save();x.translate(384,460);for(let i=0;i<72;i++){x.rotate(Math.PI/36);x.strokeStyle=i%6===0?'#a89866':'#40534f';x.beginPath();x.moveTo(0,-225);x.lineTo(0,i%6===0?-245:-237);x.stroke();}
 [175,205,265].forEach(r=>{x.strokeStyle='#978555';x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.stroke();});
 x.strokeStyle='#bca36b';x.lineWidth=6;x.beginPath();x.moveTo(-110,-80);x.lineTo(110,80);x.moveTo(110,-80);x.lineTo(-110,80);x.stroke();
 x.fillStyle='#c8b682';x.beginPath();x.ellipse(0,-15,76,73,0,0,Math.PI*2);x.fill();x.fillRect(-38,30,76,57);x.fillStyle='#122b32';[-29,29].forEach(a=>{x.beginPath();x.ellipse(a,-18,20,24,0,0,Math.PI*2);x.fill();});x.fillStyle='#c8b682';x.fillRect(-108,-61,216,14);x.beginPath();x.ellipse(0,-77,76,37,0,Math.PI,Math.PI*2);x.fill();x.strokeStyle='#1c3338';x.lineWidth=5;x.beginPath();x.moveTo(-38,56);x.lineTo(38,56);[-20,0,20].forEach(a=>{x.moveTo(a,45);x.lineTo(a,82);});x.stroke();x.restore();
 x.textAlign='center';x.fillStyle='#dcc78f';x.font='32px Georgia';x.letterSpacing='8px';x.fillText('GRAND LINE',384,140);x.font='22px Georgia';x.fillStyle='#8d997f';x.fillText('MARINE ARCHIVE  /  001',384,195);x.fillStyle='#ddc78b';x.font='bold 63px Georgia';x.fillText('THE GREAT',384,835);x.fillText('PIRATE ERA',384,906);x.font='19px Georgia';x.fillStyle='#9ca38b';x.fillText('SEALED  ·  BOUNTY COLLECTION',384,1008);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function lineLoop(radius,segments,color){
 const pts=Array.from({length:segments},(_,i)=>new THREE.Vector3(Math.cos(i/segments*Math.PI*2)*radius,Math.sin(i/segments*Math.PI*2)*radius,0));return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color,transparent:true,opacity:.6}));
}
export function createSummonScene(canvas,getState){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});}catch{return null;}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<700?1.2:1.5));renderer.setClearColor('#02090f');renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#041019',.028);
 const camera=new THREE.PerspectiveCamera(46,1,.1,170);camera.position.set(0,1.1,12);
 const ambient=new THREE.HemisphereLight('#8dbbc6','#0a1116',1.45);scene.add(ambient);
 const key=new THREE.DirectionalLight('#f5dfae',2.2);key.position.set(-3,5,6);scene.add(key);
 const fill=new THREE.PointLight('#53b0d3',8,25);fill.position.set(3,1.5,3);scene.add(fill);
 const center=new THREE.PointLight('#edc47a',7,22);center.position.set(-1,3.4,4.5);scene.add(center);
 const portal=new THREE.Group();portal.position.set(0,1.25,-2.3);scene.add(portal);
 const bronze=new THREE.MeshStandardMaterial({color:'#746345',metalness:.92,roughness:.3,emissive:'#66512c',emissiveIntensity:.35});
 const luminous=new THREE.MeshBasicMaterial({color:'#e0c482',transparent:true,opacity:.7});
 const ringA=new THREE.Group(),ringB=new THREE.Group();portal.add(ringA,ringB);
 [2.65,2.77,3.24,3.32].forEach((r,i)=>{const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,i%2?.012:.025,6,128),i%2?luminous:bronze);ringA.add(mesh);});
 [2.95,3.05,3.62].forEach((r,i)=>{const l=lineLoop(r,160,i===2?'#597a82':'#e1bd75');ringB.add(l);});
 const tickGeometry=new THREE.BoxGeometry(.017,.095,.023);
 const ticks=new THREE.InstancedMesh(tickGeometry,bronze,96);const tickDummy=new THREE.Object3D();
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2;tickDummy.position.set(Math.sin(a)*3.13,Math.cos(a)*3.13,0);tickDummy.rotation.z=-a;tickDummy.scale.set(1,i%8===0?2:1,1);tickDummy.updateMatrix();ticks.setMatrixAt(i,tickDummy.matrix);ticks.setColorAt(i,new THREE.Color(i%8===0?'#f7dc9f':'#aa9367'));}ringB.add(ticks);

 const compass=new THREE.Group();portal.add(compass);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const shape=new THREE.Shape();shape.moveTo(0,2.83);shape.lineTo(-.07,3.4);shape.lineTo(0,3.7);shape.lineTo(.07,3.4);shape.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(shape),bronze);m.rotation.z=a;compass.add(m);}
 const disk=new THREE.Mesh(new THREE.CircleGeometry(2.57,128),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uColor:{value:new THREE.Color('#507e91')},uEnergy:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform float uTime;uniform vec3 uColor;uniform float uEnergy;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float wisps=pow(max(0.,sin(a*9.+r*23.-uTime*.4)),6.)*.11;float edge=pow(r,5.)*.27;float cloud=(sin(p.x*18.+uTime*.12)*sin(p.y*13.-uTime*.18)+1.)*.025;gl_FragColor=vec4(uColor*(.3+uEnergy*.7),smoothstep(1.,.85,r)*(edge+wisps+cloud+uEnergy*.14));}`}));disk.position.z=-.08;portal.add(disk);
 // Water is a real, displaced mesh with Fresnel lighting and a moving gold reflection.
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(110,100,75,75),new THREE.ShaderMaterial({uniforms:{uTime:{value:0},uColor:{value:new THREE.Color('#bc9b62')},uEnergy:{value:0}},transparent:false,vertexShader:`uniform float uTime;varying vec3 vWorld;varying float vWave;void main(){vec3 p=position;float w=sin(p.x*.55+uTime*.7)*.16+sin(p.y*.32-uTime*.65)*.22+sin((p.x+p.y)*1.5+uTime)*.035;p.z=w;vWave=w;vec4 world=modelMatrix*vec4(p,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,fragmentShader:`uniform float uTime;uniform vec3 uColor;uniform float uEnergy;varying vec3 vWorld;varying float vWave;void main(){float d=abs(vWorld.x);float reflection=exp(-d*d/(.55+abs(vWorld.z)*.07));float ripples=pow(max(0.,sin(vWorld.z*14.+vWorld.x*4.+vWave*16.)),6.);float falloff=exp(-abs(vWorld.z+2.)*.065);vec3 deep=vec3(.009,.034,.049);vec3 light=uColor*reflection*(.09+ripples*.25)*falloff*(.65+uEnergy);float horizon=pow(clamp(-vWorld.z/85.,0.,1.),4.);gl_FragColor=vec4(deep+light+vec3(.025,.055,.07)*horizon,1.);}`}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-2.25,-28);scene.add(sea);
 const pack=new THREE.Group();pack.position.set(0,1,1.2);scene.add(pack);const texture=packTexture();
 const side=new THREE.MeshStandardMaterial({color:'#796a49',metalness:.8,roughness:.32});const front=new THREE.MeshStandardMaterial({map:texture,metalness:.48,roughness:.38,emissive:'#102b32',emissiveIntensity:.15});
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.95,2.85,.13),[side,side,side,side,front,front]);pack.add(body);
 const rim=new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),new THREE.LineBasicMaterial({color:'#cbb57c',transparent:true,opacity:.8}));pack.add(rim);
 const seal=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.055,48),new THREE.MeshStandardMaterial({color:'#a88744',metalness:.95,roughness:.25,emissive:'#4c2d09',emissiveIntensity:.4}));seal.rotation.x=Math.PI/2;seal.position.set(0,-.15,.11);pack.add(seal);
 const sealRing=new THREE.Mesh(new THREE.TorusGeometry(.17,.008,5,40),luminous);sealRing.position.set(0,-.15,.145);pack.add(sealRing);
 const strap=new THREE.Mesh(new THREE.BoxGeometry(2.02,.032,.16),bronze);strap.position.y=-.15;pack.add(strap);
 const energyRing=new THREE.Mesh(new THREE.TorusGeometry(1.05,.012,6,120),luminous);energyRing.rotation.x=Math.PI/2;energyRing.position.set(0,-1.9,1.3);scene.add(energyRing);
 const count=window.innerWidth<700?550:1000,positions=new Float32Array(count*3),seeds=new Float32Array(count*3);
 for(let i=0;i<count;i++){const a=i*2.39996,r=2+(i%99)/99*18;seeds[i*3]=Math.cos(a)*r;seeds[i*3+1]=Math.sin(a)*r*.6;seeds[i*3+2]=-42+(i%101)/101*52;}
 positions.set(seeds);const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const particles=new THREE.Points(geom,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uColor:{value:new THREE.Color('#e2bd77')},uEnergy:{value:0},uPixel:{value:renderer.getPixelRatio()}},vertexShader:'uniform float uPixel;uniform float uEnergy;varying float vAlpha;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vAlpha=clamp(1.-(-p.z)/65.,.08,1.);gl_PointSize=clamp((24.+uEnergy*20.)/-p.z,1.,6.)*uPixel;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 uColor;varying float vAlpha;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float glow=pow(1.-r,2.);gl_FragColor=vec4(uColor*1.6,glow*vAlpha*.75);}'}));scene.add(particles);
 const bolts=new THREE.Group();portal.add(bolts);
 for(let b=0;b<7;b++){const pts=[];const a=b*Math.PI/3.5;for(let j=0;j<14;j++){const r=.7+j*.25;pts.push(new THREE.Vector3(Math.cos(a+(j%2?.055:-.055))*r,Math.sin(a+(j%2?.055:-.055))*r,.25));}const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#eed29b',transparent:true,opacity:.9}));bolts.add(l);}
 const eclipse=new THREE.Mesh(new THREE.CircleGeometry(2.37,100),new THREE.MeshBasicMaterial({color:'#010407'}));eclipse.position.z=.12;portal.add(eclipse);eclipse.visible=false;
 const corona=new THREE.Mesh(new THREE.TorusGeometry(2.4,.026,8,160),new THREE.MeshBasicMaterial({color:'#f7d491'}));corona.position.z=.15;portal.add(corona);corona.visible=false;
 const shock=new THREE.Mesh(new THREE.RingGeometry(.99,1.015,128),new THREE.MeshBasicMaterial({color:'#e2c994',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));shock.position.set(0,1.1,1.4);scene.add(shock);
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.4,.65,.85);composer.addPass(bloom);
 let disposed=false,lastTime=0,currentColor=new THREE.Color('#c8b383');const targetColor=new THREE.Color();let frames=0,measureStart=0,lastContextLost=false;
 const onLost=e=>{e.preventDefault();lastContextLost=true;};canvas.addEventListener('webglcontextlost',onLost);
 const resize=()=>{const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};resize();const obs=new ResizeObserver(resize);obs.observe(canvas);
 function render(time){
  if(disposed||lastContextLost)return;const state=getState();const {phase='arrival',progress=0,rank=0,motion=true,soft=false}=state;const t=time/1000,dt=Math.min(.05,(time-lastTime)/1000||.016);lastTime=time;
  const charging=phase==='charge',breach=phase==='breach',attune=phase==='attune',revealed=phase==='reveal',summary=phase==='summary';
  const energy=charging?progress:breach?1-progress*.4:attune?progress*(.3+rank*.19):revealed?.18+rank*.1:.04;
  const colors=['#a9c7ce','#70c8fa','#b594ff','#f4bd5f','#ffce85'];targetColor.set(charging||breach||attune||revealed?colors[rank]:'#c4af7e');currentColor.lerp(targetColor,.045);
  center.color.copy(currentColor);center.intensity=7+energy*11;fill.intensity=summary?3:8;
  luminous.color.copy(currentColor);luminous.opacity=.32+energy*.6;particles.material.uniforms.uColor.value.copy(currentColor);particles.material.uniforms.uEnergy.value=energy;disk.material.uniforms.uColor.value.copy(currentColor);disk.material.uniforms.uEnergy.value=energy;disk.material.uniforms.uTime.value=t;sea.material.uniforms.uTime.value=motion?t:t*.15;sea.material.uniforms.uColor.value.copy(currentColor);sea.material.uniforms.uEnergy.value=energy;
  ringA.rotation.z=motion?t*.012+energy*.09:0;ringB.rotation.z=motion?-t*.019-energy*.08:0;ringA.rotation.y=motion?Math.sin(t*.17)*.07:0;ringB.rotation.x=motion?Math.sin(t*.13)*.07:0;
  const portalScale=charging?.86+smooth(progress)*.14:breach?1+progress*.4:revealed?.79:attune?.83:.86;portal.scale.setScalar(mix(portal.scale.x,portalScale,.08));portal.visible=!summary;
  pack.visible=['arrival','ready','charge','breach'].includes(phase);
  const entry=phase==='arrival'?1-smooth(progress):0;
  pack.position.y=1+entry*1.2+(motion?Math.sin(t*.8)*.055:0)+(charging?progress*.26:0)+(breach?progress*.7:0);
  pack.position.z=1.2+(charging?progress*.15:0)+(breach?progress*4:0);pack.rotation.y=motion?Math.sin(t*.33)*.12:0;pack.rotation.x=entry*-.3+(charging?-progress*.08:0);pack.rotation.z=motion?Math.sin(t*.41)*.018:0;
  const vanish=breach?Math.max(.001,1-smooth(Math.max(0,(progress-.25)/.75))):1;pack.scale.setScalar(vanish);seal.rotation.z=t*.08+energy;
  const landscape=window.innerWidth>700;const viewZ=landscape?10.3:15;let targetZ=viewZ;
  if(phase==='arrival')targetZ=viewZ+entry*4;if(charging)targetZ=viewZ-progress*.7;if(breach)targetZ=viewZ-.7-progress*1.4;if(attune)targetZ=viewZ-.4;if(revealed)targetZ=viewZ+.3;if(summary)targetZ=viewZ+4;
  camera.position.z=mix(camera.position.z,targetZ,dt*3.2);camera.position.x=motion?Math.sin(t*.17)*.12:0;camera.position.y=1.15+(motion?Math.cos(t*.21)*.06:0);
  if(motion&&!soft&&(breach||revealed&&progress<.22)){const decay=breach?Math.sin(progress*Math.PI):Math.max(0,1-progress/.22);const trauma=decay*decay*(rank>=3?.055:.017);camera.position.x+=Math.sin(t*41)*trauma;camera.position.y+=Math.cos(t*49)*trauma*.65;}
  camera.lookAt(0,1.05,-1.3);
  const baseOpacity=phase==='arrival'?.1+smooth(progress)*.9:summary?.2:1;scene.fog.density=summary?.055:.026;
  disk.material.opacity=baseOpacity;energyRing.visible=!summary;energyRing.rotation.z=t*.03;energyRing.material.opacity=.2+energy*.65;energyRing.scale.setScalar(1+energy*.5);
  for(let i=0;i<count;i++){const n=i*3,angle=t*.04+i*.017;let x=seeds[n],y=seeds[n+1],z=seeds[n+2]+(t*.12+i*.003)%8;
    if(charging||attune){const pull=(charging?progress:progress*.65);x*=1-pull*.7;y=y*(1-pull*.7)+1.2;z+=pull*4;}
    else if(breach){x*=1+progress*2;y=y*(1+progress*1.8)+1;z+=progress*14;}
    else if(revealed){x+=Math.cos(angle)*rank*.2;y+=Math.sin(t*.25+i)*.2;}
    positions[n]=x;positions[n+1]=y;positions[n+2]=z;
  }geom.attributes.position.needsUpdate=true;
  bolts.visible=(charging&&rank>=3&&progress>.55)||(attune&&rank>=3&&progress>.35)||(revealed&&rank>=3&&progress<.35);bolts.rotation.z=t*.04;
  eclipse.visible=rank===4&&(attune||revealed);corona.visible=eclipse.visible;
  if(eclipse.visible){eclipse.scale.setScalar(attune?mix(.2,1,smooth(progress)):1);corona.scale.copy(eclipse.scale);corona.material.color.copy(currentColor).multiplyScalar(1.5);}
  shock.visible=breach||revealed&&progress<.45;const sp=breach?progress:progress/.45;shock.scale.setScalar(1+sp*9);shock.material.opacity=shock.visible?(1-sp)*.55:0;shock.material.color.copy(currentColor);
  bloom.strength=soft?.2:.32+energy*.4+(rank===4&&attune?.12:0);renderer.toneMappingExposure=soft?1:1.05+(breach?Math.sin(progress*Math.PI)*.16:0);
  if(!measureStart)measureStart=time;frames++;if(time-measureStart>1500){canvas.dataset.fps=String(Math.round(frames*1000/(time-measureStart)));measureStart=time;frames=0;}
  composer.render();
 }
 function dispose(){disposed=true;obs.disconnect();canvas.removeEventListener('webglcontextlost',onLost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());bloom.dispose();composer.dispose();renderer.dispose();}
 return {render,dispose,contextLost:()=>lastContextLost};
}
