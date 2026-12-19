// SPDX-License-Identifier: MPL-2.0
import { clamp, smooth } from "../../src/math.js";

// Projected-box contacts. Each silhouette is the sum of three projected half-edges.
export const contact=Object.freeze({
 enabled:true,heldMass:2.8,restitution:.65,heldRestitution:.76,
 wall:.50,friction:.16,slop:.010,depth:.58,grace:.22,iterations:10,hz:120
});
export function radius(e,x,y){
 return Math.abs(e[0]*x+e[1]*y)+Math.abs(e[4]*x+e[5]*y)+Math.abs(e[8]*x+e[9]*y)
}
// Position of the supporting edge or corner along the contact tangent.
function lever(e,x,y){
 let arm=0;
 for(let k=0;k<12;k+=4){
  const dot=e[k]*x+e[k+1]*y;
  if(Math.abs(dot)>.0001)arm+=Math.sign(dot)*(e[k+1]*x-e[k]*y)
 }
 return arm
}
export function physicalDepth(a,tw){
 return a.z+a.lift*(.42+.20*Math.sin(a.seed+a.angle*.45)+.20*Math.tanh(Math.hypot(a.x,a.y)/tw))
}

// One solver per game. Only the scene knows about controls, obstacles and effects.
export function createContacts({
 game, width:tw, height:th, heldBody=()=>null, impact,
 walls=()=>false, preferVertical=()=>false, options=contact
}){
 const contact=options;
 const sorted=[];
 function prepareBody(a){
  const r=a.spin+a.angle,ax=Math.sin(r*.85)*.52,ay=Math.sin(r)*.6+a.yaw,az=.28*r+a.roll;
  const c=Math.cos(az),s=Math.sin(az),u=Math.sin(ax),v=Math.cos(ay),t=Math.sin(ay);
  const depth=Math.min(tw,th)*smooth(clamp(4*Math.max(a.motion,.27*a.lift)));
  const e=a.edges;
  function edge(j,x,y){
   const X=(x*c-y*s)*.5,Y=(x*s+y*c)*.5,L=Math.hypot(X,Y);
   e[j]=X;e[j+1]=Y;e[j+2]=L>.001?-Y/L:0;e[j+3]=L>.001?X/L:0
  }
  edge(0,tw*v,tw*t*u);edge(4,0,th*Math.cos(ax));edge(8,depth*t,-depth*v*u);
  a.hx=radius(e,1,0);a.hy=radius(e,0,1);
  a.inv=heldBody()===a?1/contact.heldMass:1;
  a.inertia=12*a.inv/(tw*tw+th*th+depth*depth);
  a.layer=physicalDepth(a,tw);
 }
 function collide(a,b,step){
  const held=heldBody()===a||heldBody()===b;
  const across=!held&&Math.abs(a.layer-b.layer)>contact.depth;
  const separation=(game.release?.strength??1)*(across?smooth(clamp((game.dwell[a.id*game.bodies.length+b.id]-contact.grace)/.20)):1);
  if(!separation)return;
  const dx=b.cx+b.x-a.cx-a.x,dy=b.cy+b.y-a.cy-a.y;
  const sx=step?b.x-b.oldX-a.x+a.oldX:0,sy=step?b.y-b.oldY-a.y+a.oldY:0;
  if(Math.abs(dx)>a.hx+b.hx+Math.abs(sx)||Math.abs(dy)>a.hy+b.hy+Math.abs(sy))return;
  let enter=-Infinity,exit=1,ex=0,ey=0,nx=0,ny=0,overlap=Infinity;
  // Swept separating axes for translation, orientation refreshed every substep.
  for(let k=0;k<6;k++){
   const e=k<3?a.edges:b.edges,j=(k%3)*4;
   const x=e[j+2],y=e[j+3];if(!x&&!y)continue;
   const dist=dx*x+dy*y,travel=sx*x+sy*y;
   const size=radius(a.edges,x,y)+radius(b.edges,x,y);
   const gap=size-Math.abs(dist);
   if(gap<overlap){overlap=gap;nx=dist<0?-x:x;ny=dist<0?-y:y}
   if(Math.abs(travel)<1e-8){if(gap<0)return;continue}
   const mid=1-dist/travel,span=size/Math.abs(travel);
   if(mid-span>enter){enter=mid-span;ex=travel>0?-x:x;ey=travel>0?-y:y}
   exit=Math.min(exit,mid+span);if(exit<Math.max(enter,0))return
  }
  const swept=step&&enter>=0&&enter<=1;
  if(swept){nx=ex;ny=ey}
  else if(overlap<0)return;
  const unit=Math.min(tw,th),sum=a.inv+b.inv;
  if(!swept&&preferVertical(a,b,unit,overlap,dx)){
   nx=0;ny=dy<0?-1:1;
   overlap=a.hy+b.hy-Math.abs(dy)
  }
  const rest=swept?step*(1-enter):0;
  const offset=(dy-sy*(swept?1-enter:0))*nx-(dx-sx*(swept?1-enter:0))*ny;
  const armA=.5*(lever(a.edges,nx,ny)+offset-lever(b.edges,nx,ny)),armB=armA-offset;
  const va=b.vx-a.vx,vb=b.vy-a.vy;
  const vn=va*nx+vb*ny+(a.turn+.28*a.omega)*armA-(b.turn+.28*b.omega)*armB;
  if(vn<0){
   const bounce=(held?contact.heldRestitution:contact.restitution)*separation*smooth(clamp(-vn/(unit*3)));
   const J=-separation*(1+bounce)*vn/(sum+armA*armA*a.inertia+armB*armB*b.inertia);
   const ra=radius(a.edges,nx,ny),rb=radius(b.edges,nx,ny);
   impact?.(a,b,a.cx+a.x+nx*ra-ny*armA,a.cy+a.y+ny*ra+nx*armA,nx,ny,J);
   const tangent=vb*nx-va*ny-(a.turn+.28*a.omega)*ra-(b.turn+.28*b.omega)*rb;
   const F=Math.max(-contact.friction*J,Math.min(contact.friction*J,-tangent/(sum+ra*ra*a.inertia+rb*rb*b.inertia)));
   const ix=nx*J-ny*F,iy=ny*J+nx*F;
   a.vx-=ix*a.inv;a.vy-=iy*a.inv;b.vx+=ix*b.inv;b.vy+=iy*b.inv;
   a.turn+=(armA*J-ra*F)*a.inertia;b.turn-=(armB*J+rb*F)*b.inertia;
   if(rest){
    const ta=rest*a.clock,tb=rest*b.clock;
    a.x-=ix*a.inv*ta;a.y-=iy*a.inv*ta;b.x+=ix*b.inv*tb;b.y+=iy*b.inv*tb
   }
  }
  if(!swept&&overlap>unit*contact.slop){
   const correction=separation*Math.min(unit*.055,(overlap-unit*contact.slop)*.58)*Math.min(a.lift,b.lift)/sum;
   a.x-=nx*correction*a.inv;a.y-=ny*correction*a.inv;
   b.x+=nx*correction*b.inv;b.y+=ny*correction*b.inv;
   return overlap/unit
  }
 }
 function leftOrder(a,b){return a.cx+a.x-a.hx-b.cx-b.x+b.hx}
 function contactsStep(list,step,edge,limit){
  if(!contact.enabled||list.length<2)return;
  const dense=list.length>18;
  if(dense){
   sorted.length=list.length;
   for(let i=0;i<list.length;i++)sorted[i]=list[i]
  }
  for(let pass=0;pass<limit;pass++){
   let peak=0,count=0;
   const sweep=dense&&pass>0;
   if(sweep)sorted.sort(leftOrder);
   const items=sweep?sorted:list;
   for(let i=0;i<items.length;i++){
    for(let j=i+1;j<items.length;j++){
     const u=items[i],v=items[j];
     if(sweep&&v.cx+v.x-v.hx>u.cx+u.x+u.hx)break;
     const a=u.id<v.id?u:v,b=u.id<v.id?v:u;
     if(pass&&(Math.abs(a.cx+a.x-b.cx-b.x)>a.hx+b.hx||Math.abs(a.cy+a.y-b.cy-b.y)>a.hy+b.hy))continue;
     const overlap=collide(a,b,pass?0:step);
     if(overlap){count++;peak=Math.max(peak,overlap)}
    }
   }
   for(const a of list)edge=walls(a)||edge;
   if(pass&&peak<contact.slop+.004)break;
   if(game.release)continue;
   if(edge&&peak>.095)limit=contact.iterations;
   else if(count>=4||peak>.08)limit=Math.max(limit,count>=8?8:6)
  }
 }
 return {prepareBody,contactsStep}
}
