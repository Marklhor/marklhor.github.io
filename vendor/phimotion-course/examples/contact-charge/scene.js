// SPDX-License-Identifier: MPL-2.0
import { createContactResponse } from "./contact-response.js";
import { advancePlay, advanceReturn } from "./stepping.js";
import { compression } from "./compression.js";
import { advanceCharge, projectBlast } from "./overload.js";
import { integrateMotion, rescaleVelocity } from "./integration.js";
import { faces, interact, releaseGrip } from "./interaction.js";
import { bindPointer } from "./pointer.js";
import { createBoundaries, obstacle } from "./boundaries.js";
import { createContacts, contact, physicalDepth, radius } from "./contacts.js";
import { createSceneClock, createFrameLoop } from "../../src/lifecycle.js";
import { corners as vertices } from "../../src/projection.js";
import { clamp, smooth, golden, random } from "../../src/math.js";
import { flightDistance, explosion } from "../../src/motion.js";
import { chargeRanges, ranges, createProfiles, createPlaySettings, createSceneOptions, presets } from "./settings.js";
import { electricalResponse } from './conductivity.mjs';
import { createMaterialModel, cubeRole } from './materials.mjs';
import {createResidualCharge} from './residual-charge.mjs';
import {createCascade} from './cascade.mjs';


// The root owns its controls. The host owns insertion and removal of the root.
export function mountScene(root, {autoplay=true, dark, speedPercent, electric=true, playSettings, renderController=null}={}) {
 if (!root?.querySelector || !root.ownerDocument) throw new TypeError('Expected a scene root');
 const document=root.ownerDocument, window=document.defaultView;
 const events=new AbortController();
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{signal:events.signal});
 const timer=createSceneClock(),settings=createPlaySettings(playSettings),profiles=createProfiles();
 let count=0;
 const lostSurfaces=new Set();
 const enabled=()=>!lostSurfaces.size&&!timer.disposed&&visible&&!document.hidden&&!timer.paused&&!reduce.matches;
function supportCharge(){
 function strike(event,gain,power){return cascade.strike(event,gain,power,Math.min(tw,th),hold?.body)}
 let cfg,state,cascade,energy;
 function clear(){state=null;cascade?.clear();energy?.clear()}
 function configure(options){
  clear();
  cfg=profiles.electric&&options.charge.enabled?options.charge:null;
  energy=cfg?createResidualCharge(cfg):null;
  cascade=cfg?createCascade(cfg,energy,materials.metal):null
 }
 const X=a=>a.cx+a.x,Y=a=>a.cy+a.y;
 function step(list,dt){
  if(!cfg||!hold){state=null;return}
  const u=Math.min(tw,th);
  const loadResult=compression(list,hold,u,w,h,game,materials,cfg);
  if(!loadResult){state=null;return}
  if(state?.hold!==hold)state={hold,q:0,links:[]};
  if(!advanceCharge(state,loadResult,dt,cfg,energy))return;
  const {members,sx,sy}=loadResult;
  cascade.start(hold.body,members,Math.atan2(sy,sx));
  for(const o of members)energy.take(o);
  releaseHold();
  projectBlast(loadResult,u,cfg);
  state=null
 }
 function draw(){
  if(!cfg||!game)return;
  const q=state?.hold===hold&&state?.links.length?state.q:0;
  if(!q&&!cascade.pulses.size&&!energy.size)return;
  const u=Math.min(tw,th);
  g.save();g.lineCap='round';
  function stroke(alpha){
   g.globalAlpha=clamp(alpha*cfg.glowPercent/100);
   g.strokeStyle='#0085ff';g.lineWidth=.09*u;g.stroke();
   g.strokeStyle='#befaff';g.lineWidth=.035*u;g.stroke()
  }
  if(q){
   const lit=new Map(),arcs=[];
   function contactPoint(o,x,y){
    const P=pieces[o.id].projected,key=P&&anchor(P,x,y);
    if(!key)return;
    const point=locate(P,key);
    if(!lit.has(P))lit.set(P,[]);
    lit.get(P).push(point);
    return point
   }
   for(const {o,b,px,py} of state.links){
    const x=b?(X(o)+X(b))/2:px,y=b?(Y(o)+Y(b))/2:py;
    const A=contactPoint(o,x,y),B=b?contactPoint(b,x,y):[x,y];
    if(A&&B)arcs.push([A,B])
   }
   g.beginPath();
   for(const [P,points] of lit){
    const seen=new Set();
    surface(P,f=>f.forEach((j,i)=>{
     const k=f[(i+1)%4],id=Math.min(j,k)*8+Math.max(j,k);
     if(seen.has(id))return;
     seen.add(id);
     const [x,y]=P[j],[z,v]=P[k],dx=z-x,dy=v-y,L=Math.hypot(dx,dy);
     if(L<.01)return;
     let t=0,best=Infinity;
     for(const [a,b] of points){
      const s=clamp(((a-x)*dx+(b-y)*dy)/(L*L)),r=Math.hypot(x+s*dx-a,y+s*dy-b);
      if(r<best){best=r;t=s}
     }
     const reach=(q*2.35+.06)*u-best;
     if(reach<=0)return;
     const lo=clamp(t-reach/L),hi=clamp(t+reach/L);
     g.moveTo(x+lo*dx,y+lo*dy);g.lineTo(x+hi*dx,y+hi*dy)
    }))
   }
   stroke(.22+.78*q);
   g.beginPath();
   for(const [[x,y],[z,v]] of arcs){
    g.moveTo(x,y);
    for(let i=1;i<8;i++){
     const phase=i*9+Math.floor(game.age*16)*3,amp=u*(.035+.13*q)*Math.sin(Math.PI*i/8);
     g.lineTo(x+(z-x)*i/8+Math.sin(phase)*amp,y+(v-y)*i/8+Math.cos(phase*1.3)*amp)
    }
    g.lineTo(z,v)
   }
   stroke(.32+.68*q)
  }
  for(const [body,e] of energy.entries()){
   const p=pieces[body.id];
   if(!p?.motion||!p.projected||!p.opacity||!body.alive)continue;
   g.beginPath();
   surface(p.projected,f=>{
    g.moveTo(...p.projected[f[0]]);
    for(let i=1;i<4;i++)g.lineTo(...p.projected[f[i]]);
    g.closePath()
   });
   stroke(e.q*cfg.afterglowPercent/100*p.opacity*game.fade)
  }
  for(const [a,pulse] of cascade.pulses){
   const p=pieces[a.id],P=p?.projected;
   if(!P||!p.motion||!p.opacity||!a.alive)continue;
   const t=clamp((cascade.time-pulse.at)/cfg.pulseMs);
   const light=(1-t)**2*pulse.strength*p.opacity;
   g.beginPath();
   surface(P,f=>{
    g.moveTo(...P[f[0]]);
    for(let i=1;i<4;i++)g.lineTo(...P[f[i]]);
    g.closePath()
   });
   g.globalAlpha=clamp(.38*light*cfg.pulsePercent/100);
   g.fillStyle='#78deff';g.fill();
   stroke(light*cfg.pulsePercent/100);
   if(cfg.blastRays&&pulse.angle!==undefined){
    const sample=i=>.5+.5*Math.sin(i*2.39996+i*i*.137+a.id*17.71);
    const age=(cascade.time-pulse.at)/cfg.fanMs;
    for(let i=0;i<cfg.blastRays;i++){
     const delay=sample(i+7)*cfg.fanStaggerPercent/100;
     const s=(age-delay)/(1-delay);
     if(s<=0||s>=1)continue;
     const angle=pulse.angle+((i+.2+.6*sample(i))/cfg.blastRays-.5)*cfg.fanAngle*Math.PI/180;
     const dx=Math.cos(angle),dy=Math.sin(angle),size=u*cfg.fanReachPercent/100;
     const r=size*(.58+.62*sample(i+5))*(1-(1-s)**2);
     const turn=(sample(i+14)-.5)*u*.42*s*s;
     const x=pulse.x+r*dx-turn*dy,y=pulse.y+r*dy+turn*dx;
     const len=Math.min(r,u*cfg.fanTrailPercent/100*(.48+sample(i+11))*(1-s*s));
     const opacity=clamp(cfg.fanLightPercent/100*pulse.strength*(1-s)**.85*Math.min(1,s*9));
     g.globalAlpha=opacity;g.lineWidth=Math.max(.85,u*.037);
     g.strokeStyle=i%4?'#64d6ff':'#ffb564';
     g.beginPath();g.moveTo(x-dx*len,y-dy*len);g.quadraticCurveTo(x-dx*len*.45-dy*turn*.23,y-dy*len*.45+dx*turn*.23,x,y);g.stroke();
     g.fillStyle='#ebfbff';g.beginPath();g.arc(x,y,Math.max(.6,u*.025*(1-s)),0,Math.PI*2);g.fill()
    }
   }
   const b=pulse.b,Q=b&&pieces[b.id]?.projected;
   if(!Q||!b.alive||!cfg.arcPercent)continue;
   const ax=X(a),ay=Y(a),bx=X(b),by=Y(b);
   if(Math.hypot(ax-bx,ay-by)>u*cfg.reachPercent/100)continue;
   const A=anchor(P,bx,by),B=anchor(Q,ax,ay);
   if(!A||!B)continue;
   const [x,y]=locate(P,A),[z,v]=locate(Q,B);
   g.beginPath();g.moveTo(x,y);
   for(let i=1;i<7;i++){
    const phase=i*4.3+a.id+Math.floor(t*5),r=u*.105*(1-t)*Math.sin(Math.PI*i/7);
    g.lineTo(x+(z-x)*i/7+Math.sin(phase)*r,y+(v-y)*i/7+Math.cos(phase*1.7)*r)
   }
   g.lineTo(z,v);stroke(light*cfg.arcPercent/100)
  }
  g.restore()
 }
 return {configure,clear,step,draw,
  release(grip){
   if(state?.hold===grip&&state.q>0)energy.release(grip.body,state.q);
   state=null
  },
  residual(body){return energy?.read(body)??0},
  contact(event,gain,power){if(!game.release)return energy?.contact(event,gain,power,strike)},
  decay(ms,apart){energy?.advance(ms,apart)},
  advance(ms){if(!game)clear();else if(game.release)cascade?.clear();else cascade?.advance(ms*timer.rate,game.bodies,Math.min(tw,th),hold?.body)},get level(){return state?.q??0}}
}


