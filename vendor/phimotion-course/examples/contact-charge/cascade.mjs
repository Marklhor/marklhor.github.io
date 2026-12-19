// SPDX-License-Identifier: MPL-2.0
// One bounded path per discharge. Physics owns movement and collision resolution.
export function createCascade(cfg,energy,metal){
 const pulses=new Map(),cooling=new Map();
 let time=0,front=null;
 const x=a=>a.cx+a.x,y=a=>a.cy+a.y;
 function clear(){time=0;front=null;pulses.clear();cooling.clear()}
 function flash(a,b,strength,angle){
  pulses.set(a,{at:time,b,strength,angle,x:x(a),y:y(a)});
  cooling.set(a,time+cfg.cooldownMs);
 }
 function launch(a,b,dx,dy,strength,unit){
  energy.take(a);
  flash(a,b,strength,Math.atan2(dy,dx));
  const impulse=unit*cfg.kickPercent*.06*strength;
  a.vx+=dx*impulse;a.vy+=dy*impulse;
 }
 function start(a,group=[a],angle){
  for(const body of group)flash(body,null,1,body===a?angle:undefined);
  front=cfg.chainLimit?{source:a,seen:new Set(group),left:cfg.chainLimit,power:1,due:time+cfg.delayMs}:null
 }
 function strike(event,gain,power,unit,held){
  if(!cfg.strikePercent||power*100<cfg.strikeThresholdPercent||!gain)return false;
  const {a,b,nx,ny}=event;
  const target=energy.read(a)>=energy.read(b)?a:b;
  if(target===held||cooling.has(target)||front||!energy.read(target))return false;
  const next=energy.read(target)+power*cfg.strikePercent/100*gain;
  if(next<1){energy.boost(target,next);return false}
  const sign=target===a?-1:1;
  start(target);
  launch(target,target===a?b:a,nx*sign,ny*sign,1,unit);
  return true
 }
 function advance(ms,list,unit,held){
  time+=ms;
  for(const [a,p] of pulses)if(time-p.at>=Math.max(cfg.pulseMs,cfg.fanMs))pulses.delete(a);
  for(const [a,t] of cooling)if(time>=t)cooling.delete(a);
  if(!front||time<front.due)return;
  const {source,seen,power,left}=front;
  front=null;
  if(!source.alive||!cfg.propagationPercent||!metal(source))return;
  let best=null,score=0;
  for(const a of list){
   if(!a.alive||a===held||seen.has(a)||cooling.has(a)||!metal(a))continue;
   const dx=x(a)-x(source),dy=y(a)-y(source),distance=Math.hypot(dx,dy);
   if(!distance||distance>unit*cfg.reachPercent/100)continue;
   const transmission=Math.min(1,Math.sqrt(metal(a)*metal(source))/100);
   const strength=power*cfg.propagationPercent/100*transmission;
   const potential=strength+energy.read(a);
   const rank=potential/(1+distance/unit);
   if(rank>score){best={a,dx,dy,distance,strength,potential};score=rank}
  }
  if(!best||best.potential*100<cfg.relayPercent)return;
  const {a,dx,dy,distance,potential}=best;
  const strength=Math.min(power,potential);
  launch(a,source,dx/distance,dy/distance,strength,unit);
  seen.add(a);
  if(left>1)front={source:a,seen,left:left-1,power:strength,due:time+cfg.delayMs}
 }
 return {start,strike,advance,clear,pulses,get time(){return time}}
}
