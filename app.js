'use strict';
{
const $=id=>document.getElementById(id),root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

const PROJECTS=[
 {id:'jarvis',cat:'AI and software',title:'Jarvis, a personal voice assistant',short:'Hands-free assistant for laptop and phone with a dry butler’s manners.',when:'October 2026 to now',tags:['Python','FastAPI','WebSocket','React'],
  sum:'A hands-free assistant modelled on J.A.R.V.I.S. that answers to its name, works with an Indian accent and runs on free service tiers.',
  problem:'I wanted one assistant across my laptop, phone and voice that knew my own notes and stayed under my control.',
  did:['Chained several AI models with automatic fallback, plus a council mode where several answer in parallel.','Added tools for web search, opening apps, reading the screen, exam preparation and reminders that wake the laptop and ring the phone.','Let it search 354 of my documents read-only and cite the file it used.','Let it draft email, with no function that can send one.'],
  result:'Shared memory across phone, desktop and voice.',note:'An illustration. The real assistant is private.'},
 {id:'radar',cat:'Sensing',title:'Radar gestures and health wearables',short:'A radar that reads distress gestures without a camera, plus BLE wearables.',when:'June to July 2026',tags:['TI AWR6843AOP','ESP32','BLE','Python','MATLAB','UART'],
  sum:'Research work at IIIT Bangalore: detecting distress gestures with a 60 GHz radar, and building wearables that report pulse and temperature.',
  problem:'The radar’s built-in classifier recognised ten gestures, and only some of them mattered for this use.',
  did:['Adapted TI’s example firmware: suppressed 5 of the 10 classes without retraining, and lowered the detection threshold so smaller movements register.','Wrote a Python capture pipeline running at 921,600 baud.','Recorded 100 labelled trials across 5 classes and validated them in MATLAB.','Built ESP32 wearables with pulse and temperature sensors, reporting over BLE to a Raspberry Pi gateway.'],
  result:'A narrower gesture detector with a labelled data set, and wearables feeding a clinical monitoring system.',note:'A simulated view of the radar and the wearable. Move your pointer to move the hand.'},
 {id:'net',cat:'AI and software',title:'Neural network power manager',short:'A 104-parameter network that picks a CPU’s power mode in hardware.',when:'February to May 2026',tags:['Verilog','Quantization','Python','FPGA/ASIC flow'],
  sum:'A team project: a small neural network in hardware that chooses a processor’s power mode from its clock, temperature, load and power.',
  problem:'The decision has to be quick and cheap enough to live on the chip, using whole-number arithmetic.',
  did:['Collected 6,326 real readings from an AMD Ryzen 7 laptop and prepared them for training.','Trained the network and compared it against baseline models.','Quantized it to fixed-point integers and exported the weights and test vectors for the hardware design.','Helped with the Verilog. My teammates handled the ASIC flow.'],
  result:'92.9% accuracy on the test set, with 104 parameters and 127 cycles (1.27 µs) per decision at 100 MHz.',note:'The real integer weights run in this demo.'},
 {id:'oxygen',cat:'Firmware',title:'Dissolved-oxygen monitor',short:'STM32 firmware reading an industrial sensor and switching a relay.',when:'October 2025 to May 2026',tags:['STM32F446RE','Mbed OS','RS485','Modbus RTU'],
  sum:'Industrial work at Revaron Private Limited: read a dissolved-oxygen probe reliably and act on the reading.',
  problem:'The link has to reject corrupted frames, and the relay must not chatter around a threshold.',
  did:['Polled the sensor over RS485 with Modbus RTU and checked every CRC16.','Converted the returned bytes into a floating-point reading.','Switched a relay with hysteresis and logged data in Python.'],
  result:'Firmware with written test procedures and pass criteria.',note:'The tank and thresholds are simulated; the CRC is computed live.'},
 {id:'heart',cat:'Sensing',title:'Contactless heartbeat detector',short:'A microwave Doppler sensor that picks a pulse out of noise.',when:'December 2025 to February 2026',tags:['HB100','ESP32','Analog front end','FFT'],
  sum:'Detecting a heartbeat without touching anyone, using the tiny movement of the chest.',
  problem:'The signal is a fraction of a millimetre of motion, buried in noise.',
  did:['Designed the amplifier stage for the HB100 Doppler module.','Sampled the amplified signal on an ESP32 and filtered out noise.','Estimated the pulse with an FFT and showed it on a web page.'],
  result:'A working prototype that reads a pulse without touching the skin. It is an experiment, not a medical device.',note:'A simulated pulse. Turn the filter down to see the problem.'},
 {id:'arm',cat:'Hardware',title:'Five-axis robotic arm',short:'ESP32 arm with a camera and a web control panel.',when:'August to November 2025',tags:['ESP32','MG996 servos','Live video','Web UI'],
  sum:'A team project: a five-degree-of-freedom arm you can watch and drive from a browser. I did the electronics, firmware and web interface; a teammate did the mechanical design.',
  problem:'Five servos had to move together and be controllable without a cable to a PC.',
  did:['Wrote the ESP-WROOM-32 firmware that drives the servos.','Added an onboard camera for live video.','Made the web page that controls all five joints from a phone or laptop.'],
  result:'A working arm controlled from a web page.',note:'A two-joint illustration. It stacks a block on its own; point to take over.'},
 {id:'lifi',cat:'Hardware',title:'Li-Fi data link',short:'Sending data, and music, between two ESP32s using light.',when:'April to May 2025',tags:['ESP32','UART','Optics','BER testing'],
  sum:'A wireless link that uses a light beam in place of radio.',
  problem:'Room light and distance both corrupt an optical signal.',
  did:['Built an ESP32-to-ESP32 link at 9600 bps.','Measured bit error rate against distance and ambient light, with logging automated in Python.','Streamed music across the link.'],
  result:'A working link with its limits measured.',note:'Real UART framing, slowed down so the bits are visible.'}];
const byId=Object.fromEntries(PROJECTS.map(p=>[p.id,p]));

/* ---------- Drawing ---------- */
let colours={},paused=reduced,clock=0,last=0;
const items=[];                               // {canvas, kind, state}
const readColours=()=>{colours=new WeakMap()};
const coloursFor=c=>{let v=colours.get(c);if(!v){const s=getComputedStyle(c);colours.set(c,v=Object.fromEntries(['ink','mute','line','acc','hot','card'].map(k=>[k,s.getPropertyValue('--'+k).trim()])))}return v};
function paint(it){
  const c=it.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
  const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  const d=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const col=coloursFor(c);x.shadowColor=col.acc;x.shadowBlur=it.kind==='net'?0:10*d;Demos[it.kind](x,w,h,clock,it.state,col);x.shadowBlur=0;it.after?.();
}
const all=()=>items.forEach(paint);
const redraw=()=>{if(paused)requestAnimationFrame(all)};
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;if(!paused){clock+=dt;detailTick?.(dt);all()}requestAnimationFrame(frame)}
function add(canvas,kind,state={}){const it={canvas,kind,state};items.push(it);return it}
function follow(it){
  const move=e=>{const r=it.canvas.getBoundingClientRect();it.state.px=(e.clientX-r.left)/r.width;it.state.py=(e.clientY-r.top)/r.height;redraw()};
  it.canvas.addEventListener('pointermove',move);it.canvas.addEventListener('pointerdown',move);
  it.canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){delete it.state.px;delete it.state.py}});
}

