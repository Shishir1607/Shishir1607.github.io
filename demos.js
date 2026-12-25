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
  grid(x,w,h,c);const f=s.filter??.85,n=(1-f)**1.2,p=(t*1.1)%1,b=beat(t*1.1),r=min(w*.011,h*.0125),cx=w/2,cy=h*.38;
  const shape=(k,jit)=>{x.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,X=cx+16*sin(a)**3*r*k+noise(i+floor(t*12)*31)*jit,Y=cy-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*r*k+noise(i*3+floor(t*12)*17)*jit;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
  for(let i=0;i<3;i++){const u=(p+i/3)%1;x.globalAlpha=(1-u)*.45*f;x.strokeStyle=c.hot;x.lineWidth=1.5;shape(1+u*.75,0);x.stroke()}
  const g=x.createRadialGradient(cx,cy-r*4,r,cx,cy,r*18);g.addColorStop(0,c.hot);g.addColorStop(1,'#7a1f4d');x.globalAlpha=.4+b*.45;x.fillStyle=g;shape(.9+b*.1,n*26);x.fill();
  x.globalAlpha=1;x.strokeStyle=c.hot;x.lineWidth=2.5;shape(.9+b*.1,n*26);x.stroke();
  const e=[];for(let i=0;i<=w;i+=3)e.push([i,h*.87-beat(i/w*3-t*.55)*h*.17+noise(i+floor(t*14)*53)*n*h*.11]);line(x,c.acc,2,e);
  const head=(t*.18%1)*w,q=e[min(e.length-1,floor(head/3))];dot(x,c.ink,q[0],q[1],4);
  x.fillStyle=c.ink;x.textAlign='left';x.font=`700 ${max(15,min(28,h*.09))}px "Bricolage Grotesque",sans-serif`;x.fillText(n<.45?'66 BPM':'searching…',14,h*.13);
}
function raw(x,w,h,t,s,c){                  // what the sensor sees
  grid(x,w,h,c);const o=floor(t*40),p=[];for(let i=0;i<220;i++)p.push([i/219*w,h/2-noisy(o+i)*h*.062]);line(x,c.hot,1.8,p);
}
function fft(x,w,h,t,s,c){                  // the same signal, split into frequencies
  const o=floor(t*2)*20;if(s.o!==o){s.o=o;s.r=spectrum(o);s.v||=s.r.mag.map(()=>0)}
  const r=s.r,n=r.mag.length,b=w/n,base=h-34,top=54,mx=max(...r.mag),X0=(r.lo-.0)*b,X1=(r.hi+1)*b;
  x.fillStyle=c.acc;x.globalAlpha=.12;x.fillRect(X0,0,X1-X0,base);x.globalAlpha=1;
  r.mag.forEach((m,k)=>{s.v[k]+=(m/mx-s.v[k])*(t?.14:1);const H=max(2,s.v[k]*(base-top)),on=k===r.peak;x.shadowBlur=on?18:0;x.fillStyle=on?c.acc:c.mute;x.globalAlpha=on?1:.42;x.fillRect(k*b+2,base-H,b-4,H)});
  x.globalAlpha=1;x.shadowBlur=0;x.textAlign='center';x.fillStyle=c.ink;x.font='800 20px "Bricolage Grotesque",sans-serif';x.fillText(r.bpm+' BPM',(r.peak+.5)*b,30);
  x.fillStyle=c.mute;x.font='600 13px "Schibsted Grotesk",sans-serif';x.fillText('60 to 120 a minute',(X0+X1)/2,h-12);x.fillText('interference',17.6*b,h-12);
}
function radar(x,w,h,t,s,c){
  grid(x,w,h,c);const K=max(.5,min(1.25,min(w/620,h/320))),split=w*.64,T=t%9;
  const ease=(a,b)=>{const u=max(0,min(1,(T-a)/(b-a)));return u*u*(3-2*u)};
  const waving=ease(1.5,2.1)-ease(4.6,5.2),fist=ease(5.8,6.4)-ease(7.6,8.2);
  const target=s.px!=null?min(split-40*K,max(w*.22,s.px*w)):split*.62+sin(t*.5)*split*.04;s.hx=(s.hx??target)+(target-(s.hx??target))*.1;
  const H=min(h*.52,split*.5),wx=s.hx,wy=h*.84,tilt=sin(t*7)*.42*waving,ox=28*K,oy=h*.56;
  const P=(u,v)=>[wx+(u*cos(tilt)+v*sin(tilt))*H,wy+(u*sin(tilt)-v*cos(tilt))*H];
  // the radar board and its beam
  const centre=P(0,.55),aim=Math.atan2(centre[1]-oy,centre[0]-ox),reach=hypot(centre[0]-ox,centre[1]-oy);
  x.globalAlpha=.09;x.fillStyle=c.acc;x.beginPath();x.moveTo(ox,oy);x.arc(ox,oy,reach*1.25,aim-.36,aim+.36);x.fill();
  for(let i=0;i<4;i++){const u=(t*.7+i/4)%1;x.globalAlpha=(1-u)*.8;x.strokeStyle=c.acc;x.lineWidth=2;x.beginPath();x.arc(ox,oy,reach*1.2*u,aim-.36,aim+.36);x.stroke()}
  x.globalAlpha=1;x.fillStyle='#12705a';x.beginPath();x.roundRect(ox-18*K,oy-30*K,32*K,60*K,5);x.fill();x.fillStyle='#e4b95a';for(let i=0;i<3;i++)for(let j=0;j<2;j++)x.fillRect(ox+(-13+j*13)*K,oy+(-22+i*17)*K,8*K,9*K);
  // the hand, as the cloud of points the radar returns
  const col=waving>.5?c.hot:c.acc;let k=floor(t*10)*17;
  const bone=(a,b,width,n)=>{for(let i=0;i<n;i++){k++;const u=abs(noise(k*3)),q=P(a[0]+(b[0]-a[0])*u+noise(k*5)*width,a[1]+(b[1]-a[1])*u+noise(k*7)*width*.5);x.globalAlpha=.4+abs(noise(k*11))*.6;dot(x,col,q[0],q[1],(1+abs(noise(k*13))*1.8)*max(.7,K))}};
  bone([0,-.02],[0,.14],.1,45);bone([-.06,.16],[-.1,.46],.07,50);bone([.06,.16],[.1,.46],.07,50);bone([0,.16],[0,.48],.09,50);
  const finger=(bx,by,ang,len,n)=>{const L=len*(1-fist*.72);bone([bx,by],[bx+sin(ang)*L,by+cos(ang)*L],.032,n)};
  finger(-.135,.47,-.17,.3,40);finger(-.045,.5,-.05,.37,48);finger(.048,.5,.05,.35,46);finger(.135,.46,.19,.26,36);
  finger(-.13,.2,-1.05,.25,36);
  x.globalAlpha=1;
  const label=waving>.5?'Distress gesture':fist>.5?'Gesture: fist':'Tracking hand';
  x.font=`700 ${max(11,15*K)}px "Bricolage Grotesque",sans-serif`;x.textAlign='left';x.textBaseline='middle';const tw=x.measureText(label).width+34;
  x.fillStyle=waving>.5?c.hot:c.line;x.beginPath();x.roundRect(12,11,tw,28,14);x.fill();dot(x,waving>.5?c.card:c.acc,26,25,3.5);x.fillStyle=waving>.5?c.card:c.ink;x.fillText(label,36,26);
  // the wearable: pulse and temperature, sent over BLE to a Raspberry Pi gateway
  line(x,c.line,1,[[split,h*.1],[split,h*.92]]);
  const cx=split+(w-split)/2,cy=h*.6,fw=min(w-split-18,150*K),fh=fw*.68;
  x.fillStyle=c.line;x.beginPath();x.roundRect(cx-fw*.26,cy-fh*.95,fw*.52,fh*1.9,10);x.fill();
  x.fillStyle=c.card;x.strokeStyle=c.acc;x.lineWidth=2;x.beginPath();x.roundRect(cx-fw/2,cy-fh/2,fw,fh,14);x.fill();x.stroke();
  const pts=[];for(let i=0;i<=fw-20;i+=2)pts.push([cx-fw/2+10+i,cy+fh*.04-beat(i/(fw-20)*2-t*1.2)*fh*.26]);line(x,c.hot,2,pts);
  const fs=max(9,fw*.1);x.font=`600 ${fs}px "Martian Mono",monospace`;x.textAlign='center';x.fillStyle=c.ink;x.fillText('72 bpm',cx,cy-fh*.3);x.fillText('36.6 °C',cx,cy+fh*.3);
  const py=h*.17,pw=min(fw*.8,92*K);x.fillStyle='#12705a';x.beginPath();x.roundRect(cx-pw/2,py-15*K,pw,30*K,5);x.fill();x.fillStyle='#fff';x.font=`600 ${max(8,10*K)}px "Martian Mono",monospace`;x.fillText('Pi gateway',cx,py);
  const top=cy-fh/2-6,bot=py+18*K;for(let i=0;i<3;i++){const u=(t*.9+i/3)%1,Y=top+(bot-top)*u;x.globalAlpha=sin(u*PI);x.strokeStyle=c.acc;x.lineWidth=2;x.beginPath();x.arc(cx,Y+9*K,11*K,-PI*.75,-PI*.25);x.stroke()}
  x.globalAlpha=1;x.fillStyle=c.mute;x.fillText('BLE wearable',cx,min(h-9,cy+fh*.95+12*K));x.textBaseline='alphabetic';
  s.read=`${label}. Hand at ${(reach/w*1.6).toFixed(1)} m (simulated)`;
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
  const ox=s.ox??6.8,top=h*.2,K=max(.6,min(1.25,h/320));
  const water=x.createLinearGradient(0,top,0,h);water.addColorStop(0,'#1b4a86');water.addColorStop(1,'#062530');
  const surface=i=>top+sin(i*.025+t*1.8)*4+sin(i*.061-t*2.7)*2+(s.pump&&i>w*.7?sin(i*.11-t*8)*3:0);
  x.fillStyle=water;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w+8;i+=8)x.lineTo(i,surface(i));x.lineTo(w,h);x.fill();
  x.save();x.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const X=w*(.12+i*.25)+sin(t*.4+i*2)*24,g=x.createLinearGradient(0,top,0,h);g.addColorStop(0,'rgba(150,200,255,.13)');g.addColorStop(1,'rgba(150,200,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(X,top);x.lineTo(X+26,top);x.lineTo(X+80,h);x.lineTo(X+10,h);x.fill()}x.restore();
  const edge=[];for(let i=0;i<=w+8;i+=8)edge.push([i,surface(i)]);line(x,'#a9d4ff',2,edge);
  for(let i=0;i<9;i++){const X=w*(.04+i*.115),H=h*(.14+abs(noise(i))*.18),pts=[];for(let j=0;j<=8;j++){const u=j/8;pts.push([X+sin(t*1.3+i+u*3)*12*u,h-u*H])}x.globalAlpha=.75;line(x,i%2?'#2f9e78':'#1f7a68',5*K*(1-.2*(i%3)),pts)}x.globalAlpha=1;
  const fish=(i,size,c1,c2)=>{const sp=.09+i*.022,u=(t*sp+i*.29)%2,dir=u<1?1:-1,p=u<1?u:2-u,e=p*p*(3-2*p);
    const X=w*.1+(w*.72)*(p*.6+e*.4),Y=top+(h-top)*(.22+i*.17)+sin(t*1.4+i*2)*9,flap=sin(t*9+i*3),edge=min(1,min(p,1-p)*9);
    x.save();x.translate(X,Y);x.scale(dir*(.35+.65*edge)*size*K,size*K);x.rotate(sin(t*1.4+i*2+1.4)*.07);
    const g=x.createLinearGradient(0,-14,0,14);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;
    x.beginPath();x.moveTo(-20,0);x.quadraticCurveTo(-34,-6+flap*5,-40,-15+flap*7);x.quadraticCurveTo(-31,flap*6,-40,15+flap*7);x.quadraticCurveTo(-34,6+flap*5,-20,0);x.fill();
    x.beginPath();x.moveTo(30,0);x.bezierCurveTo(20,-18,-6,-17,-22,0);x.bezierCurveTo(-6,17,20,18,30,0);x.fill();
    x.globalAlpha=.75;x.beginPath();x.moveTo(2,-12);x.quadraticCurveTo(-6,-24,-14,-19);x.lineTo(-8,-9);x.fill();x.beginPath();x.ellipse(4,6,8,3.5,.5+flap*.3,0,TAU);x.fill();x.globalAlpha=1;
    dot(x,'#fff',17,-4,4);dot(x,'#04161c',18.5,-4,2.2);line(x,'rgba(10,13,31,.35)',1.3,[[9,-8],[6,0],[9,8]]);x.restore()};
  fish(0,1.05,'#ffb08f','#e8603c');fish(1,.82,'#ffe08a','#f0a422');fish(2,1.22,'#a8f0e6','#2f9fd0');fish(3,.6,'#9ff0e0','#2fae9b');
  if(s.pump)for(let i=0;i<30;i++){const u=(t*(.28+abs(noise(i))*.3)+i*.0391)%1,X=w*.9+noise(i+4)*18*(.4+u)+sin(t*5+i)*3,Y=h-u*(h-top),r=1.5+abs(noise(i+8))*3.5;x.strokeStyle='#cfe6ff';x.lineWidth=1.2;x.globalAlpha=.85;x.beginPath();x.arc(X,Y,r,0,TAU);x.stroke();dot(x,'#fff',X-r*.3,Y-r*.3,r*.22)}
  x.globalAlpha=1;line(x,c.mute,3,[[w*.06,0],[w*.06,h*.56]]);x.fillStyle=c.ink;x.beginPath();x.roundRect(w*.06-8,h*.56,16,38*K,6);x.fill();dot(x,s.pump?c.hot:c.acc,w*.06,h*.56+38*K-8,3.5);
  x.textAlign='right';x.fillStyle=c.ink;x.font=`700 ${max(15,min(28,h*.09))}px "Bricolage Grotesque",sans-serif`;x.fillText(ox.toFixed(2)+' mg/L',w-14,top*.62);
  const L=w*.14,R=min(w*.58,w-150),at=v=>L+(R-L)*max(0,min(1,(v-4.5)/4));line(x,c.line,6,[[L,top*.45],[R,top*.45]]);line(x,c.acc,6,[[at(5.5),top*.45],[at(7.5),top*.45]]);dot(x,c.hot,at(ox),top*.45,6);
}
function flappy(x,w,h,t,s,c){              // plays itself until someone presses the button
  const g=s.g||=flappyNew(),now=s.play?performance.now()/1000:t;
  if(s.mode!==!!s.play){s.mode=!!s.play;s.at=now;s.acc=0}
  s.acc=min(.2,(s.acc||0)+max(0,now-(s.at??now)));s.at=now;
  while(s.acc>=1/30){s.acc-=1/30;if(s.over){if(!s.play&&--s.over<=0){s.g=flappyNew();s.over=0}continue}
    const G=s.g,press=s.play?s.tap||s.down:G.y+G.v>G.ph+21;s.tap=false;if(flappyStep(G,press)){s.over=60;s.crash?.(G.score)}}
  const G=s.g,k=s.bare?w/128:min(w*.62/128,h*.62/64),W=128*k,H=64*k,X=(w-W)/2,Y=s.bare?0:(h-H)/2,b=x.shadowBlur;x.shadowBlur=0;
  if(!s.bare){x.fillStyle='#0c4a5e';x.beginPath();x.roundRect(X-k*7,Y-k*12,W+k*14,H+k*20,k*3);x.fill();for(let i=0;i<4;i++)dot(x,c.hot,w/2+(i-1.5)*k*8,Y-k*7,k*1.5)}
  x.fillStyle='#010609';x.fillRect(X-k*1.5*!s.bare,Y-k*1.5*!s.bare,W+k*3*!s.bare,H+k*3*!s.bare);
  x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.translate(X,Y);x.scale(k,k);x.fillStyle='#c9f6ff';x.shadowBlur=b;
  if(s.over){x.font='800 13px "Bricolage Grotesque",sans-serif';x.textAlign='center';x.fillText('Game Over',64,37)}
  else{x.fillRect(10,floor(G.y),8,8);x.fillRect(G.px,0,10,G.ph);x.fillRect(G.px,G.ph+30,10,64)}
  x.restore();
}
function lifi(x,w,h,t,s,c){
  const bits=s.bits??(s.bits=[...encode('hello'),1,1,1,1]),n=s.span??30,head=s.head??t*9,K=max(.6,min(1.25,h/300));
  const y=h*.4,x0=w*.14,x1=w*.86,len=x1-x0,LIGHT='#ffd76a',frac=head-floor(head);
  const at=k=>k<0?1:bits[k%bits.length],bit=i=>at(floor(head)-i),on=bit(0),got=bit(n-1);
  const glow=(X,Y,r,col,a)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,200,80,0)');x.globalAlpha=a;x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.globalAlpha=1};
  x.save();x.globalCompositeOperation='lighter';
  // packets of light: one for every 1 on the wire, travelling to the receiver
  for(let i=0;i<n;i++)if(bit(i)){const u=min(1,(i+frac)/n),X=x0+u*len,spread=h*(.035+u*.09);glow(X,y,spread*1.5,LIGHT,.2);
    for(let q=0;q<5;q++){const seed=(floor(head)-i)*7+q;glow(X+noise(seed)*len/n*.5,y+noise(seed+3)*spread+sin(t*5+seed)*2,(3+abs(noise(seed+9))*3)*K,'#fff3c4',.95)}}
  for(let r=0;r<3;r++){const pts=[];for(let i=0;i<=90;i++){const u=i/90,a=bit(min(n-1,floor(u*n))),amp=a?h*(.02+u*.085):1.5;pts.push([x0+u*len,y+sin(u*26-t*9+r*TAU/3)*amp])}x.globalAlpha=.3;line(x,LIGHT,1.3,pts)}
  x.globalAlpha=1;x.restore();
  // transmitter: an LED lamp that flashes with the data
  if(on)glow(x0,y,44*K,LIGHT,.8);
  x.fillStyle=on?'#fff6cf':'#5b5f7a';x.beginPath();x.arc(x0,y,13*K,-PI/2,PI/2);x.lineTo(x0-8*K,y+13*K);x.lineTo(x0-8*K,y-13*K);x.fill();
  if(on)for(let i=-2;i<=2;i++)line(x,LIGHT,2,[[x0+cos(i*.5)*19*K,y+sin(i*.5)*19*K],[x0+cos(i*.5)*(25+sin(t*20+i)*3)*K,y+sin(i*.5)*(25+sin(t*20+i)*3)*K]]);
  // receiver: a photodiode panel that warms when light lands
  if(got)glow(x1,y,40*K,'#ff9f7a',.55);
  x.fillStyle=c.line;x.beginPath();x.roundRect(x1,y-30*K,12*K,60*K,4);x.fill();for(let i=0;i<5;i++){x.fillStyle=got?c.hot:c.mute;x.fillRect(x1+2*K,y+(-25+i*11)*K,8*K,7*K)}
  const board=(cx,label)=>{x.fillStyle='#12705a';x.beginPath();x.roundRect(cx-22*K,y-32*K,44*K,64*K,6);x.fill();x.fillStyle='#c9cfdd';x.fillRect(cx-14*K,y-25*K,28*K,22*K);x.fillStyle='#e4b95a';for(let i=0;i<5;i++){x.fillRect(cx-20*K,y+(-26+i*12)*K,4*K,4*K);x.fillRect(cx+16*K,y+(-26+i*12)*K,4*K,4*K)}x.fillStyle=c.mute;x.textAlign='center';x.font=`${max(9,10*K)}px "Martian Mono",monospace`;x.fillText(label,cx,y+46*K)};
  board(x0-32*K,'SEND');board(x1+36*K,'RECEIVE');
  // the link also streamed music
  x.textAlign='center';for(let i=0;i<4;i++){const u=(t*.13+i/4)%1;x.globalAlpha=sin(u*PI)*.85;x.fillStyle=i%2?c.acc:c.hot;x.font=`${(15+i*2)*K}px serif`;x.fillText(i%2?'♪':'♫',x0+u*len,y-h*(.13+u*.08)+sin(t*3+i)*5)}x.globalAlpha=1;
  // the wire itself, one box per byte, with the letter it carries
  const base=h*.9,amp=h*.11,bw=len/n,pos=i=>x0+(n-1-i+1-frac)*bw,cur=floor(head);
  x.save();x.beginPath();x.rect(x0,h*.62,len,h*.38);x.clip();
  const pts=[];for(let i=n;i>=-1;i--){const Y=base-(at(cur-i)?amp:0);pts.push([pos(i),Y],[pos(i)+bw,Y])}line(x,c.acc,2,pts);
  const L=bits.length;for(let k=cur-n-10;k<=cur;k++){if(k<0||k%L%10||k%L+9>=L-3)continue;const b=k%L;let v=0;for(let j=0;j<8;j++)v|=bits[b+1+j]<<j;const X=pos(cur-k);
    x.globalAlpha=.16;x.fillStyle=c.acc;x.beginPath();x.roundRect(X+1,base-amp-24*K,bw*10-2,amp+29*K,6);x.fill();x.globalAlpha=1;x.fillStyle=c.ink;x.font=`700 ${15*K}px "Bricolage Grotesque",sans-serif`;x.fillText(v===32?'␣':String.fromCharCode(v),X+bw*5,base-amp-8*K)}
  x.restore();
}
function arm(x,w,h,t,s,c){
  grid(x,w,h,c);const bx=w/2,by=h*.8,L=min(h*.34,w*.24),G=L*.3,turn=cos((s.base??-25)*PI/180),sq=(turn<0?-1:1)*(.4+.6*abs(turn));
  const ease=u=>{u=max(0,min(1,u));return u*u*(3-2*u)},floorY=by+8,cube=L*.22,A=-L*1.25,B=L*1.25;
  const P=(u,v)=>[bx+u*sq,v];
  const T=t%12,round=floor(T/6),p=T%6,from=round?B:A,to=round?A:B,low=floorY-cube/2,high=by-L*.95;
  const mix=(a,b,u)=>a+(b-a)*ease(u);
  let gx,gy,held=p>1.5&&p<4.4,open=70;
  if(p<1){gx=mix(to,from,p);gy=high}else if(p<1.6){gx=from;gy=mix(high,low,(p-1)/.5)}else if(p<2.2){gx=from;gy=mix(low,high,(p-1.6)/.6)}else if(p<3.7){gx=mix(from,to,(p-2.2)/1.5);gy=high-sin(PI*(p-2.2)/1.5)*L*.25}else if(p<4.4){gx=to;gy=mix(high,low,(p-3.7)/.6)}else{gx=to;gy=mix(low,high,(p-4.4)/.7)}
  open=held?20:80;
  const manual=s.px!=null;if(manual){gx=(s.px*w-bx)/sq;gy=s.py*h;held=false;open=s.grip??70}else if(s.grip!=null&&!held)open=s.grip;
  s.ax=manual?(s.ax??gx)+(gx-(s.ax??gx))*.12:gx;s.ay=manual?(s.ay??gy)+(gy-(s.ay??gy))*.12:gy;
  const sy=by-L*.3,dx=s.ax,dy=s.ay-G-sy,D=hypot(dx,dy)||1,d=max(L*.3,min(L*1.99,D)),X=dx/D*d,Y=dy/D*d,a=Math.atan2(Y,X),k=Math.acos(min(1,d/(2*L))),e=a+(X>=0?-k:k);
  const elbow=[cos(e)*L,sy+sin(e)*L],wrist=[X,sy+Y],tip=[wrist[0],wrist[1]+G];
  x.fillStyle=c.line;x.beginPath();x.ellipse(bx,floorY+4,min(w*.44,L*2.2),h*.055,0,0,TAU);x.fill();
  const block=(u,v,col)=>{const q=P(u,v);x.fillStyle=col;x.beginPath();x.roundRect(q[0]-cube/2,q[1]-cube/2,cube,cube,4);x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1;x.strokeRect(q[0]-cube/4,q[1]-cube/4,cube/2,cube/2)};
  if(!manual){if(held)block(tip[0],tip[1],c.hot);else block(p<=1.5?from:to,low,c.hot)}else block(A,low,c.hot);
  const bone=(p0,p1,r0,r1,col)=>{const q=P(...p0),r=P(...p1),an=Math.atan2(r[1]-q[1],r[0]-q[0]),nx=-sin(an),ny=cos(an);x.fillStyle=col;x.beginPath();x.moveTo(q[0]+nx*r0,q[1]+ny*r0);x.lineTo(r[0]+nx*r1,r[1]+ny*r1);x.arc(r[0],r[1],r1,an+PI/2,an-PI/2,true);x.lineTo(q[0]-nx*r0,q[1]-ny*r0);x.arc(q[0],q[1],r0,an-PI/2,an+PI/2,true);x.fill()};
  const joint=(p0,r)=>{const q=P(...p0);dot(x,c.card,q[0],q[1],r);x.strokeStyle=c.acc;x.lineWidth=2.5;x.beginPath();x.arc(q[0],q[1],r*.65,t,t+4.8);x.stroke();dot(x,c.hot,q[0],q[1],r*.25)};
  const R=L*.09;x.fillStyle=c.mute;x.beginPath();x.roundRect(bx-L*.36,by-L*.06,L*.72,L*.14+8,8);x.fill();bone([0,by],[0,sy],R*1.7,R*1.3,c.mute);
  bone([0,sy],elbow,R*1.25,R,c.ink);bone(elbow,wrist,R,R*.72,c.acc);bone(wrist,[wrist[0],wrist[1]+G*.35],R*.6,R*.6,c.ink);
  const gap=cube*.5+open*L*.0016;for(const q of[-1,1]){const pts=[[wrist[0],wrist[1]+G*.4],[wrist[0]+gap*q,wrist[1]+G*.6],[wrist[0]+gap*q,wrist[1]+G*1.08]].map(v=>P(...v));line(x,c.ink,max(3,R*.45),pts)}
  joint([0,sy],R*1.35);joint(elbow,R*1.12);joint(wrist,R*.85);
}
function uart(x,w,h,t,s,c){
  grid(x,w,h,c);const bits=[1,1,1,...encode(s.text||' '),1,1,1],bw=22,fast=s.boost>0?(s.boost--,9):1;s.pos=(s.pos??0)+fast*1.1;
  const off=s.pos%(bits.length*bw),hi=h*.26,lo=h*.72,pts=[];
  for(let i=-1;i<=w/bw+1;i++){const k=floor(off/bw)+i,b=bits[((k%bits.length)+bits.length)%bits.length],a=i*bw-off%bw,y=b?hi:lo;pts.push([a,y],[a+bw,y]);
    x.fillStyle=c.mute;x.font='12px "Martian Mono",monospace';x.textAlign='center';x.fillText(b,a+bw/2,h*.92)}
  line(x,s.boost>0?c.hot:c.acc,2.5,pts);
}
const acts=(v,r)=>{const n=a=>{const m=max(1,...a);return a.map(q=>q/m)};return[v.map(q=>q/1000),n(r.h1),n(r.h2),[0,1,2,3].map(i=>i===r.mode?1:.1)]};
return{uart,signal,heart,radar,net,jarvis,oxygen,lifi,arm,flappy,raw,fft,acts};
})();