const sides=[[0,1,2,3],[1,5,6,2],[4,0,3,7],[3,2,6,7],[4,5,1,0],[5,4,7,6]];
function surface(P,fn){
 for(const f of sides){
  const [a,b,,c]=f.map(i=>P[i]);
  if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))fn(f)
 }
}
function anchor(P,x,y){
 let best=Infinity,result;
 surface(P,f=>f.forEach((j,i)=>{
  const k=f[(i+1)%4],[u,v]=P[j],dx=P[k][0]-u,dy=P[k][1]-v;
  const t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)),q=(x-u-t*dx)**2+(y-v-t*dy)**2;
  if(q<best){result=[j,k,t];best=q}
 }));
 return result
}
function locate(P,key){
 const [j,k,t]=key;
 return P[j].map((v,i)=>v+(P[k][i]-v)*t)
}
function impactRenderer(initial){
 let cfg;
 function configure(options){
  const v=options.impacts;
  cfg={enabled:v.enabled,style:v.style,wallLight:v.obstacleIntensityPercent,wallLength:v.obstacleLengthPercent,arcLight:v.arcIntensityPercent,light:v.intensityPercent,length:v.lengthPercent,
   forks:v.branches,life:v.durationMs,reflection:v.reflectionPercent,dots:v.particles,rays:v.contactRays};
 }
 configure(initial);
function discharge(c,P,Q,A,B,u,t,mode,power,e){
 const obstacle=e.kind!=='pair',arcLight=obstacle?cfg.wallLight:cfg.arcLight;
 if(t>=1||(!cfg.light&&!arcLight)||!A||!B)return;
 const [x,y]=A,[X,Y]=B,L=Math.hypot(X-x,Y-y);
 let amp=cfg.light/100*power;const span=e.span*(obstacle?cfg.wallLength:cfg.length)/100;
 const edge=mode!=='arc';
 const noise=i=>Math.sin(i*12.23+e.seed)*.5+.5;
 c.save();c.lineJoin=c.lineCap='round';
 function stroke(path,w,color,alpha){
  c.globalAlpha=clamp(alpha*amp);c.lineWidth=w;c.strokeStyle=color;c.stroke(path)
 }
 function electric(path,v){
  stroke(path,u*.103,'#0074ff',v*.19);stroke(path,u*.047,'#008aff',v*.74);
  stroke(path,Math.max(1,u*.022),'#58dcff',v);stroke(path,Math.max(.65,u*.009),'#f4ffff',v)
 }
 function light(a,b,r,alpha){
  const f=c.createRadialGradient(a,b,0,a,b,r);
  f.addColorStop(0,'#fff');f.addColorStop(.14,'#a7faff');f.addColorStop(.4,'#16bfff99');f.addColorStop(1,'#026aff00');
  c.globalAlpha=clamp(alpha*amp);c.fillStyle=f;c.fillRect(a-r,b-r,2*r,2*r)
 }
 function illuminate(vertices,a,b){
  if(!vertices)return;
  surface(vertices,f=>{
   const shape=new Path2D();
   for(const i of f)shape.lineTo(...vertices[i]);shape.closePath();
   const near=c.isPointInPath(shape,a*d,b*d);
   c.save();c.clip(shape);light(a,b,u*.86,(1-t)**2*cfg.reflection/70*(near?1:.46));c.restore();
   if(!edge)return;
   for(let j=0;j<4;j++){
    let from=vertices[f[j]],to=vertices[f[(j+1)%4]];
    const gap=p=>Math.hypot(p[0]-a,p[1]-b)/u;
    if(gap(to)<gap(from))[from,to]=[to,from];
    const dist=gap(from),s=clamp((t+.12)*3.3-dist*.68);
    if(!s||dist>1.3)continue;
    const path=new Path2D();path.moveTo(...from);path.lineTo(...from.map((v,k)=>v+s*(to[k]-v)));
    electric(path,(1-t*t)*(1-dist*.49))
   }
  })
 }
 illuminate(P,x,y);illuminate(Q,X,Y);
 const fade=clamp(1-t*1.35),reach=clamp(1-L/(u*span*1.9));
 if(!reach)e.broken=true;
 if(obstacle&&arcLight){
  const base=amp; amp=arcLight/100*power;
  const extent=u*span*(.22+.9*Math.sqrt(t));
  c.save();c.beginPath();c.arc(X,Y,extent,0,Math.PI*2);c.clip();
  const rim=new Path2D(),r=game.button;
  if(e.kind==='button')rim.roundRect(r.cx-r.rx-r.corner-1,r.cy-r.ry-r.corner-1,(r.rx+r.corner+1)*2,(r.ry+r.corner+1)*2,r.corner+1);
  else rim.rect(1,1,w-2,h-2);
  electric(rim,fade);light(X,Y,u*.32,fade);c.restore();amp=base
 }
 if(!e.broken&&fade&&arcLight){
  const base=amp; amp=arcLight/100*power;
  const path=new Path2D(),dx=X-x,dy=Y-y,angle=Math.atan2(dy,dx),nx=-Math.sin(angle),ny=Math.cos(angle);
  path.moveTo(x,y);
  for(let i=1;i<=12;i++){
   const k=i/12,zig=(noise(i)-.5)*Math.sin(k*Math.PI)*u*span*.29;
   const a=x+k*dx+nx*zig,b=y+k*dy+ny*zig;path.lineTo(a,b);
   if(t+.09>k*.24&&i<12&&(cfg.forks===1?i===6:Math.floor(i*cfg.forks/11)>Math.floor((i-1)*cfg.forks/11))){
    const r=(i%2?1:-1)*u*span*(.19+.26*noise(i+9))*fade;
    path.lineTo(a+nx*r*.54-ny*r*.18,b+ny*r*.54+nx*r*.18);path.lineTo(a+nx*r,b+ny*r);path.moveTo(a,b)
   }
  }
  electric(path,fade*reach*1.65);light(x,y,.23*u,fade);light(X,Y,.23*u,fade);amp=base
 }
 if((mode==='fusion'||mode==='arcFusion')&&!e.broken){
  const k=clamp(1-t*2.35)*reach*(mode==='arcFusion'?.55*smooth(clamp((power-.68)/.32)):1);
  if(k){light(x,y,u*.65,k);const rays=new Path2D();
   for(let i=0;i<cfg.rays;i++){
    const a=i*Math.PI*2/cfg.rays+.23,r=u*(.24+.52*noise(i))*Math.sqrt(k);
    rays.moveTo(x,y);rays.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)
   }electric(rays,k)}
 }
 c.restore()
}
function shower(c,x,y,u,t,mode,power){
 if(mode==='arcFusion')power*=.55*smooth(clamp((power-.68)/.32));
 else if(mode!=='fusion'||power<=.48)return;
 if(t>=1||!cfg.light||!power)return;
 c.save();c.lineCap='round';
 const n=Math.round(cfg.dots*power);
 for(let i=0;i<n;i++){
  const a=i*2.39996+.4,r=u*(.22+1.6*(1-(1-t)**3))*(.62+.36*Math.sin(13*i+1));
  c.globalAlpha=clamp(cfg.light/80*(1-t*t));c.strokeStyle=i%3?'#49caff':'#ffb75c';
  c.lineWidth=Math.max(1,u*.026*(1-t));c.beginPath();
  for(const s of [.78+.18*t,1])c.lineTo(x+r*s*Math.cos(a),y+r*s*Math.sin(a)+u*t*t*.53);
  c.stroke()
 }
 c.restore()
}

