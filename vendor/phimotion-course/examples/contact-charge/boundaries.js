// SPDX-License-Identifier: MPL-2.0
import { smooth } from "../../src/math.js";
import { contact, radius } from "./contacts.js";

function bounded(value,min,max){
 if(!Number.isFinite(value)||value<min||value>max)throw new RangeError("Invalid obstacle geometry or response");
 return value
}

// Coordinates in CSS pixels. A circle is a square with fully rounded corners.
export function obstacle({cx,cy,width,height,corner=0,margin=2,bounce=.18,kind="obstacle"}){
 if(!(width>0&&height>0&&[cx,cy,width,height].every(Number.isFinite)))throw new RangeError("Invalid obstacle bounds");
 bounded(corner,0,Math.min(width,height)/2);
 const clearance=corner+bounded(margin,0,Math.max(width,height));
 return Object.freeze({cx,cy,rx:width/2-corner,ry:height/2-corner,corner,clearance,
  reach:clearance+2,bounce:bounded(bounce,0,1),kind})
}

export function createBoundaries({width:w,height:h,tileWidth:tw,tileHeight:th,
 obstacles=[],padding={},bounce=contact.wall,heldBody=()=>null,isReleasing=()=>false,impact}){
 if(![w,h,tw,th].every(n=>Number.isFinite(n)&&n>0))throw new RangeError("Invalid scene bounds");
 bounded(bounce,0,1);
 const shapes=obstacles.slice();
 const insets={left:0,right:0,top:0,bottom:0,...padding};
 for(const side of ['left','right','top','bottom'])bounded(insets[side],0,Math.max(w,h));
 if(insets.left+insets.right>=w||insets.top+insets.bottom>=h)throw new RangeError("Empty scene");
function preferVertical(a,b,unit,overlap,dx){
 return shapes.some(button=>
  overlap>.17*unit&&Math.abs(dx)<.65*unit&&
    Math.max(a.cx+a.x,b.cx+b.x)<button.cx-button.rx&&
    Math.abs(a.cy+a.y-button.cy)<button.ry+2*unit&&
    button.cx-button.rx-button.corner-insets.left<2*(a.hx+b.hx))
}
function walls(a){
 const X=a.cx+a.x,Y=a.cy+a.y,held=heldBody()===a;
 const l=insets.left+a.hx,r=w-insets.right-a.hx,t=insets.top+a.hy,b=h-insets.bottom-a.hy;
 let edge=false;
 const rolling=1-Math.exp(-a.clock*7/contact.hz);
 if(X<l||X>r){
  a.turn+=rolling*((X<l?1:-1)*a.vy/a.hx-a.turn);
  edge=true;a.x=Math.max(l,Math.min(r,X))-a.cx;
  if((X<l?a.vx:-a.vx)<0){
   impact?.(a,null,X<l?insets.left:w-insets.right,Y,X<l?-1:1,0,Math.abs(a.vx),'wall');
   a.vx*=held?0:-bounce
  }
 }
 if(Y<t||Y>b){
  a.turn+=rolling*((Y<t?-1:1)*a.vx/a.hy-a.turn);
  edge=true;a.y=Math.max(t,Math.min(b,Y))-a.cy;
  if((Y<t?a.vy:-a.vy)<0){
   impact?.(a,null,X,Y<t?insets.top:h-insets.bottom,0,Y<t?-1:1,Math.abs(a.vy),'wall');
   a.vy*=held?0:-bounce
  }
 }
 for(const shape of shapes){
  if(resolveShape(a,shape,held,rolling,l,r,t,b,isReleasing()))edge=true
 }
 return edge
}
function resolveShape(a,button,held,rolling,l,r,t,b,releasing){
 const dx=a.cx+a.x-button.cx,dy=a.cy+a.y-button.cy;
 const qx=Math.abs(dx)-button.rx,qy=Math.abs(dy)-button.ry;
 if(qx>button.reach+a.hx||qy>button.reach+a.hy)return false;
 const m=Math.hypot(Math.max(0,qx),Math.max(0,qy));
 const nx=(dx<0?-1:1)*(m?Math.max(0,qx)/m:Number(qx>qy));
 const ny=(dy<0?-1:1)*(m?Math.max(0,qy)/m:Number(qx<=qy));
 const penetration=button.clearance+radius(a.edges,nx,ny)-m-Math.min(0,Math.max(qx,qy));
 if(penetration<=0||releasing&&!a.shield)return false;
 const push=releasing?penetration*a.shield:Math.min(Math.min(tw,th)*.085,penetration)*smooth(a.lift);
 a.x=Math.max(l,Math.min(r,a.cx+a.x+nx*push))-a.cx;
 a.y=Math.max(t,Math.min(b,a.cy+a.y+ny*push))-a.cy;
 const impulse=Math.min(0,a.vx*nx+a.vy*ny)*(held?1:(1+button.bounce))*(releasing?a.shield:1);
 if(impulse<0)impact?.(a,null,button.cx+Math.max(-button.rx,Math.min(button.rx,dx))+nx*button.corner,button.cy+Math.max(-button.ry,Math.min(button.ry,dy))+ny*button.corner,-nx,-ny,-impulse,button.kind);
 a.vx-=nx*impulse;a.vy-=ny*impulse;
 a.turn+=rolling*((nx*a.vy-ny*a.vx)/radius(a.edges,nx,ny)-a.turn);
 if(nx<0&&l>button.cx-button.rx-button.clearance-a.hx&&a.cx+a.x<=l+.1)
  a.y=Math.max(t,Math.min(b,a.cy+a.y+Math.sign(dy||1)*push*.65))-a.cy;
 return true
}
// Plan a return around a single padded obstacle without changing the target pose.
function route(a,c,end){
 const x=c.cx-a.cx,y=c.cy-a.cy;
 const pad=Math.hypot(tw,th,Math.min(tw,th))*.5;
 const W=c.rx+c.clearance+pad,H=c.ry+c.clearance+pad;
 const start={x:a.x,y:a.y};
 const dist=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
 // Separating axes of the segment and the padded rectangle.
 function clear(u,v){
  const dx=v.x-u.x,dy=v.y-u.y;
  return Math.abs(u.x+v.x-2*x)>=2*W+Math.abs(dx)-.01||
   Math.abs(u.y+v.y-2*y)>=2*H+Math.abs(dy)-.01||
   Math.abs((x-u.x)*dy-(y-u.y)*dx)>=W*Math.abs(dy)+H*Math.abs(dx)-.01
 }
 const outside=p=>Math.max(Math.abs(p.x-x)-W,Math.abs(p.y-y)-H)>=0;
 const corners=[];
 for(const X of [x-W,x+W])for(const Y of [y-H,y+H]){
  if(a.cx+X>=pad+insets.left&&a.cx+X<=w-pad-insets.right&&a.cy+Y>=pad+insets.top&&a.cy+Y<=h-pad-insets.bottom)corners.push({x:X,y:Y})
 }
 let path=[end],length=dist(start,end);
 if(!clear(start,end)&&length>pad){
  let best=Infinity;
  const visible=(u,v)=>outside(u)?clear(u,v):((v.x-x)*(u.x-x)>=0&&(v.y-y)*(u.y-y)>=0);
  for(const p of corners)if(visible(start,p))for(const q of corners){
   if(!visible(end,q)||(p!==q&&!clear(p,q)))continue;
   const cost=dist(start,p)+dist(p,q)+dist(q,end);
   if(cost<best){best=length=cost;path=p===q?[p,end]:[p,q,end]}
  }
 }
 let last=start,total=0;
 for(let i=0;i<path.length;i++){
  const p=path[i],next=path[i+1];
  total+=dist(last,p);p.until=next?total/length:1;
  if(next){
   const f=.65*length/(dist(last,next)||1);
   p.vx=(next.x-last.x)*f;p.vy=(next.y-last.y)*f
  }
  last=p
 }
 return {path,index:0,end,length,inside:!outside(end),lift:a.lift}
}
return {walls,preferVertical,route}
}
