'use strict';
{
const $=id=>document.getElementById(id),root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;

const PROJECTS=[
 {id:'jarvis',shotsTitle:'On my laptop and phone',look:'pair',shots:[['jarvis-laptop.webp',1400,887,'Jarvis running in a laptop window with a glowing orange orb','The laptop app, waiting to be asked.'],['jarvis-phone.webp',412,916,'Jarvis on a phone, replying Paused, sir','On the phone.']],code:'https://github.com/Shishir1607/jarvis-assistant',cat:'AI and software',title:'Jarvis, a personal voice assistant',short:'Hands-free assistant for laptop and phone with a dry butler’s manners.',when:'October 2026 to now',tags:['Python','FastAPI','React','Flutter','MQTT','ESP32-S3'],
  sum:'A hands-free assistant modelled on J.A.R.V.I.S. that understands my Indian accent, runs on free AI models, controls my light strip and can work in laptop apps by itself.',
  problem:'I wanted one assistant across my laptop, phone and voice that knew my own notes and stayed under my control.',
  did:['Matched each question to a small or a strong AI model, with the next one taking over if one fails.','Moved key actions into code after AI models claimed jobs they had not done.','Let it use laptop apps such as Calculator with its own cursor, partly adapted from the open-source Open Ultron.','Connected an ESP32-S3 light strip running WLED that changes colour by voice, or follows the music or the video on screen. One phrase can run a whole routine.','Built an Android app that reaches the laptop over Wi-Fi, Bluetooth or an internet relay, and still answers when the laptop is off.','Let it search over 350 of my documents and cite the file it used, and draft emails that it has no way to send.'],
  result:'One conversation and one memory across the laptop and the phone.',note:'An illustration. The real assistant runs on my laptop and phone.'},
 {id:'radar',shotsTitle:'On the lab desk',look:'full',shots:[['radar-setup.webp',1245,500,'A red Texas Instruments radar board, a Raspberry Pi and an ESP32 on a breadboard with two small sensors, all powered on','<b>The real setup.</b> On the left, the radar that reads gestures. In the middle, the Raspberry Pi gateway. On the right, the wearable on its breadboard: an ESP32 with the pulse and temperature sensors.']],code:'https://github.com/Shishir1607/gesture-detection-ccs',cat:'Sensing',title:'Radar gestures and health wearables',short:'A radar that reads distress gestures without a camera, plus BLE wearables.',when:'June to July 2026',tags:['TI AWR6843AOP','ESP32','BLE','Python','MATLAB','UART'],
  sum:'Research work at IIIT Bangalore: detecting distress gestures with a 60 GHz radar, and building wearables that report pulse and temperature.',
  problem:'The radar’s built-in classifier recognised ten gestures, and only some of them mattered for this use.',
  did:['Adapted TI’s example firmware: suppressed 5 of the 10 classes without retraining, and lowered the detection threshold so smaller movements register.','Wrote a Python capture pipeline running at 921,600 baud.','Recorded 100 labelled trials across 5 classes and validated them in MATLAB.','Built ESP32 wearables with pulse and temperature sensors, reporting over BLE to a Raspberry Pi gateway.'],
  result:'A narrower gesture detector with a labelled data set, and wearables feeding a clinical monitoring system.',note:'A simulated view of the radar and the wearable. Move your pointer to look around.'},
 {id:'net',shotsTitle:'The circuit, layer by layer',look:'wide',shots:[['nn-circuit.webp',1491,469,'Circuit diagram: five inputs feed layer 1, which feeds layer 2, then layer 3, which outputs the power mode','<b>Read it from left to right.</b> This is the Verilog design as drawn by Vivado.<ol><li><b>Five inputs</b>Readings from the processor, such as clock, temperature and load.</li><li><b>Layer 1</b>Eight neurons look for patterns in the readings.</li><li><b>Layer 2</b>Four neurons combine those patterns.</li><li><b>Layer 3</b>Scores the four power modes, and the highest one wins.</li></ol>']],code:'https://github.com/Shishir1607/nn-power-management',cat:'AI and software',title:'Neural network power manager',short:'A 104-parameter network that picks a CPU’s power mode in hardware.',when:'February to May 2026',tags:['Verilog','Quantization','Python','FPGA/ASIC flow'],
  sum:'A four-person team project: a small neural network in hardware that chooses a processor’s power mode from its clock, temperature, load and power.',
  problem:'The decision has to be quick and cheap enough to live on the chip, using whole-number arithmetic.',
  did:['Collected 6,326 real readings from an AMD Ryzen 7 laptop and prepared them for training.','Trained the network and compared it against baseline models.','Quantized it to fixed-point integers and exported the weights and test vectors for the hardware design.','Helped with the Verilog. My teammates handled the ASIC flow.'],
  result:'92.9% accuracy on the test set, with 104 parameters and 127 cycles (1.27 µs) per decision at 100 MHz. In simulation, the hardware gave the same answer as the fixed-point model on all 6,326 real readings.',note:'The real integer weights run in this demo.'},
 {id:'oxygen',shotsTitle:'On my desk',shots:[['oxygen-bench.webp',540,300,'STM32 board wired to a relay and a lit LCD on a desk','The working setup: an STM32 board with a live oxygen and temperature reading on the LCD.'],['oxygen-readings.webp',710,396,'Serial monitor showing raw Modbus replies and decoded oxygen values','Real sensor replies: the raw Modbus bytes, then the decoded oxygen and temperature.']],cat:'Firmware',title:'Dissolved-oxygen monitor',short:'STM32 firmware reading an industrial sensor and switching a relay.',when:'October 2025 to May 2026',tags:['STM32F446RE','Mbed OS','RS485','Modbus RTU'],
  sum:'Industrial work at Revaron Private Limited: read a dissolved-oxygen probe reliably and act on the reading.',
  problem:'The link has to reject corrupted frames, and the relay must not chatter around a threshold.',
  did:['Polled the sensor over RS485 with Modbus RTU and checked every CRC16.','Converted the returned bytes into a floating-point reading.','Switched a relay with hysteresis and logged data in Python.'],
  result:'Working firmware that reads the real sensor, with written test procedures and pass criteria.',note:'The tank and thresholds are simulated; the CRC is computed live.'},
 {id:'heart',shotsTitle:'On the bench',shots:[['heart-setup.webp',1200,676,'Doppler sensor wired to a circuit on a breadboard','The sensor wired to the circuit on a breadboard.'],['heart-sensor.webp',1200,676,'Close view of the green HB100 sensor board','The HB100 sensor up close. It picks up chest movement without contact.']],code:'https://github.com/Shishir1607/hb100-heart-rate-monitor',cat:'Sensing',title:'Contactless heartbeat detector',short:'A microwave Doppler sensor that picks a pulse out of noise.',when:'December 2025 to February 2026',tags:['HB100','ESP32','Analog front end','FFT'],
  sum:'Detecting a heartbeat without touching anyone, using the tiny movement of the chest.',
  problem:'The signal is a fraction of a millimetre of motion, buried in noise.',
  story:{title:'The hard part: my own laptop',steps:[['What went wrong','The readings were always noisy. Most of the noise came from my own laptop, sitting on the same table as the sensor, and from other electrical interference around it.'],['What I tried','I built an amplifier stage to lift the tiny signal, and a band-pass filter with op-amps to let through only the range where a heart beats. Noise still got in.'],['What worked','I kept the filter and added an FFT in software. It takes about five seconds of signal, splits it into frequencies and picks the strongest one between 60 and 120 beats a minute.']],
   charts:[['raw','A noisy signal with the pulse hidden inside','<b>Before.</b> There is a pulse in here. Can you see it?'],['fft','The same signal split into frequencies, with one tall bar at the pulse','<b>After the FFT.</b> The same signal, sorted by speed. Now the pulse stands out. The tall bars on the right are too fast to be a heartbeat, so they are ignored.']],foot:'These graphs use made-up noise, but the steps are the same as in my ESP32 code.'},
  did:['Designed the amplifier and band-pass filter for the HB100 Doppler module.','Sampled the amplified signal on an ESP32 and filtered out noise.','Estimated the pulse with an FFT and showed it on a web page.'],
  result:'A working prototype that reads a pulse without touching the skin. It is an experiment, not a medical device, and I have not yet checked its accuracy against a medical monitor.',note:'A simulated pulse. Every ridge is one beat, coming towards you. Turn the filter down to see the problem.'},
 {id:'arm',shotsTitle:'The arm itself',look:'tall',shots:[['arm.webp',880,1200,'Yellow and black robotic arm standing upright, wired to an ESP32 board','<b>The real arm at full stretch.</b> The ESP32 board and the batteries that run it are wired up at the base. Each joint has its own servo and its own pin.<ol><li><b>Base</b>GPIO 13</li><li><b>Shoulder</b>GPIO 12</li><li><b>Elbow</b>GPIO 14</li><li><b>Wrist</b>GPIO 27</li><li><b>Gripper</b>GPIO 26</li></ol>']],code:'https://github.com/Shishir1607/esp32-robotic-arm',cat:'Hardware',title:'Five-axis robotic arm',short:'ESP32 arm with a camera and a web control panel.',when:'August to November 2025',tags:['ESP32','MG996 servos','Live video','Web UI'],
  sum:'A team project: a five-degree-of-freedom arm you can watch and drive from a browser. I did the electronics, firmware and web interface; a teammate did the mechanical design.',
  problem:'Five servos had to move together and be controllable without a cable to a PC.',
  did:['Wrote the ESP-WROOM-32 firmware that drives the servos.','Added an onboard camera for live video.','Made the web page that controls all five joints from a phone or laptop.'],
  result:'A working arm controlled from a web page.',note:'An illustration. It moves a block on its own; point to take over.'},
 {id:'flappy',code:'https://github.com/Shishir1607/Flappy-Birds',cat:'Firmware',title:'Flappy Bird on an ESP32',short:'A one-button game on a tiny screen, and you can play it here.',when:'August 2025',tags:['ESP32','SSD1306 OLED','C++','I2C'],
  sum:'A Flappy Bird clone that runs on an ESP32 with a 128 by 64 pixel screen and a single button.',
  problem:'The whole game, from physics to drawing, has to fit into a steady 30 frames a second on a small chip.',
  did:['Wrote the game loop with a fixed 30 frames a second limiter.','Added gravity, flapping and collision checks.','Made pipes with random gaps, and a game over screen that restarts on its own.','Drove the OLED screen over I2C and read the button with an internal pull-up.'],
  result:'A playable game in about 90 lines of C++.',note:'This copy uses the same numbers as the ESP32 code. Only the score is new.'},
 {id:'lifi',code:'https://github.com/Shishir1607/Shishir-s-LIFI-Project',cat:'Hardware',title:'Li-Fi data link',short:'Sending Morse code, and music, between two ESP32s using light.',when:'April to May 2025',tags:['ESP32','Morse code','Optics','SSD1306 OLED','BER testing'],
  sum:'A wireless link that uses a light beam in place of radio.',
  problem:'Room light and distance both corrupt an optical signal.',
  did:['Made one ESP32 turn typed text into Morse code with a lookup function, and flash it from an LED.','Made a second ESP32 time each flash from a light sensor, decode the Morse and show the message on an OLED screen.','Measured bit error rate against distance and ambient light, with logging automated in Python.','Streamed music across the link.'],
  result:'A working link with its limits measured.',note:'Real Morse code with the timing from my ESP32 code, about twice as fast. Try your own letters and numbers.'}];
const byId=Object.fromEntries(PROJECTS.map(p=>[p.id,p]));

/* ---------- Drawing ---------- */
let colours={},paused=reduced,clock=0,last=0;
const items=[];                               // {canvas, kind, state}
const readColours=()=>{colours=new WeakMap()};
const coloursFor=c=>{let v=colours.get(c);if(!v){const s=getComputedStyle(c);colours.set(c,v=Object.fromEntries(['ink','mute','line','acc','hot','card'].map(k=>[k,s.getPropertyValue('--'+k).trim()])))}return v};
function paint(it){
  const c=it.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
  const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
  if(it.lite&&c.parentElement.style.visibility==='hidden')return;
  const d=it.lite?1:Math.min(devicePixelRatio||1,small.matches?1.5:2);if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const col=coloursFor(c);x.shadowColor=col.acc;x.shadowBlur=it.lite||small.matches||it.kind==='net'?0:10*d;Demos[it.kind](x,w,h,clock,it.state,col);x.shadowBlur=0;it.after?.();
}
let turn=0;const all=()=>{turn++;items.forEach((it,i)=>{if(paused||!it.lite||(turn+i)%4===0)paint(it)})};      // cards in the reel take turns
const redraw=()=>{if(paused)requestAnimationFrame(all)};
const small=matchMedia('(max-width:700px)');
function frame(t){if(small.matches&&t-last<30){requestAnimationFrame(frame);return}const dt=Math.min((t-last)/1000,.05);last=t;if(!paused){clock+=dt;detailTick?.(dt);all()}requestAnimationFrame(frame)}
function add(canvas,kind,state={}){const it={canvas,kind,state};items.push(it);return it}
function follow(it){
  const move=e=>{const r=it.canvas.getBoundingClientRect();it.state.px=(e.clientX-r.left)/r.width;it.state.py=(e.clientY-r.top)/r.height;redraw()};
  it.canvas.addEventListener('pointermove',move);it.canvas.addEventListener('pointerdown',move);
  it.canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){delete it.state.px;delete it.state.py}});
}