// Only the three strongest new contacts in each frame are candidates.
let now=0,queue=[],active=[],locks=new Map(),session;
function clear(){now=0;queue=[];active=[];locks.clear()}
const respond=createContactResponse(e=>overload.contact(e,e.gain,e.power),enqueue);
function impact(a,b,x,y,nx,ny,speed,kind='pair'){
 if(!cfg.enabled||!timer.rate)return;
 if(session!==game){clear();session=game}
 respond(a,b,x,y,nx,ny,speed,kind,Math.min(tw,th),materials)
}
function enqueue(response){
 const {a,b,x,y,nx,ny,power,kind}=response;
 const key=a.id*128+(b?b.id:kind==='button'?120:nx<0?121:nx>0?122:ny<0?123:124);
 const old=locks.get(key);
 if(old)return;
 const prev=queue.findIndex(e=>e.key===key);
 if(prev>=0){
  if(power<=queue[prev].power)return;
  queue.splice(prev,1)
 }
 if(queue.length===3&&power<=queue[2].power)return;
 queue.push({gain:response.gain,span:response.length,life:cfg.life*response.duration,a,b,key,x,y,nx,ny,power,kind,at:now,seed:key+now*.026});
 queue.sort((p,q)=>q.power-p.power);queue.length=Math.min(3,queue.length)
}
function apart(e){
 const {a,b,nx,ny}=e,X=a.cx+a.x,Y=a.cy+a.y;
 if(b){
  const dx=b.cx+b.x-X,dy=b.cy+b.y-Y;
  for(const z of [a.edges,b.edges])for(let i=2;i<12;i+=4){
   const u=z[i],v=z[i+1];
   if(Math.abs(dx*u+dy*v)>radius(a.edges,u,v)+radius(b.edges,u,v)+1)return true
  }
  return false
 }
 if(e.kind==='button'){
  const r=game.button;
  return Math.hypot(Math.max(0,Math.abs(X-r.cx)-r.rx),Math.max(0,Math.abs(Y-r.cy)-r.ry))>r.reach+radius(a.edges,nx,ny)
 }
 return nx<0?X-a.hx>1:nx>0?X+a.hx<w-1:ny<0?Y-a.hy>1:Y+a.hy<h-1
}
function advance(dt){
 now+=dt;
 if(game)overload.decay(dt,apart);
 for(const [k,e] of locks)if(!game||apart(e))locks.delete(k)
}
function begin(){
 if(!game){clear();return}
 active=active.filter(e=>now-e.at<e.life||locks.get(e.key)===e);
 for(const e of queue){
  if(active.length>=6)break;
  locks.set(e.key,e);active.push(e)
 }
 queue.length=0
}
function sparks(){
 if(!active.length)return;
 const u=Math.min(tw,th),budget=Math.min(1,2.1/active.reduce((n,e)=>n+e.power*Math.max(1,e.gain),0));
 for(const e of active){
  const p=pieces[e.a.id],q=e.b&&pieces[e.b.id];
  if(!p.motion||!p.opacity||q&&(!q.motion||!q.opacity))continue;
  const P=p.projected,Q=q?.projected;
  if(!P||q&&!Q)continue;
  e.first??=anchor(P,e.x,e.y);
  if(Q)e.second??=anchor(Q,e.x,e.y);
  if(!e.first||Q&&!e.second)continue;
  const A=locate(P,e.first),B=Q?locate(Q,e.second):[e.x,e.y];
  e.A=A;e.B=B;
  const t=(now-e.at)/e.life,power=e.gain*e.power*budget*Math.min(p.opacity,q?.opacity??1);
  if(t>=1){
   if(cfg.arcLight&&locks.get(e.key)===e&&Math.hypot(A[0]-B[0],A[1]-B[1])<u*.28){
    g.save();g.fillStyle='#82dfff';g.globalAlpha=.22*power;g.beginPath();g.arc(...A,u*.07,0,Math.PI*2);g.fill();g.restore()
   }
   continue
  }
  discharge(g,P,Q,A,B,u,t,cfg.style,power,e);
  shower(g,e.x,e.y,u,t,cfg.style,clamp(power))
 }
}
return {clear,advance,begin,impact,sparks,configure(options){configure(options);clear()},get events(){return active}}
}


