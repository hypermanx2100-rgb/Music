// Optional, deterministic sound-design study. These are our bounded adaptations
// of the techniques cited in docs/sound-design.md, not settings from Babylon.
// Times are seconds unless suffixed Beats. Filter limits are Hz per octave of
// partial keyboard tracking, so high notes do not become disproportionately sharp.
const toneRecipes={
 analog:{attack:.055,decayBeats:.55,sustain:1.05,release:.34,filterAttack:.09,filterDecayBeats:.38,open:8200,closed:1000,q:1.1,track:.48,detune:1.16,drive:.45,trim:1.10},
 tape:{attack:.035,decayBeats:.95,sustain:1.12,release:.52,filterAttack:.012,filterDecayBeats:.75,open:3600,closed:850,q:.7,track:.3,detune:1.08,drive:.30,trim:1.08},
 softPad:{attack:.42,decayBeats:2.5,sustain:1.02,release:1.25,filterAttack:.62,filterDecayBeats:2,open:4200,closed:2000,q:.68,track:.32,detune:1.2,drive:0,trim:1.06},
 disco:{attack:.006,decayBeats:.42,sustain:.78,release:.12,filterAttack:.009,filterDecayBeats:.29,open:6200,closed:800,q:1.25,track:.43,detune:1,drive:.65,trim:1.18},
 velvet:{attack:.009,decayBeats:.72,sustain:1.03,release:.33,filterAttack:.012,filterDecayBeats:.48,open:5500,closed:1500,q:.75,track:.45,detune:1,drive:.22,trim:1.12},
 stab:{attack:.004,decayBeats:.30,sustain:.66,release:.16,filterAttack:.013,filterDecayBeats:.2,open:5200,closed:630,q:1.8,track:.48,detune:1,drive:.85,trim:1.18},
 dub:{attack:.008,decayBeats:.45,sustain:.78,release:.48,filterAttack:.02,filterDecayBeats:.32,open:3300,closed:550,q:1.5,track:.35,detune:1.12,drive:.45,trim:1.13},
 acid:{attack:.003,decayBeats:.45,sustain:.87,release:.075,filterAttack:.004,filterDecayBeats:.34,open:2600,closed:160,q:3.8,track:.6,detune:1,drive:.55,trim:.9},
 pluck:{attack:.004,decayBeats:.38,sustain:.86,release:.14,filterAttack:.004,filterDecayBeats:.24,open:7200,closed:1150,q:1.05,track:.5,detune:1,drive:.20,trim:1.12},
 lift:{attack:.035,decayBeats:1.1,sustain:1.04,release:.48,filterAttack:.11,filterDecayBeats:.8,open:10000,closed:3300,q:.75,track:.45,detune:1.2,drive:.25,trim:.96},
 bounce:{attack:.018,decayBeats:.55,sustain:.90,release:.30,filterAttack:.085,filterDecayBeats:.32,open:8700,closed:1300,q:1.05,track:.45,detune:1.15,drive:.30,trim:1.03,pulse:.32},
 dusty:{attack:.016,decayBeats:.85,sustain:1.07,release:.35,filterAttack:.008,filterDecayBeats:.45,open:3300,closed:1000,q:.7,track:.25,detune:1.04,drive:.35,trim:1.13},
 chip:{attack:.002,decayBeats:.20,sustain:.98,release:.025,filterAttack:.002,filterDecayBeats:.18,open:14500,closed:8200,q:.6,track:.15,detune:1,drive:0,trim:1},
 acoustic:{attack:.009,decayBeats:.75,sustain:1.08,release:.22,filterAttack:.008,filterDecayBeats:.5,open:7600,closed:2400,q:.65,track:.5,detune:1,drive:0,trim:1.08},
 roundBass:{attack:.009,decayBeats:.6,sustain:1.08,release:.11,filterAttack:.005,filterDecayBeats:.35,open:850,closed:230,q:.7,track:.65,detune:1,drive:.2,trim:1.02},
 punchBass:{attack:.004,decayBeats:.33,sustain:.95,release:.07,filterAttack:.003,filterDecayBeats:.23,open:1600,closed:300,q:1.1,track:.7,detune:1,drive:.4,trim:1.05},
 reese:{attack:.018,decayBeats:1.1,sustain:1.04,release:.14,filterAttack:.035,filterDecayBeats:.8,open:1900,closed:470,q:.85,track:.55,detune:1.15,drive:.65,trim:.98},
 sub:{attack:.012,decayBeats:.7,sustain:1.04,release:.10,filterAttack:.01,filterDecayBeats:.4,open:460,closed:180,q:.6,track:.65,detune:1,drive:0,trim:1.02}
};
function toneStyle(chords,lead,bass,arp,description,extra={}){
 return {chords,lead,bass,arp,description,...extra};
}
const toneStyles={
 synthwave:toneStyle('analog','analog','punchBass','pluck','Broad analog filter movement, stereo chord body and defined arps.',{vibrato:5}),
 vaporwave:toneStyle('tape','tape','roundBass','velvet','Tape-darkened keys, drifting stereo pads and rounded melodic tones.',{vibrato:3}),
 chillwave:toneStyle('softPad','tape','roundBass','velvet','Slow filter blooms and a warm, moving stereo backdrop.',{vibrato:3}),
 darksynth:toneStyle('stab','analog','reese','pluck','Resonant dark sweeps, firm attacks and a gritty upper voice.',{vibrato:4}),
 chiptune:toneStyle('chip','chip','chip','chip','Tighter pulse envelopes and a focused, rounded chip tone.'),
 house:toneStyle('disco','pluck','punchBass','pluck','Rhythmic filter-house sweeps, snappy stabs and accented bass.'),
 deepHouse:toneStyle('velvet','velvet','roundBass','pluck','Warm electric-key body, slow filter motion and soft stereo spread.'),
 acidHouse:toneStyle('stab','pluck','acid','pluck','Resonant chord motion, accented acid decays and short releases.'),
 techno:toneStyle('stab','stab','punchBass','pluck','Rhythmic resonant filtering and sharply defined synth stabs.'),
 dubTechno:toneStyle('dub','tape','sub','velvet','Deep filtered chord motion and diffuse stereo detail in the dub echoes.'),
 trance:toneStyle('lift','lift','punchBass','pluck','Wide moving sustains, opening filters and distinct bright plucks.',{vibrato:3}),
 liquid:toneStyle('velvet','velvet','reese','pluck','Liquid stereo keys and smooth moving pads above a centered bass.',{vibrato:3}),
 jungle:toneStyle('dub','pluck','reese','pluck','Dark moving dub chords and firm, textured bass articulation.'),
 garage:toneStyle('velvet','pluck','punchBass','pluck','Bouncing key filters, crisp plucks and rounded bass attacks.'),
 breakbeat:toneStyle('stab','analog','reese','pluck','Sweeping chord color, defined transients and textured bass.'),
 futureBass:toneStyle('bounce','lift','sub','pluck','Rhythmic breathing filters, wide upper layers and a steady sub.'),
 lofi:toneStyle('dusty','tape','roundBass','velvet','Dusty, darkened keys with soft attacks and drifting stereo texture.'),
 tripHop:toneStyle('dub','tape','roundBass','velvet','Dark moving chords, a hazy stereo bed and lingering melodies.',{vibrato:3}),
 ambient:toneStyle('softPad','softPad','sub','velvet','Long, wide filter blooms across the sustained atmospheric layers.'),
 cafe:toneStyle('acoustic','acoustic','roundBass','acoustic','Rounded electric-key body and clearer attack-to-sustain contrast.')
};
function toneSettings(style,n,hold,beat=.5){
 const s=toneStyles[style];if(!s)return null;
 let role=['chords','bass','lead','arp'].includes(n.track)?n.track:null;
 if(!role)return null;
 let recipe=s[role];
 // Respect the chosen instrument: a pad remains a pad, a sub stays clean,
 // and acoustic-like voices retain their attack instead of acquiring a wobble.
 if(n.voice==='cloud'&&role!=='bass')recipe='softPad';
 if(n.voice==='weight'&&role==='bass')recipe='sub';
 if(n.voice==='upright')recipe=style==='cafe'?'acoustic':'roundBass';
 if(['nylon','harp'].includes(n.voice))recipe='acoustic';
 if(['tines','garageKeys','dustyKeys','glass'].includes(n.voice)&&['analog','lift','stab','disco'].includes(recipe))recipe=style==='house'?'disco':'velvet';
 const p=toneRecipes[recipe],v=Math.max(0,Math.min(1,n.velocity));
 const hz=440*2**((n.pitch-69)/12),reference=role==='bass'?65.4:261.6;
 const tracking=(hz/reference)**p.track,accent=.72+v*.56;
 return {...p,recipe,role,attack:Math.min(p.attack,hold*.4),decay:Math.max(.025,p.decayBeats*beat),
  filterAttack:Math.min(p.filterAttack,hold*.4),filterDecay:Math.max(.018,p.filterDecayBeats*beat),
  open:Math.max(100,Math.min(16000,p.open*tracking*accent)),closed:Math.max(65,Math.min(10000,p.closed*tracking)),
  release:Math.min(p.release,role==='bass'?.22:1.5),
  vibrato:role==='lead'&&hold>.45&&!['chip','acoustic'].includes(recipe)?s.vibrato||0:0,
  // Existing key voices retain their FM pickup/strike; velocity shapes that transient.
  strike:.72+v*.7,
  keyBody:({tape:.32,velvet:.30,dusty:.22,acoustic:.10,disco:.22})[recipe]??.16,
  harmonicBody:recipe==='acoustic'?.10:.22};
}
function applyToneEnvelope(filter,env,{start,hold,peak,baseSustain,settings,brightness=1,tailScale=1,sampleRate=44100}){
 const d=settings,crest=start+d.attack,decayEnd=Math.min(start+hold,crest+d.decay);
 const sustain=Math.max(.055,Math.min(.94,baseSustain*d.sustain));
 const end=start+hold+d.release*tailScale,level=peak*d.trim;
 const limit=x=>Math.max(40,Math.min(sampleRate*.44,x*brightness));
 const open=limit(d.open),closed=limit(d.closed),filterCrest=start+d.filterAttack;
 filter.frequency.cancelScheduledValues(start);filter.Q.value=d.q;
 filter.frequency.setValueAtTime(d.filterAttack>.015?Math.min(open,closed*1.15):open,start);
 filter.frequency.exponentialRampToValueAtTime(open,filterCrest);
 filter.frequency.setTargetAtTime(closed,filterCrest,d.filterDecay);
 env.gain.cancelScheduledValues(start);env.gain.setValueAtTime(.0001,start);
 env.gain.exponentialRampToValueAtTime(Math.max(.0002,level),crest);
 env.gain.exponentialRampToValueAtTime(Math.max(.00015,level*sustain),decayEnd);
 env.gain.setValueAtTime(Math.max(.00015,level*sustain),start+hold);
 env.gain.exponentialRampToValueAtTime(.0001,end);
 return end;
}
const toneDriveCurves=new Map();
function toneDriveCurve(amount){
 if(!toneDriveCurves.has(amount)){
  // Unity slope near zero: extra harmonics do not come from a volume boost.
  const k=1+amount*2;
  toneDriveCurves.set(amount,Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*k)/k));
 }
 return toneDriveCurves.get(amount);
}