/* ---------- Cards ---------- */
const card=p=>`<a class="card" href="#projects/${p.id}" data-cat="${p.cat}"><canvas data-kind="${p.id}" aria-hidden="true"></canvas>${p.shots?`<img class="real" src="img/t-${p.id}.webp?v=3" width="92" height="92" alt="" loading="lazy" decoding="async">`:''}<div><span class="date">${p.when}</span><h3 role="heading" aria-level="2">${p.title}</h3><p>${p.short}</p><small>${p.tags.slice(0,3).join(' · ')}</small></div></a>`;
if(!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);redraw()}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.reveal,#grid .card').forEach(el=>{el.classList.add('wait');io.observe(el)})}
addEventListener('pointermove',e=>{const c=e.target.closest?.('.card,.row');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px');if(!reduced&&e.pointerType==='mouse'){c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*9+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*7+'deg')}},{passive:true});
$('grid').innerHTML=PROJECTS.map(card).join('');
document.querySelectorAll('canvas[data-kind]').forEach(c=>add(c,c.dataset.kind));
const CATS=['All',...new Set(PROJECTS.map(p=>p.cat))];
$('filters').innerHTML=CATS.map((c,i)=>`<button type="button" aria-pressed="${!i}">${c}</button>`).join('');
$('filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;[...$('filters').children].forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('grid').querySelectorAll('.card').forEach(c=>c.hidden=b.textContent!=='All'&&c.dataset.cat!==b.textContent);redraw()});

/* ---------- The reel of projects under my name ---------- */
{
  const SHOW=[['arm','Robotic arm','You drive it from a browser',1],['radar','Radar gestures','Notices a call for help',1],['flappy','Flappy Bird','My game, on a tiny ESP32 screen'],['heart','Heartbeat detector','Finds a pulse without touching you',1],['jarvis','Jarvis','My own voice assistant',1],['lifi','Li-Fi link','Sends Morse code with light'],['net','Neural network','A tiny brain in a chip, layer by layer',1],['oxygen','Oxygen monitor','Watches the water for fish',1]];
  const reel=$('reel');reel.innerHTML=SHOW.map(([id,name,line,photo])=>`<a href="#projects/${id}" draggable="false">${photo?`<img src="img/r-${id}.webp" width="640" height="720" alt="" draggable="false" decoding="async">`:'<canvas aria-hidden="true"></canvas>'}<span><b>${name}</b>${line}</span></a>`).join('');
  const cards=[...reel.children];cards.forEach((c,i)=>{if(!SHOW[i][3])add(c.firstElementChild,SHOW[i][0]).lite=true});
  let W=0,step=0,pos=0,speed=0,goal=null,from=null,moved=0,over=false,then=0;
  const size=()=>{W=reel.clientWidth;if(!W)return;step=Math.max(cards[0].offsetWidth+18,(W+cards[0].offsetWidth*1.3)/8);place()};
  const place=()=>{const n=cards.length*step;cards.forEach((c,i)=>{let x=((i*step-pos)%n+n)%n;if(x>n/2)x-=n;const u=x/Math.max(W,900);          // edges turn in and come forward, like the inside of a drum
    c.style.transform=`translateX(${x}px) translateZ(${u*u*520-90}px) rotateY(${-u*62}deg)`;c.style.visibility=Math.abs(x)>W*.5+step*1.2?'hidden':'visible'});if(paused)redraw()};
  const tick=t=>{requestAnimationFrame(tick);const dt=Math.min((t-then)/1000,.05);then=t;if(!reel.clientWidth||scrollY>innerHeight||document.hidden)return;if(reel.clientWidth!==W)size();
    if(from!==null)return;
    if(goal!==null){const d=goal-pos;pos+=paused?d:d*Math.min(1,dt*7);if(Math.abs(goal-pos)<.5)goal=null;place();return}
    const want=paused||over?0:26;speed+=(want-speed)*Math.min(1,dt*2.5);if(Math.abs(speed)>.3){pos+=speed*dt;place()}};
  requestAnimationFrame(tick);addEventListener('resize',size);
  reel.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=true});reel.addEventListener('pointerleave',()=>over=false);
  let lx=0,lt=0;
  reel.addEventListener('pointerdown',e=>{if(e.button)return;from=lx=e.clientX;lt=e.timeStamp;moved=0;speed=0;goal=null});
  addEventListener('pointermove',e=>{if(from===null)return;const d=e.clientX-lx;moved+=Math.abs(d);pos-=d;const q=Math.max(1,e.timeStamp-lt);speed=Math.max(-1600,Math.min(1600,-d/q*1000));lx=e.clientX;lt=e.timeStamp;if(moved>6)reel.classList.add('drag');place()},{passive:true});
  const drop=()=>{if(from===null)return;from=null;if(paused)speed=0;setTimeout(()=>reel.classList.remove('drag'),0)};addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  reel.addEventListener('click',e=>{if(moved>6){e.preventDefault();moved=0}});
  reel.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();pos+=e.deltaX;place()}},{passive:false});
  reel.addEventListener('focusin',e=>{const i=cards.indexOf(e.target);if(i<0||!e.target.matches(':focus-visible'))return;const n=cards.length*step;let d=((i*step-pos)%n+n)%n;if(d>n/2)d-=n;goal=pos+d});
}

