// Original Phaseform patches. Operator envelopes, velocity scaling and ratios
// are interpreted by the actual MSFA core, not approximated with Web Audio FM pairs.
const fmPresets={
 mist:{algorithm:4,levels:[47,94,42,77,32,71],ratios:[1,1,3,2,5,1],decay:48,sustain:95,release:57,attack:68,cutoff:3100,gain:1.02},
 tape:{algorithm:4,levels:[67,96,61,82,43,74],ratios:[1,1,2,2,5,1],decay:38,sustain:92,release:44,attack:88,cutoff:3450,gain:.85},
 chime:{algorithm:4,levels:[70,94,68,80,48,72],ratios:[4,1,6,2,9,4],decay:55,sustain:79,release:46,attack:99,cutoff:5300,gain:.91},
 tines:{algorithm:4,levels:[72,95,63,87,57,81],ratios:[1,1,3,2,7,1],decay:44,sustain:90,release:53,attack:96,cutoff:6500,gain:.75},
 glass:{algorithm:4,levels:[77,92,69,84,64,80],ratios:[3,1,7,2,11,3],decay:39,sustain:87,release:48,attack:98,cutoff:8500,gain:.85},
 reed:{algorithm:0,levels:[53,62,73,94,52,81],ratios:[1,1,1,1,2,1],decay:62,sustain:96,release:63,attack:79,cutoff:4500,gain:1.3},
 velvet:{algorithm:4,levels:[54,93,51,88,45,85],ratios:[1,1,2,1,3,2],decay:44,sustain:94,release:48,attack:58,cutoff:4200,gain:.85},
 bass:{algorithm:4,levels:[74,97,64,83,45,75],ratios:[1,1,2,1,3,1],decay:57,sustain:94,release:72,attack:99,cutoff:2600,gain:1.2},
 clav:{algorithm:6,levels:[68,62,77,94,66,80],ratios:[3,1,1,1,2,1],decay:69,sustain:75,release:76,attack:99,cutoff:5800,gain:.70},
 organ:{algorithm:31,levels:[94,86,78,72,64,57],ratios:[1,2,3,4,6,8],decay:85,sustain:99,release:75,attack:99,cutoff:6200,gain:1.2}
};
function fmPatch(name,shape={}){
 const rate=(value,scale=1)=>Math.max(1,Math.min(99,Math.round(value-6.24*Math.log2(Math.max(.25,scale)))));
 const p=fmPresets[name],bytes=new Uint8Array(145);
 for(let op=0;op<6;op++){
  const i=op*21,carrier=p.algorithm===31||op%2===1;
  bytes.set([rate(p.attack,shape.attack),p.decay,carrier?30:45,rate(p.release,shape.release),99,carrier?94:86,p.sustain,0,48,0,carrier?14:25,0,0,2,0,carrier?2:4,p.levels[op],0,p.ratios[op],0,7+(op%3-1)],i);
 }
 bytes.set([99,99,99,99,50,50,50,50,p.algorithm,0,1,24,35,0,0,1,4,0,24],126);
 return bytes;
}
const fmTracks=['chords','lead','bass','keys','bells','mallet','answer','organ','air','clav'];
function fmVoice(patch,n,style,expressive=false){
 if(!fmTracks.includes(n.track))return null;
 // An explicitly selected acoustic patch remains acoustic.
 if(n.track==='chords'&&patch.program!==undefined)return null;
 const voice=n.voice||(patch===patches[styles[style]?.patch]?n.chordVoice:null);
 if(expressive){
  if(voice==='flute')return 'mist';
  if(voice==='dustyKeys'||(style==='vaporwave'&&n.track==='chords'&&patch===patches[1]&&!voice))return 'tape';
  if(n.track==='mallet')return 'chime';
 }
 const map={tines:'tines',garageKeys:'tines',dustyKeys:'tines',cassette:'tines',glass:'glass',bell:'glass',reed:'reed',flute:'reed',round:'bass',fretless:'bass',organStab:'organ'};
 if(voice)return map[voice]||null;
 if(n.track==='chords')return patch===patches[1]?'tines':null;
 if(['keys','bells','mallet','organ'].includes(n.track))return {keys:'tines',bells:'glass',mallet:'glass',organ:'organ'}[n.track];
 if(n.track==='clav')return 'clav';
 if(n.track==='air'&&['synthwave','chillwave','ambient','liquid'].includes(style))return 'velvet';
 if(n.track==='lead'&&style==='vaporwave')return 'reed';
 return null;
}
const fmModules=new WeakMap();
async function loadFM(context){
 if(!context.audioWorklet)throw Error('AudioWorklet is unavailable');
 if(!fmModules.has(context))fmModules.set(context,(async()=>{
  for(const file of ['bootstrap-1.js','binary-1.js','loader-1.js','processor-1.js'])await context.audioWorklet.addModule('/vendor/msfa/'+file);
 })().catch(error=>{fmModules.delete(context);throw error}));
 let timeout;
 try{return await Promise.race([fmModules.get(context),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('FM download timed out')),10000)})])}
 finally{clearTimeout(timeout)}
}
class FMEngine{
 constructor(owner){
  this.owner=owner;this.context=owner.ctx;this.routes=new Map();this.serial=0;this.waiters=new Map();this.failed=false;
  this.node=new AudioWorkletNode(owner.ctx,'phase-msfa-1',{numberOfInputs:0,numberOfOutputs:fmTracks.length,outputChannelCount:Array(fmTracks.length).fill(1)});
  this.ready=new Promise((resolve,reject)=>{this.readyResolve=resolve;this.readyReject=reject;this.timeout=setTimeout(()=>reject(Error('FM engine startup timed out')),8000)});
  this.node.port.onmessage=({data})=>{if(data.type==='ready'){clearTimeout(this.timeout);this.readyResolve()}if(data.type==='flushed'){this.waiters.get(data.id)?.();this.waiters.delete(data.id)}};
  this.node.onprocessorerror=()=>{this.failed=true;this.readyReject(Error('FM processor stopped'));owner.fmStatus='unavailable';document.dispatchEvent(new Event('fmstatus'))};
 }
 play(patch,n,start,hold,knobs){
  const name=fmVoice(patch,n,this.owner.characterStyle,this.owner.expressive);if(!name||this.failed)return false;
  const slot=fmTracks.indexOf(n.track),p=fmPresets[name],c=this.context;
  let route=this.routes.get(slot);
  const dest=this.owner.input(n.track);
  if(!route){
   const filter=c.createBiquadFilter(),gain=c.createGain(),pan=c.createStereoPanner();filter.type='lowpass';filter.Q.value=.55;
   pan.pan.value={keys:-.22,bells:.29,mallet:-.26,answer:.22}[n.track]||0;
   this.node.connect(filter,slot);filter.connect(gain).connect(pan);pan.connect(dest);
   route={filter,gain,pan,dest};this.routes.set(slot,route);
  }else if(route.dest!==dest){route.pan.disconnect();route.pan.connect(dest);route.dest=dest}
  const brightness=n.track==='chords'?2**((knobs[0]-55)/90):1;
  route.filter.frequency.setTargetAtTime(Math.min(14000,p.cutoff*brightness*(n.expression?.tone??1)),Math.max(c.currentTime,start),.025);
  route.gain.gain.setTargetAtTime(p.gain,Math.max(c.currentTime,start),.015);
  this.owner.wet.gain.setTargetAtTime(knobs[2]*.0085,c.currentTime,.03);
  const bytes=fmPatch(name,{attack:n.expression?.attack,release:(n.expression?.release??1)*(n.track==='chords'?2**((knobs[3]-35)/45):1)});
  this.node.port.postMessage({type:'note',slot,name:name+':'+bytes.join(','),patch:bytes,id:++this.serial,start,hold,pitch:n.pitch,velocity:Math.max(1,Math.min(127,Math.round(n.velocity*115)))});
  return true;
 }
 flush(){return new Promise((resolve,reject)=>{const id=++this.serial,timer=setTimeout(()=>{this.waiters.delete(id);reject(Error('FM export scheduling timed out'))},8000);this.waiters.set(id,()=>{clearTimeout(timer);resolve()});this.node.port.postMessage({type:'flush',id})})}
 panic(){this.node.port.postMessage({type:'panic'});for(const r of this.routes.values()){r.gain.gain.cancelScheduledValues(this.context.currentTime);r.gain.gain.setTargetAtTime(0,this.context.currentTime,.009)}}
 dispose(){clearTimeout(this.timeout);this.node.port.postMessage({type:'dispose'});this.node.disconnect();for(const r of this.routes.values())for(const node of [r.filter,r.gain,r.pan])node.disconnect();this.routes.clear()}
}
