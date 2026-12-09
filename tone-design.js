// Optional, deterministic sound-design study. These are our bounded adaptations
// of the techniques cited in docs/sound-design.md, not settings from Babylon.
// Times are seconds unless suffixed Beats. Filter limits are Hz per octave of
// partial keyboard tracking, so high notes do not become disproportionately sharp.
const toneRecipes={
 analog:{attack:.025,decayBeats:.70,sustain:.92,release:.34,filterAttack:.035,filterDecayBeats:.48,open:6800,closed:1550,q:.85,track:.48,detune:1.16,drive:.45,trim:1.10},
 tape:{attack:.018,decayBeats:.95,sustain:1.12,release:.52,filterAttack:.012,filterDecayBeats:.6,open:4400,closed:1200,q:.7,track:.3,detune:1.08,drive:.30,trim:1.08},
 softPad:{attack:.42,decayBeats:2.5,sustain:1.02,release:1.25,filterAttack:.62,filterDecayBeats:2,open:4200,closed:2000,q:.68,track:.32,detune:1.2,drive:0,trim:1.06},
 disco:{attack:.006,decayBeats:.42,sustain:.78,release:.12,filterAttack:.009,filterDecayBeats:.29,open:6200,closed:800,q:1.25,track:.43,detune:1,drive:.65,trim:1.18},
 velvet:{attack:.009,decayBeats:.72,sustain:1.03,release:.33,filterAttack:.012,filterDecayBeats:.48,open:5500,closed:1500,q:.75,track:.45,detune:1,drive:.22,trim:1.12},
 stab:{attack:.004,decayBeats:.30,sustain:.66,release:.16,filterAttack:.013,filterDecayBeats:.2,open:5200,closed:630,q:1.8,track:.48,detune:1,drive:.85,trim:1.18},
 dub:{attack:.008,decayBeats:.45,sustain:.78,release:.48,filterAttack:.02,filterDecayBeats:.32,open:3300,closed:550,q:1.5,track:.35,detune:1.12,drive:.45,trim:1.13},
 acid:{attack:.003,decayBeats:.45,sustain:.87,release:.075,filterAttack:.004,filterDecayBeats:.34,open:2600,closed:160,q:3.8,track:.6,detune:1,drive:.55,trim:.9},
 pluck:{attack:.004,decayBeats:.38,sustain:.86,release:.14,filterAttack:.004,filterDecayBeats:.24,open:7200,closed:1150,q:1.05,track:.5,detune:1,drive:.20,trim:1.12},
 lift:{attack:.035,decayBeats:1.1,sustain:1.04,release:.48,filterAttack:.11,filterDecayBeats:.8,open:10000,closed:3300,q:.75,track:.45,detune:1.2,drive:.25,trim:.96},
 bounce:{attack:.018,decayBeats:.55,sustain:.90,release:.30,filterAttack:.085,filterDecayBeats:.32,open:8700,closed:1300,q:1.05,track:.45,detune:1.15,drive:.30,trim:1.03,pulse:.17},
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
 synthwave:toneStyle('analog','analog','punchBass','pluck','Opening analog chords, crisp arps and delayed lead vibrato.',{vibrato:5}),
 vaporwave:toneStyle('tape','tape','roundBass','velvet','Rounded key attacks, darker sustained tones and gentle lead movement.',{vibrato:3}),
 chillwave:toneStyle('softPad','tape','roundBass','velvet','Soft pad blooms and warm, lightly driven keyboard tones.',{vibrato:3}),
 darksynth:toneStyle('stab','analog','reese','pluck','Tighter filter attacks and restrained harmonic drive.',{vibrato:4}),
 chiptune:toneStyle('chip','chip','chip','chip','Crisp gated envelopes and clear pulse harmonics.'),
 house:toneStyle('disco','pluck','punchBass','pluck','Short filter sweeps and punchy, accented disco-style articulation.'),
 deepHouse:toneStyle('velvet','velvet','roundBass','pluck','Rounded electric-key attacks and a warm, controlled bass.'),
 acidHouse:toneStyle('stab','pluck','acid','pluck','Velocity-accented resonant filter decays and short releases.'),
 techno:toneStyle('stab','stab','punchBass','pluck','Percussive filter envelopes and short, defined synth stabs.'),
 dubTechno:toneStyle('dub','tape','sub','velvet','Dark resonant chord attacks that leave space for the existing dub echoes.'),
 trance:toneStyle('lift','lift','punchBass','pluck','Broad detuned sustains, opening filters and sharply defined plucks.',{vibrato:3}),
 liquid:toneStyle('velvet','velvet','reese','pluck','Gentle keyboard detail above a steady, low-centered moving bass.',{vibrato:3}),
 jungle:toneStyle('dub','pluck','reese','pluck','Short dub-like chords and controlled bass harmonics.'),
 garage:toneStyle('velvet','pluck','punchBass','pluck','Percussive keys and rounded, accented bass attacks.'),
 breakbeat:toneStyle('stab','analog','reese','pluck','Defined chord transients and harmonically rich bass articulation.'),
 futureBass:toneStyle('bounce','lift','sub','pluck','Breathing chord envelopes, wide upper voices and a steady sub.'),
 lofi:toneStyle('dusty','tape','roundBass','velvet','Softened transients, dark key bodies and light saturation.'),
 tripHop:toneStyle('dub','tape','roundBass','velvet','Dark chord attacks and softer, lingering melodic tones.',{vibrato:3}),
 ambient:toneStyle('softPad','softPad','sub','velvet','Long filter blooms and overlapping releases without a hard attack.'),
 cafe:toneStyle('acoustic','acoustic','roundBass','acoustic','Velocity-sensitive attacks and natural decay with no extra distortion.')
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
  strike:.72+v*.7};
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