/* ---------- The game ---------- */
let best=0;try{best=+localStorage.flappy||0}catch{}
function playable(it,button,out){
  const s=it.state,b=$(button),show=()=>{const t=s.play?`Score <b>${s.g.score}</b> Best <b>${best}</b>`:best?`Best <b>${best}</b>`:'It is playing itself. Take over?';if(t!==s.said)$(out).innerHTML=s.said=t};
  s.crash=n=>{if(!s.play)return;s.ended=performance.now();if(n>best){best=n;try{localStorage.flappy=n}catch{}}s.down=false;b.textContent='Play again';show()};
  const loop=()=>{if(!s.play||!it.canvas.isConnected)return;if(!it.canvas.clientWidth){stop();return}if(paused)paint(it);show();requestAnimationFrame(loop)};
  const stop=()=>{s.play=s.down=false;s.g=flappyNew();s.over=0;b.textContent='Play';show()};
  const press=()=>{
    if(!s.play){s.play=true;s.g=flappyNew();s.over=0;s.tap=true;b.textContent='Flap';loop()}
    else if(s.over){if(performance.now()-s.ended<450)return;s.g=flappyNew();s.over=0;s.tap=true;b.textContent='Flap'}
    else{s.tap=s.down=true}};
  const lift=()=>{s.down=false};
  for(const el of[b,it.canvas]){el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();b.focus({preventScroll:true});press()});el.addEventListener('contextmenu',e=>e.preventDefault())}
  addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
  b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)press()}});b.addEventListener('keyup',lift);
  b.addEventListener('click',e=>{if(!e.detail&&!s.play)press()});        // screen readers
  show();
}
playable(add($('oled'),'flappy',{bare:true}),'flap','score');

