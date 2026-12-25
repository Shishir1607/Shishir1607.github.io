'use strict';
/* The home page story: one cloud of points, drawn with WebGL, that reshapes itself into each project as you scroll.
   Every shape is a list of [weight, sampler] parts; a sampler returns one random point on that part as [x, y, z, highlight]. */
{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const {sin,cos,sqrt,abs,min,max,PI}=Math;

/* A soft light that follows the pointer on every page */
const glow=document.createElement('div');glow.id='glow';glow.setAttribute('aria-hidden','true');document.body.prepend(glow);
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){glow.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;glow.classList.add('on')}},{passive:true});

/* ---------- Background: slow northern lights on every page, drawn small and stretched so it stays cheap ---------- */
const sky=()=>{
  const cv=document.createElement('canvas');cv.id='sky';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const gl=cv.getContext('webgl',{antialias:false,alpha:false});
  if(!gl)cv.remove();else{
    const FS=`precision highp float;uniform vec2 size,mouse;uniform float t,sc,dark;uniform vec3 bg,a,b;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){return n(p)*.6+n(p*2.03+7.)*.28+n(p*4.1+3.)*.12;}
    void main(){
      vec2 u=gl_FragCoord.xy/size,p=vec2(u.x*size.x/size.y,u.y-sc);p*=1.25;
      vec2 m=mouse-u;m.x*=size.x/size.y;p+=m*.22*exp(-dot(m,m)*5.);
      vec2 q=vec2(fbm(p+t*.05),fbm(p+vec2(5.2,1.3)-t*.04));
      float f=fbm(p*vec2(.8,1.5)+2.1*q+vec2(t*.03,-t*.02)),g=fbm(p*1.1+1.7*q.yx+9.);
      float veil=smoothstep(.36,.78,f),blue=smoothstep(.38,.8,g),edge=smoothstep(.12,0.,abs(f-.56))*smoothstep(.35,.7,g);
      vec3 c=mix(bg,b,blue*.85);c=mix(c,a,veil*.8);c+=(dark>.5?.035:0.)*edge*a/max(a.g,.1);
      gl_FragColor=vec4(c+(h(gl_FragCoord.xy+t)-.5)/160.,1.);
    }`;
    const pr=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
    gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const v=gl.getAttribLocation(pr,'v');gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
    const U=Object.fromEntries(['size','mouse','t','sc','dark','bg','a','b'].map(k=>[k,gl.getUniformLocation(pr,k)]));
    let T=20,last=0,mx=.7,my=.6,sx=.7,sy=.6,key='';
    const set=()=>{const d=root.dataset.theme!=='light';gl.uniform1f(U.dark,d?1:0);(d?['#03131a','#0a5055','#103872']:['#f1fafa','#b9e6e2','#c3dcf7']).forEach((x,i)=>gl.uniform3fv(U[['bg','a','b'][i]],[1,3,5].map(j=>parseInt(x.slice(j,j+2),16)/255)));key=''};
    const fit=()=>{const k=innerWidth<700?.12:.25;cv.width=max(2,Math.round(innerWidth*k));cv.height=max(2,Math.round(innerHeight*k));gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.size,cv.width,cv.height);key=''};
    set();fit();addEventListener('resize',fit);new MutationObserver(set).observe(root,{attributes:true,attributeFilter:['data-theme']});
    addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth;my=1-e.clientY/innerHeight}},{passive:true});
    const frame=now=>{
      requestAnimationFrame(frame);if(now-last<(innerWidth<700?66:30)||document.hidden)return;const dt=min((now-last)/1000,.05);last=now;
      const still=calm||root.dataset.paused==='true',k=[scrollY,still].join();if(still&&k===key)return;key=k;
      if(!still){T+=dt*1.6;sx+=(mx-sx)*.07;sy+=(my-sy)*.07}
      gl.uniform1f(U.t,T);gl.uniform1f(U.sc,scrollY/innerHeight*.22);gl.uniform2f(U.mouse,sx,sy);gl.drawArrays(gl.TRIANGLES,0,3)};
    requestAnimationFrame(frame);
  }
};
const phone=innerWidth<700;
if(phone)addEventListener('load',()=>setTimeout(sky,2500));else sky();      // phones show the page first, then fade the lights in