// The engine accepts an optional scene-local observer.
let materials=createMaterialModel(presets[0].electricity);
const overload=supportCharge();
const effects=impactRenderer(presets[0]);
const $=s=>root.querySelector(s),stage=$('main'),card=$('article'),canvas=$('canvas'),g=canvas.getContext('2d'),texture=document.createElement('canvas'),b=texture.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const options={gravityStrength:1,gravitySoftening:.15,gravityFalloff:1.6};
let paper,w,h,x,y,cw,ch,tw,th,d,pieces=[],order=[],ready=false,seen=false,visible=false;
function rect(el){const a=el.getBoundingClientRect(),r=card.getBoundingClientRect();return [a.left-r.left,a.top-r.top,a.width,a.height]}
function box(x,y,w,h,r,fill,stroke){
 b.beginPath();b.roundRect(x+.5,y+.5,w-1,h-1,r);b.fillStyle=fill;b.fill();b.lineWidth=1;b.strokeStyle=stroke;b.stroke()
}
function letters(el){
 const node=el.lastChild,range=document.createRange(),s=getComputedStyle(el),lines=[];
 b.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;b.textBaseline='alphabetic';
 const bounds=card.getBoundingClientRect();
 for(let i=0;i<node.length;i++){
  range.setStart(node,i);range.setEnd(node,i+1);const a=range.getBoundingClientRect();
  if(!a.width)continue;
  if(!lines.length||Math.abs(lines.at(-1).top-a.top)>2)lines.push({top:a.top,x:a.left-bounds.left,y:a.top+a.height/2-bounds.top,text:''});
  lines.at(-1).text+=node.data[i]
 }
 b.fillStyle=s.color;
 const m=b.measureText('Mg');
 for(const line of lines)b.fillText(line.text,line.x,line.y+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)*.5)
}
// Density is independent of the logical world. Only repaint retained surfaces here.
let requestedDpr=null, pendingDensity=false, lastSample=null;
const density=()=>requestedDpr??window.devicePixelRatio??1;
function allocate(){
 const plan=renderController?.measurePair(w,h,cw,ch,density());
 d=plan?.effectivePixelRatio??2;
 const W=Math.ceil(w*d),H=Math.ceil(h*d),T=Math.ceil(cw*d),U=Math.ceil(ch*d);
 if(canvas.width!==W)canvas.width=W;
 if(canvas.height!==H)canvas.height=H;
 if(texture.width!==T)texture.width=T;
 if(texture.height!==U)texture.height=U;
 b.setTransform(d,0,0,d,0,0);
 paintTexture();
 pendingDensity=false;
}
function sampleRendering(now){
 if(!renderController)return;
 const elapsed=lastSample===null?0:now-lastSample;
 lastSample=now;
 if(elapsed>0)renderController.sample(elapsed);
 renderController.setInteraction(!!hold);
 if(!hold && (pendingDensity||renderController.commitResolution('transition')))allocate()
}
function layout(){
 const r=stage.getBoundingClientRect(),a=card.getBoundingClientRect();
 w=stage.clientWidth;h=stage.clientHeight;x=a.left-r.left;y=a.top-r.top-stage.clientTop;cw=a.width;ch=a.height;
}
function build(){
 reset();layout();
 if(!w||!h||!cw||!ch){ready=false;return}
 allocate();initialisePieces();
}
// Keep the current topology and phase across a real CSS reflow.
function reflow(){
 const oldW=w,oldH=h,cols=Math.round(cw/tw),rows=pieces.length/cols;
 layout();allocate();
 tw=cw/cols;th=ch/rows;
 for(const p of pieces){
  p.sx=(p.i%cols)*tw;p.sy=Math.floor(p.i/cols)*th;
  p.cx=x+p.sx+tw/2;p.cy=y+p.sy+th/2;
 }
 prepareCracks(cols);
 if(game){
  const sx=w/oldW,sy=h/oldH;
  for(const a of game.bodies){
   a.cx*=sx;a.cy*=sy;a.x*=sx;a.y*=sy;
   rescaleVelocity(a,sx,sy);
   a.oldX=a.x;a.oldY=a.y
  }
  if(hold){hold.X*=sx;hold.Y*=sy;hold.vx=(hold.vx??0)*sx;hold.vy=(hold.vy??0)*sy}
  const [left,top,width,height]=rect($('a'));
  game.button=obstacle({cx:x+left+width/2,cy:y+top+height/2,width,height,corner:14,kind:'button'});
  bindGeometry();
  // Re-anchor the held world to the new cinematic pose without moving visible bodies.
  for(const a of game.bodies)a.reanchor=true;
  render();
  if(game.release){
   const back=game.release,t=back.time/back.duration;
   for(const a of game.bodies)if(a.alive){
    const route=itinerary(a);
    for(const point of route.path)point.until=t+(1-t)*point.until;
    back.routes[a.id]=route;
   }
  }
 }
 if(!game&&timer.running)render()
}
function paintTexture(){
 b.clearRect(0,0,cw,ch);
 const colors=getComputedStyle(root),c=k=>colors.getPropertyValue('--'+k).trim();
 paper=c('paper');box(0,0,cw,ch,17,getComputedStyle(card).backgroundColor,c('rim'));
 b.save();b.clip();b.strokeStyle=c('edge');b.lineWidth=5;b.strokeRect(0,-10,3/5,ch+20);b.restore();
 letters($('h1'));letters($('p'));
}
function initialisePieces(){
 const [cols,rows]=cw/ch<1.38?[7,7]:cw/ch>1.85?[10,6]:[9,6];
 tw=cw/cols;th=ch/rows;
 pieces=Array.from({length:cols*rows},(_,i)=>{
 const col=i%cols,row=Math.floor(i/cols),sx=col*tw,sy=row*th;
 const cx=x+sx+tw/2,cy=y+sy+th/2;
 return {i,sx,sy,cx,cy,px:cx,py:cy,u:0,delay:0}
 });scheduleFractures();prepareCracks(cols);prepareOrbit();ready=true;
}
function scheduleFractures(){
 const cols=Math.round(cw/tw),rows=pieces.length/cols;
 const pending=new Set(),done=new Set();
 const cost=pieces.map(()=>Math.random());
 const startRow=Math.floor(Math.random()*rows);
 pending.add(startRow*cols+cols-1);
 let time=0;
 while(pending.size){
  let next,best=-Infinity;
  for(const id of pending){
   const score=cost[id]+.45*Math.random()+.26*(id%cols)/(cols-1);
   if(score>best){best=score;next=id}
  }
  pending.delete(next);done.add(next);
  const piece=pieces[next];
  piece.delay=time;piece.roughness=Math.floor(Math.random()*5000);
  const col=next%cols;
  const add=id=>{if(id>=0&&id<pieces.length&&!done.has(id))pending.add(id)};
  if(col>0)add(next-1);
  if(col<cols-1)add(next+1);
  add(next-cols);add(next+cols);
  if(pending.size)time+=.65+.70*Math.random()
 }
 for(const p of pieces)p.delay=.58*(p.delay/time);
}