/* ---------- Project page demos ---------- */
let detail=null,detailTick=null;const extra=[];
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
    box.innerHTML='<form id="send"><input id="msg" aria-label="Message to send" maxlength="14" value="hello world" autocomplete="off"><button>Send</button></form><output id="rx" aria-live="polite">&nbsp;</output>';
    let feed,got,rx;s.span=32;
    const load=t=>{Object.assign(s,morse(t));s.bits.push(...Array(45).fill(0));s.head=0;got=0;rx='';feed=demorse();$('rx').textContent='\u00a0'};load('hello world');
    $('send').onsubmit=e=>{e.preventDefault();const t=clean($('msg').value)||'HELLO WORLD';load(t);if(paused){$('rx').textContent=t;redraw()}};
    detailTick=dt=>{s.head+=dt*11;while(got<s.bits.length&&s.head-got>=s.span){const ch=feed(s.bits[got++]);if(ch)$('rx').textContent=rx+=ch}if(got>=s.bits.length)load(clean($('msg').value)||'HELLO WORLD')}},
  flappy(s,box,it){box.innerHTML='<button type="button" class="go" id="flap2">Play</button><output id="score2" class="score"></output>';playable(it,'flap2','score2')},
  jarvis(s,box){box.innerHTML='<button type="button" id="talk">Talk to the site’s Jarvis</button>';$('talk').onclick=openJarvis}
};
function showProject(p){
  if(detail)items.splice(items.indexOf(detail),1);detailTick=null;
  $('p-title').textContent=p.title;$('p-sum').textContent=p.sum;$('p-note').textContent=p.note;
  $('p-facts').innerHTML=`<h2>The problem</h2><p>${p.problem}</p><h2>What I did</h2><ul>${p.did.map(d=>`<li>${d}</li>`).join('')}</ul><h2>Outcome</h2><p>${p.result}</p><h2>Built with</h2><p class="tags">${p.tags.map(t=>`<span>${t}</span>`).join('')}</p><p>${p.when}</p>${p.code?`<p class="code"><a class="btn ghost" href="${p.code}" target="_blank" rel="noopener">${p.id==='radar'?'Radar code':'Code'} on GitHub ↗</a></p>`:''}`;
  $('p-shots').innerHTML=p.shots?`<h2 class="sub">${p.shotsTitle}</h2><div class="shots ${p.look||'n'+p.shots.length}">${p.shots.map(([f,w,h,alt,cap])=>`<figure><img src="img/${f}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`).join('')}</div>`:'';
  extra.splice(0).forEach(i=>items.splice(items.indexOf(i),1));const S=p.story;
  $('p-story').innerHTML=S?`<h2 class="sub">${S.title}</h2><div class="ways-of">${S.steps.map(([h,t])=>`<div><h3>${h}</h3><p>${t}</p></div>`).join('')}</div><div class="shots n2 charts">${S.charts.map(([k,alt,cap])=>`<figure><canvas data-k="${k}" role="img" aria-label="${alt}"></canvas><figcaption>${cap}</figcaption></figure>`).join('')}</div><p class="note">${S.foot}</p>`:'';
  $('p-story').querySelectorAll('canvas').forEach(c=>extra.push(add(c,c.dataset.k)));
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
    root.removeAttribute('data-boot');document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.dataset.view===view));
    if(p)showProject(p);
    document.querySelectorAll('.bar nav a').forEach(a=>a.getAttribute('href')==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    document.title=p||NAMES[page]?(p?p.title:NAMES[page])+' | Shishir G':'Shishir G | Embedded systems and firmware';
    scrollTo(0,0);if(!first||paused||!small.matches)all();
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
 [/phone|mobile|\bcall\b|number/,()=>{go('contact');return'His number is +91 91489 19485. Do be polite; he is an engineer.'}],
 [/github|\bcode\b|repo/,()=>{go('contact');return'His code lives at github.com/Shishir1607. The button is on this page.'}],
 [/salary|\bpay\b|\bctc\b|stipend/,()=>{go('contact');return'I never discuss money. You had better ask him directly.'}],
 [/rtos|linux|bootloader|interrupt|\btimers?\b|drivers?\b|python|embedded|skill|language|tools/,()=>{go('about');setTimeout(()=>document.querySelector('.skills').scrollIntoView({block:'center'}),150);return'His full list of skills is on screen: languages, hardware, firmware, protocols and tools.'}],
 [/where|\bcity\b|locat|relocat|bengaluru|bangalore/,()=>{go('about');return'He is based in Bengaluru, India.'}],
 [/graduat|notice period|\bjoin\b|when/,()=>{go('about');return'He graduates in 2027 and is open to firmware roles.'}],
 [/radar|gesture|wearable|\bble\b/,()=>{go('projects/radar');return'The radar work from IIIT Bangalore. Do wave; it notices.'}],
 [/heart|pulse|doppler/,()=>{go('projects/heart');return'A heartbeat without contact. Turn the filter down to see what he was up against.'}],
 [/neural|network|chip|power|verilog|asic/,()=>{go('projects/net');return'The power manager, running its original weights.'}],
 [/fish|oxygen|modbus|stm32|firmware/,()=>{go('projects/oxygen');return'The oxygen monitor from Revaron Private Limited. Kindly keep the fish alive.'}],
 [/li[- ]?fi|light link/,()=>{go('projects/lifi');return'Morse code by lamp. Send a message and watch it flash.'}],
 [/game|flappy|bird|\bplay\b|bored/,()=>{go('projects/flappy');return'A game, in working hours. I shall not tell anyone. Press Play, then tap to flap.'}],
 [/\barm\b|robot/,()=>{go('projects/arm');return'The robotic arm. I have asked for a pair. No answer yet.'}],
 [/jarvis|yourself|are you (a |an )?(real|human|bot|ai)|\breal\b/,()=>{go('projects/jarvis');return'Here I follow a script. The real one searches Shishir’s files, rings his alarms and runs his lights.'}],
 [/contact|e?mail|hire|available|reach|linkedin|\bjob\b/,()=>{go('contact');return'You may write to him at shishir.girish@gmail.com.'}],
 [/r[eé]sum[eé]|\bcv\b/,()=>{go('contact');return'His résumé is on this page, ready to download.'}],
 [/experience|intern|\bwork/,()=>{go('experience');return'Two internships: IIIT Bangalore and Revaron Private Limited. The details are on screen.'}],
 [/skill|study|educat|college|cgpa|where.*(based|from|live)|\bwho\b|\bshishir\b|about (him|you)/,()=>{go('about');return'Final-year electronics student at BMS College of Engineering, CGPA 8.57, graduating in 2027.'}],
 [/project|show|tour|built|build/,()=>{go('projects');return'Eight projects. I would start with the radar, though I am biased towards the assistant.'}],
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
const begin=()=>{all();requestAnimationFrame(frame)};      // phones show the words first, then the demos
if(small.matches&&!paused)addEventListener('load',()=>setTimeout(begin,500),{once:true});else document.fonts.ready.then(begin);
}