/* ---------- Shapes ---------- */
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,S=()=>R()*2-1;
const ball=(c,r,h=0)=>()=>{const z=S(),a=R()*TAU,q=sqrt(1-z*z);return[c[0]+r*q*cos(a),c[1]+r*q*sin(a),c[2]+r*z,h]};
const seg=(a,b,j=.006,h=0)=>()=>{const u=R();return[0,1,2].map(i=>a[i]+(b[i]-a[i])*u+S()*j).concat(h)};
const tube=(a,b,r,h=0,r2=r)=>{            // a capsule-like limb between two points
  const d=[0,1,2].map(i=>b[i]-a[i]),L=Math.hypot(...d),n=d.map(v=>v/L),up=abs(n[1])<.9?[0,1,0]:[1,0,0];
  const u=[n[1]*up[2]-n[2]*up[1],n[2]*up[0]-n[0]*up[2],n[0]*up[1]-n[1]*up[0]],l=Math.hypot(...u)||1,U=u.map(v=>v/l);
  const V=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]];
  return()=>{const s=R(),t=R()*TAU,q=r+(r2-r)*s;return[0,1,2].map(i=>a[i]+d[i]*s+q*(cos(t)*U[i]+sin(t)*V[i])).concat(h)}};
const box=(c,s,h=0)=>()=>{const f=Math.floor(R()*3),p=[S(),S(),S()];p[f]=Math.sign(p[f]);return[c[0]+p[0]*s[0],c[1]+p[1]*s[1],c[2]+p[2]*s[2],h]};
const ring=(c,r,tilt=0,turn=0,h=0,from=0,to=TAU,j=.006)=>()=>{const a=from+R()*(to-from),x=r*cos(a),y=r*sin(a),y2=y*cos(tilt),z=y*sin(tilt);
  return[c[0]+x*cos(turn)+z*sin(turn)+S()*j,c[1]+y2+S()*j,c[2]-x*sin(turn)+z*cos(turn)+S()*j,h]};

const hand=()=>{const p=[[26,()=>{const[x,y,z]=ball([0,0,0],1)();return[x*.37,-.36+y*.42,z*.14,0]}],[8,tube([0,-.7,0],[0,-1.05,0],.19,0,.17)],[8,tube([-.26,-.45,.02],[-.6,-.06,.05],.095,0,.07)],[1.5,ball([-.6,-.06,.05],.07)]];
  [[-.26,.5,-.1],[-.09,.62,-.03],[.09,.58,.03],[.26,.44,.11]].forEach(([x,l,dx])=>p.push([9,tube([x,-.06,0],[x+dx,-.06+l,0],.082,0,.066)],[1.6,ball([x+dx,-.06+l,0],.066)]));
  for(let i=0;i<4;i++)p.push([3.4,ring([-1.3,-.15,0],.42+i*.2,0,0,1,-.62,.62,.012)]);p.push([3,box([-1.3,-.15,0],[.05,.13,.1],1)]);return p.map(([w,f])=>[w,()=>{const q=f();q[0]=q[0]*.92+.24;return q}])};
const drop=()=>[[60,()=>{const t=Math.acos(1-2*R()),a=R()*TAU,r=.92*sin(t)*sin(t/2)**1.4;return[r*cos(a),.82*cos(t)+.16,r*sin(a),0]}],
  ...[[-.16,-.36,.1,.11],[.14,-.14,-.05,.085],[-.08,.08,.05,.065],[.09,.28,0,.05],[-.02,.46,.02,.035]].map(([x,y,z,q])=>[q*26,ball([x,y,z],q,1)]),      // bubbles of oxygen
  ...[.45,.78,1.12].map((r,i)=>[9-i,ring([0,-.95,0],r,PI/2-.0,0,i===1?1:0,0,TAU,.012)])];
const heartAt=()=>{                       // a point on the classic heart surface, found by walking in along a random ray
  const[dx,dy,dz]=ball([0,0,0],1)();let lo=0,hi=1.6;const f=q=>{const x=dx*q,y=dy*q,z=dz*q;return(x*x+2.25*y*y+z*z-1)**3-x*x*z**3-.1125*y*y*z**3};
  for(let i=0;i<22;i++){const m=(lo+hi)/2;f(m)<0?lo=m:hi=m}return[dx*lo*.74,dz*lo*.74+.06,dy*lo*.74,R()<.05?1:0]};
const heart=()=>[[66,heartAt],
  [14,()=>{const x=S()*1.35,q=(c,w,a)=>a*Math.exp(-(((x-c)/w)**2));return[x,-1+q(-.09,.03,-.1)+q(0,.035,.5)+q(.09,.035,-.18)+q(.36,.09,.09)+q(-.34,.07,.06)+S()*.006,S()*.01,1]}]];
const net=()=>{const L=[5,8,4,4],at=(l,i)=>[-1.05+l*.7,(i-(L[l]-1)/2)*(l===1?.25:.36),.28*sin(i*1.9+l)],p=[],hot=[2,5,1,2];
  L.forEach((n,l)=>{for(let i=0;i<n;i++)p.push([2.4,ball(at(l,i),.075,hot[l]===i?1:0)]);if(l<3)for(let i=0;i<n;i++)for(let k=0;k<L[l+1];k++){const on=hot[l]===i&&hot[l+1]===k;p.push([on?1.6:.42,seg(at(l,i),at(l+1,k),on?.01:.003,on?1:0)])}});return p};
