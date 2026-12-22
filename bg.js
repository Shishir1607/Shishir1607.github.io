'use strict';
/* The page background: drifting nodes that link up, reach for the cursor and ripple on click. */
{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const x=cv.getContext('2d'),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,nodes=[],ripples=[],mx=-999,my=-999,acc,hot,last=0;
const colours=()=>{const s=getComputedStyle(root);acc=s.getPropertyValue('--acc').trim();hot=s.getPropertyValue('--hot').trim()};
function size(){const d=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);
  const n=Math.min(90,Math.round(W*H/15000));while(nodes.length<n)nodes.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*26,vy:(Math.random()-.5)*26,r:1.2+Math.random()*1.8,h:Math.random()<.12});nodes.length=n;draw(0)}
const link=(a,b,c,d,alpha,col,w=1)=>{x.globalAlpha=alpha;x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
const spot=(a,b,r,alpha,col)=>{x.globalAlpha=alpha;x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
function draw(dt){
  x.clearRect(0,0,W,H);
  for(const r of ripples){r.t+=dt;x.globalAlpha=Math.max(0,.5-r.t*.5);x.strokeStyle=acc;x.lineWidth=2;x.beginPath();x.arc(r.x,r.y,r.t*340,0,7);x.stroke()}
  ripples=ripples.filter(r=>r.t<1);
  for(const p of nodes){
    const dx=mx-p.x,dy=my-p.y,d=Math.hypot(dx,dy)||1;
    if(d<200&&d>40){p.vx+=dx/d*40*dt;p.vy+=dy/d*40*dt}
    for(const r of ripples){const ex=p.x-r.x,ey=p.y-r.y,e=Math.hypot(ex,ey)||1;if(Math.abs(e-r.t*340)<26){p.vx+=ex/e*520*dt;p.vy+=ey/e*520*dt}}
    const v=Math.hypot(p.vx,p.vy);if(v>22){const k=Math.pow(.25,dt);p.vx*=k;p.vy*=k}
    p.x=(p.x+p.vx*dt+W)%W;p.y=(p.y+p.vy*dt+H)%H;
  }
  for(let i=0;i<nodes.length;i++){const a=nodes[i];
    for(let j=i+1;j<nodes.length;j++){const b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130)link(a.x,a.y,b.x,b.y,(1-d/130)*.28,acc)}
    const m=Math.hypot(a.x-mx,a.y-my);if(m<200)link(a.x,a.y,mx,my,(1-m/200)*.65,a.h?hot:acc,1.3);
    spot(a.x,a.y,a.r+(m<200?(1-m/200)*2:0),a.h?.8:.5,a.h?hot:acc)}
  x.globalAlpha=1;
}
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;if(!calm&&!document.hidden&&root.dataset.paused!=='true')draw(dt);requestAnimationFrame(frame)}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
addEventListener('pointerdown',e=>{if(!calm)ripples.push({x:e.clientX,y:e.clientY,t:0})},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mx=my=-999});
root.addEventListener('pointerleave',()=>mx=my=-999);
addEventListener('resize',size);
new MutationObserver(()=>{colours();draw(0)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
colours();size();requestAnimationFrame(frame);
}
