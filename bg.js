'use strict';
/* The page background: one faint serial line, wrapped across the screen in rows, sending a name in UART
   frames (start bit, eight data bits, stop bit) one letter after another. The part near the pointer lights
   up, and it never runs behind text. Click an empty spot and a pulse runs the line while the name decodes. */
{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const word=document.createElement('div');word.id='decoded';word.setAttribute('aria-hidden','true');document.body.append(word);
const x=cv.getContext('2d'),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAME='SHISHIR',ROWS=5;
let W=0,H=0,acc,violet,line,lines=[],mx=-999,my=-999,clock=0,last=0,trail=[],sent=null,hide;
function colours(){
  const css=getComputedStyle(root),dark=root.dataset.theme!=='light';acc=css.getPropertyValue('--acc').trim();
  violet=dark?'#c39bff':'#7a4fe0';line=dark?.11:.1;
}
function build(){
  const gap=H/ROWS,bit=W<700?20:30,amp=Math.min(22,gap*.2),slope=4;
  // the message as one long run of levels: frames back to back, a longer idle between repeats
  const stream=[1,1];
  [...NAME].forEach(ch=>{const c=ch.charCodeAt(0);stream.push(0);for(let i=0;i<8;i++)stream.push(c>>i&1);stream.push(1,1)});
  stream.push(1,1,1,1);
  let n=0;
  lines=Array.from({length:ROWS},(_,j)=>{
    const base=gap*(j+.62),pts=[];let px=-bit,y=stream[n%stream.length]?base-amp:base;pts.push([px,y]);
    while(px<W+bit){
      const to=stream[n++%stream.length]?base-amp:base;
      if(to!==y){pts.push([px,y],[px+slope,to]);y=to}
      px+=bit;pts.push([px,y]);                 // the next row carries on where this one stops
    }
    pts.mid=base-amp/2;return pts;
  });
}
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);colours();build();draw()}
function strokeAll(){for(const p of lines){x.beginPath();x.moveTo(...p[0]);for(let k=1;k<p.length;k++)x.lineTo(...p[k]);x.stroke()}}
function light(cx,cy,r,a){
  const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,violet);g.addColorStop(.45,acc);g.addColorStop(1,'transparent');
  x.strokeStyle=g;x.globalAlpha=a*.35;x.lineWidth=6;strokeAll();x.globalAlpha=a;x.lineWidth=1.8;strokeAll();
}
// a point part-way along the whole message, 0 = start of the first row, 1 = end of the last
const along=u=>{const s=Math.min(u,.9999)*ROWS,j=Math.floor(s);return[(s-j)*W,lines[j].mid]};
function draw(){
  x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
  const dim=W<700?.6:1;
  x.strokeStyle=acc;x.globalAlpha=line*dim;x.lineWidth=1.2;strokeAll();
  if(sent===null&&!calm){const[a,b]=along(clock/28%1);light(a,b,90,.4*dim)}     // one slow blip reading along the line
  if(sent!==null){const u=(clock-sent)/4;if(u<1){const[a,b]=along(u);light(a,b,170,.9)}}
  trail.forEach((p,i)=>light(p[0],p[1],140,Math.pow((i+1)/trail.length,2.4)*dim*(i===trail.length-1?.55:.15)));
  x.globalAlpha=1;
  clearText();
}
// wipe the line from behind every piece of text on screen
function clearText(){
  const view=document.querySelector('.view.on');if(!view)return;
  const walk=document.createTreeWalker(view,NodeFilter.SHOW_TEXT),range=document.createRange();
  for(let n;(n=walk.nextNode());){
    if(!n.textContent.trim())continue;
    range.selectNodeContents(n);
    for(const r of range.getClientRects())if(r.bottom>0&&r.top<H)x.clearRect(r.left-22,r.top-14,r.width+44,r.height+28);
  }
}
// the surprise: the name arrives one received byte at a time
function reveal(){
  if(sent===null)return;
  const n=calm||root.dataset.paused==='true'?NAME.length:Math.min(NAME.length,Math.floor((clock-sent)/4*(NAME.length+1)));
  word.textContent=NAME.slice(0,n);word.classList.toggle('on',n>0);
  if(n===NAME.length&&!hide)hide=setTimeout(()=>{word.classList.remove('on');sent=null;hide=null},2600);
}
function frame(t){
  const dt=Math.min((t-last)/1000,.05);last=t;
  if(!calm&&!document.hidden&&root.dataset.paused!=='true'){
    clock+=dt;
    if(mx>-999){trail.push([mx,my]);if(trail.length>9)trail.shift()}else trail.shift();
    draw();reveal();
  }
  requestAnimationFrame(frame);
}
addEventListener('click',e=>{
  if(sent!==null||e.target.closest('a,button,input,textarea,select,label,canvas,form,.graph,.term,.stage,#ask'))return;
  sent=clock;reveal();
});
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(calm||root.dataset.paused==='true'){trail=[[mx,my]];draw()}},{passive:true});
root.addEventListener('pointerleave',()=>{mx=my=-999});
addEventListener('resize',size);
for(const ev of ['scroll','hashchange'])addEventListener(ev,()=>requestAnimationFrame(draw),{passive:true});
new MutationObserver(()=>{colours();draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
size();requestAnimationFrame(frame);
}