/* ---------- Cards ---------- */
const card=p=>`<a class="card" href="#projects/${p.id}" data-cat="${p.cat}"><canvas data-kind="${p.id}" aria-hidden="true"></canvas><div><h3>${p.title}</h3><p>${p.short}</p><small>${p.tags.slice(0,3).join(' · ')}</small></div></a>`;
if(!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);redraw()}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.reveal,#grid .card').forEach(el=>{el.classList.add('wait');io.observe(el)})}
addEventListener('pointermove',e=>{const c=e.target.closest?.('.card,.row');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')},{passive:true});
$('grid').innerHTML=PROJECTS.map(card).join('');
document.querySelectorAll('canvas[data-kind]').forEach(c=>add(c,c.dataset.kind));
/* ---------- Combined hero: cursor-lit lines, a skill graph and a boot log ---------- */
{
  const hero=document.querySelector('.hero'),field=add(hero.querySelector('.field'),'field');
  hero.addEventListener('pointermove',e=>{const r=field.canvas.getBoundingClientRect();field.state.px=(e.clientX-r.left)/r.width;field.state.py=(e.clientY-r.top)/r.height;redraw()},{passive:true});
  hero.addEventListener('pointerleave',()=>{delete field.state.px;delete field.state.py});

  const box=hero.querySelector('.graph'),net=add(box.querySelector('canvas'),'graph',{edges:[]});
  const SKILLS={c:'Embedded C',esp:'ESP32',sig:'Signals',py:'Python',hdl:'Verilog'};
  const NODES=[['jarvis','Jarvis',['py']],['radar','Radar and wearables',['py','sig','esp']],['net','Power manager',['hdl','py']],['oxygen','Oxygen monitor',['c']],['heart','Heartbeat sensor',['sig','esp']],['arm','Robotic arm',['esp']],['lifi','Li-Fi link',['esp','sig']]];
  const order=['hdl','py','c','sig','esp'],rows=['net','jarvis','radar','oxygen','heart','lifi','arm'];
  const sx=matchMedia('(max-width:900px)').matches?.32:.2,me=matchMedia('(max-width:900px)').matches?.92:.93;
  const at=(x,y)=>`style="left:${x*100}%;top:${y*100}%"`;
  const sy=Object.fromEntries(order.map((k,i)=>[k,.14+i*.18])),py=Object.fromEntries(rows.map((k,i)=>[k,.07+i*.143]));
  box.insertAdjacentHTML('beforeend',order.map(k=>`<span class="skill" ${at(sx,sy[k])}>${SKILLS[k]}</span>`).join('')+NODES.map(([id,name])=>`<a class="node" href="#projects/${id}" data-id="${id}" ${at(.5,py[id])}>${name}</a>`).join('')+`<span class="me" ${at(me,.5)}>Me</span>`);
  for(const[id,,uses]of NODES){for(const k of uses)net.state.edges.push([[sx,sy[k]],[.5,py[id]],id]);net.state.edges.push([[.5,py[id]],[me,.5],id])}
  // one highlight at a time: it cycles down the list, follows the pointer, then carries on from where the pointer left
  let at_=-1,timer;
  const light=id=>{net.state.on=id;box.querySelectorAll('.node').forEach(a=>a.classList.toggle('on',a.dataset.id===id));redraw()};
  const cycle=()=>{clearInterval(timer);timer=setInterval(()=>{if(paused||document.hidden)return;at_=(at_+1)%rows.length;light(rows[at_])},1800)};
  box.querySelectorAll('.node').forEach(a=>{
    a.onpointerenter=a.onfocus=()=>{clearInterval(timer);at_=rows.indexOf(a.dataset.id);light(a.dataset.id)};
    a.onpointerleave=a.onblur=cycle});
  cycle();

  const pre=hero.querySelector('.term pre');
  const LOG=['$ boot shishir.g','[ ok ] firmware: STM32, ESP32','[ ok ] sensing: mmWave radar, Doppler','[ ok ] network: 104 parameters loaded','[ ok ] jarvis: at your service','ready. pick a node to open a project'];
  if(reduced)pre.textContent=LOG.join('\n');
  else{let l=0,i=0;(function type(){const done=LOG.slice(0,l).join('\n'),cur=LOG[l]??'';pre.textContent=(done?done+'\n':'')+cur.slice(0,i)+'▍';
    if(l>=LOG.length){pre.textContent=done+' ▍';return}if(i<cur.length){i+=2;setTimeout(type,24)}else{l++;i=0;setTimeout(type,230)}})()}
}
const CATS=['All',...new Set(PROJECTS.map(p=>p.cat))];
$('filters').innerHTML=CATS.map((c,i)=>`<button type="button" aria-pressed="${!i}">${c}</button>`).join('');
$('filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$('filters').children].forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('grid').querySelectorAll('.card').forEach(c=>c.hidden=b.textContent!=='All'&&c.dataset.cat!==b.textContent);redraw()});

/* ---------- Project page demos ---------- */
let detail=null,detailTick=null;
const slider=(id,label,min,max,val)=>`<label>${label}<b id="${id}-v"></b><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"></label>`;
const on=(id,fn)=>$(id).addEventListener('input',e=>{fn(+e.target.value);redraw()});
const hex=a=>a.map(b=>b.toString(16).padStart(2,'0').toUpperCase()).join(' ');
const CONTROLS={
  heart(s,box){box.innerHTML=slider('flt','Filter strength',0,100,85);on('flt',v=>s.filter=v/100)},
  radar(s,box,it){box.innerHTML='<code id="rd"></code>';it.after=()=>{$('rd').textContent=s.read}},
  arm(s,box){box.innerHTML=slider('base','Base angle',-180,180,-25)+slider('grip','Gripper opening',0,100,70);on('base',v=>s.base=v);on('grip',v=>s.grip=v)},
  net(s,box){
    const F=[['Clock',115.3,3955.1,'MHz'],['Temperature',50,94.1,'°C'],['CPU load',1.2,100,'%'],['Power',4.1,39.66,'W']],MODES=['Sleep','Low power','Balanced','Performance'];
    const REAL=[['Idle',[9,48,41,7]],['Light load',[291,812,291,529]],['Busy',[374,803,405,531]],['Flat out',[835,571,993,531]]];
    box.innerHTML='<output id="mode" aria-live="polite"></output>'+F.map((f,i)=>slider('f'+i,f[0],0,1000,REAL[1][1][i])).join('')+'<div class="presets">'+REAL.map((r,i)=>`<button type="button" data-i="${i}">${r[0]}</button>`).join('')+'</div>';
    const run=()=>{const x=F.map((_,i)=>+$('f'+i).value);x.push(Math.round((1000-x[2])*(1000-x[1])/1000));
      F.forEach((f,i)=>{const v=f[1]+x[i]/1000*(f[2]-f[1]);$(`f${i}-v`).textContent=(i===3?v.toFixed(1):Math.round(v))+' '+f[3]});
      const r=infer(x);s.acts=Demos.acts(x,r);$('mode').textContent=MODES[r.mode];redraw()};
    box.addEventListener('input',run);box.querySelectorAll('button').forEach(b=>b.onclick=()=>{REAL[b.dataset.i][1].forEach((v,k)=>$('f'+k).value=v);run()});run()},
  oxygen(s,box){
    s.ox=6.8;s.pump=false;box.innerHTML='<output id="relay"></output>'+slider('dem','Oxygen demand',10,100,45)+'<code id="frame"></code>';
    let demand=.45,acc=0;on('dem',v=>demand=v/100);
    const show=()=>{const r=[1,3,4,...floatBytes(s.ox)];$('frame').textContent='Modbus reply '+hex(r)+' | CRC '+hex(crc16(r));$('relay').textContent=s.pump?'Relay on, pump running':'Relay off'};show();
    detailTick=dt=>{s.ox+=((s.pump?1.75:0)-demand*1.25)*dt;if(s.ox<5.5)s.pump=true;else if(s.ox>7.5)s.pump=false;if((acc+=dt)>.25){acc=0;show()}}},
  lifi(s,box){
    box.innerHTML='<form id="send"><input id="msg" aria-label="Message to send" maxlength="14" value="hello" autocomplete="off"><button>Send</button></form><output id="rx" aria-live="polite">&nbsp;</output>';
    let feed,got,rx;s.span=32;
    const load=t=>{s.bits=[...encode(t),...Array(10).fill(1)];s.head=0;got=0;rx='';feed=decoder();$('rx').textContent=' '};load('hello');
    $('send').onsubmit=e=>{e.preventDefault();const t=$('msg').value.replace(/[^\x20-\x7e]/g,'').trim()||'hello';load(t);if(paused){$('rx').textContent=t;redraw()}};
    detailTick=dt=>{s.head+=dt*14;while(got<s.bits.length&&s.head-got>=s.span){const ch=feed(s.bits[got++]);if(ch)$('rx').textContent=rx+=ch}if(got>=s.bits.length)load($('msg').value||'hello')}},
  jarvis(s,box){box.innerHTML='<button type="button" id="talk">Talk to the site’s Jarvis</button>';$('talk').onclick=openJarvis}
};
function showProject(p){
  if(detail)items.splice(items.indexOf(detail),1);detailTick=null;
  $('p-title').textContent=p.title;$('p-sum').textContent=p.sum;$('p-note').textContent=p.note;
  $('p-facts').innerHTML=`<h2>The problem</h2><p>${p.problem}</p><h2>What I did</h2><ul>${p.did.map(d=>`<li>${d}</li>`).join('')}</ul><h2>Outcome</h2><p>${p.result}</p><h2>Built with</h2><p class="tags">${p.tags.map(t=>`<span>${t}</span>`).join('')}</p><p>${p.when}${p.code?` · <a href="${p.code}">Code on GitHub</a>`:''}</p>`;
  const old=$('p-canvas'),c=old.cloneNode();old.replaceWith(c);c.setAttribute('role','img');c.setAttribute('aria-label','Demo of '+p.title);
  detail=add(c,p.id);follow(detail);
  const box=document.createElement('div');box.className='ctl';$('p-controls').replaceChildren(box);CONTROLS[p.id](detail.state,box,detail);
  const n=PROJECTS[(PROJECTS.indexOf(p)+1)%PROJECTS.length];$('p-next').href='#projects/'+n.id;$('p-next').textContent='Next: '+n.title+' →';
}

/* ---------- Pages ---------- */
const NAMES={home:'',projects:'Projects',experience:'Experience',about:'About',contact:'Contact'};
let first=true;
function route(){
  let [page,id]=location.hash.slice(1).split('/');
  if(page==='main'){$('main').focus();return}
  if(!(page in NAMES))page='home';
  const p=page==='projects'&&byId[id],view=p?'project':page;
  const swap=()=>{
    document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.dataset.view===view));
    if(p)showProject(p);
    document.querySelectorAll('.bar nav a').forEach(a=>a.getAttribute('href')==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    document.title=p||NAMES[page]?(p?p.title:NAMES[page])+' | Shishir G':'Shishir G | Embedded systems and firmware';
    scrollTo(0,0);all();
    if(!first){const h=document.querySelector('.view.on h1');h.tabIndex=-1;h.focus({preventScroll:true})}
  };
  swap();
  first=false;
}
addEventListener('hashchange',route);

/* ---------- Buttons ---------- */
function flip(){
  const next=root.dataset.theme==='dark'?'light':'dark';
  root.dataset.theme=next;try{localStorage.theme=next}catch{}
  label();readColours();all();dispatchEvent(new Event('themechange'));
}
const label=()=>$('theme').setAttribute('aria-label',root.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme');
$('theme').onclick=flip;
const motion=()=>{$('motion').setAttribute('aria-pressed',paused);$('motion').setAttribute('aria-label',paused?'Play animations':'Pause animations')};
$('motion').onclick=()=>{paused=!paused;root.dataset.paused=paused;motion()};
$('copy').onclick=async e=>{const b=e.currentTarget.querySelector('span');try{await navigator.clipboard.writeText('shishir.girish@gmail.com');b.textContent='Copied. Talk soon.'}catch{b.textContent='Select the address to copy'}setTimeout(()=>b.textContent='Copy email',2000)};
const wire=add(document.querySelector('[data-demo=uart]'),'uart');
function note(){
  const t=$('note').value,ascii=t.replace(/[^\x20-\x7e]/g,'').slice(0,60);wire.state.text=ascii;
  $('bits').textContent=[...ascii.slice(0,8)].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ')+(ascii.length>8?' …':'');
  const su=encodeURIComponent('Hello from your website'),body=encodeURIComponent(t);$('send-mail').href='https://mail.google.com/mail/?view=cm&fs=1&to=shishir.girish@gmail.com&su='+su+'&body='+body;$('send-app').href='mailto:shishir.girish@gmail.com?subject='+su+'&body='+body;redraw();
}
const OPENERS={'Internship or role':'Hi Shishir, we have a role you might like.','A sensor problem':'Hi Shishir, I have a noisy signal and need a second pair of eyes.','Jarvis sent me':'Hi Shishir, your butler says you are worth talking to.'};
$('openers').innerHTML=Object.keys(OPENERS).map(k=>`<button type="button">${k}</button>`).join('');
$('openers').onclick=e=>{const b=e.target.closest('button');if(b){$('note').value=OPENERS[b.textContent];note()}};
$('note').oninput=note;$('send-mail').onclick=()=>{wire.state.boost=90};note();
addEventListener('resize',redraw);addEventListener('scroll',redraw,{passive:true});

/* ---------- Jarvis, a scripted guide ---------- */
let typing=0;
const go=h=>{location.hash=h};
const RULES=[
 [/theme|\blights?\b(?! link)|\bdark\b/,()=>{setTimeout(flip,400);return'Changing the lights. I do enjoy a little drama.'}],
 [/radar|gesture|wearable|\bble\b/,()=>{go('projects/radar');return'The radar work from IIIT Bangalore. Do wave; it notices.'}],
 [/heart|pulse|doppler/,()=>{go('projects/heart');return'A heartbeat without contact. Turn the filter down to see what he was up against.'}],
 [/neural|network|chip|power|verilog|asic/,()=>{go('projects/net');return'The power manager, running its original weights.'}],
 [/fish|oxygen|modbus|stm32|firmware/,()=>{go('projects/oxygen');return'The oxygen monitor from Revaron Private Limited. Kindly keep the fish alive.'}],
 [/li[- ]?fi|light link/,()=>{go('projects/lifi');return'Data by lamp. Send a message and watch the bits.'}],
 [/\barm\b|robot/,()=>{go('projects/arm');return'The robotic arm. I have asked for a pair. No answer yet.'}],
 [/jarvis|yourself|are you (a |an )?(real|human|bot|ai)|\breal\b/,()=>{go('projects/jarvis');return'Here I follow a script. The real one hears his name, searches Shishir’s files and rings his alarms.'}],
 [/contact|e?mail|hire|available|reach|linkedin|\bjob\b/,()=>{go('contact');return'You may write to him at shishir.girish@gmail.com.'}],
 [/experience|intern|\bwork|resume|\bcv\b/,()=>{go('experience');return'Two internships: IIIT Bangalore and Revaron Private Limited. The details are on screen.'}],
 [/skill|study|educat|college|cgpa|where.*(based|from|live)|\bwho\b|\bshishir\b|about (him|you)/,()=>{go('about');return'Final-year electronics student at BMS College of Engineering, CGPA 8.57, graduating in 2027.'}],
 [/project|show|tour|built|build/,()=>{go('projects');return'Seven projects. I would start with the radar, though I am biased towards the assistant.'}],
 [/\bhi\b|hello|hey|namaste/,()=>'Good day. Shall I show you around?'],
 [/thank|bye/,()=>'At your service.']];
function say(t){
  const p=document.createElement('p');$('log').append(p);const me=++typing;let i=0;
  const wave=()=>items.forEach(it=>{if(it.kind==='jarvis')it.state.talk=.7});
  if(reduced){p.textContent=t;$('log').scrollTop=1e5;return}
  (function type(){if(me!==typing){p.textContent=t;return}p.textContent=t.slice(0,i+=2);wave();$('log').scrollTop=1e5;if(i<t.length)setTimeout(type,24)})();
}
function ask(q){const m=document.createElement('p');m.className='me';m.textContent=q;$('log').append(m);const r=RULES.find(([re])=>re.test(q.toLowerCase()));say(r?r[1]():'That is beyond my script. Try the projects, his experience or how to reach him.')}
function openJarvis(){$('butler').hidden=false;$('call').hidden=true;if(!$('log').children.length)say('Good day. I am Jarvis. What would you like to see?');if(innerWidth>680)$('q').focus()}
function shut(){$('butler').hidden=true;$('call').hidden=false;typing++}
$('call').onclick=openJarvis;$('bye').onclick=()=>{shut();$('call').focus()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('butler').hidden)shut()});
$('asks').innerHTML=['Show me the projects','His experience','Switch the lights'].map(t=>`<button type="button">${t}</button>`).join('');
$('asks').onclick=e=>{const b=e.target.closest('button');if(b)ask(b.textContent)};
$('ask').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(q){ask(q);$('q').value=''}};

root.dataset.paused=paused;label();motion();readColours();route();
document.fonts.ready.then(all);
requestAnimationFrame(frame);
}