const arm=()=>{const J=[[-.25,-.62,0],[-.42,.12,0],[.2,.62,0],[.72,.36,0]];return[[7,ring([-.25,-1,0],.5,PI/2)],[4,ring([-.25,-1,0],.36,PI/2)],[13,tube([-.25,-1,0],J[0],.3,0,.16)],
  [14,tube(J[0],J[1],.12,0,.1)],[13,tube(J[1],J[2],.1,0,.085)],[9,tube(J[2],J[3],.075,0,.06)],
  ...J.map((j,i)=>[6-i*.8,ball(j,.165-i*.022,1)]),[2.4,tube(J[3],[.92,.38,.0],.028)],[2.4,tube([.92,.38,0],[1.04,.2,0],.026)],[2.4,tube(J[3],[.76,.14,0],.028)],[2.4,tube([.76,.14,0],[.92,.04,0],.026)]]};
const orb=()=>[[22,ball([0,0,0],.36,1)],[20,ball([0,0,0],.56)],...[[.8,.5,.2],[.9,1.25,.9],[1,.95,-.7],[1.1,1.45,0]].map(([r,a,b],i)=>[13,ring([0,0,0],r,a,b,i===1?1:0,0,TAU,.014)])];
const SHAPES={hand,drop,heart,net,arm,orb};
function cloud(parts,N){
  const out=new Float32Array(N*4),sum=parts.reduce((s,p)=>s+p[0],0);let n=0,acc=0;
  for(const[w,f]of parts){acc+=w;const end=Math.round(acc/sum*N);for(;n<end;n++)out.set(f(),n*4)}
  for(let i=N-1;i>0;i--){const j=Math.floor(R()*(i+1));for(let k=0;k<4;k++){const t=out[i*4+k];out[i*4+k]=out[j*4+k];out[j*4+k]=t}}   // shuffle, so points travel across the shape
  return out;
}

