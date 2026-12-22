'use strict';
/* Small canvas drawings. Each takes (ctx, width, height, time, state, colours);
   the same function draws a project's card and its interactive demo. */
const Demos=(()=>{
const {sin,cos,exp,min,max,PI,abs,floor,hypot}=Math,TAU=PI*2;
const noise=i=>{const s=sin(i*127.1)*43758.5453;return(s-floor(s))*2-1};
const beat=p=>{p-=floor(p);return exp(-(((p-.30)/.025)**2))-.35*exp(-(((p-.37)/.03)**2))+.22*exp(-(((p-.6)/.07)**2))};
const line=(x,c,w,pts)=>{x.strokeStyle=c;x.lineWidth=w;x.lineJoin=x.lineCap='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.stroke()};
const dot=(x,c,a,b,r)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,max(0,r),0,TAU);x.fill()};
const grid=(x,w,h,c)=>{x.globalAlpha=.55;for(let i=(w/2)%32;i<w;i+=32)line(x,c.line,1,[[i,0],[i,h]]);for(let j=(h/2)%32;j<h;j+=32)line(x,c.line,1,[[0,j],[w,j]]);x.globalAlpha=1};

function signal(x,w,h,t,s,c){
  grid(x,w,h,c);const split=s.px??.45,pts=[];
  for(let i=0;i<=w;i+=2){const u=i/w,k=max(0,min(1,(split+.2-u)/.4)),clean=beat(u*4-t*.45),n=noise(i+floor(t*14)*977);pts.push([i,h*.66-clean*h*.48*(1-k*.45)+n*k*h*.27])}
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(max(0,split-.2),c.mute);g.addColorStop(min(1,split+.2),c.acc);line(x,g,2,pts);
}
function heart(x,w,h,t,s,c){
  grid(x,w,h,c);const f=s.filter??.85,n=(1-f)**1.2,b=beat(t*1.1),r=min(w,h)*.012*(1+b*.07),cx=w/2,cy=h*.38,pts=[];
  for(let i=0;i<=90;i++){const a=i/90*TAU;pts.push([cx+16*sin(a)**3*r+noise(i+floor(t*12)*31)*n*26,cy-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*r+noise(i*3+floor(t*12)*17)*n*26])}
  x.globalAlpha=.12+b*.14;x.fillStyle=c.hot;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill();x.globalAlpha=1;line(x,c.hot,2.5,pts);
  const e=[];for(let i=0;i<=w;i+=3)e.push([i,h*.86-beat(i/w*3-t*.55)*h*.17+noise(i+floor(t*14)*53)*n*h*.11]);line(x,c.acc,2,e);
}
function radar(x,w,h,t,s,c){
  const ox=w/2,oy=h*.94,R=min(h*.86,w*.62),px=s.px!=null?s.px*w:ox+sin(t*.8)*R*.55,py=s.py!=null?min(s.py*h,oy-20):oy-R*.6+sin(t*1.7)*R*.18;
  s.hx=(s.hx??px)+(px-(s.hx??px))*.12;s.hy=(s.hy??py)+(py-(s.hy??py))*.12;
  const a0=-PI*.8,a1=-PI*.2;x.lineWidth=1;x.strokeStyle=c.line;
  for(let k=1;k<=4;k++){x.beginPath();x.arc(ox,oy,R*k/4,a0,a1);x.stroke()}
  for(let k=0;k<=4;k++){const a=a0+(a1-a0)*k/4;line(x,c.line,1,[[ox,oy],[ox+cos(a)*R,oy+sin(a)*R]])}
  const g=(t*.45)%1;x.globalAlpha=1-g;x.strokeStyle=c.acc;x.lineWidth=3;x.beginPath();x.arc(ox,oy,R*g,a0,a1);x.stroke();x.globalAlpha=1;
  for(let i=0;i<46;i++){const a=i*2.4,r=hypot(1,noise(i))*13*abs(noise(i+9));dot(x,c.hot,s.hx+cos(a)*r,s.hy+sin(a)*r,2.2)}
  line(x,c.hot,1.5,[[s.hx-20,s.hy-20],[s.hx+20,s.hy-20],[s.hx+20,s.hy+20],[s.hx-20,s.hy+20],[s.hx-20,s.hy-20]]);
  dot(x,c.acc,ox,oy,6);const d=hypot(s.hx-ox,oy-s.hy);s.read=`Range ${Math.round(d/R*120)} cm, angle ${Math.round(Math.atan2(s.hx-ox,oy-s.hy)*180/PI)}°`;
}
function net(x,w,h,t,s,c){
  if(!s.acts){const r=infer([291,812,291,529,Math.round(709*188/1000)]);s.acts=acts([291,812,291,529,133],r)}
  const L=[5,8,4,4],W=[W1,W2,W3],at=(l,k)=>[w*(.1+l*.8/3),h*(.5+(k-(L[l]-1)/2)*.84/8)];
  for(let l=0;l<3;l++)for(let a=0;a<L[l];a++)for(let b=0;b<L[l+1];b++){
    const v=min(1,abs(W[l][b][a])*s.acts[l][a]/[2069,2898,6086][l]),p=at(l,a),q=at(l+1,b);
    x.globalAlpha=.1+v*.75;line(x,W[l][b][a]>0?c.acc:c.mute,.6+v*1.8,[p,q]);
    if(v>.25){const u=(t*(.25+v*.5)+noise(a*9+b+l*40))%1,k=u<0?u+1:u;dot(x,c.acc,p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,2)}}
  x.globalAlpha=1;
  L.forEach((n,l)=>{for(let k=0;k<n;k++){const p=at(l,k),v=s.acts[l][k],on=l===3&&v===1;dot(x,c.card,p[0],p[1],min(11,h/28));x.globalAlpha=.15+v*.85;dot(x,on?c.hot:c.acc,p[0],p[1],min(11,h/28)*(on?1.35:1));x.globalAlpha=1}});
}
function jarvis(x,w,h,t,s,c){
  const cx=w/2,cy=h/2,R=min(w,h)*.36,k=s.talk??0;s.talk=k*.96;
  const ring=(r,a,b,col,lw)=>{x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.arc(cx,cy,r,a,b);x.stroke()};
  ring(R*1.15,0,TAU,c.line,1);for(let i=0;i<12;i++)ring(R*.92,i/12*TAU+t*.3,i/12*TAU+t*.3+.34,c.acc,6);
  ring(R*.74,-t*.7,-t*.7+4.4,c.mute,2);const pts=[];
  for(let i=0;i<=80;i++){const a=i/80*TAU,r=R*(.46+sin(a*5+t*3)*(.015+k*.08)+sin(a*3-t*2)*.012);pts.push([cx+cos(a)*r,cy+sin(a)*r])}
  x.globalAlpha=.14;x.fillStyle=c.acc;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill();x.globalAlpha=1;line(x,c.acc,2.5,pts);dot(x,c.hot,cx,cy,R*.11+k*6);
}
function oxygen(x,w,h,t,s,c){
  const ox=s.ox??6.8,top=h*.2,wave=[];
  for(let i=0;i<=w;i+=6)wave.push([i,top+sin(i*.03+t*2)*4+(s.pump?sin(i*.09-t*7)*2:0)]);
  x.globalAlpha=.1;x.fillStyle=c.acc;x.beginPath();x.moveTo(0,h);wave.forEach(p=>x.lineTo(...p));x.lineTo(w,h);x.fill();x.globalAlpha=1;line(x,c.acc,2,wave);
  for(let f=0;f<3;f++){const u=((t*(.06+f*.015)+f*.37)%1),d=f%2?-1:1,fx=(d>0?u:1-u)*(w+80)-40,fy=h*(.4+f*.18)+sin(t*1.5+f)*6;
    x.fillStyle=f===1?c.hot:c.mute;x.beginPath();x.ellipse(fx,fy,17,9,0,0,TAU);x.fill();x.beginPath();x.moveTo(fx-d*14,fy);x.lineTo(fx-d*28,fy-9+sin(t*9+f)*2);x.lineTo(fx-d*28,fy+9+sin(t*9+f)*2);x.fill();dot(x,c.card,fx+d*9,fy-2,2)}
  if(s.pump)for(let i=0;i<26;i++){const u=(t*(.3+abs(noise(i))*.3)+i*.0391)%1;x.strokeStyle=c.acc;x.lineWidth=1.5;x.beginPath();x.arc(w*.86+noise(i+4)*14*(1+u),h-u*(h-top),2+abs(noise(i+8))*3,0,TAU);x.stroke()}
  x.fillStyle=c.ink;x.font=`700 ${min(28,h*.12)}px "Schibsted Grotesk",sans-serif`;x.textAlign='left';x.fillText(ox.toFixed(2)+' mg/L',16,top-12);
}
function lifi(x,w,h,t,s,c){
  const bits=s.bits??(s.bits=[...encode('hello'),1,1,1,1]),y=h/2,x0=w*.12,x1=w*.88,n=s.span??30,head=s.head??t*9;
  const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,c.acc);g.addColorStop(1,'transparent');x.globalAlpha=.16;x.fillStyle=g;x.beginPath();x.moveTo(x0,y-6);x.lineTo(x1,y-h*.3);x.lineTo(x1,y+h*.3);x.lineTo(x0,y+6);x.fill();x.globalAlpha=1;
  const bw=(x1-x0)/n;for(let i=0;i<n;i++){const k=floor(head)-i,bit=k<0?1:bits[k%bits.length],a=x0+i*bw;x.fillStyle=bit?c.acc:c.line;x.fillRect(a+1,bit?y-h*.16:y-3,bw-2,bit?h*.32:6)}
  for(const[a,col]of[[x0-22,c.ink],[x1+4,c.ink]]){x.fillStyle=col;x.beginPath();x.roundRect(a,y-h*.28,18,h*.56,5);x.fill()}
  dot(x,c.hot,x0-4,y,7);dot(x,c.hot,x1+4,y,7);
}
function arm(x,w,h,t,s,c){
  const bx=w/2,by=h*.84,L=min(h*.38,w*.28),tx=s.px!=null?s.px*w:bx+L*(1.1+.4*sin(t*.7)),ty=s.py!=null?s.py*h:by-L*(1+.45*sin(t*1.1));
  s.ax=(s.ax??tx)+(tx-(s.ax??tx))*.1;s.ay=(s.ay??ty)+(ty-(s.ay??ty))*.1;
  const turn=cos((s.base??-25)*PI/180),dx=s.ax-bx,dy=s.ay-by,D=hypot(dx,dy)||1,d=max(L*.35,min(L*1.98,D)),X=dx/D*d,Y=min(L*.2,dy/D*d),r=max(1,hypot(X,Y));
  const a=Math.atan2(Y,X),k=Math.acos(min(1,r/(2*L))),e=a+(X>=0?-k:k),ex=cos(e)*L,ey=sin(e)*L,f=Math.atan2(Y-ey,X-ex),wx=ex+cos(f)*L,wy=ey+sin(f)*L;
  const P=(u,v)=>[bx+u*(turn<0?-1:1)*(.35+.65*abs(turn)),by+v];
  x.fillStyle=c.line;x.beginPath();x.ellipse(bx,by+14,L*.6,10,0,0,TAU);x.fill();
  line(x,c.ink,16,[P(0,0),P(ex,ey)]);line(x,c.acc,12,[P(ex,ey),P(wx,wy)]);
  const o=4+(s.grip??70)*.14;for(const q of[-1,1])line(x,c.hot,4,[P(wx,wy),P(wx+cos(f)*12-sin(f)*o*q,wy+sin(f)*12+cos(f)*o*q),P(wx+cos(f)*26-sin(f)*o*q*.7,wy+sin(f)*26+cos(f)*o*q*.7)]);
  for(const[u,v]of[[0,0],[ex,ey],[wx,wy]]){const p=P(u,v);dot(x,c.card,p[0],p[1],8);dot(x,c.hot,p[0],p[1],4)}
  x.fillStyle=c.ink;x.beginPath();x.roundRect(bx-28,by,56,16,5);x.fill();
}
function uart(x,w,h,t,s,c){
  grid(x,w,h,c);const bits=[1,1,1,...encode(s.text||' '),1,1,1],bw=22,fast=s.boost>0?(s.boost--,9):1;s.pos=(s.pos??0)+fast*1.1;
  const off=s.pos%(bits.length*bw),hi=h*.26,lo=h*.72,pts=[];
  for(let i=-1;i<=w/bw+1;i++){const k=floor(off/bw)+i,b=bits[((k%bits.length)+bits.length)%bits.length],a=i*bw-off%bw,y=b?hi:lo;pts.push([a,y],[a+bw,y]);
    x.fillStyle=c.mute;x.font='12px "Martian Mono",monospace';x.textAlign='center';x.fillText(b,a+bw/2,h*.92)}
  line(x,s.boost>0?c.hot:c.acc,2.5,pts);
}
/* Circuit lines that light up around the cursor, with data pulses running along them */
function field(x,w,h,t,s,c){
  x.shadowBlur=0;
  if(s.w!==w||s.h!==h){s.w=w;s.h=h;s.paths=[];const G=44;
    for(let j=0;j*G<h+G;j+=2){let px=-20,py=j*G+(noise(j)*G*.5),n=0;const p=[[px,py]];
      while(px<w+20){const run=G*(2+floor(abs(noise(j*31+n))*4));px+=run;p.push([px,py]);const d=noise(j*17+n*3)>0?1:-1;if(abs(noise(j+n*11))>.45){px+=G;py+=d*G;p.push([px,py])}n++}s.paths.push(p)}}
  const mx=s.px!=null?s.px*w:w*(.6+.25*sin(t*.4)),my=s.py!=null?s.py*h:h*(.5+.3*sin(t*.57));
  for(const p of s.paths)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],u=max(0,min(1,((mx-a[0])*dx+(my-a[1])*dy)/(dx*dx+dy*dy))),d=hypot(a[0]+dx*u-mx,a[1]+dy*u-my),k=max(0,1-d/300);
    x.globalAlpha=.3;line(x,c.line,1,[a,b]);if(k>0){x.globalAlpha=min(1,k*1.3);line(x,c.acc,2,[a,b]);dot(x,c.acc,b[0],b[1],2.4)}}
  s.paths.forEach((p,i)=>{const len=p[p.length-1][0]-p[0][0],head=((t*(90+abs(noise(i))*110)+abs(noise(i+5))*len)%(len+300))-20;
    for(let q=0;q<14;q++){const X=head-q*7;let k=1;while(k<p.length-1&&p[k][0]<X)k++;const a=p[k-1],b=p[k],u=max(0,min(1,(X-a[0])/(b[0]-a[0]||1)));if(X<p[0][0])break;x.globalAlpha=(1-q/14)*.75;dot(x,i%4===1?c.hot:c.acc,X,a[1]+(b[1]-a[1])*u,q?1.5:2.8)}});
  x.globalAlpha=1;
}
/* Skills feed projects, projects feed me */
function graph(x,w,h,t,s,c){
  x.shadowBlur=0;if(!s.edges)return;
  s.edges.forEach(([a,b,id],i)=>{const on=s.on&&(s.on===id),p=[a[0]*w,a[1]*h],q=[b[0]*w,b[1]*h],mid=(p[0]+q[0])/2,
    at=u=>{const v=1-u;return[v*v*v*p[0]+3*v*v*u*mid+3*v*u*u*mid+u*u*u*q[0],v*v*v*p[1]+3*v*v*u*p[1]+3*v*u*u*q[1]+u*u*u*q[1]]};
    x.globalAlpha=on?1:s.on?.12:.34;x.strokeStyle=c.acc;x.lineWidth=on?2.4:1.1;x.beginPath();x.moveTo(...p);x.bezierCurveTo(mid,p[1],mid,q[1],...q);x.stroke();
    const u=(t*(on?.9:.3)+abs(noise(i*7)))%1;x.globalAlpha=on?1:s.on?.1:.85;dot(x,on?c.hot:c.acc,...at(u),on?4:2.4)});
  x.globalAlpha=1;
}
const acts=(v,r)=>{const n=a=>{const m=max(1,...a);return a.map(q=>q/m)};return[v.map(q=>q/1000),n(r.h1),n(r.h2),[0,1,2,3].map(i=>i===r.mode?1:.1)]};
return{field,graph,uart,signal,heart,radar,net,jarvis,oxygen,lifi,arm,acts};
})();
