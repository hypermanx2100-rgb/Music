// Each stereo kit is twelve original strikes: three instruments, two dynamic
// layers and two stick positions. The banks decode and cache independently.
const studioBuffers=new Map(),studioLoads=new Map();
function studioKit(style){
  return catalogProfiles[style]?.kit||({synthwave:'machine',vaporwave:'soft',house:'club',liquid:'break'})[style];
}
async function loadStudioKit(ctx,kit){
  if(!kit||studioBuffers.has(kit))return;
  if(!studioLoads.has(kit)){
    const load=(async()=>{
      const response=await fetch('/audio/kit-1-'+kit+'.flac');
      if(!response.ok)throw Error('Kit unavailable');
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
      if(buffer.numberOfChannels!==2||Math.abs(buffer.duration-12*.512)>.002)throw Error('Incomplete kit');
      studioBuffers.set(kit,buffer);
    })().catch(()=>{}).finally(()=>studioLoads.delete(kit));
    studioLoads.set(kit,load);
  }
  return studioLoads.get(kit);
}
function studioSpace(style){
  if(['house','deepHouse','futureBass','trance','acidHouse','techno'].includes(style))
    return {room:.31,feedback:.30,duck:style==='futureBass'?.60:.42};
  if(['ambient','chillwave','dubTechno','tripHop'].includes(style))return {room:.64,feedback:.57,duck:0};
  if(['vaporwave','lofi','cafe'].includes(style))return {room:style==='vaporwave'?.19:.28,feedback:.26,duck:0};
  return {room:.37,feedback:.35,duck:['synthwave','darksynth','garage'].includes(style)?.18:0};
}
class StudioMix {
  constructor(engine,style){
    this.engine=engine;this.ctx=engine.ctx;this.kit=studioKit(style);
    this.profile=studioSpace(style);this.levels=new Map();this.strikes=new Set();
    this.sends=[];this.ducked=[];this.nodes=[];this.shaped=[];this.rooms=[];
    const c=this.ctx,profile=this.profile;
    this.kitOutput=c.createGain();
    // These recordings carry a longer drum body than the synthesized strikes.
    // Leave headroom for the bass and the sustained harmony.
    this.kitOutput.gain.value=.67;this.kitOutput.connect(engine.bus('drums'));
    const high=c.createBiquadFilter();high.type='highpass';high.frequency.value=320;high.Q.value=.6;
    const low=c.createBiquadFilter();low.frequency.value=4000;low.Q.value=.6;
    high.connect(low);this.nodes.push(high,low);
    // Early reflections sit behind the direct sound. Only the upper voices enter
    // the room, and each reflection loses high frequencies on its way back.
    for(const [delayTime,position,level] of [[.033,-.85,.69],[.057,.82,.55]]){
      const delay=c.createDelay(.2),pan=c.createStereoPanner(),send=c.createGain();
      const damping=c.createBiquadFilter(),feedback=c.createGain();
      delay.delayTime.value=delayTime;pan.pan.value=position;send.gain.value=profile.room*level;
      damping.frequency.value=2800;damping.Q.value=.6;feedback.gain.value=profile.feedback;
      this.rooms.push([send,profile.room*level]);
      low.connect(delay).connect(send).connect(pan).connect(engine.roomReturn);
      delay.connect(damping).connect(feedback).connect(delay);
      this.nodes.push(delay,pan,send,damping,feedback);
    }
    for(const track of ['chords','lead','keys','strings','choir','guitar','harp','mallet','air']){
      const bus=engine.bus(track);bus.connect(high);this.sends.push([bus,high]);
    }
    if(profile.duck){
      this.duck=c.createGain();this.duck.connect(engine.dry);
      for(const track of ['bass','chords','air','choir','strings','organ']){
        const bus=engine.bus(track);bus.disconnect(engine.dry);bus.connect(this.duck);this.ducked.push(bus);
      }
    }
  }
  drumRoom(tape){
    // Short, gated stereo reflections follow the drum fader and the shared
    // reverb bypass. A band-pass keeps most of the kick and hats out.
    const c=this.ctx,len=Math.ceil(c.sampleRate*(tape?.36:.225)),ir=c.createBuffer(2,len,c.sampleRate);
    for(let channel=0;channel<2;channel++){
      let state=23671+channel*9011;
      const samples=ir.getChannelData(channel);
      for(let i=0;i<len;i++){
        state=(Math.imul(state,1664525)+1013904223)>>>0;
        const x=i/len,envelope=clamp((x-.05)*15,0,1)*Math.min(1,(1-x)*9);
        samples[i]=envelope*(1-.49*x)*(state/2147483648-1);
      }
    }
    const band=c.createBiquadFilter(),room=c.createConvolver(),level=c.createGain();
    band.type='bandpass';band.frequency.value=tape?850:1270;band.Q.value=.77;
    room.buffer=ir;level.gain.value=tape?.58:.45;
    const bus=this.engine.bus('drums');
    bus.connect(band).connect(room).connect(level).connect(this.engine.roomReturn);
    this.sends.push([bus,band]);this.nodes.push(band,room,level);
  }
  phrase(score,origin,beat){
    if(!score.character)return;
    const c=this.ctx,p=genreCharacter[score.character],now=Math.max(origin,c.currentTime),production=score.production;
    if(!this.echo){
      if(score.takeVersion===18)this.drumRoom(score.character==='vaporwave');
      this.echo=c.createDelay(4);
      if(production)this.echo.delayTime.value=Math.min(3.9,p.delay*beat);
      const low=c.createBiquadFilter(),high=c.createBiquadFilter(),feedback=c.createGain(),pan=c.createStereoPanner(),send=c.createGain();
      low.frequency.value=Math.min(4200,p.cutoff);high.type='highpass';high.frequency.value=380;
      feedback.gain.value=p.feedback;send.gain.value=p.echo;pan.pan.value=-.52;
      this.echoTone=low;this.echoLevel=send;this.echoFeedback=feedback;
      high.connect(this.echo).connect(low).connect(send).connect(pan).connect(this.engine.dry);
      low.connect(feedback).connect(this.echo);
      for(const track of ['chords','lead','arp','guitar','harp']){
        const bus=this.engine.bus(track);bus.connect(high);this.sends.push([bus,high]);
      }
      this.nodes.push(this.echo,low,high,feedback,pan,send);
      for(const track of ['chords','air','organ','strings']){
        if(score.character==='vaporwave')continue;
        const bus=this.engine.bus(track),destination=this.ducked.includes(bus)?this.duck:this.engine.dry;
        const filter=c.createBiquadFilter(),balance=c.createStereoPanner();
        filter.frequency.value=p.cutoff;filter.Q.value=.62;balance.pan.value=track==='strings'?p.pan:-p.pan;
        bus.disconnect(destination);bus.connect(filter);
        if(production){
          const clean=c.createBiquadFilter();clean.type='highpass';
          clean.frequency.value={chords:105,air:190,organ:90,strings:145}[track];clean.Q.value=.55;
          filter.connect(clean).connect(balance);this.nodes.push(clean);
        }else filter.connect(balance);
        balance.connect(destination);
        this.shaped.push([bus,filter,destination]);this.nodes.push(filter,balance);
      }
    }
    if(production&&!this.chorusLfo){
      // A shared stereo chorus costs one LFO for the entire phrase, keeping
      // bass centered and avoiding a stack of effect nodes for every note.
      const high=c.createBiquadFilter();high.type='highpass';high.frequency.value=420;
      this.chorusLfo=c.createOscillator();this.chorusLfo.frequency.value=.23;
      this.chorusLevel=c.createGain();this.chorusLevel.gain.value=0;high.connect(this.chorusLevel);
      for(const [position,time,depth] of [[-.8,.021,.0015],[.8,.029,-.0018]]){
        const delay=c.createDelay(.1),amount=c.createGain(),pan=c.createStereoPanner(),low=c.createBiquadFilter();
        delay.delayTime.value=time;amount.gain.value=depth;pan.pan.value=position;low.frequency.value=3800;
        this.chorusLevel.connect(delay).connect(low).connect(pan).connect(this.engine.dry);
        this.chorusLfo.connect(amount).connect(delay.delayTime);this.nodes.push(delay,amount,pan,low);
      }
      for(const track of ['chords','air','strings']){
        const bus=this.engine.bus(track);bus.connect(high);this.sends.push([bus,high]);
      }
      this.chorusLfo.start();this.nodes.push(high,this.chorusLevel,this.chorusLfo);
    }
    if(production){
      for(const [send,base] of this.rooms)send.gain.setTargetAtTime(base*production.room,now,.7);
      this.echoLevel.gain.setTargetAtTime(p.echo*production.echo,now,.5);
      this.echoFeedback.gain.setTargetAtTime(Math.min(.65,p.feedback*(.94+.06*production.echo)),now,.6);
      this.echoTone.frequency.setTargetAtTime(Math.min(4600,p.cutoff)*production.tone,now,.8);
      this.chorusLevel.gain.setTargetAtTime(score.character==='vaporwave'?0:production.chorus*production.room,now,.8);
    }
    this.echo.delayTime.setTargetAtTime(Math.min(3.9,p.delay*beat),now,.08);
    const span=Math.max(...score.map(n=>n.beat+n.duration));
    for(const [,filter] of this.shaped){
      const freq=filter.frequency;
      if(production&&freq.cancelAndHoldAtTime)freq.cancelAndHoldAtTime(now);
      else{freq.cancelScheduledValues(now);freq.setValueAtTime(freq.value,now)}
      freq.exponentialRampToValueAtTime(Math.min(c.sampleRate*.45,18000,p.cutoff*(production?.cutoff[0]??.55)),now+(production?.5:.12));
      freq.exponentialRampToValueAtTime(Math.min(c.sampleRate*.45,18000,p.cutoff*(production?.cutoff[1]??1)),Math.max(now+(production?.8:.2),origin+span*beat*.8));
    }
  }
  drum(note,start){
    const kit=note.kit||this.kit,buffer=studioBuffers.get(kit);
    const type={kick:0,snare:1,hat:2}[note.hit];
    if(type===undefined)return false;
    const drumLevel=Math.min(1,this.engine.trackLevels?.drums??1);
    if(type===0&&drumLevel>0&&this.duck&&!this.engine.muted.has('drums')){
      const gain=this.duck.gain,depth=this.profile.duck*note.velocity*drumLevel;
      gain.cancelScheduledValues(start);
      gain.setTargetAtTime(1-depth,start,.004);
      gain.setTargetAtTime(1,start+.020,Math.min(.14,this.beat*.19));
    }
    if(!buffer)return false;
    const tick=Math.round(note.beat*48);
    const stroke=cycleHash(this.seed,tick+type*137);
    const strong=type===2?note.velocity>.44&&tick%96===0:note.velocity>.58;
    const slot=type*4+Number(strong)*2+(stroke&1);
    const variation=type===0?1:.93+.12*((stroke>>>8)%100)/99;
    const level=Math.max(1,Math.min(32,Math.round(note.velocity*variation*32)));
    if(!this.levels.has(level)){
      const gain=this.ctx.createGain();gain.gain.value=level/32;gain.connect(this.kitOutput);this.levels.set(level,gain);
    }
    const source=this.ctx.createBufferSource();source.buffer=buffer;
    source.detune.value=type===0?0:(stroke%15)-7;
    if(note.waveKit==='tape'&&type===1)source.detune.value-=182;
    if(note.waveKit==='gated'&&type===1)source.detune.value-=58;
    const loose=['soft','brush','break','skip'].includes(kit);
    const lag=type===0?0:(loose?.010:.003)*((stroke>>>4)%100)/99;
    source.connect(this.levels.get(level));this.strikes.add(source);
    source.start(start+lag,slot*.512,.510);
    source.onended=()=>{source.disconnect();this.strikes.delete(source);if(this.retired&&!this.strikes.size)this.clearKit()};
    return true;
  }
  clearKit(){
    for(const gain of this.levels.values())gain.disconnect();
    this.levels.clear();this.kitOutput.disconnect();
  }
  release(when){
    this.kitOutput.gain.setTargetAtTime(.0001,when,.007);
    for(const source of this.strikes)source.stop(when+.045);
  }
  dispose(){
    this.retired=true;
    this.chorusLfo?.stop();
    this.release(this.ctx.currentTime);
    if(!this.strikes.size)this.clearKit();
    for(const [bus,input] of this.sends)bus.disconnect(input);
    for(const [bus,filter,destination] of this.shaped){bus.disconnect(filter);bus.connect(destination)}
    for(const bus of this.ducked){bus.disconnect(this.duck);bus.connect(this.engine.dry)}
    this.duck?.disconnect();
    for(const node of this.nodes)node.disconnect();
  }
}