function paint(p){
 const {motion:u,i,sx,sy,px,py}=p;

 const angle=p.spin,ax=Math.sin(angle*.85)*.52,ay=Math.sin(angle)*.6+p.yaw,az=angle*.28+(p.roll||0);
 const a=Math.cos(ax),s=Math.sin(ax),b=Math.cos(ay),t=Math.sin(ay),c=Math.cos(az),q=Math.sin(az);
 const closing=brake||timer.elapsed>=returnAt;
 const seal=closing?smooth(clamp(u/.035)):1;
 const size=1;
 const depth=Math.min(tw,th)*smooth(clamp(u*4));
 const points=vertices.map(([X,Y,Z])=>{
 const xx=(X*tw*b+Z*depth*t)*size/2,yy=(Y*th*a+(X*tw*t-Z*depth*b)*s)*size/2;
 return [px+xx*c-yy*q,py+xx*q+yy*c]
 });
 const mx=Math.abs(points[0][0]-px),my=Math.abs(points[0][1]-py);
 const hw=Math.max(mx,...points.map(v=>Math.abs(v[0]-px))),hh=Math.max(my,...points.map(v=>Math.abs(v[1]-py)));
 p.px=Math.max(hw,Math.min(w-hw,px));p.py=Math.max(hh,Math.min(h-hh,py));
 for(const v of points){v[0]+=p.px-px;v[1]+=p.py-py}
 p.projected=points;
 faces.forEach(([j,k,l],face)=>{
 const [x0,y0]=points[j],ux=points[k][0]-x0,uy=points[k][1]-y0,vx=points[l][0]-x0,vy=points[l][1]-y0;
 if(ux*vy-uy*vx<.08)return;
 g.save();g.globalAlpha=p.opacity;g.transform(ux,uy,vx,vy,x0,y0);
 if(!face){g.fillStyle=paper;g.globalAlpha=p.opacity*clamp(u*10);g.fillRect(0,0,1,1);g.globalAlpha=p.opacity;g.drawImage(texture,sx*d,sy*d,tw*d,th*d,0,0,1,1)}
 else{
 g.globalAlpha*=seal;
 const warm=cubeRole(i)==='orange';
 g.fillStyle=warm?['','#bd5221','#db7137','#943e20','#ffb76f','#e27639'][face]:['','#267aa8','#4b9ccd','#235279','#91d8fc','#3693c8'][face];g.fillRect(0,0,1,1);
 }
 g.globalAlpha=p.opacity*seal*clamp(u*4)*.72;g.fillStyle='#fffc';g.fillRect(0,0,1,.022);g.fillRect(0,0,.022,1);g.fillStyle='#131b2938';g.fillRect(.98,0,.02,1);g.fillRect(0,.98,1,.02);g.restore()
 })
}
// Cache a connected network once per layout. Time only reveals its paths.
function prepareCracks(cols){
 const unit=Math.min(tw,th);
 for(const p of pieces){
  p.lines=[];p.upstream=null;p.bridge=null;p.arrival=.074;
  p.hub=[p.sx+tw*(.27+.46*random(p.roughness+4)),p.sy+th*(.26+.48*random(p.roughness+6))]
 }
 for(const p of pieces){
  let seed=p.roughness+43;
  const rand=()=>random(seed++);
  const col=p.i%cols;
  const neighbors=[pieces[p.i-cols],pieces[p.i+cols],col&&pieces[p.i-1],col<cols-1&&pieces[p.i+1]];
  const parent=neighbors.filter(q=>q&&q.delay<p.delay).sort((a,b)=>b.delay-a.delay)[0];
  const horizontal=!parent||parent.sy===p.sy;
  const side=!parent||parent.i>p.i?1:0;
  const offset=.22+rand()*.56;
  const inlet=horizontal?[p.sx+side*tw,p.sy+offset*th]:[p.sx+offset*tw,p.sy+side*th];
  function path(owner,A,B,from,to,kind,width){
   const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;
   const amp=Math.min(unit*.10,len*.15)*(kind===2 ? .37:1);
   const count=kind===1?4:7;
   const points=[A];
   let arc=0;
   for(let j=1;j<count;j++){
    const t=j/count;
    arc=arc*.48+(rand()-.5)*amp*1.65;
    points.push([A[0]+t*dx-arc*dy/len,A[1]+t*dy+arc*dx/len])
   }
   points.push(B);owner.lines.push({points,from,to,kind,width});return points
  }
  // The upstream segment reaches exactly the same point as the next crack.
  if(parent){
   const lead=Math.min(.17,(p.delay-parent.delay)/.42);
   p.upstream=parent;
   path(parent,parent.hub,inlet,lead*.46,lead,0,.8+rand()*.35);p.bridge=parent.lines.at(-1)
  }
  const main=path(p,inlet,p.hub,0,.075,0,1.05+.28*rand());
  p.trunk=p.lines.at(-1);
  const end=[p.sx+tw*(.09+.82*rand()),p.sy+th*(.09+.82*rand())];
  path(p,main[4],end,.048,.155,1,.6);
  if(rand()<.43)path(p,p.hub,[p.sx+tw*rand(),p.sy+th*rand()],.08,.19,1,.5);
  // Open the joint on either side of the impact, with irregular lengths.
  for(const sign of [-1,1]){
   const stop=offset+sign*(sign<0?offset:1-offset)*(.54+.46*rand());
   const target=horizontal?[inlet[0],p.sy+stop*th]:[p.sx+stop*tw,inlet[1]];
   path(p,inlet,target,.11+.035*rand(),.22+.055*rand(),2,.85+.3*rand())
  }
 }
 prepareLightning();
}
// Discharges travel along connected branches ahead of the slower physical split.
// All timings use the animation clock so that pause freezes the exact light pattern.
function prepareLightning(){
 for(const p of pieces.slice().sort((a,b)=>a.delay-b.delay)){
  const parent=p.upstream;
  const r=random(p.roughness+103);
  const splitStart=9000*p.delay;
  p.flashAt=splitStart+115+90*r;
  if(parent){
   const start=Math.max(parent.flashAt+18,p.flashAt-68);
   const length=19+13*r;
   p.bridge.flashAt=start;
   p.bridge.run=length;
   p.flashAt=start+length
  }
  // The arc lands on the shared inlet. Only then can the two lips open.
  p.impact=p.trunk.points[0];
  const response=155+70*random(p.roughness+91);
  for(const seam of p.lines)if(seam.kind===2){
   const jitter=(seam.from-.11)*750;
   seam.from=(p.flashAt+response+jitter-splitStart)/3780;
   seam.to=seam.from+.114+.025*r
  }
  p.trunk.flashAt=p.flashAt;p.trunk.run=13+10*r;
  for(const line of p.lines)if(line.kind===1){
   line.flashAt=p.flashAt+(line.points[0]===p.hub?p.trunk.run:p.trunk.run*.6);
   line.run=17+random(p.roughness+line.points[1][0])*22
  }
  // Keep the secondary pulse local, never brighten the entire card.
  for(const line of [p.trunk,p.bridge,...p.lines.filter(l=>l.kind===1)]){
   if(line)line.echo=r>.35?115+62*r:0
  }
 }
}
function drawArc(line,dark){
 const age=timer.elapsed-line.flashAt;
 if(age<0||age>380)return;
 const tail=age-line.run;
 const primary=clamp(age/9)*(1-smooth(clamp(tail/145)));
 const echoAge=age-line.echo;
 const echo=line.echo ? .64*clamp(echoAge/12)*(1-smooth(clamp((echoAge-9)/130))):0;
 const intensity=Math.max(primary,echo)*(line.kind===1 ? .7:1);
 if(intensity<.015)return;
 const points=line.points,limit=clamp(age/line.run)*(points.length-1);
 g.beginPath();g.moveTo(...points[0]);
 for(let i=1;i<=Math.ceil(limit);i++){
  const a=points[i-1],b=points[i],t=Math.min(1,limit-i+1);
  g.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
 }
 const width=line.width;
 function stroke(size,alpha,color){
  g.lineWidth=size*width;g.globalAlpha=intensity*alpha;g.strokeStyle=color;g.stroke()
 }
 stroke(7,.09,dark?'#1f88ff':'#2474fc');
 stroke(3.6,.24,'#1177ff');
 stroke(1.65,.96,dark?'#2eafff':'#0355dc');
 stroke(.82,1,dark?'#c3f5ff':'#60d4ff')
}
function impactLight(p,dark){
 const age=timer.elapsed-p.flashAt;
 if(age<0||age>=335)return;
 const [cx,cy]=p.impact;
 const strength=clamp(age/13)*(1-smooth(clamp((age-60)/275)));
 const radius=2+5*strength;
 const bloom=g.createRadialGradient(cx,cy,0,cx,cy,radius);
 bloom.addColorStop(0,dark?'#e1fbff':'#004cd7');
 bloom.addColorStop(.28,dark?'#299cffac':'#188fff99');
 bloom.addColorStop(1,'#297bff00');
 g.save();g.fillStyle=bloom;g.globalAlpha=strength;
 g.fillRect(cx-radius,cy-radius,radius*2,radius*2);g.restore()
}
function fissure(p){
 const u=p.u;
 if(u>=.37||p.motion>.1)return;
 const dark=root.classList.contains('dark');
 g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
 const showArcs=profiles.current.impacts.enabled&&!brake&&timer.elapsed<orbit.start;
 if(showArcs)impactLight(p,dark);
 for(const line of p.lines){
  const {points,from,to,kind,width}=line;
  if(kind!==2){
   if(showArcs)drawArc(line,dark);
   continue
  }
  if(u<=from)continue;
  const fade=(1-smooth(clamp((u- .25)/.12)))*(1-smooth(clamp(p.motion/.1)));
  if(!fade)continue;
  const limit=clamp((u-from)/(to-from))*(points.length-1);
  g.beginPath();g.moveTo(...points[0]);
  for(let i=1;i<=Math.ceil(limit);i++){
   const a=points[i-1],b=points[i],t=Math.min(1,limit-i+1);
   g.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
  }
  const open=smooth(clamp((u-.135)/.135));
  const strength=(brake||timer.elapsed>=returnAt?smooth(clamp((u-.17)/.15)):1)*fade*clamp((u-from)/Math.min(.029,to-from));
  g.lineWidth=width*(.6+1.55*open);
  g.globalAlpha=strength*.9;
  g.strokeStyle=dark?'#090b11':'#5c3223';g.stroke();
  {
   g.save();g.translate(.48,.65);g.lineWidth=.85;
   g.strokeStyle=dark?'#ff963e':'#fff';
   g.globalAlpha=strength*.88;g.stroke();g.restore()
  }
 }
 g.restore()
}
// The orbit reuses five absorbed fragments without changing their source rectangles.
const orbit={start:9000,duration:4000,count:5};
const returnAt=orbit.start+orbit.duration;
function prepareOrbit(){
 const ranked=pieces.slice().sort((a,b)=>b.delay-a.delay);
 ranked[0].slot=-1;
 const blue=ranked.slice(1).filter(p=>cubeRole(p.i)==='blue');
 const orange=ranked.slice(1).filter(p=>cubeRole(p.i)==='orange');
 for(let i=0;i<orbit.count;i++){
  const group=i===1||i===3?blue:orange;
  group.shift().slot=i
 }
}
function orbitPose(p,t){
 const turn=Math.PI*2;
 const angle=turn*t;
 if(p.slot===-1){
  // Ease into and out of a full axial rotation.
  const ramp=.13;
  p.yaw=turn*(t<ramp?t*t/(2*ramp):t>1-ramp?1-ramp-(1-t)**2/(2*ramp):t-ramp/2)/(1-ramp);
  p.z=0;
  return
 }
 const a=angle+turn*p.slot/orbit.count-.4;
 const open=smooth(clamp(t/.21))*smooth(clamp((1-t)/.21));
 const radius=Math.min(tw*2.48,cw*.375);
 const rise=Math.min(th*1.52,ch*.265);
 const dx=radius*Math.cos(a),dy=rise*Math.sin(a);
 p.px+=open*(dx*.974-dy*.225);
 p.py+=open*(dy*.974+dx*.225);
 p.z=open*Math.sin(a)-1.2*(1-open);
 p.spin+=.72*Math.sin(a)*open;
 p.yaw=angle*(p.slot%2?-1:1);
 p.opacity=smooth(clamp((open-.23)/.65))
}
function render(){
 if(lostSurfaces.size)return;
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 for(const p of pieces){
 const {i,cx,cy,u}=p;
 const lift=clamp((u-.26)/.34),flight=smooth(clamp((u-.54)/.46));
 const gap=lift*lift*(1-flight);p.motion=.14*gap+flight;
 const [,rx,ry,r]=explosion(i%25,flight*.82,1,13+Math.floor(i/25));
 const travel=flightDistance(flight,options);
 const stretch=1+.22*flight*(1-flight)*4;
 const length=Math.min(tw,th),energy=.76+.54*random(i+31);
 const dx=cx-(x+cw/2),dy=cy-(y+ch/2);
 const bend=.95*flight,cos=Math.cos(bend),sin=Math.sin(bend);
 const burstX=length*energy*(gap*.19+rx*.94);
 const burstY=length*energy*(gap*(.14*dy/ch+.085*(random(i+15)-.5))+ry*1.12);
 p.px=x+cw/2+(1-travel)*stretch*(dx*cos-dy*sin+burstX);
 p.py=y+ch/2+(1-travel)*stretch*(dx*sin+dy*cos+burstY);
 p.opacity=p.delay===.58?1:1-smooth(clamp((travel-.80)/.20));
 p.spin=(r+.085*gap)*(i%2?1:-1);p.z=.46*energy*p.motion+Math.sin(flight*Math.PI)*.52-.65*travel;
 p.roll=0;p.yaw=0;
 if(!brake&&timer.elapsed>orbit.start&&timer.elapsed<returnAt&&p.slot!==undefined)orbitPose(p,(timer.elapsed-orbit.start)/orbit.duration);
 if(game)displace(p)
 }
 order=pieces.slice().sort((a,b)=>hold?.index===a.i?1:hold?.index===b.i?-1:a.z-b.z);
 g.save();g.beginPath();
 for(const p of pieces)if(!p.motion)g.rect(x+p.sx,y+p.sy,tw,th);
 g.clip();g.drawImage(texture,x,y,texture.width/d,texture.height/d);g.restore();
 g.save();g.beginPath();g.roundRect(x,y,cw,ch,17);g.clip();pieces.forEach(fissure);g.restore();
 effects?.begin();
 for(const p of order)if(p.motion&&p.opacity>0){paint(p)}
 effects?.sparks();overload.draw();
 stage.classList.add('active')
}
function reset(){
 lastSample=null;if(!timer.disposed)renderController?.resetMeasurements();
 effects?.clear();overload.clear();
 frames.park();timer.reset();releaseHold();gesture.sample=null;game=null;brake=null;stage.classList.remove('active');
 if(g){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height)}
}
const speed=$('#speed');
const {idleDelay}=settings;
let game=null,brake=null,hold=null;
let lastAmount=0;
function phase(){
 if(!timer.running)return 'idle';
 if(game)return game.release?'restore':'play';
 if(brake)return timer.elapsed<brake.turn?'brake':'return';
 return timer.elapsed<9000?'out':timer.elapsed<returnAt?'orbit':'return'
}
function startGame(now){
 const [left,top,width,height]=rect($('a'));
 game={dwell:new Float32Array(pieces.length**2),button:obstacle({cx:x+left+width/2,cy:y+top+height/2,width,height,corner:14,kind:'button'}),fade:0,active:[],last:now,age:0,release:null,bodies:pieces.map(p=>({
  id:p.i,drive:0,spin:p.spin,yaw:p.yaw,z:p.z,motion:p.motion,edges:new Float64Array(12),roll:0,turn:0,cx:p.px,cy:p.py,x:0,y:0,vx:0,vy:0,angle:0,omega:0,lift:0,
  alive:p.opacity>=settings.minOpacity&&p.motion>0,
  visible:p.opacity>=settings.minOpacity,seed:p.i*golden
 }))};
 bindGeometry()
}
function bindGeometry(){
 game.bounds=createBoundaries({width:w,height:h,tileWidth:tw,tileHeight:th,
  obstacles:[game.button],heldBody:()=>hold?.body,isReleasing:()=>!!game.release,impact:effects?.impact});
 game.contacts=createContacts({game,width:tw,height:th,heldBody:()=>hold?.body,
  impact:effects?.impact,walls:game.bounds.walls,preferVertical:game.bounds.preferVertical});
}
function displace(p){
 const a=game.bodies[p.i];
 if(a.reanchor){
  a.x+=a.cx-p.px;a.y+=a.cy-p.py;
  a.cx=p.px;a.cy=p.py;a.oldX=a.x;a.oldY=a.y;a.reanchor=false;
 }
 if(!a.visible){p.opacity*=1-smooth(game.fade);return}
 if(!a.lift)return;
 p.px=a.cx+a.x;p.py=a.cy+a.y;p.spin+=a.angle;p.roll=a.roll;
 p.motion=Math.max(p.motion,.27*a.lift);
 p.opacity+=(1-p.opacity)*a.lift;
 p.z=physicalDepth(a,tw)
}
const gesture={
 sample:null,
 get hold(){return hold}, set hold(value){hold=value}
};
const world={
 timer,settings,orbit,startGame,
 get pieces(){return pieces},get order(){return order},
 get tw(){return tw},get th(){return th},
 get game(){return game},
 get brake(){return brake},set brake(value){brake=value}
};
const pointer=bindPointer({
 stage,window,listen,
 enabled:()=>enabled()&&timer.running&&timer.rate>0,
 input:(intent,capture)=>interact(gesture,world,intent,capture),
 leave:()=>{gesture.sample=null},
 end:(id,launch)=>{if(id===undefined||hold?.id===id)releaseHold(launch)}
});
function releaseHold(throwing=false){
 const now=performance.now();
 const id=releaseGrip(gesture,throwing,now,Math.min(tw,th),grip=>overload.release(grip));
 if(id===undefined)return;
 pointer.release(id);
 if(game)game.last=now
}
// Contact islands share one integration clock while a grip drives them.
function islandRoot(a){
 while(a.parent!==a.id){a.parent=game.bodies[a.parent].parent;a=game.bodies[a.parent]}
 return a
}
function groups(list,step){
 const unit=Math.min(tw,th),n=game.bodies.length;
 for(const a of list){
  a.parent=a.id;a.count=1;a.grabbed=a.driven=hold?.body===a;
  a.drive=a.driven?1:a.drive*Math.exp(-step*18);
  if(!a.hx)game.contacts.prepareBody(a)
 }
 for(let i=0;i<list.length;i++){
  const a=list[i];
  for(let j=i+1;j<list.length;j++){
   const b=list[j],k=a.id*n+b.id,dx=a.cx+a.x-b.cx-b.x,dy=a.cy+a.y-b.cy-b.y;
   if(Math.abs(dx)>a.hx+b.hx+.2*unit||Math.abs(dy)>a.hy+b.hy+.2*unit){
    game.dwell[k]=0;continue
   }
   const dist=Math.hypot(dx,dy),proximity=clamp((1.12-dist/unit)/.5);
   const time=game.dwell[k]=Math.max(0,game.dwell[k]+step*(proximity-2*(1-proximity)));
   if(Math.abs(a.layer-b.layer)>contact.depth&&time<contact.grace&&!a.grabbed&&!b.grabbed)continue;
   if(dist>unit*.14+radius(a.edges,dx,dy)/(dist||1)+radius(b.edges,dx,dy)/(dist||1))continue;
   const A=islandRoot(a),B=islandRoot(b);
   if(A!==B){B.parent=A.id;A.count+=B.count;A.driven=A.driven||B.driven}
  }
 }
 for(const a of list){
  const island=islandRoot(a);
  if(island.driven)a.drive=1;
  a.clock=timer.rate+(1-timer.rate)*a.drive
 }
}
function solve(step){
 const list=game.active;list.length=0;
 let edge=false;
 for(const a of game.bodies)if(a.alive)list.push(a);
 groups(list,step);
 const boostEnabled=profiles.electric;
 let active=0;
 for(const a of list){
  const dt=step*a.clock;
  a.oldX=a.x;a.oldY=a.y;
  integrateMotion(a,dt,game.age,Math.min(tw,th),settings,hold,w,h,boostEnabled);
  game.contacts.prepareBody(a);edge=game.bounds.walls(a)||edge;
  if(a.lift>.03)list[active++]=a
 }
 list.length=active;
 game.contacts.contactsStep(list,step,edge,4);overload.step(list,step)
}
// Plan once per release, in coordinates relative to the stored pose.
function itinerary(a){
 const c=game.button,x=c.cx-a.cx,y=c.cy-a.cy;
 const pad=Math.hypot(tw,th,Math.min(tw,th))*.5;
 const W=c.rx+16+pad,H=c.ry+16+pad;
 const start={x:a.x,y:a.y},end={x:0,y:0,vx:0,vy:0,spin:0};
 const slot=pieces[a.id].slot;
 if(!brake&&slot!==undefined&&timer.elapsed>orbit.start&&timer.elapsed<returnAt){
  const at=t=>{const p={slot,px:0,py:0,spin:0};orbitPose(p,(t-orbit.start)/orbit.duration);return p};
  const u=at(timer.elapsed),v=at(timer.elapsed+1);
  end.vx=(v.px-u.px)*1000;end.vy=(v.py-u.py)*1000;end.spin=(v.spin-u.spin)*1000
 }
 return game.bounds.route(a,game.button,end)
}
function restore(){
 let length=0;
 const routes=game.bodies.map(a=>{
  if(!a.alive)return null;
  const route=itinerary(a);length=Math.max(length,route.length);
  const factor=(a.clock||timer.rate)/Math.max(timer.rate,settings.restoreFloor);
  a.vx*=factor;a.vy*=factor;a.turn*=factor;a.omega*=factor;
  a.roll=Math.atan2(Math.sin(a.roll),Math.cos(a.roll));
  return route
 });
 const duration=settings.minReturn+(settings.maxReturn-settings.minReturn)*(1-Math.exp(-length/(Math.min(tw,th)*6)));
 game.dwell.fill(0);game.release={routes,duration,time:0,fade:game.fade}
}
// Re-evaluate the Hermite segment after each impulse, keeping position and velocity.
function guide(a,key,velocity,dest,finalSpeed,remaining,dt){
 const t=clamp(dt/Math.max(remaining,1e-8)),s=1-t,delta=dest-a[key],v=a[velocity];
 a[key]+=delta*smooth(t)+dt*s*(s*v-t*finalSpeed);
 a[velocity]=6*s*t*delta/Math.max(remaining,1e-8)+s*(1-3*t)*v+t*(3*t-2)*finalSpeed
}
function restoreStep(ms,scale){
 const back=game.release,D=back.duration,t=back.time/D,next=(back.time+ms)/D;
 const dt=ms/1000,left=(D-back.time)/1000,blend=timer.rate/scale;
 const list=game.active;list.length=0;
 back.strength=1-smooth(clamp((next-.24)/.54));
 for(const a of game.bodies)if(a.alive){
  const r=back.routes[a.id];a.oldX=a.x;a.oldY=a.y;a.clock=1;
  while(r.path[r.index].until<=t&&r.index<r.path.length-1)r.index++;
  const p=r.path[r.index],time=Math.max(p===r.end?0:.24,(p.until-t)*D/1000),k=p===r.end?blend:1000/D;
  guide(a,'x','vx',p.x,p.vx*k,time,dt);guide(a,'y','vy',p.y,p.vy*k,time,dt);
  guide(a,'angle','omega',0,r.end.spin*blend,left,dt);guide(a,'roll','turn',0,0,left,dt);
  a.lift=r.lift*(1-smooth(next));game.contacts.prepareBody(a);
  a.shield=r.inside?1-smooth(clamp((next-.65)/.3)):1;
  game.bounds.walls(a);list.push(a)
 }
 if(back.strength>0)game.contacts.contactsStep(list,dt,false,3);
 back.time+=ms;
 game.fade=back.fade*clamp((D-back.time)/180)
}
function updateGame(now,dt){
 if(!hold&&!game.release&&now-game.last>=idleDelay){
  restore()
 }
 if(!game.release){
  game.fade=clamp(game.fade+dt/140);
  advancePlay(game,dt,timer.rate,contact.hz,solve);
  return
 }
 const back=game.release,scale=Math.max(timer.rate,settings.restoreFloor);
 if(advanceReturn(back,dt,scale,contact.hz,restoreStep)){
  overload.clear();game=null;timer.resumeAfterGame(!brake&&timer.elapsed>orbit.start&&timer.elapsed<returnAt);gesture.sample=null
 }
}
function advance(now){
 const dt=timer.step(now,!!game);
 if(!dt)return;
 overload.advance(dt);
 effects?.advance(dt*Math.max(.55,timer.rate));
 if(game)updateGame(now,dt)
}
speed.oninput=()=>{
 if(timer.running&&enabled())advance(performance.now());
 timer.setRate(speed.valueAsNumber/100);sync();
 const label=timer.rate?speed.value+' %':'Arrêt';
 $('output').textContent=label;speed.setAttribute('aria-valuetext',label);
 if(timer.running&&enabled()){frames.park();tick(timer.previous)}
};
const frames=createFrameLoop(tick,()=>timer.running&&enabled());
function tick(now){
 advance(now);
 let amount;
 if(brake){
  const {origin,duration,peak,turn}=brake;
  if(timer.elapsed<turn){
   const t=1-(turn-timer.elapsed)/duration;
   amount=(origin+duration*(t-t*t/2))/9000
  }else{
   const t=clamp((timer.elapsed-turn)/(1250+peak*.52));
   if(t>=1){reset();return}
   amount=peak/9000*(1-smooth(t))
  }
 }else{
  if(timer.elapsed>=returnAt+5500){reset();return}
  amount=timer.elapsed<9000?clamp(timer.elapsed/9000):1-clamp((timer.elapsed-returnAt)/5500)
 }
 lastAmount=amount;
 for(const p of pieces)p.u=clamp((amount-p.delay)/.42);
 try{sampleRendering(now);render();count++;if(timer.rate)frames.wake()}catch{reset();ready=false}
}
function play(){
 if(timer.disposed||!ready||reduce.matches||document.hidden)return;
 if(pendingDensity&&!hold)allocate();
 lastAmount=0;timer.start(performance.now());sync()
}
function sync(){
 if(timer.disposed)return;
 if(!enabled()||!timer.rate||timer.paused){
  lastSample=null;renderController?.resetMeasurements();
 }
 const delay=timer.sync(performance.now(),enabled());
 if(game)game.last+=delay;
 if(!enabled()||!timer.rate){frames.park();releaseHold()}
 else if(timer.running)frames.wake()
}
listen(reduce,'change',reset);
listen(document,'visibilitychange',sync);
// A GPU restart can invalidate both surfaces. Keep the simulation parked until
// the last surface is back, then repaint the current pose without advancing it.
function loseSurface(event){
 lostSurfaces.add(event.target);
 stage.classList.remove('active');
 sync();
}
function restoreSurface(event){
 if(!lostSurfaces.delete(event.target)||lostSurfaces.size||timer.disposed)return;
 try{
  if(ready){
   b.setTransform(d,0,0,d,0,0);
   paintTexture();
   if(timer.running)render();
  }
  sync();
 }catch{reset();ready=false}
}
for(const surface of [canvas,texture]){
 listen(surface,'contextlost',loseSurface);
 listen(surface,'contextrestored',restoreSurface);
}
function resized(){
 if(timer.disposed||!stage.clientWidth||!stage.clientHeight)return;
 const box=card.getBoundingClientRect();
 if(!box.width||!box.height)return;
 try{
  if(!ready){if(!w||!h||!cw||!ch){build();if(visible&&autoplay&&!timer.running)play()}return}
  if(stage.clientWidth!==w||stage.clientHeight!==h||box.width!==cw||box.height!==ch){
   if(timer.running)reflow();else build()
  }else if(renderController&&requestedDpr===null){
   if(hold)pendingDensity=true;
   else {allocate();if(timer.running)render()}
  }
 }catch{reset();ready=false}
}
const resize=new ResizeObserver(resized);
listen(window,'resize',resized);
const visibility=new IntersectionObserver(([entry])=>{
 if(timer.disposed)return;
 visible=entry.isIntersecting&&entry.intersectionRatio>=.12;
 if(visible&&!seen){seen=true;if(autoplay&&!timer.running)play()}
 sync()
},{threshold:[0,.12]});
async function init(){
 root.classList.toggle('dark',dark??matchMedia('(prefers-color-scheme: dark)').matches);
 await Promise.all([document.fonts.load('16px Plex'),document.fonts.load('600 16px Inter'),document.fonts.ready]);
 if(timer.disposed)return;
 build();resize.observe(stage);resize.observe(card);visibility.observe(stage)
}
const profile=$('#profile'),tuningPanel=$('#tuning');
const labels=['Intensité des effets','Intensité de l’arc','Longueur de l’arc','Intensité · obstacles','Longueur · obstacles','Branches','Durée','Reflets','Particules','Rayons des chocs'];
const roles={button:'Bouton',orange:'Cubes orange',blue:'Cubes bleus',left:'Paroi gauche',right:'Paroi droite',top:'Plafond',bottom:'Sol'};
const materialNames={insulator:'Isolant',stone:'Pierre',steel:'Acier',neutral:'Référence',alloy:'Alliage',copper:'Cuivre'};
const roleInput=$('#role'),materialInput=$('#material');
for(const [key,name] of Object.entries(roles))roleInput.add(new Option(name,key));
function showMaterials(open){
 $('#visual').hidden=open;$('#materials').hidden=!open;
 $('#visualTab').setAttribute('aria-pressed',String(!open));
 $('#materialTab').setAttribute('aria-pressed',String(open))
}
$('#visualTab').onclick=()=>showMaterials(false);
$('#materialTab').onclick=()=>showMaterials(true);
const chargeLabels=['Charge à pleine pression','Poussée requise','Décharge','Force de projection','Lumière','Durée résiduelle','Charge au lâcher','Transfert entre cubes','Conservation · paroi','Conservation · bouton','Seuil électrique','Lueur résiduelle',
 'Seuil de frappe','Énergie du choc','Force de projection','Nombre de relais','Portée en tailles de cube','Délai entre relais','Énergie transmise','Seuil de relais','Temps de repos','Durée lumineuse','Éclat des faces','Arcs entre cubes','Éclats par éventail','Ouverture','Portée','Longueur des éclats','Décalage des départs','Luminosité','Durée de l’éventail'];
