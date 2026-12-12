// Original, band-limited oscillator pairs. Crossfading between two spectra
// changes the shape of a note independently of the filter and volume curves.
const wavePairs = {
 prism: {name:'Prism brass', shape:'saw', width:6.8,cut:13,attack:.040,decay:.32,sustain:.74,tail:.44,level:.135},
 haze:  {name:'Halo strings',shape:'bow',width:9.2,cut:9,attack:.27,decay:1.1,sustain:.86,tail:1.23,level:.125},
 dusk:  {name:'Dusk pluck',shape:'pulse',width:3.2,cut:18,attack:.006,decay:.14,sustain:.31,tail:.33,level:.158},
 neon:  {name:'Neon lead',shape:'reed',width:4.1,cut:10,attack:.023,decay:.21,sustain:.80,tail:.23,level:.174},
 nocturne:{name:'Sub pulse',shape:'bass',width:1.2,cut:11,attack:.005,decay:.097,sustain:.65,tail:.10,level:.315}
};
const waveCache=new WeakMap();
function waveform(ctx,shape,bright){
 if(!waveCache.has(ctx))waveCache.set(ctx,new Map());
 const cache=waveCache.get(ctx),id=shape+bright;
 if(cache.has(id))return cache.get(id);
 const real=new Float32Array(65),imag=new Float32Array(65);
 for(let k=1;k<65;k++){
  const edge=bright?1:.42;
  const harmonic=shape==='pulse'?Math.sin(Math.PI*k*(bright?.23:.44)):
   shape==='reed'?(k%2?1:.38):shape==='bow'?(.76+.24*Math.cos(k*.8)):
   shape==='bass'?(k===1?1.5:k<4?.88:.4):1;
  const power=harmonic/k**(bright?1.01:1.57)*(k===1?1:edge);
  const phase=shape==='bow'?Math.sin(k*2.3)*.49:0;
  imag[k]=power*Math.cos(phase);real[k]=power*Math.sin(phase);
 }
 const wave=ctx.createPeriodicWave(real,imag);cache.set(id,wave);return wave;
}
function playWavePair(engine,name,n,start,hold,knobs){
 const c=engine.ctx,p=wavePairs[name],chords=n.track==='chords',bass=n.track==='bass';
 const expression=n.expression||{},hz=440*2**((n.pitch-69)/12),pitchShift=n.scoop||0;
 const tone=(expression.tone??1)*(n.timbre??1)*(chords?2**((knobs[0]-55)/70):1);
 const motion=(expression.motion??1)*(chords?knobs[1]/35:1),width=p.width*motion;
 const tailScale=(expression.release??1)*(chords?2**((knobs[3]-48)/44):1);
 const peak=p.level*n.velocity,attack=Math.min(hold*.38,p.attack*(expression.attack??1));
 const filter=c.createBiquadFilter(),env=c.createGain(),pan=c.createStereoPanner(),sources=[],nodes=[filter,env,pan];
 const design=engine.soundDesignEnabled?toneSettings(engine.characterStyle,n,hold,engine.phraseBeat):null;
 let end=start+hold+p.tail*tailScale;
 if(design){
  end=applyToneEnvelope(filter,env,{start,hold,peak,baseSustain:p.sustain,settings:design,brightness:tone,tailScale,sampleRate:c.sampleRate});
 }else{
  const open=clamp(hz*p.cut*tone*(.5+n.velocity),230,12300);
  filter.Q.value=bass?1.35:.83;
  filter.frequency.setValueAtTime(Math.max(100,open*(name==='dusk'?.93:.41)),start);
  filter.frequency.exponentialRampToValueAtTime(open,start+attack);
  filter.frequency.setTargetAtTime(open*(bass?.19:name==='haze'?.65:.36),start+attack,p.decay);
  env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(peak,start+attack);
  env.gain.exponentialRampToValueAtTime(peak*p.sustain,start+Math.min(hold,attack+p.decay));
  env.gain.setValueAtTime(peak*p.sustain,start+hold);env.gain.exponentialRampToValueAtTime(.0001,end);
 }
 pan.pan.value=bass?0:chords?clamp((n.pitch-62)/64,-.25,.25):n.track==='arp'?.29:.06;
 filter.connect(env).connect(pan).connect(engine.input(n.track));
 for(const side of [-1,1]){
  const osc=c.createOscillator(),amp=c.createGain(),stereo=c.createStereoPanner();
  osc.setPeriodicWave(waveform(c,p.shape,side===1));osc.frequency.value=hz;
  const detune=side*width;
  osc.detune.setValueAtTime(detune+pitchShift,start);
  if(pitchShift)osc.detune.linearRampToValueAtTime(detune,start+Math.min(hold*.33,engine.phraseBeat*.72));
  osc.detune.linearRampToValueAtTime(detune+(bass?0:side*motion*2),start+hold);
  const swell=['haze','prism'].includes(name),open=side===1;
  amp.gain.setValueAtTime(open===swell?.28:.74,start);
  amp.gain.linearRampToValueAtTime(open===swell?.76:.37,start+Math.min(hold,attack+p.decay*.86));
  amp.gain.linearRampToValueAtTime(open?.39:.69,start+hold);
  stereo.pan.value=bass?0:side*(chords?.56:.27)*(expression.width??1);
  osc.connect(amp).connect(stereo).connect(filter);sources.push(osc);nodes.push(amp,stereo);
 }
 if(!bass&&hold>.34&&motion){
  const lfo=c.createOscillator(),depth=c.createGain();
  lfo.frequency.value=chords?.27:4.65;depth.gain.setValueAtTime(0,start);
  depth.gain.setTargetAtTime((chords?3.1:6.8)*motion,start+Math.min(.24,hold*.33),.11);
  lfo.connect(depth);for(const osc of sources)depth.connect(osc.detune);
  sources.push(lfo);nodes.push(depth);
 }
 retainVoice(engine,sources,nodes,env,start,end);
}
function retainVoice(engine,sources,nodes,envelope,start,end){
 const voice={sources,envelope};engine.voices.add(voice);
 sources[0].onended=()=>{engine.voices.delete(voice);for(const node of [...sources,...nodes])node.disconnect()};
 for(const source of sources){source.start(start);source.stop(end+.015)}
}

