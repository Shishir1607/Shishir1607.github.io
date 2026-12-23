'use strict';
/* The page background: one faint serial line, wrapped across the screen in rows that scroll with the page, sending a name in UART
   frames (start bit, eight data bits, stop bit) one letter after another. The part near the pointer lights
   up, and it fades softly away behind text. Click an empty spot and a pulse runs the line while the name decodes. */
{
const cv=document.createElement('canvas');cv.id='bg';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const word=document.createElement('div');word.id='decoded';word.setAttribute('aria-hidden','true');document.body.append(word);
const x=cv.getContext('2d'),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const NAME='SHISHIR',ROWS=5;
let W=0,H=0,acc,violet,line,lines=[],mx=-999,my=-999,clock=0,last=0,trail=[],sent=null,hide;
function colours(){
  const css=getComputedStyle(root),dark=root.dataset.theme!=='light';acc=css.getPropertyValue('--acc').trim();
  violet=dark?'#c39bff':'#7a4fe0';line=dark?.13:.12;
}
// the message as one long run of levels: frames back to back, a longer idle between repeats
const STREAM=[1,1,...[...NAME].flatMap(ch=>[0,...Array.from({length:8},(_,i)=>ch.charCodeAt(0)>>i&1),1,1]),1,1,1,1];
const level=n=>STREAM[(n%STREAM.length+STREAM.length)%STREAM.length];
function build(){
  const gap=H/ROWS,bit=W<700?20:30,amp=Math.min(22,gap*.2),slope=4,run=Math.ceil(W/bit)*bit;
  const top=Math.floor(scrollY/gap);                       // rows belong to the page, so they scroll with it
  lines=Array.from({length:ROWS+1},(_,i)=>{
    const j=top+i,base=gap*(j+.62)-scrollY,at=v=>v?base-amp:base,from=j*run;
    let n=Math.floor(from/bit)-1,px=n*bit-from,y=at(level(n));const pts=[[px,y]];
    while(px<W+bit){
      const to=at(level(n++));
      if(to!==y){pts.push([px,y],[px+slope,to]);y=to}
      px+=bit;pts.push([px,y]);
    }
    pts.mid=base-amp/2;return pts;
  });
}
function size(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);colours();draw()}
function strokeAll(){for(const p of lines){x.beginPath();x.moveTo(...p[0]);for(let k=1;k<p.length;k++)x.lineTo(...p[k]);x.stroke()}}
function light(cx,cy,r,a){
  const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,violet);g.addColorStop(.45,acc);g.addColorStop(1,'transparent');
  x.strokeStyle=g;x.globalAlpha=a*.35;x.lineWidth=6;strokeAll();x.globalAlpha=a;x.lineWidth=1.8;strokeAll();
}
// a point part-way along the whole message, 0 = start of the first row, 1 = end of the last
const along=u=>{const s=Math.min(u,.9999)*ROWS,j=Math.floor(s);return[(s-j)*W,lines[j].mid]};
function draw(){
  build();
  x.clearRect(0,0,W,H);x.lineCap='round';x.lineJoin='round';
  const dim=W<700?.6:1,tint=x.createLinearGradient(0,0,W,H);
  tint.addColorStop(0,acc);tint.addColorStop(1,violet);                     // the page gradient, top left to bottom right
  x.strokeStyle=tint;x.globalAlpha=line*dim;x.lineWidth=1.2;strokeAll();
  if(sent===null&&!calm){const[a,b]=along(clock/28%1);light(a,b,90,.4*dim)}     // one slow blip reading along the line
  if(sent!==null){const u=(clock-sent)/4;if(u<1){const[a,b]=along(u);light(a,b,170,.9)}}
  trail.forEach((p,i)=>light(p[0],p[1],140,Math.pow((i+1)/trail.length,2.4)*dim*(i===trail.length-1?.55:.15)));
  x.globalAlpha=1;
  clearText();
}
// fade the line out gradually behind text: a quarter-size mask of soft shadows, so there are no edges to see
const mask=document.createElement('canvas'),m=mask.getContext('2d');
let built=0,seen='';
function clearText(){
  if(!document.querySelector('.view.on'))return;
  const k=.25,far=20000;
  const now=performance.now(),where=location.hash+scrollX+','+scrollY+','+W+','+H;
  if(where!==seen||now-built>300){seen=where;built=now;buildMask([document.querySelector('.view.on'),document.querySelector('footer')],k,far)}
  x.globalCompositeOperation='destination-out';x.globalAlpha=.92;x.drawImage(mask,0,0,mask.width/k,mask.height/k);
  x.globalCompositeOperation='source-over';x.globalAlpha=1;
}
function buildMask(areas,k,far){
  if(mask.width!==Math.ceil(W*k)||mask.height!==Math.ceil(H*k)){mask.width=Math.ceil(W*k);mask.height=Math.ceil(H*k)}
  m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,mask.width,mask.height);m.setTransform(k,0,0,k,0,0);
  m.shadowColor=m.fillStyle='#000';m.shadowBlur=18;m.shadowOffsetX=far*k;     // only the blurred shadow lands on the mask
  const range=document.createRange();
  for(const area of areas)for(let walk=document.createTreeWalker(area,NodeFilter.SHOW_TEXT),n;(n=walk.nextNode());){
    if(!n.textContent.trim())continue;
    range.selectNodeContents(n);
    for(const r of range.getClientRects())if(r.bottom>-60&&r.top<H+60){
      m.beginPath();m.roundRect(r.left-28-far,r.top-16,r.width+56,r.height+32,30);m.fill();
    }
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
    draw();
  }
  reveal();
  requestAnimationFrame(frame);
}
addEventListener('click',e=>{
  if(sent!==null||e.target.closest('a,button,input,textarea,select,label,canvas,form,.graph,.term,.stage,#butler,header,footer,p,h1,h2,h3,li,dt,dd'))return;
  if(String(getSelection()))return;               // finishing a text selection is not a click on empty space
  sent=clock;reveal();
});
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(calm||root.dataset.paused==='true'){trail=[[mx,my]];draw()}},{passive:true});
root.addEventListener('pointerleave',()=>{mx=my=-999});
addEventListener('resize',size);
for(const ev of ['scroll','hashchange'])addEventListener(ev,()=>requestAnimationFrame(draw),{passive:true});
new MutationObserver(()=>{colours();draw()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
size();requestAnimationFrame(frame);
}