// Continuous inserts complement the per-note envelopes. A single modulation
// pair serves the whole engine; no extra oscillators are allocated per note.
// cycle is in beats, depth in cents, and chorus is a parallel upper-voice mix.
const toneSpaces={
 synthwave:{cut:1700,depth:1200,cycle:8,q:1.05,color:1600,gain:2.5,chorus:.24,wow:.0022},
 vaporwave:{cut:1750,depth:650,cycle:16,q:.75,color:950,gain:2,chorus:.32,wow:.0032},
 chillwave:{cut:1500,depth:1100,cycle:16,q:.75,color:2200,gain:-2,chorus:.30,wow:.0026},
 darksynth:{cut:1500,depth:1200,cycle:4,q:1.4,color:1300,gain:2,chorus:.12,wow:.0012},
 chiptune:{cut:6500,depth:0,cycle:8,q:.65,color:2400,gain:-4,chorus:0,wow:0},
 house:{cut:1250,depth:1450,cycle:2,q:1.35,color:1800,gain:1.5,chorus:.10,wow:.0008},
 deepHouse:{cut:1700,depth:800,cycle:8,q:.85,color:1300,gain:2,chorus:.22,wow:.0016},
 acidHouse:{cut:1800,depth:1250,cycle:4,q:1.6,color:1900,gain:1.5,chorus:.06,wow:.0006},
 techno:{cut:1600,depth:1400,cycle:2,q:1.4,color:1800,gain:2,chorus:.06,wow:.0006},
 dubTechno:{cut:1100,depth:1100,cycle:8,q:1.2,color:1100,gain:1.8,chorus:.26,wow:.0020},
 trance:{cut:2300,depth:1200,cycle:8,q:.85,color:2400,gain:1.6,chorus:.27,wow:.0015},
 liquid:{cut:2400,depth:900,cycle:8,q:.75,color:1800,gain:1.8,chorus:.27,wow:.0022},
 jungle:{cut:1400,depth:1100,cycle:4,q:1.1,color:1400,gain:1.8,chorus:.14,wow:.0012},
 garage:{cut:1700,depth:1100,cycle:2,q:1.2,color:1600,gain:2,chorus:.15,wow:.0011},
 breakbeat:{cut:1900,depth:1200,cycle:4,q:1.1,color:2000,gain:2,chorus:.13,wow:.0012},
 futureBass:{cut:1100,depth:1650,cycle:1,q:1,color:1800,gain:1.5,chorus:.26,wow:.0016},
 lofi:{cut:1400,depth:600,cycle:16,q:.65,color:2100,gain:-3.5,chorus:.23,wow:.0028},
 tripHop:{cut:1500,depth:1000,cycle:8,q:.85,color:1800,gain:-2.5,chorus:.24,wow:.0022},
 ambient:{cut:1400,depth:1350,cycle:24,q:.8,color:1700,gain:1.5,chorus:.34,wow:.0026},
 cafe:{cut:6200,depth:0,cycle:8,q:.65,color:2300,gain:-3.5,chorus:0,wow:0}
};
function toneLayer(track){
 if(['chords','keys','organ','clav'].includes(track))return {cut:1,depth:1,width:1};
 if(['air','choir','strings'].includes(track))return {cut:.8,depth:1,width:1};
 if(['lead','accent','answer','guitar'].includes(track))return {cut:1.5,depth:.55,width:.45};
 if(['arp','bells','mallet','harp'].includes(track))return {cut:1.4,depth:.4,width:.6};
 return null; // Bass, drums and noise stay in their original routing.
}
class ToneStage {
 constructor(engine,style,beat){
  this.ctx=engine.ctx;this.profile=toneSpaces[style];this.beat=beat;
  this.enabled=Boolean(engine.soundDesignEnabled);this.strips=new Map();this.sources=[];this.nodes=[];
 }
 input(track,destination){
  const role=toneLayer(track);if(!this.profile||!role)return destination;
  if(!this.strips.has(track)){
   const input=this.ctx.createGain(),dry=this.ctx.createGain();input.connect(dry).connect(destination);
   const strip={input,dry,destination,role};this.strips.set(track,strip);this.nodes.push(input,dry);
   if(this.enabled){this.process(strip);dry.gain.value=0;strip.wet.gain.value=1}
  }
  return this.strips.get(track).input;
 }
 modulate(){
  if(this.motion)return;
  this.motion=this.ctx.createOscillator();this.motion.frequency.value=1/(this.profile.cycle*this.beat);
  this.chorus=this.ctx.createOscillator();this.chorus.frequency.value=.21;
  for(const source of [this.motion,this.chorus]){source.start();this.sources.push(source)}
 }
 process(strip){
  if(strip.wet)return;
  const c=this.ctx,p=this.profile,r=strip.role;this.modulate();
  const filter=c.createBiquadFilter(),color=c.createBiquadFilter(),body=c.createGain(),wet=c.createGain();
  filter.frequency.value=Math.min(c.sampleRate*.32,p.cut*r.cut);filter.Q.value=p.q;
  const depth=c.createGain();depth.gain.value=p.depth*r.depth;this.motion.connect(depth).connect(filter.detune);
  color.type='peaking';color.frequency.value=p.color;color.Q.value=.7;color.gain.value=p.gain;
  const blend=p.chorus*r.width;body.gain.value=1-blend*.7;wet.gain.value=0;
  strip.input.connect(filter).connect(color).connect(body).connect(wet).connect(strip.destination);
  strip.wet=wet;this.nodes.push(filter,color,body,wet,depth);
  // Keep a direct center. Only filtered parallel copies move to the sides.
  if(blend)for(const [side,time] of [[-1,.013],[1,.021]]){
   const delay=c.createDelay(.08),amount=c.createGain(),pan=c.createStereoPanner(),send=c.createGain();
   delay.delayTime.value=time;amount.gain.value=side*p.wow;pan.pan.value=side*.85;send.gain.value=blend*.5;
   color.connect(delay).connect(pan).connect(send).connect(wet);
   this.chorus.connect(amount).connect(delay.delayTime);this.nodes.push(delay,amount,pan,send);
  }
 }
 setEnabled(enabled){
  this.enabled=enabled;const at=this.ctx.currentTime;
  for(const strip of this.strips.values()){
   if(enabled)this.process(strip);
   for(const [param,target] of [[strip.dry.gain,enabled?0:1],[strip.wet?.gain,enabled?1:0]]){
    if(!param)continue;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(at);
    else{const value=param.value;param.cancelScheduledValues(at);param.setValueAtTime(value,at)}
    param.linearRampToValueAtTime(target,at+.18);
   }
  }
 }
 tempo(beat,at){
  this.beat=beat;if(this.motion)this.motion.frequency.setTargetAtTime(1/(this.profile.cycle*beat),Math.max(at,this.ctx.currentTime),.12);
 }
 dispose(){
  for(const source of this.sources){source.stop();source.disconnect()}
  for(const node of this.nodes)node.disconnect();
  this.strips.clear();
 }
}
