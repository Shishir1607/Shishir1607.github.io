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

const acts=(v,r)=>{const n=a=>{const m=max(1,...a);return a.map(q=>q/m)};return[v.map(q=>q/1000),n(r.h1),n(r.h2),[0,1,2,3].map(i=>i===r.mode?1:.1)]};
/* ---------- A tiny 3D kit: every project is a small scene you can look around ---------- */
const shades=new Map(),shade=(col,k)=>{const id=col+k;let v=shades.get(id);if(!v){v='rgb('+[1,3,5].map(i=>min(255,Math.round(parseInt(col.slice(i,i+2),16)*k))).join()+')';shades.set(id,v)}return v};
const back=(x,w,h,a,b)=>{x.shadowBlur=0;const g=x.createRadialGradient(w/2,h*.38,0,w/2,h*.38,max(w,h)*.72);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,w,h);return g};
const glow=(x,X,Y,r,col,a=1)=>{x.globalAlpha=a*.16;dot(x,col,X,Y,r*3.2);x.globalAlpha=a*.3;dot(x,col,X,Y,r*1.9);x.globalAlpha=a;dot(x,col,X,Y,r);x.globalAlpha=1};
const poly=(x,pts,col,a=1)=>{x.globalAlpha=a;x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();x.globalAlpha=1};
const words=(x,str,X,Y,size,col,align='left',font='700 $px "Bricolage Grotesque",sans-serif')=>{x.font=font.replace('$',size);x.textAlign=align;x.textBaseline='middle';x.fillStyle=col;x.fillText(str,X,Y);x.textBaseline='alphabetic'};
const pill=(x,str,X,Y,size,fg,bg,align='left')=>{x.font=`700 ${size}px "Schibsted Grotesk",sans-serif`;const W=x.measureText(str).width+size*1.7,H=size*2,L=align==='left'?X:align==='right'?X-W:X-W/2;x.fillStyle=bg;x.beginPath();x.roundRect(L,Y-H/2,W,H,H/2);x.fill();words(x,str,L+W/2,Y+.5,size,fg,'center','700 $px "Schibsted Grotesk",sans-serif')};
const smooth=u=>{u=max(0,min(1,u));return u*u*(3-2*u)};
const look=(s,t,yaw,sway=.14)=>{s.look=(s.look??0)+(((s.px??.5)-.5)*1.1-(s.look??0))*.08;return yaw+s.look+sin(t*.35)*sway};
function world(x,w,h,yaw,{S=min(w/3.5,h/2.35),cx=w/2,cy=h*.58,pitch=.56}={}){
  const a=cos(yaw),b=sin(yaw),sp=sin(pitch),cp=cos(pitch),q=[];
  const P=(X,Y,Z=0)=>{const u=X*a-Y*b,v=X*b+Y*a;return[cx+u*S,cy+(v*sp-Z*cp)*S,v*cp+Z*sp]};
  const box=(X,Y,Z,A,B,C,col,al=1)=>{const p=(i,j,k)=>P(X+i*A/2,Y+j*B/2,Z+k*C);      // X,Y centre, Z floor
    const i=b>0?1:-1,j=a>0?1:-1;
    poly(x,[p(i,-1,0),p(i,1,0),p(i,1,1),p(i,-1,1)],shade(col,.62),al);poly(x,[p(-1,j,0),p(1,j,0),p(1,j,1),p(-1,j,1)],shade(col,.8),al);poly(x,[p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)],shade(col,1.12),al)};
  const put=(X,Y,Z,fn)=>q.push([P(X,Y,Z)[2],fn]),flush=()=>q.splice(0).sort((m,n)=>m[0]-n[0]).forEach(e=>e[1]());
  const path=(pts,col,lw)=>line(x,col,lw,pts.map(p=>P(...p)));
  const ring=(X,Y,Z,r,col,lw,a0=0,a1=TAU)=>{const v=[];for(let i=0;i<=30;i++){const g=a0+(a1-a0)*i/30;v.push([X+cos(g)*r,Y+sin(g)*r,Z])}path(v,col,lw)};
  return{P,box,put,flush,path,ring,S};
}
const BIG=(w,h)=>max(13,min(26,h*.085,w*.06));

