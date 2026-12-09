// Each seed selects one sound for the whole groove. A saved seed reproduces both
// the underlying patch and the articulations chosen by the arranger.
function groovePatch(style,seed){
  const vapor=style==='vaporwave';
  let state=cycleHash(seed,1147+(vapor?2:1)*1229);
  function draw(low,high){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return low+(high-low)*state/4294967296;
  }
  if(vapor)return {
    attack:draw(.018,.029),body:draw(.82,1.05),release:draw(.47,.65),
    cutoff:draw(1450,1940),index:draw(.5,.78),wow:draw(5.2,7.9),rate:draw(.19,.37)
  };
  return {
    shape:draw(0,3)<2?'sawtooth':'pulse',attack:draw(.09,.13),release:draw(.37,.55),
    cutoff:draw(4000,5200),spread:draw(4.8,6.8),rate:draw(.21,.38),pluckDecay:draw(.09,.15)
  };
}

class GrooveVoices {
  constructor(engine,style,patch){
    this.engine=engine;
    const c=this.ctx=engine.ctx;
    this.vapor=style==='vaporwave';
    this.defaultChords=patch===patches[this.vapor?1:0];
    this.nodes=[];
    this.connections=[];
    this.equalizers=new Map();
    this.inputs=new Map();
    this.echoTimes=[];
    this.slow=c.createOscillator();
    this.slow.start();
    if(this.vapor && this.defaultChords){
      this.flutter=c.createOscillator();
      this.flutter.frequency.value=4.33;
      this.flutter.start();
      this.saturation=Float32Array.from({length:513},(_,i)=>Math.tanh((i/256-1)*1.7)/Math.tanh(1.7));
    }
    for(const track of this.vapor?['air','bells']:['chords']){
      const eq=this.filter('peaking',this.vapor?1850:2050,.78);
      eq.connect(engine.bus(track));
      this.equalizers.set(track,eq);
      this.nodes.push(eq);
    }
    if(this.defaultChords)this.track('chords');
    if(!this.vapor)this.track('arp');
  }
  gain(value){
    const node=this.ctx.createGain();node.gain.value=value;return node;
  }
  filter(type,frequency,q=.71){
    const node=this.ctx.createBiquadFilter();
    node.type=type;node.frequency.value=frequency;node.Q.value=q;
    return node;
  }
  track(track){
    const engine=this.engine,bus=engine.bus(track);
    const input=this.filter('highpass',track==='arp'?200:this.vapor?94:118);
    input.connect(engine.toneInput(track,this.equalizers.get(track)||bus));
    this.inputs.set(track,input);
    // All returns pass through the same instrument fader as the dry signal.
    const send=this.filter('highpass',track==='arp'?450:320);
    bus.connect(send);this.connections.push([bus,send]);this.nodes.push(input,send);
    const chorus=this.vapor?.22:track==='arp'?.36*.34:.36;
    const echo=this.vapor?.27:track==='arp'?.17:.17*.23;
    const tap=(time,level,side,cutoff,wobble)=>{
      const delay=this.ctx.createDelay(2),low=this.filter('lowpass',cutoff);
      const volume=this.gain(level),pan=this.ctx.createStereoPanner();
      pan.pan.value=side;delay.delayTime.value=time;
      send.connect(delay).connect(low).connect(volume).connect(pan).connect(engine.dry);
      this.nodes.push(delay,low,volume,pan);
      if(wobble){
        const depth=this.gain(wobble);
        this.slow.connect(depth).connect(delay.delayTime);this.nodes.push(depth);
      }
      return delay;
    };
    tap(.016,chorus,-.93,4100,.0023);tap(.024,chorus*.89,.91,3700,-.0021);
    const left=tap(.14,echo,-.62,this.vapor?2150:3500);
    const right=tap(.28,echo*.51,.75,this.vapor?1700:2700);
    if(!this.vapor)this.echoTimes.push([left,.75],[right,1.5]);
  }
  phrase({style,seed,windows},origin,beat){
    const now=this.ctx.currentTime,at=Math.max(now,origin);
    this.patch=groovePatch(style,seed);
    this.slow.frequency.setValueAtTime(this.patch.rate,at);
    for(const [tap,ratio] of this.echoTimes)tap.delayTime.setValueAtTime(beat*ratio,at);
    for(const eq of this.equalizers.values()){
      const g=eq.gain,cut=this.vapor?-6.5:-6;
      g.cancelScheduledValues(at);g.setValueAtTime(0,at);
      for(const w of windows){
        const s=origin+w.start*beat,e=origin+w.end*beat;
        if(e<=at)continue;
        g.setValueAtTime(0,Math.max(at,s-.18));
        g.linearRampToValueAtTime(cut,Math.max(at,s+.04));
        g.setValueAtTime(cut,Math.max(at,s+.04,e-.12));
        g.linearRampToValueAtTime(0,e+.07);
      }
    }
  }
  play(n,start,hold,knobs){
    const c=this.ctx,p=this.patch,arp=n.track==='arp',tine=n.color==='tine';
    const design=this.engine.soundDesignEnabled?toneSettings(this.engine.characterStyle,n,hold,this.engine.phraseBeat):null;
    const hz=440*2**((n.pitch-69)/12),v=n.velocity;
    const defaults=patches[this.vapor?1:0].knobs;
    const [brightness,motion,,release]=knobs.map((x,i)=>(x-defaults[i])/100);
    const bright=2**(brightness*2)*(n.expression?.tone??1),movement=2**(motion*2)*(n.expression?.motion??1);
    const f=this.filter('lowpass',1500),env=this.gain(0);
    const trim=this.gain(10**((this.vapor?-12.96:-1.29)/20));
    f.connect(env).connect(trim).connect(this.inputs.get(n.track));
    const sources=[],nodes=[env,trim,f],modulations=[];
    const osc=(type,frequency)=>{
      const o=c.createOscillator();
      if(type==='pulse'){
        if(!this.pulse){
          const im=Float32Array.from({length:72},(_,k)=>k?2*Math.sin(Math.PI*.30*k)/(Math.PI*k):0);
          this.pulse=c.createPeriodicWave(new Float32Array(72),im);
        }
        o.setPeriodicWave(this.pulse);
      }else o.type=type;
      o.frequency.value=frequency;sources.push(o);return o;
    };
    const tone=(type,ratio,level,side=0,cents=0)=>{
      const o=osc(type,hz*ratio),gain=this.gain(level),pan=c.createStereoPanner();
      pan.pan.value=side;o.detune.value=cents;o.connect(gain).connect(pan).connect(f);
      nodes.push(gain,pan);return o;
    };
    const fm=(carrier,ratio,index,decay)=>{
      const mod=osc('sine',hz*ratio),depth=this.gain(0);
      depth.gain.setValueAtTime(hz*index,start);
      depth.gain.setTargetAtTime(design?.keyBody?hz*Math.max(index*.034,design.keyBody):hz*index*.034,start,decay);
      mod.connect(depth).connect(carrier.frequency);nodes.push(depth);
    };
    const strike=(type,ratio,level,decay)=>{
      const pickup=osc(type,hz*ratio),gain=this.gain(level);
      gain.gain.setValueAtTime(level,start);gain.gain.setTargetAtTime(.002,start+.006,decay);
      pickup.connect(gain).connect(f);nodes.push(gain);return pickup;
    };
    let peak,attack,tail,body,decay;
    const cutoff=f.frequency;
    if(this.vapor){
      const core=tone('sine',1,.87,-.07),reed=tone('sine',1.002,.31,.32,-3);
      fm(core,1,p.index*(.4+1.65*v),.27);fm(reed,2,.38,.13);
      for(const [lfo,amount] of [[this.slow,p.wow],[this.flutter,1.35]]){
        const depth=this.gain(amount*movement);
        lfo.connect(depth);depth.connect(core.detune);depth.connect(reed.detune);
        modulations.push([lfo,depth]);nodes.push(depth);
      }
      const drive=c.createWaveShaper();drive.curve=this.saturation;drive.oversample='2x';
      f.disconnect(env);f.connect(drive).connect(env);nodes.push(drive);
      if(tine)fm(strike('sine',2.002,.77,.092),3,1.34,.084);
      cutoff.setValueAtTime((tine?5200:p.cutoff*(.76+v*.80))*bright,start);
      cutoff.setTargetAtTime(p.cutoff*.43*bright,start+.016,tine?.115:.24);
      peak=.39*v;attack=tine?.007:p.attack;tail=p.release;body=.37;decay=tine?.65:p.body;
    }else if(arp){
      const reply=n.color==='pluck';
      tone('sawtooth',1,.86);tone('pulse',2,.19,.15,2);
      if(reply)strike('triangle',2,.41,.014);
      cutoff.setValueAtTime(Math.min(reply?9200:7800,hz*(reply?16:10))*bright,start);
      cutoff.setTargetAtTime(Math.max(390,hz*(reply?1.13:1.55))*bright,start+.006,p.pluckDecay*(reply?.70:.54));
      f.Q.value=reply?2.4:1.15;
      peak=(reply?.223:.28)*v;attack=.004;tail=reply?.12:.095;body=.12;decay=p.pluckDecay*.58;
    }else{
      tone(p.shape,1,.46,-.83,-p.spread*movement);tone(p.shape,1,.46,.83,p.spread*movement);
      tone('sawtooth',1,.28);tone('triangle',2,.16);
      const open=p.cutoff*(.72+.65*v)*bright;
      cutoff.setValueAtTime(Math.max(360,hz*1.6)*bright,start);
      cutoff.exponentialRampToValueAtTime(open,start+p.attack*1.55);
      cutoff.setTargetAtTime(Math.max(640,open*.32),start+p.attack*1.56,.32);
      f.Q.value=1.4;
      peak=.37*v;attack=p.attack;tail=p.release;body=.85;decay=.67;
    }
    attack*=n.expression?.attack??1;tail*=n.expression?.release??1;
    const crest=start+Math.min(hold*.7,attack),end=start+hold;
    let stop=end+tail*2**(release*2);
    env.gain.setValueAtTime(.00001,start);env.gain.linearRampToValueAtTime(peak,crest);
    env.gain.setTargetAtTime(peak*body,crest,decay);
    env.gain.setValueAtTime(peak*(body+(1-body)*Math.exp(-(end-crest)/decay)),end);
    env.gain.exponentialRampToValueAtTime(.00001,stop);
    if(design)stop=applyToneEnvelope(f,env,{start,hold,peak,baseSustain:body,settings:design,brightness:bright,tailScale:2**(release*2),sampleRate:c.sampleRate});
    const voice={sources,envelope:env};this.engine.voices.add(voice);
    sources[0].onended=()=>{
      this.engine.voices.delete(voice);
      for(const [lfo,depth] of modulations)lfo.disconnect(depth);
      for(const node of [...sources,...nodes])node.disconnect();
    };
    for(const o of sources){o.start(start);o.stop(stop+.005)}
  }
  dispose(){
    this.slow.stop();
    if(this.flutter)this.flutter.stop();
    for(const [bus,send] of this.connections)bus.disconnect(send);
    for(const node of this.nodes)node.disconnect();
    // Per-note modulation connections are released by each voice's onended.
  }
}