function setCharge(k,v){
 const o=current();configure({...o,charge:{...o.charge,[k]:v}})
}
$('#chargeEnabled').onchange=e=>setCharge('enabled',e.target.checked);
Object.entries(chargeRanges).forEach(([k,[min,max]],i)=>{
 const l=document.createElement('label'),input=document.createElement('input');
 input.type='range';input.min=min;input.max=max;input.id=k;
 l.append(chargeLabels[i],document.createElement('span'),input);$(i<5?'#chargePanel':i<12?'#residualPanel':i<24?'#cascadePanel':'#fanPanel').append(l);
 input.oninput=()=>setCharge(k,input.valueAsNumber)
});
function refreshMaterials(){
 const c=profiles.current.charge;
 $('#chargeEnabled').checked=c.enabled;
 for(const k of Object.keys(chargeRanges)){
  const input=$('#'+k);input.value=c[k];
  input.parentElement.querySelector('span').textContent=c[k]+(k.endsWith('Ms')?' ms':k==='fanAngle'?'°':['chainLimit','blastRays'].includes(k)?'':' %')
 }
 const {electricity:e,impacts}=profiles.current,role=roleInput.value,key=e.bindings[role];
 $('#conduct').checked=e.enabled;
 materialInput.replaceChildren(...Object.keys(e.materials).map(k=>new Option(materialNames[k]??k,k)));
 materialInput.value=key;
 for(const id of ['coefficient','lengthResponse','durationResponse']){
  const input=$('#'+id);
  input.value=id==='coefficient'?e.materials[key]:e[id];
  input.parentElement.querySelector('span').textContent=input.value+' %'
 }
 $('#linked').textContent='Réglage partagé · '+Object.keys(roles).filter(r=>e.bindings[r]===key).map(r=>roles[r]).join(', ');
 const test=c=>Math.round(electricalResponse(e,c,role).gain*100)+' %';
 $('#sample').textContent=!impacts.enabled?'Effets désactivés':!e.enabled?'Réponse uniforme à 100 %':'Intensité relative au contact · orange '+test('orange')+' · bleu '+test('blue')
}
roleInput.onchange=refreshMaterials;
function applyMaterial(change){
 const o=current();configure({...o,electricity:{...o.electricity,...change}})
}
$('#conduct').onchange=e=>applyMaterial({enabled:e.target.checked});
materialInput.onchange=()=>applyMaterial({bindings:{...current().electricity.bindings,[roleInput.value]:materialInput.value}});
$('#coefficient').oninput=e=>applyMaterial({materials:{...current().electricity.materials,[materialInput.value]:e.target.valueAsNumber}});
for(const id of ['lengthResponse','durationResponse'])$('#'+id).oninput=e=>applyMaterial({[id]:e.target.valueAsNumber});
function configure(input){applyOptions(profiles.save(input))}
function applyOptions(options){
 materials=createMaterialModel(options.electricity);
 effects.configure(options);overload.configure(options);
 speed.value=options.speedPercent;
 speed.oninput();
 refresh()
}
function current(){return createSceneOptions({...profiles.current,speedPercent:speed.valueAsNumber})}
function refresh(){refreshMaterials();
 const {impacts:v}=profiles.current;
 $('#enabled').checked=v.enabled;
 $('#look').value=v.style;
 for(const name of Object.keys(ranges)){
  const input=$('#'+name);
  input.value=v[name];input.disabled=!v.enabled||name==='particles'&&['arc','arcEdges'].includes(v.style);
  input.parentElement.querySelector('span').textContent=v[name]+(name.endsWith('Percent')?' %':name==='durationMs'?' ms':'')
 }
}
function edit(name,value){
 const opts=current();configure({...opts,impacts:{...opts.impacts,[name]:value}})
}
Object.entries(ranges).forEach(([name,[min,max]],i)=>{
 const l=document.createElement('label'),v=document.createElement('input');
 v.type='range';v.id=name;v.min=min;v.max=max;
 l.append(labels[i],document.createElement('span'),v);$('#params').append(l);
 v.oninput=()=>edit(name,v.valueAsNumber)
});
$('#enabled').onchange=e=>edit('enabled',e.target.checked);
$('#look').onchange=e=>edit('style',e.target.value);
profile.onchange=()=>applyOptions(profiles.select(profile.selectedIndex,speed.valueAsNumber));
$('#settings').onclick=()=>{tuningPanel.hidden=!tuningPanel.hidden;$('#settings').setAttribute('aria-expanded',String(!tuningPanel.hidden))};
$('#close').onclick=()=>{$('#settings').click();$('#settings').focus()};
listen(root,'keydown',e=>{if(e.key==='Escape'&&!tuningPanel.hidden)$('#close').click()});
$('#defaults').onclick=()=>configure(profiles.defaults);
$('#export').onclick=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(current(),null,2)],{type:'application/json'}));
 link.href=url;link.download='PhiMotion-impacts.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
};
const initial=presets[0];
configure({...initial,speedPercent:speedPercent??initial.speedPercent,
 electricity:{...initial.electricity,enabled:electric},
 impacts:{...initial.impacts,enabled:electric}});
