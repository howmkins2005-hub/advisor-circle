/* Advisor Circle: scroll-driven particle scene (crystal orb -> flying tarot cards -> constellation circle) */
(function(){
const AC=window.AC=window.AC||{};
const cv=document.getElementById('gl');
if(!window.THREE||!cv){document.documentElement.classList.add('no-gl');return}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=innerWidth<700;
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:!small,alpha:false,powerPreference:'high-performance'})}catch(e){document.documentElement.classList.add('no-gl');return}
R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:1.75));R.setClearColor(0x05040b,1);
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x05040b,0.035);
const cam=new THREE.PerspectiveCamera(55,1,0.1,200);cam.position.set(0,0,9);

/* ---------- particles that morph orb -> scatter -> ring ---------- */
const N=small?3200:7000;
const g=new THREE.BufferGeometry();
const pOrb=new Float32Array(N*3),pSc=new Float32Array(N*3),pRing=new Float32Array(N*3),col=new Float32Array(N*3),seed=new Float32Array(N);
const C=[new THREE.Color('#a78bfa'),new THREE.Color('#5eead4'),new THREE.Color('#f5c76b'),new THREE.Color('#f0abfc')];
const NODES=12;
for(let i=0;i<N;i++){
  // orb: fibonacci shell + inner swirl
  const shell=i%5!==0;let x,y,z;
  if(shell){const k=i/N,ph=Math.acos(1-2*k),th=Math.PI*(1+Math.sqrt(5))*i;const r=2.2+(Math.random()-.5)*.06;x=r*Math.sin(ph)*Math.cos(th);y=r*Math.cos(ph);z=r*Math.sin(ph)*Math.sin(th)}
  else{const a=Math.random()*Math.PI*2,r=Math.pow(Math.random(),.6)*1.7,h=(Math.random()-.5)*1.4*(1-r/2);x=Math.cos(a+r*2.4)*r;y=h;z=Math.sin(a+r*2.4)*r}
  pOrb.set([x,y,z],i*3);
  // scatter: a long tunnel of dust
  const a2=Math.random()*Math.PI*2,r2=3+Math.random()*9;pSc.set([Math.cos(a2)*r2,Math.sin(a2)*r2*.7,-Math.random()*60+8],i*3);
  // ring: circle of advisor nodes with soft halo
  const n=i%NODES,na=n/NODES*Math.PI*2,onNode=Math.random()<.45;
  if(onNode){const rr=Math.pow(Math.random(),2)*.35,aa=Math.random()*Math.PI*2,bb=Math.acos(2*Math.random()-1);pRing.set([Math.cos(na)*3.4+rr*Math.sin(bb)*Math.cos(aa),Math.sin(na)*3.4+rr*Math.cos(bb),rr*Math.sin(bb)*Math.sin(aa)],i*3)}
  else{const ta=Math.random()*Math.PI*2,rr=3.4+(Math.random()-.5)*.25;pRing.set([Math.cos(ta)*rr,Math.sin(ta)*rr,(Math.random()-.5)*.25],i*3)}
  const c=shell?C[i%7===0?2:i%3===0?1:0]:C[i%2?3:2];col.set([c.r,c.g,c.b],i*3);seed[i]=Math.random();
}
g.setAttribute('position',new THREE.BufferAttribute(pOrb,3));g.setAttribute('aSc',new THREE.BufferAttribute(pSc,3));g.setAttribute('aRing',new THREE.BufferAttribute(pRing,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('aSeed',new THREE.BufferAttribute(seed,1));
const U={uT:{value:0},uA:{value:0},uB:{value:0},uPR:{value:R.getPixelRatio()},uBurst:{value:0}};
const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,
vertexShader:`uniform float uT,uA,uB,uPR,uBurst;attribute vec3 aSc;attribute vec3 aRing;attribute float aSeed;varying vec3 vC;varying float vA;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){vec3 o=position;o.xz=rot(uT*.15+aSeed*.0)*o.xz;float wob=sin(uT*1.3+aSeed*30.)*.04;o+=normalize(o+1e-4)*wob;
vec3 s=aSc;s.xy=rot(uT*.05)*s.xy;s.z+=mod(uT*1.5+aSeed*60.,60.)*0.0;
vec3 r=aRing;r.xy=rot(uT*.08)*r.xy;r.z+=sin(uT+aSeed*20.)*.05;
float a=smoothstep(0.,1.,clamp(uA*1.4-aSeed*.4,0.,1.));float b=smoothstep(0.,1.,clamp(uB*1.4-aSeed*.4,0.,1.));
vec3 p=mix(mix(o,s,a),r,b);p+=normalize(p+1e-4)*uBurst*aSeed*1.5;
vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
float tw=.65+.35*sin(uT*3.+aSeed*50.);gl_PointSize=(1.4+aSeed*2.6)*tw*uPR*(26./-mv.z);vC=color;vA=tw;}`,
fragmentShader:`varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float l=length(d);float a=smoothstep(.5,0.,l);a*=a;gl_FragColor=vec4(vC*(1.+a*.8),a*vA);}`});
const pts=new THREE.Points(g,mat);scene.add(pts);