/* ---------- Drawing ---------- */
const story=document.getElementById('story'),cv=document.getElementById('morph'),beats=[...story.querySelectorAll('.beat')],tabs=[...story.querySelectorAll('.tabs button')];
let now=0,left=0,mine=false,near=false,held=false;const TURN=7;
function choose(i){now=i;left=0;beats.forEach((b,k)=>b.classList.toggle('on',k===i));tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
tabs.forEach((b,i)=>b.addEventListener('click',()=>{mine=true;story.classList.add('mine');choose(i)}));
story.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')held=true});story.addEventListener('pointerleave',()=>held=false);
story.addEventListener('focusin',()=>held=true);story.addEventListener('focusout',()=>held=false);
new IntersectionObserver(es=>near=es.at(-1).isIntersecting,{threshold:.45}).observe(story);
setInterval(()=>{                                  // moves on by itself until someone picks one
  if(mine||!near||held||calm||root.dataset.paused==='true'||document.hidden)return;
  left+=.1;story.style.setProperty('--left',min(1,left/TURN));if(left>=TURN){choose((now+1)%beats.length);story.style.setProperty('--left',0)}},100);
const gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
if(!gl)story.classList.add('flat');else{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();start()}},{rootMargin:'-40px'});if(phone&&scrollY<40)addEventListener('scroll',()=>io.observe(story),{once:true,passive:true});else io.observe(story)}      // phones load it only once you scroll
function start(){
  const VS=`attribute vec4 a,b;attribute vec3 r;uniform float m,t,size,beat,poke,push;uniform vec2 rot,off,scale,mouse;uniform vec3 c1,c2,c3;varying vec4 col;
  void main(){
    float k=clamp(m*1.7-r.x*.7,0.,1.);k=k*k*(3.-2.*k);
    vec4 q=mix(a,b,k);vec3 p=q.xyz;float burst=max(sin(k*3.14159),poke*(.6+r.y*.9));
    float ang=burst*(1.4+r.y*1.8);p.xz=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*p.xz;
    p+=burst*.55*(r-.5)*2.;p+=.007*sin(t*1.6+r*40.);p*=1.+beat*.07;
    p.yz=mat2(cos(rot.y),sin(rot.y),-sin(rot.y),cos(rot.y))*p.yz;p.xz=mat2(cos(rot.x),-sin(rot.x),sin(rot.x),cos(rot.x))*p.xz;
    float z=3.4/(3.4-p.z);vec2 s=off+p.xy*z*scale;
    vec2 d=(s-mouse)/scale;float f=push*exp(-dot(d,d)*9.);s+=normalize(d+.0001)*f*.13*scale;
    gl_Position=vec4(s,0.,1.);float near=clamp((p.z+1.)*.5,0.,1.);
    gl_PointSize=size*z*(.65+r.z*.8)*(1.+q.w*.35+burst*.5+f*.8);
    vec3 c=mix(c1,c2,clamp(.5+.55*p.x-.35*p.y+(r.y-.5)*.3,0.,1.));c=mix(c,c3,clamp(q.w,0.,1.));
    col=vec4(c,mix(.42,1.,near)*mix(.85,1.,q.w)+f*.3);
  }`,FS=`precision mediump float;varying vec4 col;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d);gl_FragColor=vec4(col.rgb,col.a*a);}`;
  const pr=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
  gl.linkProgram(pr);gl.useProgram(pr);
  const N=innerWidth<700?9000:22000,buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
  const names=beats.map(b=>b.dataset.shape),bufs=[],shape=i=>bufs[i]||=buf(cloud(SHAPES[names[i]](),N));
  let made=0;const prepare=()=>{if(made<names.length){shape(made++);setTimeout(prepare,90)}};setTimeout(prepare,phone?150:500);      // build the shapes one at a time, so a phone never stalls
  const A=n=>gl.getAttribLocation(pr,n),U=Object.fromEntries(['m','t','size','beat','poke','push','rot','off','scale','mouse','c1','c2','c3'].map(n=>[n,gl.getUniformLocation(pr,n)]));
  const point=(loc,b,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,0,0)};
  point(A('r'),buf(Float32Array.from({length:N*3},R)),3);
  gl.enable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  let W=0,H=0,D=1,T=0,last=0,mx=9,my=9,sx=0,sy=0,drawn='';
  const paint=()=>{const d=root.dataset.theme!=='light',p=d?['#35e0c8','#3f9bff','#ffb27a']:['#0a8f86','#1560c8','#d9582e'];p.forEach((h,i)=>gl.uniform3fv(U['c'+(i+1)],rgb(h)));gl.blendFuncSeparate(gl.SRC_ALPHA,d?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);drawn=''};
  const size=()=>{D=min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*D;cv.height=H*D;gl.viewport(0,0,cv.width,cv.height);drawn=''};
  addEventListener('resize',size);new MutationObserver(paint).observe(root,{attributes:true,attributeFilter:['data-theme']});paint();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=1-(e.clientY-r.top)/r.height*2;stir=1},{passive:true});
  let stir=0,force=0,hit=9,a=0,b=0,m=1;cv.addEventListener('click',()=>{if(!calm&&root.dataset.paused!=='true')hit=0});      // a click scatters the shape
  function frame(t){
    requestAnimationFrame(frame);
    const dt=min((t-last)/1000,.05);last=t;
    const box=cv.getBoundingClientRect();if(!box.height||box.bottom<0||box.top>innerHeight||document.hidden)return;
    if(W!==cv.clientWidth||H!==cv.clientHeight)size();
    const still=calm||root.dataset.paused==='true';if(!still)T+=dt;
    if(m>=1&&b!==now){a=b;b=now;m=0}
    if(m<1)m=still?1:min(1,m+dt/(b===now?1.15:.35));      // hurry if they already picked another
    const key=still?[a,b,m,now,W,H,mx,my].join():'';if(still&&key===drawn)return;drawn=key;
    const lx=max(-1,min(1,mx===9?0:mx)),ly=max(-1,min(1,my===9?0:my));sx+=(lx-sx)*(still?1:.06);sy+=(ly-sy)*(still?1:.06);
    const px=min(W/2.75,H/2.6),hb=(names[a]==='heart'?1-m:0)+(names[b]==='heart'?m:0),ph=(T*1.15)%1;
    gl.uniform1f(U.m,m);gl.uniform1f(U.t,T);hit+=dt;stir=max(0,stir-dt*.9);force+=(min(1,stir*1.8)-force)*min(1,dt*6);gl.uniform1f(U.push,force);gl.uniform1f(U.poke,hit<.18?hit/.18:Math.exp(-(hit-.18)*2.6));gl.uniform1f(U.size,(W<500?2.3:2.9)*D);
    gl.uniform1f(U.beat,hb*(Math.exp(-(((ph-.12)/.07)**2))+.6*Math.exp(-(((ph-.36)/.08)**2))));
    gl.uniform2f(U.rot,sin(T*.4)*.5+sx*.45,-sy*.25);gl.uniform2f(U.off,0,-.03);gl.uniform2f(U.scale,px/(W/2),px/(H/2));gl.uniform2f(U.mouse,mx,my);
    point(A('a'),shape(a),4);point(A('b'),shape(b),4);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,N);
  }
  requestAnimationFrame(frame);
}
}