$('#six').onclick=()=>{
 if(!ready||reduce.matches)return;
 reset();play();frames.park();timer.seek(10600);tick(timer.previous)
};
$('#replay').onclick=()=>{reset();play()};
const initialized=init().catch(()=>{reset();ready=false});
return {
 initialized,
 getRendering(){
  if(timer.disposed||!ready)return null;
  return {...renderController?.getSnapshot(),effectivePixelRatio:d,width:canvas.width,height:canvas.height,
   textureWidth:texture.width,textureHeight:texture.height,estimatedBytes:4*(canvas.width*canvas.height+texture.width*texture.height)}
 },
 setPixelRatio(value){
  if(timer.disposed)return;
  if(!renderController)throw new Error('renderController required');
  if(value!==null&&(!Number.isFinite(value)||value<=0))throw new RangeError('density');
  requestedDpr=value;
  if(!ready||hold){pendingDensity=true;return}
  allocate();if(timer.running)render()
 },
 snapshot:()=>({frames:count,phase:phase(),elapsed:timer.elapsed,rate:timer.rate,ready,held:!!hold,
  electric:profiles.electric,dark:root.classList.contains('dark'),
  state:timer.disposed?'disposed':reduce.matches?'reduced':!ready?'loading':!timer.running?'idle':timer.paused||!timer.rate?'paused':!enabled()?'suspended':'running'}),
 play(){if(timer.disposed||!ready)return;reset();play();sync()},
 pause(value){if(timer.disposed||!timer.running)return;timer.pause(value);sync()},
 restore(){
  if(timer.disposed||!timer.running)return;
  timer.pause(false);releaseHold();if(game&&!game.release)restore();overload.clear();
  const fraction=lastAmount;
  brake=null;timer.seek(returnAt+(1-clamp(fraction))*5500);sync()
 },
 setRate(percent){if(!timer.disposed&&Number.isFinite(percent)){speed.value=percent;speed.oninput();sync()}},
 setDark(value){
  if(timer.disposed)return;
  root.classList.toggle('dark',value);
  if(!ready)return;
  paintTexture();if(timer.running)render()
 },
 setElectric(value){
  if(timer.disposed)return;
  const cfg=current();
  configure({...cfg,impacts:{...cfg.impacts,enabled:value},electricity:{...cfg.electricity,enabled:value}})
 },
 destroy(){
  if(timer.disposed)return;
  timer.dispose();events.abort();resize.disconnect();visibility.disconnect();reset();frames.dispose();renderController?.dispose();
  for(const node of root.querySelectorAll('button,input,select'))node.onclick=node.oninput=node.onchange=null;
  ready=false;pieces=[];order=[];canvas.width=texture.width=0
 }
}
}
if(typeof document!=='undefined'&&document.body?.hasAttribute('data-contact-demo'))mountScene(document.body);
