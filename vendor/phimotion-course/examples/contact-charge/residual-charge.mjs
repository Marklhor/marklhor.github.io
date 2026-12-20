// SPDX-License-Identifier: MPL-2.0
// Stored charge is scene-local. A distinct impact may amplify an existing charge.
export function createResidualCharge(options){
 const levels=new Map(),contacts=new Map();
 const read=body=>levels.get(body)?.q??0;
 function store(body,q,life=options.residualMs){
  if(life>0&&q>0)levels.set(body,{q:Math.min(1,q),life});
  else levels.delete(body)
 }
 function release(body,q){
  store(body,q*options.releasePercent/100)
 }
 function take(body){
  const q=read(body);
  levels.delete(body);
  return q
 }
 function contact(event,gain,power,onStrike){
  const {a,b,kind,nx,ny}=event;
  if(!levels.size||power<=0||power*100<options.contactPercent)return;
  const key=b?[Math.min(a.id,b.id),Math.max(a.id,b.id)].join(':'):
   [a.id,kind,kind==='button'?'rim':nx+','+ny].join(':');
  if(contacts.has(key))return;
  const qa=read(a),qb=read(b);
  if(!qa&&!qb)return;
  contacts.set(key,{a,b,kind,nx,ny});
  if(!b){
   const ratio=(kind==='button'?options.buttonPercent:options.wallPercent)/100;
   store(a,qa*ratio,levels.get(a).life);
   return
  }
  if(!gain)return;
  if(onStrike?.(event,gain,power))return true;
  if(!options.transferPercent)return;
  const [from,to]=qa>qb?[a,b]:[b,a];
  const delta=Math.abs(qa-qb)*Math.min(.5,options.transferPercent*gain/100);
  if(!delta)return;
  const source=levels.get(from),target=levels.get(to);
  const next=read(to)+delta;
  const life=((target?.life??0)*read(to)+source.life*delta)/next;
  store(from,source.q-delta,source.life);
  store(to,next,life)
 }
 function advance(ms,apart){
  for(const [key,event] of contacts)if(apart(event))contacts.delete(key);
  for(const [body,e] of levels){
   if(ms>=e.life){levels.delete(body);continue}
   e.q*=1-ms/e.life;e.life-=ms
  }
 }
 return {read,store,boost(body,q){if(levels.has(body))store(body,q,levels.get(body).life)},release,take,contact,advance,entries:()=>levels.entries(),get size(){return levels.size},
  clear(){levels.clear();contacts.clear()}}
}
