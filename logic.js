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
function decoder(){let n=-1,v=0;return b=>{if(n<0){if(!b){n=0;v=0}return}if(n<8){v|=b<<n++;return}n=-1;return b?String.fromCharCode(v):undefined}}

function crc16(bytes){let c=0xffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=c&1?c>>1^0xa001:c>>1}return[c&255,c>>8]}
const floatBytes=f=>{const d=new DataView(new ArrayBuffer(4));d.setFloat32(0,f);return[0,1,2,3].map(i=>d.getUint8(i))};

if(typeof module!=='undefined')module.exports={infer,encode,decoder,crc16,floatBytes};
