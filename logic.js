'use strict';
/* ---------- Pure logic (also run by test.js in Node) ---------- */

// Weights from nn-power-management/verilog/power_mlp_top.v: x1000 weights, x1e6 biases.
const W1=[[-204,834,-676,-1250,1566],[729,-275,975,2069,335],[-106,465,-212,-1499,1485],[285,47,497,1124,324],[315,-218,406,1833,-8],[-206,-126,-269,42,-442],[-80,4,-186,-1497,1179],[393,-199,572,1308,464]];
const B1=[1549626,-76712,1446509,-165209,152380,-195509,1537917,-89662];
const W2=[[180,-215,-350,-137,-271,290,102,146],[-41,-6,162,-291,22,-241,-19,-122],[1766,-1378,2416,-624,-1240,-211,2898,-974],[284,-307,-407,-277,-238,143,70,264]];
const B2=[-182584,-330481,1189913,-198441];
const W3=[[303,-37,1282,-343],[-252,58,784,-172],[298,278,-513,-268],[458,-248,-6086,-487]];
const B3=[-7578354,-1792502,3147357,5905848];
const layer=(W,B,x)=>W.map((w,i)=>w.reduce((s,v,j)=>s+v*x[j],B[i]));
const relu=a=>a.map(v=>v<0?0:Math.floor(v/1024)); // the hardware's >>>10
function infer(x){const h1=relu(layer(W1,B1,x)),h2=relu(layer(W2,B2,h1)),z=layer(W3,B3,h2);return{h1,h2,z,mode:z.indexOf(Math.max(...z))}}

// UART 8N1: start bit, eight data bits (LSB first), stop bit.
const encode=s=>[...s].flatMap(c=>{const n=c.charCodeAt(0);return[0,...Array.from({length:8},(_,i)=>n>>i&1),1]});

// Morse code for the Li-Fi link, with standard timing: dot 1, dash 3, gap 1, between letters 3, between words 7.
const MORSE=Object.fromEntries('A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----.'.split(' ').map(v=>[v[0],v.slice(1)]).concat([['.','.-.-.-'],[',','--..--'],['?','..--..'],['!','-.-.--'],['/','-..-.'],['-','-....-']]));
const LETTER=Object.fromEntries(Object.entries(MORSE).map(([a,b])=>[b,a]));
const clean=t=>[...t.toUpperCase()].filter(c=>c===' '||MORSE[c]).join('').replace(/ +/g,' ').trim();
function morse(text){                                    // the light, unit by unit, and where each letter sits
  const bits=[],marks=[];
  for(const c of clean(text)){if(c===' '){bits.push(0,0,0,0);continue}
    const start=bits.length;[...MORSE[c]].forEach((d,i)=>{if(i)bits.push(0);bits.push(...(d==='.'?[1]:[1,1,1]))});marks.push({c,code:MORSE[c],start,len:bits.length-start});bits.push(0,0,0)}
  return{bits,marks}}
function demorse(){let on=0,off=0,code='';return b=>{      // the receiver: long or short flash, then the gap says when a letter ends
  if(b){on++;off=0;return}
  if(on){code+=on>=2?'-':'.';on=0}
  off++;if(off===3&&code){const c=LETTER[code]||'?';code='';return c}if(off===7)return' '}}

function crc16(bytes){let c=0xffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=c&1?c>>1^0xa001:c>>1}return[c&255,c>>8]}
const floatBytes=f=>{const d=new DataView(new ArrayBuffer(4));d.setFloat32(0,f);return[0,1,2,3].map(i=>d.getUint8(i))};

// Flappy Bird from FlappyBird.ino: a 128x64 screen, 30 steps a second, same numbers. The score is an extra for the web.
const flappyNew=()=>({y:32,v:0,px:128,ph:20,score:0});
function flappyStep(g,pressed,rand=Math.random){          // returns true when the bird crashes
  g.v+=.3;g.y+=g.v;if(pressed)g.v=-3;
  g.px--;if(g.px<-10){g.px=128;g.ph=10+Math.floor(rand()*14)}
  if(g.y<0||g.y>64)return true;
  if(g.px<20&&g.px>10&&(g.y<g.ph||g.y>g.ph+30))return true;
  if(g.px===10)g.score++;return false}

// The same recipe as heart_rate_monitor.ino: 512 samples at 100 Hz, mean removed, Hamming window, strongest peak from 60 to 120 BPM.
const hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const noisy=i=>Math.sin(i*.0754)+(hash(i)+hash(i+9999)-1)*5+1.3*Math.sin(i*.2136);       // made-up input: a 72 BPM pulse, random noise and a steady hum
function spectrum(start,N=512,rate=100,bins=24){
  const v=Array.from({length:N},(_,i)=>noisy(start+i)),m=v.reduce((a,b)=>a+b)/N,mag=[];
  v.forEach((x,i)=>v[i]=(x-m)*(.54-.46*Math.cos(2*Math.PI*i/(N-1))));
  for(let k=0;k<bins;k++){let a=0,b=0;for(let i=0;i<N;i++){const w=2*Math.PI*k*i/N;a+=v[i]*Math.cos(w);b+=v[i]*Math.sin(w)}mag.push(Math.hypot(a,b))}
  const lo=Math.floor(N/rate),hi=Math.floor(2*N/rate+.5);let p=lo;for(let k=lo;k<=hi;k++)if(mag[k]>mag[p])p=k;
  const L=mag[p-1],R=mag[p+1],c=L-2*mag[p]+R,o=c<0?Math.max(-.5,Math.min(.5,.5*(L-R)/c)):0;
  return{mag,lo,hi,peak:p,bpm:Math.round((p+o)*rate/N*60)}}

if(typeof module!=='undefined')module.exports={infer,encode,morse,demorse,clean,crc16,floatBytes,flappyNew,flappyStep,spectrum};