/* Heartbeat: every ridge is one heartbeat. Far away it is noise; it clears as it comes closer. */
function heart(x,w,h,t,s,c){
  const g=back(x,w,h,'#4a1a37','#0b0f18'),f=s.filter??.85,rough=(1-f)**1.1,N=w<420?16:24,mv=t*1.1,step=mv-floor(mv),id0=floor(mv),tilt=((s.px??.5)-.5)*w*.12;s.lean=(s.lean??0)+(tilt-(s.lean??0))*.08;
  for(let r=0;r<=N;r++){const d=(r+step)/(N+1),id=id0-r,e=d*d*.55+d*.45,y=h*(.3+e*.6),half=w*(.2+e*.36),mid=w/2+s.lean*(1-e*1.6),amp=h*(.13+e*.24),n=min(1.1,rough*1.5+max(0,.5-d)*1.5),v=.85+noise(id*7)*.15,pts=[];
    const K=max(50,floor(half/3));for(let i=0;i<=K;i++){const u=i/K,q=(u-.5)*2,env=exp(-q*q*3.2);pts.push([mid+q*half,y-(beat((u-.5)*.8+.30)*v*(1-n*.55)*amp+(noise(id*131+i*3)*.5+.35)*n*amp*.5*env)])}
    x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.moveTo(pts[0][0],y+h*.06);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(pts[K][0],y+h*.06);x.fill();
    x.globalAlpha=min(1,d*5)*(.3+e*.7)*(r===N?1-step:1);line(x,n>.55?'#8f7f9b':d>.72?'#ffd0bd':'#ff7f8f',.9+e*1.5,pts)}
  x.globalAlpha=1;const z=BIG(w,h),p=(t*1.1)%1,k=z*.034*(1+.22*exp(-p*7)),X=16+z*.6,Y=16+z*.55;x.fillStyle='#ff6f86';x.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,u=X+16*sin(a)**3*k,v=Y-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*k;i?x.lineTo(u,v):x.moveTo(u,v)}x.fill();
  words(x,rough<.45?'66 BPM':'searching…',X+z*.95,Y+1,z,'#fff');
}
/* Radar: a patient waves from bed; the radar notices, the wristband reports to a small gateway. */
function radar(x,w,h,t,s,c){
  back(x,w,h,'#0f5a5c','#04151b');const T=t%8,on=smooth((T-1.5)/.6)-smooth((T-6)/.6),W=world(x,w,h,look(s,t,-.42),{S:min(w/3.5,h/2.2),cy:h*.66}),{P,box,ring,path,S}=W,k=S/130;
  box(0,0,-.08,3,1.9,.08,'#0d3c47');for(let i=-1;i<=1;i++)path([[-1.5,i*.6,0],[1.5,i*.6,0]],'#1a5a66',1);
  const R=[-1.2,-.1,.78],col=on>.5?'#ffa477':'#46e6cf';
  for(let i=0;i<5;i++){const u=(t*.55+i/5)%1;x.globalAlpha=(1-u)*.85;ring(R[0],R[1],R[2],.15+u*1.95,col,2,-.42,.42)}x.globalAlpha=1;
  poly(x,[P(...R),P(R[0]+2,R[1]-.85,.7),P(R[0]+2,R[1]+.85,.7)],col,.07);
  box(-1.2,-.1,0,.05,.05,.62,'#5b7c86');box(-1.2,-.1,.6,.1,.4,.36,'#159a78');for(let i=0;i<3;i++)for(let j=0;j<2;j++){const q=P(-1.15,-.2+j*.18,.68+i*.1);x.fillStyle='#ffd27a';x.fillRect(q[0]-2*k,q[1]-2*k,4.5*k,4.5*k)}
  box(.72,-.22,0,1.35,.85,.2,'#24505e');box(.72,-.22,.2,1.3,.8,.12,'#5d93a6');box(1.24,-.22,.32,.24,.6,.1,'#d5e8ec');
  const cloud=(a,b,r,n,sd,cl)=>{for(let i=0;i<n;i++){const j=sd+i,u=abs(noise(j*3)),q=P(...[0,1,2].map(m=>a[m]+(b[m]-a[m])*u+noise(j*(5+m*2)+floor(t*7)*.13)*r));x.globalAlpha=.55+abs(noise(j*11))*.45;dot(x,cl,q[0],q[1],(1.1+abs(noise(j*13))*1.5)*max(.7,k))}};
  const sway=sin(t*7)*.2*on,sh=[1.02,.02,.82],el=[.86-.02*on,.2,.62+on*.4],ha=[.68+sway*.5,.24+sway,.5+on*.86];
  const solid=(pts,wd,cl,al)=>{x.globalAlpha=al;line(x,cl,wd*k,pts.map(p=>P(...p)));x.globalAlpha=1};      // a soft body under the radar points
  solid([[.2,-.3,.38],[.95,-.27,.4]],15,'#0d3947',.75);solid([[.2,-.12,.38],[.95,-.17,.4]],15,'#0d3947',.75);solid([[1.05,-.22,.46],[1.05,-.22,.8]],36,'#0d3947',.85);solid([[1.05,-.1,.82],el,ha],11,'#0d3947',.9);{const p=P(1.04,-.22,1.14);x.globalAlpha=.9;dot(x,'#0d3947',p[0],p[1],17*k);x.globalAlpha=1}
  cloud([.15,-.22,.4],[.95,-.22,.4],.11,90,900,'#5fb8d6');cloud([1.05,-.22,.42],[1.05,-.22,.88],.13,100,100,col);cloud([1.04,-.22,1.12],[1.04,-.22,1.17],.09,70,300,col);cloud(sh,el,.035,34,500,col);cloud(el,ha,.03,36,600,col);cloud(ha,ha,.065,34,700,col);x.globalAlpha=1;
  const wr=[ha[0]*.8+el[0]*.2,ha[1]*.8+el[1]*.2,ha[2]*.8+el[2]*.2],G=[-.35,.68,.2],q=P(...wr);glow(x,q[0],q[1],3.6*max(.8,k),'#fff2b8');
  const arc=u=>P(wr[0]+(G[0]-wr[0])*u,wr[1]+(G[1]-wr[1])*u,wr[2]+(G[2]-wr[2])*u+sin(u*PI)*.35);for(let i=0;i<9;i++){const u=(t*.35+i/9)%1,p=arc(u);x.globalAlpha=sin(u*PI)*.9;dot(x,'#fff2b8',p[0],p[1],1.9*max(.8,k))}x.globalAlpha=1;
  box(-.35,.68,0,.42,.28,.14,'#1f8f6c');box(-.44,.68,.14,.12,.12,.04,'#20343c');const l=P(-.2,.76,.16);glow(x,l[0],l[1],2.4,floor(t*3)%2?'#8dffb0':'#2c7a53');
  const z=max(10,min(16,h*.05)),m=P(-.35,.68,.5);pill(x,'72 bpm · 36.6 °C',m[0],m[1],z*.86,'#eafcff','#123f4be0','center');
  const label=on>.5?'Distress gesture':'Watching, no camera';pill(x,label,12,14+z,z,on>.5?'#2b0f02':'#d8fff8',on>.5?'#ffa477':'#0f4d55');
  s.read=`${on>.5?'Distress gesture found':'No gesture'}. Patient at 1.4 m (simulated)`;
}
/* Neural network: four glass layers standing on a chip. Brightness is the real integer network at work. */
function net(x,w,h,t,s,c){
  back(x,w,h,'#15497f','#050f1d');if(!s.acts){const r=infer([291,812,291,529,Math.round(709*188/1000)]);s.acts=acts([291,812,291,529,133],r)}
  const W=world(x,w,h,look(s,t,-.5,.2),{S:min(w/3.6,h/2.5),cy:h*.63}),{P,box,S}=W,k=max(.55,S/130),A=s.acts,xs=[-1.15,-.4,.4,1.15];
  const spot=[5,8,4,4].map((n,l)=>Array.from({length:n},(_,i)=>l===0?[[-.3,.95],[.3,.95],[0,.62],[-.3,.29],[.3,.29]][i]:l===1?[(i%2-.5)*.56,.98-floor(i/2)*.25]:l===2?[(i%2-.5)*.5,.84-floor(i/2)*.42]:[0,1.02-i*.28]));
  const at=(l,i)=>P(xs[l],spot[l][i][0],spot[l][i][1]);
  for(let i=0;i<9;i++)for(const y of[-.72,.72]){box(-1.3+i*.325,y,-.13,.09,.2,.04,'#c9a94e')}
  box(0,0,-.12,3,1.3,.14,'#16324a');box(0,0,.02,2.75,1.08,.02,'#1d4263');
  for(let l=0;l<4;l++){const e=.44;poly(x,[P(xs[l],-e,.08),P(xs[l],e,.08),P(xs[l],e,1.18),P(xs[l],-e,1.18)],'#7cc4ff',.09);x.globalAlpha=.4;line(x,'#7cc4ff',1,[P(xs[l],-e,.08),P(xs[l],e,.08),P(xs[l],e,1.18),P(xs[l],-e,1.18),P(xs[l],-e,.08)]);x.globalAlpha=1;
    if(l<3){const M=[W1,W2,W3][l];for(let a=0;a<spot[l].length;a++)for(let b=0;b<spot[l+1].length;b++){const v=min(1,abs(M[b][a])*A[l][a]/[2069,2898,6086][l]);if(v<.03)continue;const p=at(l,a),q=at(l+1,b),cl=M[b][a]>0?'#5ff0da':'#8aa4ff';x.globalAlpha=.12+v*.6;line(x,cl,.6+v*2,[p,q]);
      if(v>.2){let u=(t*(.35+v*.5)+a*.23+b*.37)%1;x.globalAlpha=sin(u*PI);dot(x,'#fff',p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,2.1*k)}}x.globalAlpha=1}}
  const win=A[3].indexOf(1),z=max(10,min(16,h*.048));
  for(let l=0;l<4;l++)spot[l].forEach((_,i)=>{const p=at(l,i),v=A[l][i],best=l===3&&i===win;dot(x,'#0c2338',p[0],p[1],7.5*k);if(best)glow(x,p[0],p[1],8.5*k*(1+.08*sin(t*5)),'#ffb06b');else{x.globalAlpha=.2+v*.8;dot(x,'#5ff0da',p[0],p[1],(4+v*3.4)*k);x.globalAlpha=1}});
  pill(x,'Picks: '+['Sleep','Low power','Balanced','Performance'][win],12,14+z,z,'#2b1402','#ffb06b');
}
/* Jarvis: a glowing ball of points that ripples when it speaks. */
const TALK=[['Hey Jarvis, find my radar notes','Found them. This came from your own files.'],['Read me the important part','Of course. I will tell you which file it is from.']];
function jarvis(x,w,h,t,s,c){
  back(x,w,h,'#54300f','#0d0b0e');const T=t%14,[ask,say]=TALK[floor(T/7)],p=T%7,talk=smooth((p-2.6)/.4)-smooth((p-5.8)/.6),R=min(w*.3,h*.27),cx=w/2,cy=h*.41,yaw=t*.35+(s.px!=null?(s.px-.5)*2:0),a=cos(yaw),b=sin(yaw),N=w<360?220:360;
  const halo=x.createRadialGradient(cx,cy,0,cx,cy,R*1.9);halo.addColorStop(0,'rgba(255,170,80,.42)');halo.addColorStop(.5,'rgba(255,140,50,.16)');halo.addColorStop(1,'rgba(255,140,50,0)');x.fillStyle=halo;x.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){const v=[],k=1.22+i*.13,an=t*(.5+i*.2)*(i%2?-1:1);for(let j=0;j<=26;j++){const g=an+j/26*(3.6-i*.7),e=cos(g)*R*k,f=sin(g)*R*k*.34,o=.5-i*.5;v.push([cx+e*cos(o)-f*sin(o),cy+e*sin(o)+f*cos(o)])}x.globalAlpha=.55-i*.12;line(x,i===1?'#5fe3d0':'#ffc27a',1.6,v)}
  for(let i=0;i<N;i++){const v=1-2*(i+.5)/N,q=Math.sqrt(1-v*v),g=i*2.39996,X=q*cos(g),Z=q*sin(g),k=1+(.025+talk*.13)*sin(v*7+t*(4+talk*5)+X*3),e=X*a-Z*b,d=X*b+Z*a;x.globalAlpha=.25+.75*(d+1)/2;dot(x,d>.35?'#ffe2b0':'#ff9540',cx+e*R*k,cy+v*R*k,(1+(d+1)*.85)*R/90)}
  glow(x,cx,cy,R*(.12+talk*.05*(1+sin(t*13))),'#fff1d6',.9);
  const z=max(10,min(16,h*.05,w*.042)),typed=ask.slice(0,floor(min(1,p/1.6)*ask.length));if(typed)h>350?pill(x,typed,w-14,h*.8,z,'#241405','#ffc98a','right'):pill(x,typed,14,h*.8,z,'#241405','#ffc98a');
  if(p>2.8){x.globalAlpha=smooth((p-2.8)/.4);pill(x,say.slice(0,floor(min(1,(p-2.8)/1.8)*say.length))||' ',14,h*.8+z*2.4,z,'#ffeeda','#4a3122')}x.globalAlpha=1;
}
/* Oxygen: a glass tank, its probe, and the board that switches the air pump. */
function oxygen(x,w,h,t,s,c){
  back(x,w,h,'#15628f','#04141f');const auto=(t*.09)%1,ox=s.ox??(auto<.5?7.6-auto*4.4:5.4+(auto-.5)*4.4),pump=s.ox==null?auto>=.5:s.pump,W=world(x,w,h,look(s,t,-.45),{S:min(w/3.6,h/2.15),cy:h*.74,cx:w*.47}),{P,box,put,flush,path,S}=W,k=S/130,X=1.02,Y=.58,H=1.12,L=.94;
  box(.1,0,-.1,3.1,1.7,.1,'#0f3f55');
  const top=(u,v)=>L+.018*sin(u*6+t*2)+.014*sin(v*8-t*2.6),quad=[[-X,-Y],[X,-Y],[X,Y],[-X,Y]];
  box(0,0,0,2*X,2*Y,L,'#1b78b8',.42);poly(x,quad.map(q=>P(q[0],q[1],.03)),'#c9ad72',.85);
  for(let i=0;i<4;i++){const u=-.7+i*.45+sin(t*.4+i)*.08;poly(x,[P(u,-Y,L),P(u+.16,-Y,L),P(u+.42,.1,.03),P(u+.1,.1,.03)],'#c4ecff',.1)}
  for(let i=0;i<11;i++){const u=-.88+i*.17,v=(i%2?-.42:.4)+noise(i)*.1,hh=.24+abs(noise(i+3))*.32;put(u,v,.1,()=>{const p=[];for(let j=0;j<=6;j++)p.push([u+sin(t*1.5+i+j*.5)*.045*j/6,v,.03+hh*j/6]);path(p,i%3?'#3ecb92':'#1f9a7e',max(1.6,5*k))})}
  const fish=(i,r1,r2,z,sp,size,c1,c2)=>{const g=t*sp+i*2.1,px=cos(g)*r1,py=sin(g)*r2,A=P(px,py,z+sin(t*1.3+i)*.04),B=P(px-sin(g)*r1*.1*Math.sign(sp),py+cos(g)*r2*.1*Math.sign(sp),z),dx=B[0]-A[0],dy=B[1]-A[1],sx=dx/(hypot(dx,dy)||1),flap=sin(t*9+i*3);
    put(px,py,z,()=>{x.save();x.translate(A[0],A[1]);x.scale((sx<0?-1:1)*(.4+.6*abs(sx))*size*k,size*k);const gr=x.createLinearGradient(0,-14,0,14);gr.addColorStop(0,c1);gr.addColorStop(1,c2);x.fillStyle=gr;
      x.beginPath();x.moveTo(-20,0);x.quadraticCurveTo(-34,-6+flap*5,-40,-15+flap*7);x.quadraticCurveTo(-31,flap*6,-40,15+flap*7);x.quadraticCurveTo(-34,6+flap*5,-20,0);x.fill();
      x.beginPath();x.moveTo(30,0);x.bezierCurveTo(20,-18,-6,-17,-22,0);x.bezierCurveTo(-6,17,20,18,30,0);x.fill();x.beginPath();x.moveTo(4,-11);x.quadraticCurveTo(-4,-24,-13,-19);x.lineTo(-8,-8);x.fill();dot(x,'#fff',17,-4,4.4);dot(x,'#04161c',18.5,-4,2.4);x.restore()})};
  fish(0,.68,.3,.56,.5,.86,'#ffb691','#ee6a3f');fish(1,.6,.34,.3,-.42,.7,'#ffe592','#f3a727');fish(2,.72,.22,.74,.34,.62,'#c5fff4','#3fb7d8');
  if(pump)for(let i=0;i<26;i++){const u=(t*(.35+abs(noise(i))*.3)+i*.0391)%1,a=.82+noise(i+4)*.07,b=.05+noise(i+7)*.12;put(a,b,u*L,()=>{const p=P(a,b,.05+u*(L-.05));x.globalAlpha=.9;x.strokeStyle='#e4f6ff';x.lineWidth=1.2;x.beginPath();x.arc(p[0],p[1],(1.5+abs(noise(i+8))*3)*max(.7,k),0,TAU);x.stroke();x.globalAlpha=1})}
  put(-.72,.1,.5,()=>{path([[-.72,.1,1.5],[-.72,.1,.6]],'#dfe9ec',2.2);const p=P(-.72,.1,.6),q=P(-.72,.1,.38);line(x,'#f7fbfc',9*k,[p,q]);glow(x,q[0],q[1],3*k,'#5ff0da')});flush();
  const sf=[];for(let i=0;i<=12;i++)sf.push([-X+i/6*X,-Y]);for(let i=1;i<=6;i++)sf.push([X,-Y+i/3*Y]);for(let i=1;i<=12;i++)sf.push([X-i/6*X,Y]);for(let i=1;i<6;i++)sf.push([-X,Y-i/3*Y]);
  const S2=sf.map(q=>P(q[0],q[1],top(q[0],q[1])));poly(x,S2,'#8fd8ff',.3);line(x,'#d8f3ff',1.8,[...S2,S2[0]]);
  x.globalAlpha=.55;for(const z of[0,H])path([...quad,quad[0]].map(q=>[q[0],q[1],z]),'#dff4ff',1.3);for(const q of quad)path([[q[0],q[1],0],[q[0],q[1],H]],'#dff4ff',1.3);x.globalAlpha=1;
  path([[-.72,.1,1.5],[.2,.75,1.32],[1.36,.45,.28]],'#8fb4bd',1.8);box(1.36,.3,0,.36,.55,.16,'#1b8d6b');box(1.36,.2,.16,.24,.22,.04,'#8fd0ff');const d=P(1.36,.5,.2);glow(x,d[0],d[1],3.4*max(.8,k),pump?'#ff9b5e':'#4a6a70');
  const z=BIG(w,h);words(x,ox.toFixed(2)+' mg/L',w-14,14+z*.6,z,'#fff','right');pill(x,pump?'Air pump on':'Air pump off',12,14+z*.6,max(10,z*.62),pump?'#2b0f02':'#d9f4ff',pump?'#ffa66e':'#134a66');
}
/* Flappy: the real game, running on its little board. The board turns to face you when you play. */
function flappy(x,w,h,t,s,c){              // plays itself until someone presses the button
  const g=s.g||=flappyNew(),now=s.play?performance.now()/1000:t;x.shadowBlur=0;
  if(s.mode!==!!s.play){s.mode=!!s.play;s.at=now;s.acc=0}
  s.acc=min(.2,(s.acc||0)+max(0,now-(s.at??now)));s.at=now;
  while(s.acc>=1/30){s.acc-=1/30;if(s.over){if(!s.play&&--s.over<=0){s.g=flappyNew();s.over=0}continue}
    const G=s.g,press=s.play?s.tap||s.down:G.y+G.v>G.ph+21;s.tap=false;if(flappyStep(G,press)){s.over=60;s.crash?.(G.score)}}
  const G=s.g,screen=()=>{x.save();x.beginPath();x.rect(0,0,128,64);x.clip();x.fillStyle='#010609';x.fillRect(0,0,128,64);x.fillStyle='#c9f6ff';
    if(s.over){x.font='800 13px "Bricolage Grotesque",sans-serif';x.textAlign='center';x.fillText('Game Over',64,37)}else{x.fillRect(10,floor(G.y),8,8);x.fillRect(G.px,0,10,G.ph);x.fillRect(G.px,G.ph+30,10,64)}x.restore()};
  if(s.bare){x.save();x.scale(w/128,w/128);screen();x.restore();return}
  back(x,w,h,'#12705c','#041a1b');s.face=(s.face??0)+((s.play?1:0)-(s.face??0))*.12;const q=1-s.face,sw=q*(1+.18*sin(t*.6)+((s.px??.5)-.5)*.7),k=min(w*.76/176,h*.78/122),up=G.v<-1.5&&!s.over;
  x.save();x.translate(w/2,h*.5+sin(t*1.3)*4*q);x.transform(k*(1-.12*sw),-k*.2*sw,k*.26*sw,k*(1-.1*sw),0,0);
  const plate=(d,col)=>{x.fillStyle=col;x.beginPath();x.roundRect(-88-d*.55*q,-60+d*q,176,120,9);x.fill()};x.globalAlpha=.3;plate(24,'#000');x.globalAlpha=1;for(let d=9;d>0;d-=1.5)plate(d,'#0a4a3c');plate(0,'#17997a');
  x.strokeStyle='#4fd0ae';x.lineWidth=.8;x.globalAlpha=.6;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-50+i*8,29);x.lineTo(-50+i*8,36+i*2);x.lineTo(34,36+i*2);x.stroke()}x.globalAlpha=1;
  for(let i=0;i<14;i++){dot(x,'#f6cf7c',-81+i*12.5,-53,2.4);dot(x,'#0a4a3c',-81+i*12.5,-53,1)}
  x.fillStyle='#02090c';x.beginPath();x.roundRect(-70,-45,140,74,5);x.fill();x.save();x.translate(-64,-40);screen();x.restore();x.strokeStyle='#c9f6ff44';x.lineWidth=1;x.strokeRect(-64,-40,128,64);
  x.fillStyle='#c5d0d6';x.beginPath();x.roundRect(-78,35,46,19,2);x.fill();words(x,'ESP32',-55,45,8,'#3b4a52','center');
  dot(x,'#052b25',62,46,11);dot(x,'#c25a2c',62-2*q,46+2,9);dot(x,up?'#ffd3b2':'#ff9e66',62,46-(up?0:3),9);
  x.restore();
}
/* Li-Fi: two boards on a table, and a message crossing between them as Morse code. */
function lifi(x,w,h,t,s,c){
  back(x,w,h,'#5a4612','#0e100f');if(!s.bits)Object.assign(s,morse('hello world')),s.bits.push(0,0,0,0,0,0);const bits=s.bits,n=s.span??30,head=s.head??t*9,cur=floor(head),frac=head-cur,at=k=>k<0?0:bits[k%bits.length],on=at(cur),got=at(cur-n+1),W=world(x,w,h,look(s,t,-.24,.1),{S:min(w/3.4,h/1.95),cy:h*.55}),{P,box,path,S}=W,k=max(.6,S/130),A=-.98,B=.98,Z=.42,LIGHT='#ffd966';
  box(0,.1,-.08,3.1,1.75,.08,'#2f3b33');
  const board=X=>{box(X,-.25,0,.42,.62,.07,'#1a9273');box(X,-.4,.07,.24,.22,.05,'#cfd8dc');for(let i=0;i<6;i++)for(const d of[-.18,.18]){const p=P(X+d,-.5+i*.1,.075);dot(x,'#f6cf7c',p[0],p[1],1.5*k)}};board(-1.22);board(1.22);
  const y=-.2,a=P(A,y,Z),b1=P(B,y-.24,Z+.18),b2=P(B,y+.24,Z-.18);poly(x,[a,b1,b2],LIGHT,.13+on*.05);
  box(-1.1,y,.07,.07,.07,Z-.12,'#7d8a86');box(1.1,y,.07,.07,.07,Z-.2,'#7d8a86');
  for(let i=n-1;i>=0;i--)if(at(cur-i)){const u=min(1,(i+frac)/n),p=P(A+(B-A)*u,y,Z),r=(4+u*9)*k;x.globalAlpha=.16;dot(x,LIGHT,p[0],p[1],r*2.1);x.globalAlpha=.42;dot(x,'#ffe9a3',p[0],p[1],r);x.globalAlpha=.95;dot(x,'#fffbe6',p[0],p[1],r*.42)}x.globalAlpha=1;
  const l=P(-1.04,y,Z);if(on)glow(x,l[0],l[1],10*k,'#fff3bf');else dot(x,'#8a8463',l[0],l[1],10*k);
  box(1.1,y,Z-.17,.09,.4,.36,got?'#ff9b5e':'#54605f');if(got){const r=P(1.05,y,Z);glow(x,r[0],r[1],6*k,'#ffc08f',.7)}
  // the message as Morse: short flash for a dot, long for a dash, one box per letter
  const bw=2.2/n,Y=.68,pos=i=>-1.1+(n-i-frac)*bw,cl=v=>max(-1.1,min(1.1,v)),pts=[];
  poly(x,[P(-1.1,Y,0),P(1.1,Y,0),P(1.1,Y,.42),P(-1.1,Y,.42)],'#0a1512',.72);
  for(let i=n;i>=-1;i--){const z=.05+at(cur-i)*.15;pts.push([cl(pos(i)),Y,z],[cl(pos(i)+bw),Y,z])}path(pts,'#6ff0d4',2);
  const Q=bits.length,z=max(10,15*k);let say='';for(let e=max(0,floor((cur-n-24)/Q));e<=floor(cur/Q);e++)for(const m of s.marks){const j=e*Q+m.start;if(j>cur)continue;if(j+m.len+2>cur)say=m.c+'  '+m.code.replace(/\./g,'•').replace(/-/g,'–');const a=pos(cur-j),b=a+bw*m.len,mid=(a+b)/2;if(mid<-1.04||mid>1.04)continue;poly(x,[P(cl(a-.02),Y,.02),P(cl(b+.02),Y,.02),P(cl(b+.02),Y,.4),P(cl(a-.02),Y,.4)],'#6ff0d4',.16);const p=P(mid,Y,.31);words(x,m.c,p[0],p[1],z,'#fff','center')}
  const f=max(10,min(15,h*.045));pill(x,say?'Send  '+say:'Send',12,14+f,f,'#2b2002',LIGHT);pill(x,'Receive',w-12,14+f,f,got?'#2b0f02':'#ffe9c9',got?'#ff9b5e':'#4b3d1a','right');
}
/* Robotic arm: yellow and black like the real one, sorting a block between three pads. */
function arm(x,w,h,t,s,c){
  back(x,w,h,'#1a5f74','#04151d');const W=world(x,w,h,look(s,t,.22,.14),{S:min(w/3,h/2.2),cy:h*.66}),{P,box,ring,path,S}=W,k=S/130,PAD=[2.75,PI/2,.4],T=t*.9,n=floor(T/5),p=T%5,from=PAD[n%3],to=PAD[(n+1)%3],R0=.86,LOW=.15,HIGH=.92,mix=(a,b,u)=>a+(b-a)*smooth(u);
  let yaw,z,r=R0,held=p>1.35&&p<3.75,open=held?22:78;const last=from;
  if(p<.8){yaw=from;z=HIGH}else if(p<1.35){yaw=from;z=mix(HIGH,LOW,(p-.8)/.5)}else if(p<1.9){yaw=from;z=mix(LOW,HIGH,(p-1.35)/.5)}else if(p<3.1){yaw=mix(from,to,(p-1.9)/1.2);z=HIGH;r=R0-.12*sin(PI*(p-1.9)/1.2)}else if(p<3.75){yaw=to;z=mix(HIGH,LOW,(p-3.1)/.55)}else{yaw=to;z=mix(LOW,HIGH,(p-3.75)/.6)}
  const lead=s.px!=null&&s.py!=null,hand=lead||s.base!=null;if(lead){yaw=PI*(1-s.px);z=.25+(1-s.py)*1.15}else if(s.base!=null){yaw=PI/2-s.base*PI/180;z=.8}if(hand){held=false;open=70}if(s.grip!=null&&!held)open=s.grip;
  s.yw=hand||s.free?(s.yw??yaw)+(yaw-(s.yw??yaw))*.13:yaw;s.zz=hand||s.free?(s.zz??z)+(z-(s.zz??z))*.13:z;s.free=hand||(s.free&&(abs(s.yw-yaw)>.03||abs(s.zz-z)>.03));yaw=s.yw;z=s.zz;
  box(0,.1,-.09,3,2.1,.09,'#123f4d');for(const f of PAD){const X=cos(f)*R0,Y=sin(f)*R0;for(const q of[.24,.17]){x.globalAlpha=q>.2?1:.5;ring(X,Y,.005,q,'#56e6d2',1.8)}x.globalAlpha=1}
  const cube=.2,sit=f=>box(cos(f)*R0,sin(f)*R0,0,cube,cube,cube,'#ff8a4f');if(!held)sit(hand?PAD[n%3]:p<=1.35?from:to);
  const Q=(rr,zz)=>P(cos(yaw)*rr,sin(yaw)*rr,zz),shoulder=.42,L=.74,G=.36,dx=r,dz=z+G-.06-shoulder,D=max(.25,min(L*1.98,hypot(dx,dz))),an=Math.atan2(dz,dx)+Math.acos(D/(2*L)),e=[cos(an)*L,shoulder+sin(an)*L],u=Math.atan2(dz,dx),wr=[cos(u)*D,shoulder+sin(u)*D],tip=wr[1]-G+.06;
  const sh=P(cos(yaw)*wr[0],sin(yaw)*wr[0],.004);x.globalAlpha=.3;x.fillStyle='#000';x.beginPath();x.ellipse(sh[0],sh[1],20*k,9*k,0,0,TAU);x.fill();x.globalAlpha=1;
  const cyl=(rad,z0,z1,col)=>{const a=P(0,0,z0),b=P(0,0,z1),q=sin(.56);x.fillStyle=shade(col,.7);x.beginPath();x.ellipse(a[0],a[1],rad*S,rad*S*q,0,0,PI);x.lineTo(b[0]-rad*S,b[1]);x.lineTo(b[0]+rad*S,b[1]);x.fill();x.fillStyle=shade(col,1.15);x.beginPath();x.ellipse(b[0],b[1],rad*S,rad*S*q,0,0,TAU);x.fill()};
  const limb=(a,b,wd,col)=>{line(x,shade(col,.55),wd*k,[a,b]);line(x,col,wd*k*.74,[[a[0]-wd*k*.07,a[1]-wd*k*.09],[b[0]-wd*k*.07,b[1]-wd*k*.09]])},joint=(a,rr)=>{dot(x,'#0d171b',a[0],a[1],rr*k);dot(x,'#33454c',a[0],a[1],rr*k*.72);dot(x,'#ffd23e',a[0],a[1],rr*k*.26)};
  const drawArm=()=>{limb(P(0,0,.24),Q(0,shoulder),27,'#26363d');limb(Q(0,shoulder),Q(...e),23,'#ffcb2e');limb(Q(...e),Q(...wr),18,'#ffcb2e');joint(Q(0,shoulder),16);joint(Q(...e),14)};
  const grab=()=>{const palm=Q(wr[0],wr[1]-.12);limb(Q(...wr),palm,12,'#26363d');if(held)box(cos(yaw)*wr[0],sin(yaw)*wr[0],max(0,tip-.15),cube,cube,cube,'#ff8a4f');const o=.07+open*.0011;for(const d of[-1,1]){const f=zz=>P(cos(yaw)*wr[0]-sin(yaw)*o*d,sin(yaw)*wr[0]+cos(yaw)*o*d,zz);line(x,'#e9f1f3',5*k,[palm,f(wr[1]-.16),f(tip-.06)])}joint(Q(...wr),11)};
  if(sin(yaw)<-.1){grab();drawArm();cyl(.3,0,.12,'#26363d');cyl(.2,.12,.26,'#ffcb2e')}else{cyl(.3,0,.12,'#26363d');cyl(.2,.12,.26,'#ffcb2e');drawArm();grab()}
}

/* ---------- Charts and the contact page wire ---------- */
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
function uart(x,w,h,t,s,c){
  grid(x,w,h,c);const bits=[1,1,1,...encode(s.text||' '),1,1,1],bw=22,fast=s.boost>0?(s.boost--,9):1;s.pos=(s.pos??0)+fast*1.1;
  const off=s.pos%(bits.length*bw),hi=h*.26,lo=h*.72,pts=[];
  for(let i=-1;i<=w/bw+1;i++){const k=floor(off/bw)+i,b=bits[((k%bits.length)+bits.length)%bits.length],a=i*bw-off%bw,y=b?hi:lo;pts.push([a,y],[a+bw,y]);
    x.fillStyle=c.mute;x.font='12px "Martian Mono",monospace';x.textAlign='center';x.fillText(b,a+bw/2,h*.92)}
  line(x,s.boost>0?c.hot:c.acc,2.5,pts);
}
return{uart,heart,radar,net,jarvis,oxygen,lifi,arm,flappy,raw,fft,acts};
})();
