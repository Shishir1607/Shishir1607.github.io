'use strict';
/* The opening screen: a four-channel scope. Each trace is one of my projects' signals. */
{
const root=document.documentElement,c=document.getElementById('scope'),x=c.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const g=(u,m,w)=>Math.exp(-(((u-m)/w)**2));
const bits=[...'Shishir G'].flatMap(ch=>[0,...Array.from({length:8},(_,i)=>ch.charCodeAt(0)>>i&1),1]);
const CH=[['#ffd84a',.11,.055,(u,t)=>Math.sin(u*70-t*5)*g((u+t*.12)%1,.5,.22)],
 ['#ff4f8b',.27,.125,(u,t)=>{const p=(u*4-t*.7+1000)%1;return g(p,.5,.025)*1.5-g(p,.56,.03)*.6+g(p,.75,.07)*.3}],
 ['#35e6ff',.835,.885,(u,t)=>bits[Math.floor(u*(innerWidth<700?40:90)+t*6)%bits.length]?.8:-.8],
 ['#55f08a',.955,.965,(u,t)=>Math.sin(u*9-t)*.5+Math.sin(u*23-t*2)*.18]];
let mx=-9,my=-9,T=2,last=0,key='';
c.parentElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height},{passive:true});
c.parentElement.addEventListener('pointerleave',()=>mx=my=-9);
function draw(now){
  requestAnimationFrame(draw);
  const dt=Math.min((now-last)/1000,.05);last=now;
  const r=c.getBoundingClientRect(),W=r.width,H=r.height;if(!W||r.bottom<0||document.hidden)return;
  const still=calm||root.dataset.paused==='true',k=[W,H].join();if(still&&k===key)return;key=still?k:'';
  if(!still)T+=dt;
  const d=Math.min(devicePixelRatio||1,W<700?1.5:2);if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  x.strokeStyle='#ffffff0e';x.lineWidth=1;x.beginPath();for(let i=(W%64)/2;i<W;i+=64){x.moveTo(i,0);x.lineTo(i,H)}for(let i=(H%64)/2;i<H;i+=64){x.moveTo(0,i);x.lineTo(W,i)}x.stroke();
  const small=W<700;
  for(const[col,wide,narrow,f]of CH){
    const y=small?narrow:wide,amp=H*(small?.024:.048);
    x.strokeStyle=x.shadowColor=col;x.lineWidth=small?1.8:2.5;x.shadowBlur=small?0:16;x.beginPath();
    for(let i=0;i<=W;i+=3){const u=i/W,a=amp*(1+g(u,mx,.08)*g(y,my,.2)*1.4),v=y*H-f(u,T)*a;i?x.lineTo(i,v):x.moveTo(i,v)}
    x.stroke();x.shadowBlur=0;
  }
}
requestAnimationFrame(draw);
}
