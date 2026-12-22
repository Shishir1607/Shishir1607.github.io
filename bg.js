'use strict';
/* The page background: a quiet circuit board. Traces are routed in from both sides from a few chips,
   slow pulses run along them, and the middle of the screen is left clear for reading. */
{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const x=cv.getContext('2d'),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=0,H=0,acc,chips=[],mx=-999,my=-999,clock=4,last=0;
const colours=()=>{acc=getComputedStyle(root).getPropertyValue('--acc').trim()};
// side, height on screen, pin count, how far the bend goes (down is positive), relative reach
const PLAN=[[1,.17,6,70,1],[-1,.42,5,-60,.8],[1,.60,7,-50,.75],[-1,.77,6,64,1.1],[1,.88,4,-44,1.2]];
function build(){
  const gap=11,small=W<700;
  chips=PLAN.map(([side,at,n,dy,reach],c)=>{
    const top=H*at,edge=small?-13:-24,cw=small?22:46,out=edge+cw+7,run=Math.min(W*.12,170)*reach;
    const traces=Array.from({length:n},(_,i)=>{
      const y=top+i*gap,skew=i*gap*.41*Math.sign(dy),a=out+run*.45-skew,b=a+Math.abs(dy),end=b+run*(.35+.65*Math.abs(Math.sin(i*2.3+c)));
      const pts=[[out,y],[a,y],[b,y+dy],[end,y+dy]].map(([px,py])=>[side<0?px:W-px,py]);
      let len=0;for(let k=1;k<pts.length;k++)len+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);
      return{pts,len}});
    return{side,edge,cw,top:top-9,h:(n-1)*gap+18,n,gap,traces,reach:out+run*2}});
}
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);build();draw()}
const path=pts=>{x.beginPath();x.moveTo(...pts[0]);for(let k=1;k<pts.length;k++)x.lineTo(...pts[k])};
function draw(){
  x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';x.strokeStyle=x.fillStyle=acc;
  const dim=W<700?.5:1;
  chips.forEach((c,j)=>{
    const near=(c.side<0?mx<c.reach:mx>W-c.reach)&&my>c.top-60&&my<c.top+c.h+60?1.8:1,left=c.side<0?c.edge:W-c.edge-c.cw;
    x.lineWidth=1.2;x.globalAlpha=.48*dim*near;x.beginPath();x.roundRect(left,c.top,c.cw,c.h,5);x.stroke();
        for(let i=0;i<c.n;i++){const y=c.top+9+i*c.gap;x.fillRect(c.side<0?left+c.cw:left-7,y-2,7,4);x.fillRect(c.side<0?left-6:left+c.cw,y-2,6,4)}
        c.traces.forEach((t,i)=>{
      x.lineWidth=1.2;x.globalAlpha=.28*dim*near;path(t.pts);x.stroke();
      const end=t.pts[t.pts.length-1];x.globalAlpha=.55*dim*near;x.beginPath();x.arc(end[0]-c.side*4,end[1],3.5,0,7);x.stroke();
      if((i+j)%2)return;                       // only some traces carry a pulse
      const u=(clock*70+i*97+j*211)%(t.len+170);
      x.save();x.setLineDash([34,1e5]);x.lineDashOffset=34-u;x.lineWidth=2.4;x.globalAlpha=dim;x.shadowColor=acc;x.shadowBlur=10;path(t.pts);x.stroke();x.restore();
    });
  });
  // fade the board out under the home page graph and terminal so the two sets of lines never compete
  const busy=document.querySelector('.view.on #combo');
  if(busy){const r=busy.getBoundingClientRect();x.globalCompositeOperation='destination-out';x.globalAlpha=.13;
    for(let pad=64;pad>=0;pad-=16){x.beginPath();x.roundRect(r.left-pad,r.top-pad,r.width+pad*2,r.height+pad*2,pad+24);x.fill()}
    x.globalCompositeOperation='source-over'}
  x.globalAlpha=1;
}
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;if(!calm&&!document.hidden&&root.dataset.paused!=='true'){clock+=dt;draw()}requestAnimationFrame(frame)}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(calm||root.dataset.paused==='true')draw()},{passive:true});
for(const ev of ['scroll','hashchange'])addEventListener(ev,()=>requestAnimationFrame(draw),{passive:true});
root.addEventListener('pointerleave',()=>{mx=my=-999});
addEventListener('resize',size);
new MutationObserver(()=>{colours();draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
colours();size();requestAnimationFrame(frame);
}
