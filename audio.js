const patches = [
  {name:'Aurora Drift', category:'Atmospheric pad', engine:'Wavetable', color:'#aa91fb', knobs:[68,32,54,62]},
  {name:'Velvet Tines', category:'Electric piano', engine:'Six-operator FM', color:'#edab99', knobs:[55,21,32,35]},
  {name:'Studio Grand', category:'Acoustic piano', engine:'FluidSynth', program:0, color:'#87c7ca', knobs:[76,8,29,38]},
  {name:'Chamber Strings', category:'String ensemble', engine:'FluidSynth', program:48, color:'#c998dd', knobs:[62,28,52,57]},
  {name:'Prism Brass', category:'Stereo poly synth',engine:'Wavetable',wave:'prism',color:'#65e3bb',knobs:[62,38,39,46]},
  {name:'Halo Strings',category:'Slow string pad',engine:'Wavetable',wave:'haze',color:'#a2b1ff',knobs:[56,41,40,61]},
  {name:'Dusk Pluck',category:'Pulse keys',engine:'Wavetable',wave:'dusk',color:'#ffb479',knobs:[52,24,35,40]},
];
const keyList = {'D minor':[2,false],'C major':[0,true],'A minor':[9,false],'F major':[5,true],'E minor':[4,false],'G major':[7,true]};
function makeScore(key, bars, seed, harmonicPlan) {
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
    const chord = harmonicPlan ? harmonicPlan[bar] : progression[bar%4];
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
  constructor(context=null) {this.context=context; this.buses=new Map();this.trackLevels={}; this.muted=new Set(); this.samples=new Map(); this.voices=new Set(); this.volume=.7;this.reverbEnabled=true;this.reverbAmount=50}
  async ready(){
    if(!this.ctx){
      const c=this.ctx=this.context || new AudioContext();
      this.dry=c.createGain(); this.dry.gain.value=.7;
      this.wet=c.createGain(); this.convolver=c.createConvolver();
      const ir=this.sharedImpulse||c.createBuffer(2, c.sampleRate*2.3,c.sampleRate);
      if(!this.sharedImpulse)for(let ch=0;ch<2;ch++){const data=ir.getChannelData(ch);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3.8)}
      this.convolver.buffer=ir; this.convolver.connect(this.wet);
      // One return controls convolution, studio reflections and the Vaporwave
      // hall without changing their genre-specific sends or the direct sound.
      this.reverbReturn=c.createGain();this.reverbReturn.gain.value=this.reverbEnabled?this.reverbAmount/25:0;
      this.roomReturn=c.createGain();this.roomReturn.gain.value=this.dry.gain.value;
      this.roomReturn.connect(this.reverbReturn);this.wet.connect(this.reverbReturn);
      this.master=c.createGain(); this.master.gain.value=this.volume;
      const limiter=c.createDynamicsCompressor(); limiter.threshold.value=-12; limiter.ratio.value=6;
      this.dry.connect(limiter);
      // Fold part of the diffuse tail to mono, preserving its center gain.
      // The dry signal and the global reverb amount remain independent.
      this.wideTail=c.createGain();this.centerTail=c.createGain();
      this.centerTail.channelCount=1;this.centerTail.channelCountMode='explicit';this.centerTail.gain.value=0;
      this.reverbReturn.connect(this.wideTail).connect(limiter);
      this.reverbReturn.connect(this.centerTail).connect(limiter);
      limiter.connect(this.master);this.analyser=c.createAnalyser();this.analyser.fftSize=2048;this.analyser.smoothingTimeConstant=.45;this.analyser.minDecibels=-85;this.analyser.maxDecibels=-15;this.spectrum=new Uint8Array(this.analyser.frequencyBinCount);this.master.connect(this.analyser);this.analyser.connect(c.destination);
    }
    if(!this.context)await playbackGate.unlock(this.ctx);
  }
  level(value){this.volume=value;if(this.master)this.master.gain.setTargetAtTime(value,this.ctx.currentTime,.025)}
  setReverb(enabled,amount){
    this.reverbEnabled=enabled!==false;
    this.reverbAmount=Number.isFinite(amount)?Math.max(0,Math.min(100,amount)):50;
    if(this.reverbReturn){
      const gain=this.reverbReturn.gain,now=this.ctx.currentTime;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(this.reverbEnabled?this.reverbAmount/25:0,now,.035);
    }
  }
  sampleId(patch,note){return [patch.program,Math.max(24,Math.min(96,4*Math.round(note.pitch/4))),note.velocity>.65?96:64].join('/')}
  async prepare(patch,notes){
    await this.ready();
    if(this.fmEnabled){
      try{await loadFM(this.ctx);this.fm??=new FMEngine(this);await this.fm.ready;this.fmStatus='ready'}
      catch(error){console.warn('FM engine unavailable; using original instruments',error);this.fmStatus='unavailable';this.fm?.dispose();this.fm=null}
      document.dispatchEvent(new Event('fmstatus'));
    }
    if(patch.program===undefined)return;
    await Promise.all([...new Set(notes.map(n=>this.sampleId(patch,n)))].map(async id=>{
      if(!this.samples.has(id)){
        this.samples.set(id,fetch('/voice/'+id+(document.documentElement.hasAttribute('data-hosted')?'.flac':'')).then(r=>{if(!r.ok)throw Error('Sample engine unavailable');return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b)).then(buffer=>({buffer})).catch(err=>{this.samples.delete(id);throw err}));
      }
      const loaded=await this.samples.get(id);this.samples.set(id,loaded);
    }));
  }
  sound(patch,note,start,hold,knobs,track){
    const c=this.ctx, [bright,motion,space,release]=knobs.map(x=>x/100);
    const hz=440*2**((note.pitch-69)/12),pad=patch===patches[0],fm=patch===patches[1];
    const tail=.07+release*(pad?1.6:.95),attack=pad?.07+motion*.11:.009,end=start+hold+tail;
    const envelope=c.createGain(),filter=c.createBiquadFilter(),pan=c.createStereoPanner();
    filter.type='lowpass'; filter.frequency.value=600+bright**1.5*13500;filter.Q.value=.45;
    if(note.tone==='house'){
      filter.Q.value=1.1;filter.frequency.setValueAtTime(850+bright*6500,start);
      filter.frequency.setTargetAtTime(500+bright*1200,start,.065);
    }
    pan.pan.value=patch.program===undefined?Math.max(-.32,Math.min(.32,(note.pitch-65)/72)):Math.sin(note.pitch*1.7)*.32;
    filter.connect(envelope);envelope.connect(pan);if(track){pan.connect(this.input(track))}else{pan.connect(this.dry);pan.connect(this.convolver)}
    this.wet.gain.setTargetAtTime(space*.85,c.currentTime,.03);
    const peak=note.velocity*(patch.program===undefined?.115:.85)*(this.vapor&&fm?1.5:1);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(peak,start+Math.min(attack,hold/2));
    const sustain=fm?.30+.42*Math.exp(-hold/1.5):.82;
    envelope.gain.exponentialRampToValueAtTime(peak*sustain,start+hold);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    const sources=[],nodes=[filter,envelope,pan];
    const oscillator=(frequency,type='sine')=>{const o=c.createOscillator();o.type=type;o.frequency.value=frequency;return o};
    if(patch.program!==undefined){
      const id=this.sampleId(patch,note),src=c.createBufferSource();
      src.buffer=this.samples.get(id).buffer;src.playbackRate.value=2**((note.pitch-Number(id.split('/')[1]))/12);
      const vibrato=oscillator(4.6),depth=c.createGain();depth.gain.value=motion*11;vibrato.connect(depth).connect(src.detune);
      src.connect(filter);sources.push(src,vibrato);nodes.push(depth);
    }else if(fm){
      // Three parallel FM pairs: the sustained tine, pickup bark and hammer strike.
      // The two brighter components die away on their own clock, even under a held key.
      const strike=note.velocity**1.6,nyquist=c.sampleRate*.46;
      const pair=(ratio,modRatio,level,index,decay,ring)=>{
        if(hz*ratio>=nyquist)return;
        const carrier=oscillator(hz*ratio),mod=oscillator(hz*modRatio);
        const depth=c.createGain(),levelGain=c.createGain();
        const deviation=Math.min(hz*index,nyquist-hz*ratio);
        depth.gain.setValueAtTime(deviation,start);
        depth.gain.setTargetAtTime(hz*.012,start,decay);
        levelGain.gain.setValueAtTime(level,start);
        levelGain.gain.setTargetAtTime(level*ring,start,decay*1.7);
        mod.connect(depth).connect(carrier.frequency);carrier.connect(levelGain).connect(vca);
        sources.push(carrier,mod);nodes.push(depth,levelGain);
      };
      const trem=oscillator(4.4),amount=c.createGain(),vca=c.createGain();
      amount.gain.value=motion*.32;trem.connect(amount).connect(vca.gain);vca.connect(filter);
      pair(1,1,.96,.25+strike*(1.8+bright),.48,.78);
      pair(2.003,3,.16+strike*.54,.25+bright*strike*3,.20,.12);
      pair(6.92,1.004,(.04+.31*strike)*(.4+bright),.12+strike*1.2,.048,0);
      sources.push(trem);nodes.push(amount,vca);
    }else{
      if(!this.table){const r=new Float32Array(30),im=new Float32Array(30);for(let n=1;n<im.length;n++)im[n]=(n%2?1:.36)/n**1.45;this.table=c.createPeriodicWave(r,im)}
      const open=filter.frequency.value;
      filter.frequency.setValueAtTime(open*(.34+.16*bright),start);
      filter.frequency.exponentialRampToValueAtTime(open,start+Math.min(.65,hold*.58));
      filter.frequency.exponentialRampToValueAtTime(open*.78,start+hold);
      for(const detune of [-1,1]){
        const o=oscillator(hz);o.setPeriodicWave(this.table);o.detune.value=detune*(3+motion*9);
        const drift=oscillator(.21+motion*.36),depth=c.createGain();depth.gain.value=detune*motion*8;
        const side=c.createStereoPanner();side.pan.value=detune*(.35+.45*motion);
        drift.connect(depth).connect(o.detune);o.connect(side).connect(filter);sources.push(o,drift);nodes.push(depth,side);
      }
    }
    const voice={sources,nodes,envelope};this.voices.add(voice);
    sources[0].onended=()=>{this.voices.delete(voice);for(const n of [...sources,...nodes])n.disconnect()};
    for(const source of sources){source.start(start);source.stop(end+.02)}
  }
  bus(track){
    if(!this.buses.has(track)){
      const gain=this.ctx.createGain();
      gain.gain.value=this.trackLevels[track]??1;
      gain.connect(this.dry);
      if(['chords','lead','bells','arp','keys','answer','air','swell','organ','mallet','accent','guitar','harp'].includes(track))gain.connect(this.convolver);
      this.buses.set(track,gain);
    }
    return this.buses.get(track);
  }
  toneInput(track,destination){return this.toneStage?.input(track,destination)||destination}
  input(track){return this.toneInput(track,this.groove?.equalizers.get(track)||this.bus(track))}
  setSoundDesign(enabled){this.soundDesignEnabled=enabled;this.toneStage?.setEnabled(enabled)}
  setStudio(style,enabled,seed=0,beat=.5){
    this.stage?.dispose();this.stage=null;
    if(enabled&&style!=='classic'){
      this.stage=new StudioMix(this,style);this.stage.seed=seed;this.stage.beat=beat;
    }
  }
  beginPhrase(score,patch,origin,beat){
    this.expressive=score.takeVersion>=17;
    const mono=score.takeVersion>=19&&score.character==='chiptune'?.43:score.takeVersion===18?(score.character==='vaporwave'?.44:.28):0;
    this.wideTail.gain.setValueAtTime(1-mono,Math.max(this.ctx.currentTime,origin));
    this.centerTail.gain.setValueAtTime(mono,Math.max(this.ctx.currentTime,origin));
    this.characterStyle=score.character;this.phraseBeat=beat;
    if(toneSpaces[score.character])this.toneStage??=new ToneStage(this,score.character,beat);
    this.toneStage?.tempo(beat,origin);
    if(this.stage){this.stage.beat=beat;this.stage.seed=score.performanceSeed??score.groove?.seed??this.stage.seed}
    if(this.stage)this.stage.phrase(score,origin,beat);
    if(!score.groove)return;
    this.groove??=new GrooveVoices(this,score.groove.style,patch);
    if(score.groove.hall&&!this.hall)this.connectVaporHall();
    this.groove.phrase(score.groove,origin,beat);
  }
  setTrackLevel(track,value){
    if(!Number.isFinite(value))return;
    this.trackLevels[track]=Math.max(0,Math.min(1.25,value));
    if(this.ctx&&!this.muted.has(track))this.fade(track,true);
  }
  fade(track,enabled,immediate=false){
    if(enabled)this.muted.delete(track);else this.muted.add(track);
    if(!this.ctx)return;
    const gain=this.bus(track).gain,now=this.ctx.currentTime;
    if(track==='drums'&&(!enabled||this.trackLevels.drums===0)&&this.stage?.duck){
      this.stage.duck.gain.cancelScheduledValues(now);
      this.stage.duck.gain.setTargetAtTime(1,now,.025);
    }
    gain.cancelScheduledValues(now);
    if(immediate)gain.setValueAtTime(enabled?(this.trackLevels[track]??1):0,now);
    else gain.setTargetAtTime(enabled?(this.trackLevels[track]??1):0,now,.075);
  }
  noiseSource(){
    const c=this.ctx;
    if(!this.noise){
      this.noise=c.createBuffer(1,Math.ceil(c.sampleRate*.4),c.sampleRate);
      const data=this.noise.getChannelData(0);let seed=137;
      for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
    }
    const source=c.createBufferSource();source.buffer=this.noise;
    return source;
  }
  grainOffset(note){
    // Give repeated strikes different slices of the noise buffer, repeatable on export.
    const step=Math.round(note.beat*96),grain=Math.imul(step+note.pitch,2654435761)>>>0;
    return .19*grain/4294967296;
  }
  recordSurface(){
    if(this.surfaceBuffer)return this.surfaceBuffer;
    const rate=24000,buffer=this.ctx.createBuffer(2,Math.round(7.19*rate),rate);
    let state=29141;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    for(let ch=0;ch<2;ch++){
      const data=buffer.getChannelData(ch);
      let low=0,previous=0,pop=0;
      for(let i=0;i<data.length;i++){
        const noise=random()*2-1;
        low+=.44*(noise-low);
        // A little surface wear passes the stylus roughly once per revolution.
        const rotation=.5+.5*Math.sin(2*Math.PI*i/(1.8*rate)+ch*.24);
        if(random()<(2+9*rotation**7)/rate)pop=(random()-.5)*1.3;
        data[i]=((low-previous)*(.27+.12*rotation)+pop)*Math.min(1,i/180,(data.length-1-i)/180);
        previous+=.13*(low-previous);pop*=.83;
      }
    }
    this.surfaceBuffer=buffer;
    return buffer;
  }
  choirWave(pitch){
    this.choirWaves??=new Map();
    if(!this.choirWaves.has(pitch)){
      const hz=440*2**((pitch-69)/12),partials=new Float32Array(24);
      for(let i=1;i<partials.length;i++){
        const f=hz*i;
        const vowel=(center,width)=>Math.exp(-.5*((f-center)/width)**2);
        partials[i]=(.52+1.9*vowel(560,180)+2.7*vowel(1080,240)+.75*vowel(2360,330))/i**1.28;
      }
      this.choirWaves.set(pitch,this.ctx.createPeriodicWave(new Float32Array(24),partials));
    }
    return this.choirWaves.get(pitch);
  }
  layer(n,start,hold){
    const c=this.ctx, hz=440*2**((n.pitch-69)/12);
    const env=c.createGain(),filter=c.createBiquadFilter(),pan=c.createStereoPanner();
    const sources=[],nodes=[env,filter,pan];
    filter.connect(env).connect(pan).connect(this.input(n.track));
    let attack=.012,peak=.13,release=.12,sustain=.65;
    const tone=(type,freq,level,detune=0)=>{
      const oscillator=c.createOscillator(),gain=c.createGain();
      oscillator.type=type;oscillator.frequency.value=freq;oscillator.detune.value=detune;
      gain.gain.value=level;oscillator.connect(gain).connect(filter);
      sources.push(oscillator);nodes.push(gain);
      return gain;
    };
    let noiseVoice;
    const noise=(loop=false)=>{
      noiseVoice=this.noiseSource();noiseVoice.loop=loop;noiseVoice.connect(filter);sources.push(noiseVoice);
    };
    switch(n.track){
      case 'choir':{
        const wave=this.choirWave(n.pitch);
        for(const detune of [-4,4]){
          tone('sine',hz,.58,detune);
          sources.at(-1).setPeriodicWave(wave);
        }
        filter.frequency.value=2400;filter.Q.value=.55;
        pan.pan.value=.32*Math.sin(n.pitch*1.8);
        attack=.48;release=.68;sustain=.91;peak=.19;
        break;
      }
      case 'strings':{
        tone('sawtooth',hz,.65,-3);tone('triangle',hz,.40,4);
        const vibrato=c.createOscillator(),depth=c.createGain();
        vibrato.frequency.value=4.8;depth.gain.setValueAtTime(0,start);
        depth.gain.setTargetAtTime(8,start+Math.min(.25,hold*.25),.21);
        vibrato.connect(depth);for(const carrier of sources)depth.connect(carrier.detune);
        sources.push(vibrato);nodes.push(depth);
        filter.frequency.setValueAtTime(820,start);filter.frequency.setTargetAtTime(2800,start,.31);
        filter.Q.value=.56;pan.pan.value=.34;attack=.34;release=.42;sustain=.80;peak=.16;
        break;
      }
      case 'surface':
        noiseVoice=c.createBufferSource();noiseVoice.buffer=this.recordSurface();noiseVoice.loop=true;
        noiseVoice.connect(filter);sources.push(noiseVoice);
        filter.type='highpass';filter.frequency.value=560;filter.Q.value=.55;
        attack=.18;release=.16;sustain=.96;peak=.077;
        break;
      case 'organ':
        for(const [ratio,level] of [[1,.8],[2,.40],[3,.22],[4,.12]])tone('sine',hz*ratio,level);
        filter.frequency.value=3200;pan.pan.value=-.25;peak=.16;sustain=.94;release=.18;
        break;
      case 'clav':
        tone('sawtooth',hz,.6);tone('square',hz*2,.12);
        filter.frequency.setValueAtTime(2600,start);
        filter.frequency.exponentialRampToValueAtTime(510,start+.12);
        filter.Q.value=2;attack=.003;release=.055;peak=.24;sustain=.18;pan.pan.value=.19;
        break;
      case 'mallet':
        tone('sine',hz,1);
        for(const [ratio,level] of [[3.99,.52],[9.98,.17]]){
          const overtone=tone('sine',hz*ratio,level);
          overtone.gain.setValueAtTime(level,start);overtone.gain.exponentialRampToValueAtTime(.001,start+.18);
        }
        filter.frequency.value=7200;attack=.003;peak=.22;sustain=.12;release=.3;pan.pan.value=-.32;
        break;
      case 'ride':
        noise(true);
        tone('square',558,.08);tone('square',849,.067);tone('square',1254,.06);
        filter.type='highpass';filter.frequency.value=4920;filter.Q.value=.55;
        hold=.085;attack=.002;release=.28;peak=.18;sustain=.27;pan.pan.value=.43;
        break;
      case 'conga':
        tone('sine',hz*.89,.78);tone('sine',hz*1.52,.35);tone('triangle',hz*2.07,.21);
        for(const osc of sources){osc.detune.setValueAtTime(84,start);osc.detune.setTargetAtTime(0,start,.016)}
        filter.frequency.value=2520;hold=.105;attack=.003;release=.09;peak=.26;sustain=.22;pan.pan.value=-.28;
        break;
      case 'rim':
        tone('triangle',760,.8);tone('sine',1540,.35);
        filter.type='highpass';filter.frequency.value=530;
        hold=.026;release=.035;attack=.002;peak=.27;sustain=.12;pan.pan.value=.33;
        break;
      case 'accent':{
        tone('sawtooth',hz,.54);tone('triangle',hz*1.003,.48);
        const carriers=[...sources];
        const vibrato=c.createOscillator(),depth=c.createGain();
        vibrato.frequency.value=Math.min(7,Math.max(3.8,n.flutter*n.duration/hold*2));
        depth.gain.setValueAtTime(0,start);depth.gain.setValueAtTime(0,start+hold*.54);
        depth.gain.linearRampToValueAtTime(19,start+hold*.77);
        vibrato.connect(depth);
        for(const carrier of carriers){
          carrier.detune.setValueAtTime(n.bend,start);
          carrier.detune.linearRampToValueAtTime(0,start+hold*.5);
          depth.connect(carrier.detune);
        }
        sources.push(vibrato);nodes.push(depth);
        filter.frequency.value=1900;peak=.21;sustain=.80;attack=.04;release=.24;
        break;
      }
      case 'tamb':
        // Inharmonic pairs ring above the short band of noise from the strike.
        for(const freq of [2217,3389,4211])tone('square',freq,.14);
        noise();filter.type='highpass';filter.frequency.value=3100;pan.pan.value=.32;
        attack=.002;hold=.055;release=.10;peak=.25;sustain=.32;
        break;
      case 'shaker':
        noise();filter.type='bandpass';filter.frequency.value=4400+4900*n.velocity;
        filter.Q.value=.95;pan.pan.value=-.42;attack=.018;hold=.037;release=.047;peak=this.vapor?.68:.43;sustain=.65;
        break;
      case 'keys':
        tone('sine',hz,1);tone('sine',hz*1.002,.46);
        for(const [ratio,level,decay] of [[2.001,.48,.42],[3.006,.24,.22],[6.02,.10,.07]]){
          const partial=tone('sine',hz*ratio,level);
          partial.gain.setValueAtTime(level,start);
          partial.gain.exponentialRampToValueAtTime(.001,start+decay);
        }
        filter.frequency.value=4000;pan.pan.value=-.24;attack=.007;release=.48;peak=.17;sustain=.26;
        break;
      case 'air':
        tone('sawtooth',hz,.48,-6);tone('sawtooth',hz,.48,6);
        filter.frequency.setValueAtTime(550,start);
        filter.frequency.exponentialRampToValueAtTime(this.vapor?3200:1600,start+hold*.7);
        pan.pan.value=n.velocity<.4?.48:-.45;attack=Math.min(.8,hold*.45);release=.45;peak=this.vapor?.21:.14;
        break;
      case 'answer':
        tone('triangle',hz,1);filter.frequency.value=2700;
        pan.pan.value=.28;attack=.018;release=.22;peak=.20;sustain=.51;
        break;
      case 'swell':
        noise(true);filter.type='bandpass';filter.Q.value=.95;
        filter.frequency.setValueAtTime(370,start);
        filter.frequency.exponentialRampToValueAtTime(4800,start+hold);
        pan.pan.setValueAtTime(-.35,start);pan.pan.linearRampToValueAtTime(.35,start+hold);
        attack=hold*.94;release=.09;peak=.42;sustain=.92;
        break;
    }
    attack*=n.expression?.attack??1;release*=n.expression?.release??1;
    const end=start+hold+release;
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(peak*n.velocity,start+Math.min(attack,hold*.96));
    env.gain.exponentialRampToValueAtTime(peak*n.velocity*sustain,start+hold);
    env.gain.exponentialRampToValueAtTime(.0001,end);
    const voice={sources,envelope:env};this.voices.add(voice);
    sources[0].onended=()=>{this.voices.delete(voice);for(const node of [...sources,...nodes])node.disconnect()};
    for(const source of sources){
      if(n.track==='surface')source.start(start,n.offset*source.buffer.duration);
      else if(source===noiseVoice&&!noiseVoice.loop)source.start(start,this.grainOffset(n));
      else source.start(start);
      source.stop(end+.01);
    }
  }
  connectVaporHall(){
    const c=this.ctx;
    if(!this.hallIR){
      // A diffuse stereo field. The upper band loses energy sooner than the
      // midrange, so a long decay leaves room for the next piano attack.
      const rate=c.sampleRate,ir=c.createBuffer(2,Math.ceil(rate*4.6),rate);
      let state=68437;
      for(let ch=0;ch<2;ch++){
        const data=ir.getChannelData(ch);
        const decay=[3.6,4.2,1.7].map(rt=>Math.exp(-Math.log(1000)/(rt*rate)));
        const poles=[680,2350,6500].map(f=>1-Math.exp(-2*Math.PI*f/rate));
        let lo=0,mid=0,high=0,a=1,b=1,d=1,energy=0;
        for(let i=0;i<data.length;i++){
          state=(Math.imul(state,1664525)+1013904223)>>>0;
          const noise=state/2147483648-1;
          lo+=poles[0]*(noise-lo);mid+=poles[1]*(noise-mid);high+=poles[2]*(noise-high);
          const diffuse=Math.min(1,i/(rate*.071));
          data[i]=diffuse*(.7*lo*a+(mid-lo)*b+.37*(high-mid)*d);
          energy+=data[i]**2;a*=decay[0];b*=decay[1];d*=decay[2];
        }
        const scale=.98/Math.sqrt(energy);
        for(let i=0;i<data.length;i++)data[i]*=scale;
        for(const [sec,amp] of [[.009,.21],[.027,-.16],[.052,.12],[.089,.09]])
          data[Math.round((sec+.007*ch)*rate)]+=amp;
      }
      this.hallIR=ir;
    }
    this.hall=c.createConvolver();this.hall.normalize=false;this.hall.buffer=this.hallIR;
    const highpass=c.createBiquadFilter();
    highpass.type='highpass';highpass.frequency.value=240;highpass.Q.value=.66;
    highpass.connect(this.hall).connect(this.roomReturn);
    this.vaporNodes.push(this.hall,highpass);
    for(const [track,level,predelay] of [['choir',.83,.016],['strings',.49,.026],['air',.23,.019],['chords',.19,.041]]){
      const bus=this.bus(track),send=c.createGain(),delay=c.createDelay(.08);
      send.gain.value=level;delay.delayTime.value=predelay;
      bus.connect(send).connect(delay).connect(highpass);
      this.vaporSends.push([bus,send]);this.vaporNodes.push(send,delay);
    }
  }
  setVaporMix(enabled,beat){
    this.toneStage?.dispose();this.toneStage=null;
    this.setStudio(null,false);
    if(this.groove){this.groove.dispose();this.groove=null}
    this.echoTaps=null;this.hall=null;
    if(this.chorusLfo){this.chorusLfo.stop();this.chorusLfo.disconnect();this.chorusLfo=null}
    for(const [bus,input] of this.vaporSends||[])bus.disconnect(input);
    for(const [bus,eq] of this.vaporEQ||[]){
      bus.disconnect(eq);bus.connect(this.dry);
    }
    this.vaporEQ=[];
    for(const node of this.vaporNodes||[])node.disconnect();
    this.vaporSends=[];this.vaporNodes=[];this.vapor=enabled;
    if(!enabled)return;
    const c=this.ctx;
    // Keep kick and bass centered. Early reflections spread the chord bed;
    // two quieter, darker repeats answer the lead in the gaps between notes.
    const reflections=c.createBiquadFilter(),echo=c.createBiquadFilter();
    reflections.type='highpass';reflections.frequency.value=240;
    echo.type='highpass';echo.frequency.value=390;
    const tap=(input,seconds,side,level,cutoff)=>{
      const delay=c.createDelay(2),gain=c.createGain(),pan=c.createStereoPanner(),filter=c.createBiquadFilter();
      delay.delayTime.value=seconds;gain.gain.value=level;pan.pan.value=side;filter.frequency.value=cutoff;
      input.connect(delay).connect(filter).connect(gain).connect(pan).connect(this.dry);
      this.vaporNodes.push(delay,gain,pan,filter);
      return delay;
    };
    // Opposing delay modulation gives the upper voices motion around the dry center.
    this.chorusLfo=c.createOscillator();this.chorusLfo.frequency.value=.23;
    for(const [seconds,side,level,cutoff] of [[.016,-.95,.55,4800],[.024,.95,.49,4300]]){
      const delay=tap(reflections,seconds,side,level,cutoff),depth=c.createGain();
      depth.gain.value=side*.0019;
      this.chorusLfo.connect(depth).connect(delay.delayTime);this.vaporNodes.push(depth);
    }
    this.chorusLfo.start();
    this.echoTaps=[tap(echo,beat*.375,-.78,.40,3900),tap(echo,beat*.75,.85,.25,2800)];
    this.vaporNodes.push(reflections,echo);
    for(const track of ['chords','keys','organ','air','lead']){
      const bus=this.bus(track),body=c.createBiquadFilter(),presence=c.createBiquadFilter();
      body.type='peaking';body.frequency.value=340;body.Q.value=.8;body.gain.value=-3.7;
      presence.type='peaking';presence.frequency.value=1450;presence.Q.value=.72;presence.gain.value=4.8;
      bus.disconnect(this.dry);bus.connect(body).connect(presence).connect(this.dry);
      this.vaporEQ.push([bus,body]);this.vaporNodes.push(body,presence);
    }
    for(const track of ['keys','air','chords','lead','bells','mallet']){
      const bus=this.bus(track),input=['lead','bells','mallet'].includes(track)?echo:reflections;
      bus.connect(input);this.vaporSends.push([bus,input]);
    }
  }
  vaporLead(n,start,hold){
    const c=this.ctx,hz=440*2**((n.pitch-69)/12),end=start+hold+.24;
    const core=c.createOscillator(),reed=c.createOscillator(),reedGain=c.createGain();
    const octave=c.createOscillator(),octaveGain=c.createGain();
    octave.type='sine';octave.frequency.value=hz*2;octaveGain.gain.value=.47;
    const filter=c.createBiquadFilter(),envelope=c.createGain(),pan=c.createStereoPanner();
    core.type='triangle';reed.type='sawtooth';reedGain.gain.value=.46;
    core.frequency.value=hz;reed.frequency.value=hz;reed.detune.value=-3;
    const vibrato=c.createOscillator(),depth=c.createGain();
    vibrato.frequency.value=4.7;depth.gain.setValueAtTime(0,start);
    depth.gain.linearRampToValueAtTime(8,start+hold*.82);
    vibrato.connect(depth);depth.connect(core.detune);depth.connect(reed.detune);depth.connect(octave.detune);
    filter.Q.value=1.1;filter.frequency.setValueAtTime(1150,start);
    filter.frequency.exponentialRampToValueAtTime(3600,start+Math.min(.09,hold*.5));
    filter.frequency.exponentialRampToValueAtTime(2350,start+hold);
    envelope.gain.setValueAtTime(.0001,start);
    envelope.gain.exponentialRampToValueAtTime(.29*n.velocity,start+Math.min(.032,hold*.45));
    envelope.gain.exponentialRampToValueAtTime(.20*n.velocity,start+hold);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    pan.pan.value=-.10;octave.connect(octaveGain).connect(filter);core.connect(filter);reed.connect(reedGain).connect(filter);
    filter.connect(envelope).connect(pan).connect(this.input('lead'));
    const sources=[core,reed,octave,vibrato],voice={sources,envelope};
    this.voices.add(voice);
    core.onended=()=>{this.voices.delete(voice);for(const node of [...sources,reedGain,octaveGain,depth,filter,envelope,pan])node.disconnect()};
    for(const source of sources){source.start(start);source.stop(end+.01)}
  }
  catalogNote(n,start,hold){
    const design=this.soundDesignEnabled?toneSettings(this.characterStyle,n,hold,this.phraseBeat):null;
    if(design)return this.designedCatalogNote(n,start,hold,design);
    const c=this.ctx,p=characterSounds[n.voice]||catalogSounds[n.voice],hz=440*2**((n.pitch-69)/12);
    const expression=n.expression;
    const keys=expression&&['tines','garageKeys','dustyKeys','glass'].includes(n.voice);
    const bloom=expression&&['analogBrass','darkBrass','cloud','superSaw','wideSaw'].includes(n.voice);
    const filter=c.createBiquadFilter(),env=c.createGain(),pan=c.createStereoPanner();
    const end=start+hold+(p.tail??.09)*(n.tailScale??1)*(expression?.release??1),peak=n.velocity*p.level;
    filter.Q.value=p.q??.68;
    const tint=(n.timbre??1)*(expression?.tone??1);
    const closed=Math.min(9600,hz*p.closed*tint),open=Math.min(14000,hz*p.open*(.52+n.velocity*.8)*tint);
    const attack=Math.min((p.attack??.006)*(expression?.attack??1),hold*.4);
    if(bloom){
      const crest=start+Math.min(hold*.45,Math.max(.025,attack*1.4));
      filter.frequency.setValueAtTime(Math.max(100,open*.38),start);
      filter.frequency.exponentialRampToValueAtTime(open,crest);
      filter.frequency.setTargetAtTime(closed,crest,p.decay);
    }else{filter.frequency.setValueAtTime(open,start);filter.frequency.setTargetAtTime(closed,start,p.decay)}
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(peak,start+attack);
    // Struck keys lose their attack independently of how long a note is held.
    if(keys)env.gain.exponentialRampToValueAtTime(peak*p.sustain*1.14,start+Math.min(hold*.65,attack+.23));
    env.gain.exponentialRampToValueAtTime(peak*p.sustain,start+hold);
    env.gain.exponentialRampToValueAtTime(.0001,end);
    pan.pan.value=n.track==='bass'?0:n.track==='guitar'?-.30:n.track==='arp'?.32:.14;
    filter.connect(env).connect(pan).connect(this.input(n.track));
    const sources=[],nodes=[filter,env,pan];
    let motion;
    if(p.vibrato||(bloom&&hold>.7)){
      const lfo=c.createOscillator();motion=c.createGain();
      lfo.frequency.value=p.vibrato?4.85:.18+expression.touch*.13;motion.gain.setValueAtTime(0,start);
      motion.gain.setTargetAtTime((p.vibrato||2.8)*(expression?.motion??1),start+Math.min(.12,hold*.35),.13);
      lfo.connect(motion);sources.push(lfo);nodes.push(motion);
    }
    for(const [type,ratio,level,cents=0] of p.waves){
      const osc=c.createOscillator(),gain=c.createGain();osc.type=type;gain.gain.value=level;
      const detune=cents*(n.motionScale??1)*(expression?.motion??1);
      osc.frequency.value=hz*ratio;osc.detune.setValueAtTime(detune+(n.slideFrom!==undefined?100*(n.slideFrom-n.pitch):n.slide?-180:0),start);
      if(n.slide)osc.detune.setTargetAtTime(detune,start,.030);
      if(motion)motion.connect(osc.detune);
      if(keys&&ratio>1){
        const decay=(n.voice==='garageKeys'?.11:.21)/Math.sqrt(ratio);
        gain.gain.setValueAtTime(level*(.7+n.velocity*.65),start);
        gain.gain.setTargetAtTime(level*.06,start+.006,decay);
      }
      if(keys&&ratio===1&&type==='sine'){
        const hammer=c.createOscillator(),depth=c.createGain();hammer.frequency.value=hz;
        depth.gain.setValueAtTime(hz*(n.voice==='dustyKeys'?.24:.48)*( .45+n.velocity*n.velocity),start);
        depth.gain.setTargetAtTime(hz*.014,start,.16);
        hammer.connect(depth).connect(osc.frequency);sources.push(hammer);nodes.push(depth);
      }
      osc.connect(gain);
      if(p.spread){
        const side=c.createStereoPanner();
        side.pan.value=Math.min(.95,p.spread*(expression?.width??1)*(.5+.5*(n.motionScale??1)))*(sources.length%2?1:-1);
        gain.connect(side).connect(filter);nodes.push(side);
      }else gain.connect(filter);
      sources.push(osc);nodes.push(gain);
    }
    const voice={sources,envelope:env};this.voices.add(voice);
    sources[0].onended=()=>{this.voices.delete(voice);for(const node of [...nodes,...sources])node.disconnect()};
    for(const source of sources){source.start(start);source.stop(end+.012)}
  }
  designedCatalogNote(n,start,hold,design){
    const c=this.ctx,p=characterSounds[n.voice]||catalogSounds[n.voice],hz=440*2**((n.pitch-69)/12);
    const expression=n.expression;
    const keys=expression&&['tines','garageKeys','dustyKeys','glass'].includes(n.voice);
    const bloom=expression&&['analogBrass','darkBrass','cloud','superSaw','wideSaw'].includes(n.voice);
    const filter=c.createBiquadFilter(),env=c.createGain(),pan=c.createStereoPanner();
    let end=start+hold+(p.tail??.09)*(n.tailScale??1)*(expression?.release??1);
    const peak=n.velocity*p.level;
    const tint=(n.timbre??1)*(expression?.tone??1);
    end=applyToneEnvelope(filter,env,{start,hold,peak,baseSustain:p.sustain,settings:design,brightness:tint,tailScale:n.tailScale??1,sampleRate:c.sampleRate});
    pan.pan.value=n.track==='bass'?0:n.track==='guitar'?-.30:n.track==='arp'?.32:.14;
    const sources=[],nodes=[filter,env,pan];
    if(design?.drive){
      const drive=c.createWaveShaper();drive.curve=toneDriveCurve(design.drive);drive.oversample='2x';
      filter.connect(drive).connect(env);nodes.push(drive);
    }else filter.connect(env);
    env.connect(pan).connect(this.input(n.track));
    if(design?.pulse&&n.track==='chords'&&hold>.3){
      const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=2/(this.phraseBeat||.5);
      depth.gain.value=1200*design.pulse;lfo.connect(depth).connect(filter.detune);sources.push(lfo);nodes.push(depth);
    }
    let motion;
    if(p.vibrato||(bloom&&hold>.7)||design?.vibrato){
      const lfo=c.createOscillator();motion=c.createGain();
      lfo.frequency.value=p.vibrato||design?.vibrato?4.85:.18+expression.touch*.13;motion.gain.setValueAtTime(0,start);
      motion.gain.setTargetAtTime((design?.vibrato||p.vibrato||2.8)*(expression?.motion??1),start+Math.min(design?.vibrato ? .22 : .12,hold*.35),.13);
      lfo.connect(motion);sources.push(lfo);nodes.push(motion);
    }
    for(const [type,ratio,level,cents=0] of p.waves){
      const osc=c.createOscillator(),gain=c.createGain();osc.type=type;gain.gain.value=level;
      const detune=cents*(n.motionScale??1)*(expression?.motion??1)*(design?.detune??1);
      osc.frequency.value=hz*ratio;osc.detune.setValueAtTime(detune+(n.slideFrom!==undefined?100*(n.slideFrom-n.pitch):n.slide?-180:0),start);
      if(n.slide)osc.detune.setTargetAtTime(detune,start,.030);
      if(motion)motion.connect(osc.detune);
      if(keys&&ratio>1){
        const decay=(n.voice==='garageKeys'?.11:.21)/Math.sqrt(ratio);
        gain.gain.setValueAtTime(level*(.7+n.velocity*.65)*(design?.strike??1),start);
        gain.gain.setTargetAtTime(level*design.harmonicBody,start+.006,decay);
      }
      if(keys&&ratio===1&&type==='sine'){
        const hammer=c.createOscillator(),depth=c.createGain();hammer.frequency.value=hz;
        depth.gain.setValueAtTime(hz*(n.voice==='dustyKeys'?.24:.48)*( .45+n.velocity*n.velocity)*(design?.strike??1),start);
        depth.gain.setTargetAtTime(hz*design.keyBody,start,.20);
        hammer.connect(depth).connect(osc.frequency);sources.push(hammer);nodes.push(depth);
      }
      osc.connect(gain);
      if(p.spread){
        const side=c.createStereoPanner();
        side.pan.value=Math.min(.95,p.spread*(expression?.width??1)*(.5+.5*(n.motionScale??1)))*(sources.length%2?1:-1);
        gain.connect(side).connect(filter);nodes.push(side);
      }else gain.connect(filter);
      sources.push(osc);nodes.push(gain);
    }
    const voice={sources,envelope:env};this.voices.add(voice);
    sources[0].onended=()=>{this.voices.delete(voice);for(const node of [...nodes,...sources])node.disconnect()};
    for(const source of sources){source.start(start);source.stop(end+.012)}
  }
  event(patch,n,start,hold,knobs){
    if(n.chip&&playChip(this,patch,n,start,hold,knobs))return;
    if(n.waveVoice&&playStudioWave(this,patch,n,start,hold,knobs))return;
    const chord=n.track==='chords';
    if((chord&&patch.wave)||this.expressive||wavePairs[n.voice]){
      const useDefault=!chord||patch===patches[styles[this.characterStyle]?.patch];
      const wave=chord&&patch.wave||n.voice&&wavePairs[n.voice]&&n.voice||this.expressive&&useDefault&&signatureVoice(this.characterStyle,n);
      if(wave){
        if(chord)this.wet.gain.setTargetAtTime(knobs[2]*.0085,this.ctx.currentTime,.03);
        return playWavePair(this,wave,n,start,hold,knobs);
      }
      if(['nylon','harp','upright'].includes(n.voice))return playString(this,n,start,hold);
    }
    if(this.fmEnabled&&this.fm?.play(patch,n,start,hold,knobs))return;
    if(this.stage&&n.track==='drums'&&this.stage.drum(n,start))return;
    if(n.voice)return this.catalogNote(n,start,hold);
    if(n.chordVoice&&patch===patches[styles[this.characterStyle]?.patch]){
      this.wet.gain.setTargetAtTime(knobs[2]*.0085,this.ctx.currentTime,.03);
      const brightness=2**((knobs[0]-patch.knobs[0])/65);
      return this.catalogNote({...n,voice:n.chordVoice,timbre:(n.timbre??1)*brightness,
        motionScale:knobs[1]/Math.max(1,patch.knobs[1]),tailScale:2**((knobs[3]-patch.knobs[3])/45)},start,hold);
    }
    if(this.groove?.inputs.has(n.track)){
      if(n.track==='chords')this.wet.gain.setTargetAtTime(knobs[2]*.0085,this.ctx.currentTime,.03);
      return this.groove.play(n,start,hold,knobs);
    }
    if(this.vapor && n.track==='lead')return this.vaporLead(n,start,hold);
    if(['tamb','shaker','air','answer','keys','swell','clav','organ','mallet','rim','accent','choir','strings','surface','ride','conga'].includes(n.track))return this.layer(n,start,hold);
    if(n.track==='chords')return this.sound(patch,n,start,hold,knobs,n.track);
    const c=this.ctx, env=c.createGain(),filter=c.createBiquadFilter();
    const noise=n.hit==='hat'||n.hit==='snare',sources=[];
    const kit=n.kit?catalogKits[n.kit]:null;
    let length=hold+.07,peak=.12,attack=.008;
    const hz=440*2**((n.pitch-69)/12);
    if(noise){
      const src=this.noiseSource();
      filter.type='highpass';filter.frequency.value=n.hit==='hat'?6800:1400;
      length=n.hit==='hat'?.055:.16;peak=n.hit==='hat'?.15:.36;attack=.002;sources.push(src);
      if(kit&&n.hit==='hat'){filter.frequency.value=kit.hat;length=n.velocity>.45?.085:.049}
      if(n.hit==='snare'&&n.tone==='house'){filter.type='bandpass';filter.frequency.value=1550;filter.Q.value=.75;length=.16;peak=.62}
      else if(n.hit==='snare'){
        const body=c.createOscillator();body.frequency.setValueAtTime(kit?kit.snare[2]:n.tone==='liquid'?244:190,start);body.frequency.exponentialRampToValueAtTime(100,start+.10);body.connect(env);sources.push(body);
        if(n.tone==='liquid'){length=n.velocity<.5?.06:.12;filter.frequency.value=2300}
        if(n.tone==='synthwave'){length=.22;filter.frequency.value=1050}
        if(kit){filter.type='bandpass';filter.Q.value=.62;filter.frequency.value=kit.snare[0];length=kit.snare[1];peak=n.kit==='brush'?.22:.39;attack=n.kit==='brush'?.018:.002}
      }
    }else{
      const osc=c.createOscillator();osc.type=n.track==='bass'?'triangle':n.track==='arp'?'square':'sine';
      osc.frequency.value=hz;filter.frequency.value=n.track==='bass'?620:n.track==='arp'?1850:6400;
      peak=n.track==='bass'?.42:n.track==='arp'?.09:.16;
      if(n.track==='bass'&&(n.tone==='synthwave'||n.tone==='house')){
        const disco=n.tone==='house';
        osc.type=disco?'square':'sawtooth';filter.Q.value=disco?1.3:.85;
        filter.frequency.setValueAtTime(hz*(disco?9:13),start);
        filter.frequency.setTargetAtTime(hz*(disco?2.1:3),start,disco?.036:.075);
        peak=disco?.31:.38;
      }
      if(n.track==='bass'&&n.tone==='liquid'){
        if(!this.subWave)this.subWave=c.createPeriodicWave(new Float32Array(4),new Float32Array([0,1,.24,.11]));
        osc.setPeriodicWave(this.subWave);filter.frequency.value=460;attack=.018;
      }
      if(this.vapor&&n.track==='bass'){
        if(!this.bassString){
          // Pluck position sets the relative strength of each string harmonic.
          const partials=Float32Array.from({length:17},(_,k)=>k?Math.sin(k*Math.PI*.19)/k**1.45:0);
          this.bassString=c.createPeriodicWave(new Float32Array(partials.length),partials);
        }
        osc.setPeriodicWave(this.bassString);
        osc.detune.setValueAtTime(9*n.velocity,start);osc.detune.setTargetAtTime(0,start,.026);
        filter.frequency.setValueAtTime(880+1150*n.velocity,start);
        filter.frequency.setTargetAtTime(370+hz,start,.12);
        filter.Q.value=.62;attack=.012;
      }
      if(n.hit==='kick'){
        const [top,bottom,time]=kit?.kick??[147,43,this.vapor?.18:.23];
        length=time;attack=.002;peak=n.kit==='brush'?.44:this.vapor?.61:.72;
        osc.frequency.setValueAtTime(top,start);osc.frequency.exponentialRampToValueAtTime(bottom,start+Math.min(.12,length*.76));
      }
      if(n.track==='lead'&&n.tone==='synthwave'){
        osc.type='sawtooth';filter.Q.value=.85;peak=.15;attack=.029;
        filter.frequency.setValueAtTime(hz*2,start);
        filter.frequency.exponentialRampToValueAtTime(Math.min(8900,hz*7),start+.068);
        filter.frequency.setTargetAtTime(hz*3.5,start+.07,.16);
      }else if(n.track==='lead'||n.track==='bells'){
        const mod=c.createOscillator(),depth=c.createGain();mod.frequency.value=hz*(n.track==='bells'?2.71:2);
        depth.gain.setValueAtTime(hz*(n.track==='bells'?1.8:.44),start);depth.gain.exponentialRampToValueAtTime(.02,start+length);
        mod.connect(depth).connect(osc.frequency);sources.push(mod);
      }
      sources.push(osc);
    }
    const main=noise?sources[0]:sources[sources.length-1];main.connect(filter).connect(env).connect(this.input(n.track));
    env.gain.setValueAtTime(.0001,start);env.gain.exponentialRampToValueAtTime(peak*n.velocity,start+Math.min(length/3,attack));
    if(n.hit==='snare'&&n.tone==='house'){
      for(const offset of [.012,.025]){
        env.gain.exponentialRampToValueAtTime(.05*n.velocity,start+offset-.002);
        env.gain.linearRampToValueAtTime(peak*n.velocity*.85,start+offset);
      }
    }
    if(this.vapor&&n.track==='bass'){
      env.gain.exponentialRampToValueAtTime(peak*n.velocity*(.40+.40*Math.exp(-hold)),start+length*.82);
    }else if(n.track==='bass'||n.track==='lead')env.gain.setValueAtTime(peak*n.velocity*.78,start+length*.75);
    env.gain.exponentialRampToValueAtTime(.0001,start+length);
    const voice={sources,envelope:env};this.voices.add(voice);
    main.onended=()=>{this.voices.delete(voice);for(const node of [...sources,filter,env])node.disconnect()};
    for(const src of sources){
      if(noise&&src===main)src.start(start,this.grainOffset(n));
      else src.start(start);
      src.stop(start+length+.01);
    }
  }
  releaseVoices(when){
    this.fm?.panic();
    this.stage?.release(when);
    for(const {envelope,sources} of this.voices){
      if(envelope.gain.cancelAndHoldAtTime)envelope.gain.cancelAndHoldAtTime(when);
      else envelope.gain.cancelScheduledValues(when);
      envelope.gain.setTargetAtTime(.0001,when,.009);
      for(const source of sources){try{source.stop(when+.05)}catch{}}
    }
  }
  silence(){if(this.ctx){this.setVaporMix(false,0);this.releaseVoices(this.ctx.currentTime)}}
}