/* background star dust */
const sg=new THREE.BufferGeometry(),SN=small?900:2000,sp=new Float32Array(SN*3);
for(let i=0;i<SN;i++){const a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1),r=40+Math.random()*50;sp.set([r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a)],i*3)}
sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
const stars=new THREE.Points(sg,new THREE.PointsMaterial({size:.18,color:0xcfc6ff,transparent:true,opacity:.7,depthWrite:false,fog:false}));scene.add(stars);

/* glow sprite behind orb */
function glowTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(190,160,255,.55)');gr.addColorStop(.35,'rgba(120,80,220,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(11,11,1);scene.add(glow);

/* orbit rings around orb */
const rings=new THREE.Group();
[[2.9,0.6,'#f5c76b'],[3.3,-0.9,'#5eead4'],[3.7,1.3,'#a78bfa']].forEach(([r,tilt,c])=>{const geo=new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0,0,r,r,0,Math.PI*2).getPoints(160).map(p=>new THREE.Vector3(p.x,p.y,0)));const l=new THREE.LineLoop(geo,new THREE.LineBasicMaterial({color:c,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));l.rotation.x=Math.PI/2+tilt*.4;l.rotation.y=tilt;rings.add(l)});
scene.add(rings);

/* constellation lines between ring nodes */
const lp=[];for(let i=0;i<NODES;i++){const a=i/NODES*Math.PI*2;for(const j of [1,3,5]){const b=((i+j)%NODES)/NODES*Math.PI*2;lp.push(new THREE.Vector3(Math.cos(a)*3.4,Math.sin(a)*3.4,0),new THREE.Vector3(Math.cos(b)*3.4,Math.sin(b)*3.4,0))}}
const lines=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:0xb9a5ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(lines);

/* ---------- glass tarot cards ---------- */
const cards=new THREE.Group();scene.add(cards);
const SYM=['moon','star','eye','sun','hand','crystal'];
function drawSym(x,s,cx,cy,r){x.save();x.strokeStyle='rgba(245,199,107,.95)';x.fillStyle='rgba(245,199,107,.95)';x.lineWidth=4;x.shadowColor='rgba(245,199,107,.8)';x.shadowBlur=18;x.beginPath();
  if(s==='moon'){x.arc(cx,cy,r,0,Math.PI*2);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(cx+r*.45,cy-r*.15,r*.9,0,Math.PI*2);x.fill()}
  else if(s==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()}
  else if(s==='eye'){x.moveTo(cx-r*1.2,cy);x.quadraticCurveTo(cx,cy-r*1.1,cx+r*1.2,cy);x.quadraticCurveTo(cx,cy+r*1.1,cx-r*1.2,cy);x.stroke();x.beginPath();x.arc(cx,cy,r*.35,0,Math.PI*2);x.fill()}
  else if(s==='sun'){x.arc(cx,cy,r*.5,0,Math.PI*2);x.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;x.moveTo(cx+Math.cos(a)*r*.65,cy+Math.sin(a)*r*.65);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.stroke()}
  else if(s==='hand'){x.arc(cx,cy,r,Math.PI*.15,Math.PI*.85,true);x.stroke();x.beginPath();x.arc(cx,cy-r*.1,r*.22,0,Math.PI*2);x.fill()}
  else{x.moveTo(cx,cy-r);x.lineTo(cx+r*.6,cy-r*.2);x.lineTo(cx,cy+r);x.lineTo(cx-r*.6,cy-r*.2);x.closePath();x.stroke();x.beginPath();x.moveTo(cx-r*.6,cy-r*.2);x.lineTo(cx+r*.6,cy-r*.2);x.stroke()}
  x.restore()}