// Plucked-string delay line with fractional tuning. Blending the last two
// samples simulates frequency-dependent loss on each trip along the string.
function playString(engine,n,start,hold){
 const c=engine.ctx,rate=c.sampleRate,frequency=440*2**((n.pitch-69)/12);
 const bass=n.voice==='upright',harp=n.voice==='harp';
 const period=rate/frequency-.5,len=Math.floor(period),fraction=period-len;
 const tail=bass?.13:harp?.63:.32,duration=Math.min(5.5,hold+tail);
 const buffer=c.createBuffer(1,Math.ceil(rate*(duration+.02)),rate),samples=buffer.getChannelData(0);
 let seed=cycleHash(n.pitch,Math.round(n.beat*96)),smoothed=0,dc=0;
 const excitation=new Float32Array(len+1),pick=Math.round(len*(harp?.16:bass?.26:.2));
 for(let i=0;i<excitation.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  smoothed+=(seed/2147483648-1-smoothed)*(bass?.1:.36+.25*n.velocity);
  excitation[i]=smoothed;dc+=smoothed;
 }
 dc/=excitation.length;
 const loss=Math.exp(-1/(frequency*(bass?.54:harp?1.8:1.10)));
 let peak=.01,previous=0;
 for(let i=0;i<samples.length;i++){
  if(i<=len){
   const x=excitation[i]-dc,other=excitation[(i+pick)%(len+1)]-dc;
   samples[i]=x-.62*other+Math.sin(i*2*Math.PI/(len+1))*(bass?.61:.34);
  }else{
   const value=samples[i-len]*(1-fraction)+samples[i-len-1]*fraction;
   samples[i]=loss*(value+previous)*.5;previous=value;
  }
  peak=Math.max(peak,Math.abs(samples[i]));
 }
 const src=c.createBufferSource(),env=c.createGain(),pan=c.createStereoPanner(),body=c.createBiquadFilter();
 src.buffer=buffer;pan.pan.value=bass?0:harp?.32:-.28;
 body.type='lowpass';body.frequency.value=bass?900:6100;body.Q.value=.61;
 const level=n.velocity*(bass?.51:.255)/peak;
 env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(level,start+(bass?.012:.004));
 env.gain.setValueAtTime(level,start+duration-tail);env.gain.exponentialRampToValueAtTime(.0001,start+duration);
 src.connect(body).connect(env).connect(pan).connect(engine.input(n.track));
 retainVoice(engine,[src],[body,env,pan],env,start,start+duration);
}
function signatureVoice(style,n){
 if(n.voice==='wideSaw'&&style!=='darksynth')return 'neon';
 if(n.voice==='spark'&&n.track==='lead')return 'dusk';
 if(n.voice==='drive'&&['synthwave','trance'].includes(style))return 'nocturne';
 if(n.chordVoice==='analogBrass')return 'prism';
 if(n.chordVoice==='cloud')return 'haze';
 return null;
}
