const patches = [
  {name:'Aurora Drift', category:'Atmospheric pad', engine:'Wavetable', color:'#aa91fb', knobs:[68,32,54,62]},
  {name:'Velvet Tines', category:'Electric piano', engine:'FM synthesis', color:'#edab99', knobs:[55,21,32,35]},
  {name:'Studio Grand', category:'Acoustic piano', engine:'FluidSynth', program:0, color:'#87c7ca', knobs:[76,8,29,38]},
  {name:'Chamber Strings', category:'String ensemble', engine:'FluidSynth', program:48, color:'#c998dd', knobs:[62,28,52,57]},
];
const keyList = {'D minor':[2,false],'C major':[0,true],'A minor':[9,false],'F major':[5,true],'E minor':[4,false],'G major':[7,true]};
function makeScore(key, bars, seed) {
  let state = seed;
  const random = () => ((state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 4294967296);
  const [root, major] = keyList[key];
  const scale = major ? [0,2,4,5,7,9,11] : [0,2,3,5,7,8,10];
  const pitch = degree => 48 + root + scale[degree%7] + 12*Math.floor(degree/7);
  const progressions = [[0,5,3,4],[0,3,5,4],[0,4,5,3],[0,2,3,4]];
  const progression = progressions[Math.floor(random()*progressions.length)];
  const motif = Array.from({length:8},()=>Math.floor(random()*5));
  const notes = [];
  function add(beat, degree, duration, velocity) {
    notes.push({beat,pitch:pitch(degree),duration,velocity:velocity+random()*.12});
  }
  for(let bar=0;bar<bars;bar++) {
    const chord = progression[bar%4];
    add(bar*4,chord,3.6,.45);
    add(bar*4+.035,chord+2,2.8,.33);
    add(bar*4+.07,chord+4,3.4,.35);
    let beat=0, index=0;
    while(beat<4) {
      const degree = chord+7+[0,2,4,2,1][motif[(index+(bar%2)*2)%8]];
      const duration = random()<.36 ? .5 : 1;
      add(bar*4+beat,degree,Math.min(duration*.88,4-beat),.61);
      beat+=duration; index++;
    }
  }
  return notes.sort((a,b)=>a.beat-b.beat);
}
class AudioEngine {
  constructor() {this.samples=new Map(); this.voices=new Set(); this.volume=.7}
  async ready(){
    if(!this.ctx){
      const c=this.ctx=new AudioContext();
      this.dry=c.createGain(); this.dry.gain.value=.7;
      this.wet=c.createGain(); this.convolver=c.createConvolver();
      const ir=c.createBuffer(2, c.sampleRate*2.3,c.sampleRate);
      for(let ch=0;ch<2;ch++){const data=ir.getChannelData(ch);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3.8)}
      this.convolver.buffer=ir; this.convolver.connect(this.wet);
      this.master=c.createGain(); this.master.gain.value=this.volume;
      const limiter=c.createDynamicsCompressor(); limiter.threshold.value=-12; limiter.ratio.value=6;
      this.dry.connect(limiter);this.wet.connect(limiter);limiter.connect(this.master);this.master.connect(c.destination);
    }
    await this.ctx.resume();
  }
  level(value){this.volume=value;if(this.master)this.master.gain.setTargetAtTime(value,this.ctx.currentTime,.025)}
  sampleId(patch,note){return [patch.program,Math.max(24,Math.min(96,4*Math.round(note.pitch/4))),note.velocity>.65?96:64].join('/')}
  async prepare(patch,notes){
    await this.ready();
    if(patch.program===undefined)return;
    await Promise.all([...new Set(notes.map(n=>this.sampleId(patch,n)))].map(async id=>{
      if(!this.samples.has(id)){
        this.samples.set(id,fetch('/voice/'+id).then(r=>{if(!r.ok)throw Error('Sample engine unavailable');return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b)).then(buffer=>({buffer})).catch(err=>{this.samples.delete(id);throw err}));
      }
      const loaded=await this.samples.get(id);this.samples.set(id,loaded);
    }));
  }
  sound(patch,note,start,hold,knobs){
    const c=this.ctx, [bright,motion,space,release]=knobs.map(x=>x/100);
    const hz=440*2**((note.pitch-69)/12),pad=patch===patches[0],fm=patch===patches[1];
    const tail=.07+release*(pad?1.6:.95),attack=pad?.07+motion*.11:.009,end=start+hold+tail;
    const envelope=c.createGain(),filter=c.createBiquadFilter(),pan=c.createStereoPanner();
    filter.type='lowpass'; filter.frequency.value=600+bright**1.5*13500;filter.Q.value=.45;
    pan.pan.value=Math.sin(note.pitch*1.7)*.32;
    filter.connect(envelope);envelope.connect(pan);pan.connect(this.dry);pan.connect(this.convolver);
    this.wet.gain.setTargetAtTime(space*.85,c.currentTime,.03);
    const peak=note.velocity*(patch.program===undefined?.115:.85);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(peak,start+Math.min(attack,hold/2));
    envelope.gain.exponentialRampToValueAtTime(peak*(fm?.25:.82),start+hold);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    const sources=[],nodes=[filter,envelope,pan];
    const oscillator=(frequency,type='sine')=>{const o=c.createOscillator();o.type=type;o.frequency.value=frequency;return o};
    if(patch.program!==undefined){
      const id=this.sampleId(patch,note),src=c.createBufferSource();
      src.buffer=this.samples.get(id).buffer;src.playbackRate.value=2**((note.pitch-Number(id.split('/')[1]))/12);
      const vibrato=oscillator(4.6),depth=c.createGain();depth.gain.value=motion*11;vibrato.connect(depth).connect(src.detune);
      src.connect(filter);sources.push(src,vibrato);nodes.push(depth);
    }else if(fm){
      const carrier=oscillator(hz),mod=oscillator(hz*2.002),index=c.createGain();
      index.gain.setValueAtTime(hz*(.4+bright*2)*note.velocity,start);
      index.gain.exponentialRampToValueAtTime(.1,start+hold+tail);
      mod.connect(index).connect(carrier.frequency);
      const trem=oscillator(4.4),amount=c.createGain(),vca=c.createGain();
      amount.gain.value=motion*.42;trem.connect(amount).connect(vca.gain);carrier.connect(vca).connect(filter);
      sources.push(carrier,mod,trem);nodes.push(index,amount,vca);
    }else{
      if(!this.table){const r=new Float32Array(30),im=new Float32Array(30);for(let n=1;n<im.length;n++)im[n]=(n%2?1:.36)/n**1.45;this.table=c.createPeriodicWave(r,im)}
      for(const detune of [-1,1]){
        const o=oscillator(hz);o.setPeriodicWave(this.table);o.detune.value=detune*(3+motion*9);
        const drift=oscillator(.21+motion*.36),depth=c.createGain();depth.gain.value=detune*motion*8;
        drift.connect(depth).connect(o.detune);o.connect(filter);sources.push(o,drift);nodes.push(depth);
      }
    }
    const voice={sources,nodes,envelope};this.voices.add(voice);
    sources[0].onended=()=>{this.voices.delete(voice);for(const n of [...sources,...nodes])n.disconnect()};
    for(const source of sources){source.start(start);source.stop(end+.02)}
  }
  silence(){if(!this.ctx)return;for(const v of this.voices){const t=this.ctx.currentTime;v.envelope.gain.cancelScheduledValues(t);v.envelope.gain.setTargetAtTime(.0001,t,.008);for(const s of v.sources){try{s.stop(t+.04)}catch{}}}}
}
