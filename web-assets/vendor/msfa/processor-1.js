// Phaseform's original scheduling adapter for the Apache-licensed MSFA WASM core.
// Events use audio-clock timestamps. The core renders 128-frame blocks (<3 ms at 44.1 kHz).
const M=globalThis.WAM.DX7;
const make=M.cwrap('createModule','number',[]),init=M.cwrap('wam_init',null,['number','number','number','string']);
const midi=M.cwrap('wam_onmidi',null,['number','number','number','number']);
const patch=M.cwrap('wam_onpatch',null,['number','number','number']);
const render=M.cwrap('wam_onprocess',null,['number','number','number']);
// A bounded pool avoids leaking C++ voice objects when a new take crossfades.
const pool=[];let allocated=0;
function acquire(){
 if(pool.length)return pool.pop();
 if(allocated>=32)throw Error('FM instrument capacity reached');
 const inst=make();init(inst,128,sampleRate,'');
 const bus=M._malloc(8),out=M._malloc(4),buffer=M._malloc(512),data=M._malloc(145);
 M.setValue(bus,0,'i32');M.setValue(bus+4,out,'i32');M.setValue(out,buffer,'i32');allocated++;
 return {inst,bus,buffer,data};
}
function release(bank){
 for(let p=0;p<128;p++)midi(bank.inst,128,p,0);
 render(bank.inst,bank.bus,0);
 // Replace all sixteen released voices with silent originals before pooling.
 // The upstream API has no all-sounds-off command and retains release tails.
 const silent=new Uint8Array(145);
 for(let op=0;op<6;op++)silent.set([99,99,99,99,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,7],op*21);
 silent.set([99,99,99,99,50,50,50,50,31,0,1,0,0,0,0,1,4,0,24],126);
 M.HEAPU8.set(silent,bank.data);patch(bank.inst,bank.data,145);
 for(let p=0;p<16;p++)midi(bank.inst,144,p+48,1);
 render(bank.inst,bank.bus,0);
 for(let p=0;p<16;p++)midi(bank.inst,128,p+48,0);
 render(bank.inst,bank.bus,0);pool.push(bank);
}
class PhaseMSFA extends AudioWorkletProcessor{
 constructor(){super();this.banks=new Map();this.events=[];this.disposed=false;
  this.port.onmessage=({data:m})=>{
   if(m.type==='flush'){this.port.postMessage({type:'flushed',id:m.id});return}
   if(m.type==='dispose'){for(const b of this.banks.values())release(b.core);this.banks.clear();this.events=[];this.disposed=true;return}
   if(m.type==='panic'){
    this.events=[];for(const b of this.banks.values()){for(let p=0;p<128;p++)midi(b.core.inst,128,p,0);b.notes.clear();b.until=currentTime+3}return;
   }
   if(m.type==='note'){
    let b=this.banks.get(m.slot);
    if(!b){b={core:acquire(),notes:new Map(),until:0,patch:''};this.banks.set(m.slot,b)}
    this.events.push({...m,type:'on',time:m.start},{type:'off',slot:m.slot,id:m.id,pitch:m.pitch,time:m.start+m.hold});
    this.events.sort((a,b)=>a.time-b.time||(a.type==='off'?-1:1));
   }
  };
  this.port.postMessage({type:'ready'});
 }
 process(inputs,outputs){
  if(this.disposed)return false;
  while(this.events.length&&this.events[0].time<=currentTime+128/sampleRate){
   const e=this.events.shift(),b=this.banks.get(e.slot),c=b.core;
   if(e.type==='on'){
    if(e.name!==b.patch){M.HEAPU8.set(e.patch,c.data);patch(c.inst,c.data,145);b.patch=e.name}
    // MSFA note-off addresses a pitch, so don't let an older release kill a retrigger.
    if(b.notes.has(e.pitch))midi(c.inst,128,e.pitch,0);
    midi(c.inst,144,e.pitch,e.velocity);b.notes.set(e.pitch,e.id);b.until=Math.max(b.until,e.start+e.hold+3);
   }else if(b.notes.get(e.pitch)===e.id){midi(c.inst,128,e.pitch,0);b.notes.delete(e.pitch)}
  }
  for(const [slot,b] of this.banks){
   if(currentTime>b.until)continue;
   render(b.core.inst,b.core.bus,0);
   outputs[slot][0].set(M.HEAPF32.subarray(b.core.buffer/4,b.core.buffer/4+128));
  }
  return true;
 }
}
registerProcessor('phase-msfa-1',PhaseMSFA);