function cardTex(p,i){const W=512,H=820,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,W,H);gr.addColorStop(0,'rgba(60,30,110,.92)');gr.addColorStop(.55,'rgba(20,12,40,.92)');gr.addColorStop(1,'rgba(10,60,70,.92)');
  x.fillStyle=gr;x.beginPath();x.roundRect?x.roundRect(6,6,W-12,H-12,36):x.rect(6,6,W-12,H-12);x.fill();
  x.strokeStyle='rgba(245,199,107,.85)';x.lineWidth=3;x.stroke();x.strokeStyle='rgba(245,199,107,.35)';x.lineWidth=1.5;x.strokeRect(30,30,W-60,H-60);
  const sh=x.createLinearGradient(0,0,W,H*.6);sh.addColorStop(0,'rgba(255,255,255,.16)');sh.addColorStop(.4,'rgba(255,255,255,0)');x.fillStyle=sh;x.fillRect(6,6,W-12,H*.6);
  drawSym(x,SYM[i%SYM.length],W/2,H*.36,90);
  x.fillStyle='#fff';x.textAlign='center';x.font='700 44px Unbounded, Manrope, sans-serif';
  const name=String(p.name||'').slice(0,26);let fs=44;while(x.measureText(name).width>W-80&&fs>22){fs-=2;x.font=`700 ${fs}px Unbounded, Manrope, sans-serif`}
  x.fillText(name,W/2,H*.66);
  x.font='34px sans-serif';x.fillStyle='#f5c76b';const r=Math.round(p.avg||0);x.fillText(p.reviews?'★'.repeat(r)+'☆'.repeat(5-r):'✦  ✦  ✦',W/2,H*.75);
  x.font='500 26px Manrope, sans-serif';x.fillStyle='rgba(230,220,255,.85)';x.fillText(p.reviews?`${p.reviews} review${p.reviews>1?'s':''}`:(p.formats||'').slice(0,30),W/2,H*.82);
  if(p.work)x.fillText(`${p.work} advisor${p.work>1?'s':''} here`,W/2,H*.87);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const CARDN=small?8:12;const cardGeo=new THREE.PlaneGeometry(1.6,2.56);
for(let i=0;i<CARDN;i++){const m=new THREE.Mesh(cardGeo,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  const side=i%2?1:-1;m.userData={x:side*(1.6+(i%3)*.9),y:((i*37)%5-2)*.55,z:-i*4.2,ry:-side*.45,rz:side*.06*((i%3)-1)};cards.add(m)}
AC.setCards=list=>{cards.children.forEach((m,i)=>{const p=list[i%Math.max(list.length,1)];if(!p)return;if(m.material.map)m.material.map.dispose();m.material.map=cardTex(p,i);m.material.needsUpdate=true})};
AC.setCards((AC.cardData)||[{name:'Advisor Circle'}]);

/* ---------- loop ---------- */
let p=0,pt=0,mx=0,my=0,tmx=0,tmy=0,last=performance.now(),T=0,burst=0,lastChap=0,visible=true;
AC.progress=v=>{pt=v};
addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5},{passive:true});
function size(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?70:55;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
function frame(now){requestAnimationFrame(frame);if(!visible)return;const dt=Math.min(.05,(now-last)/1000);last=now;T+=reduce?0:dt;
  p+=(pt-p)*(reduce?1:Math.min(1,dt*4.5));mx+=(tmx-mx)*dt*2.5;my+=(tmy-my)*dt*2.5;
  const chap=p<.22?0:p<.62?1:p<.9?2:3;if(chap!==lastChap){burst=1;lastChap=chap;AC.onChapter&&AC.onChapter(chap)}burst*=Math.pow(.02,dt);
  U.uT.value=T;U.uA.value=ss(.1,.3,p);U.uB.value=ss(.6,.82,p);U.uBurst.value=burst*.6;
  const orbVis=1-ss(.12,.28,p);rings.children.forEach((l,i)=>{l.material.opacity=.3*orbVis;l.rotation.z=T*(.1+i*.05)*(i%2?-1:1)});
  glow.material.opacity=.9*orbVis+.5*ss(.7,.9,p);glow.scale.setScalar(11+Math.sin(T*1.5)*.4);
  lines.material.opacity=.22*ss(.75,.92,p);lines.rotation.z=T*.08;
  // cards fly toward camera
  const fly=ss(.18,.68,p)*(CARDN*4.2+6);
  cards.children.forEach((m,i)=>{const u=m.userData;const z=u.z+fly-4;m.position.set(u.x+Math.sin(T*.6+i)*.08,u.y+Math.cos(T*.5+i)*.1,z);m.rotation.set(Math.sin(T*.4+i)*.06,u.ry+Math.sin(T*.3+i)*.08,u.rz);
    const d=cam.position.z-z;m.material.opacity=(p>.14&&p<.72?1:0)*Math.min(1,Math.max(0,(30-d)/12))*Math.min(1,Math.max(0,(d-1.2)/2.5))});
  pts.rotation.y=mx*.3;pts.rotation.x=my*.2;
  const off=(cam.aspect>1.1?-2.6:0)*(1-ss(.08,.26,p));cam.position.x=mx*1.2+off;cam.position.y=-my*.8+(cam.aspect<1?-1.2*(1-ss(.08,.26,p)):0);cam.position.z=9-ss(.75,1,p)*1.5;cam.lookAt(off,cam.aspect<1?-1.2*(1-ss(.08,.26,p)):0,-2);
  stars.rotation.y=T*.01;
  R.render(scene,cam)}
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;last=performance.now()});
requestAnimationFrame(frame);
AC.glReady=true;
})();
