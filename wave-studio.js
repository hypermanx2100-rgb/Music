// Alternative voicings and phrasing for the two wave styles. Time is in beats.
// The player's controls still act on the same tracks as the previous scores.
const waveSessions={
 synthwave:[
  {chords:'Sunset unison',lead:'Octave lead',bass:'Pulse bass',cycles:['0526','0563','5360','0656'],pickup:0},
  {chords:'Cinema strings',lead:'Electric violin',bass:'Pulse bass',cycles:['0053','0534','3600','5326'],pickup:1},
  {chords:'Poly keys',lead:'Singing square',bass:'Pulse bass',cycles:['5260','3506','0364','0256'],pickup:2}
 ],
 vaporwave:[
  {chords:'Worn electric piano',lead:'Velvet flute',bass:'Fretless bass',cycles:['0524','3500','1504','2510'],pickup:1},
  {chords:'Glass tines',lead:'Vibraphone',bass:'Upright bass',cycles:['5140','1405','0354','3514'],pickup:2},
  {chords:'Veil pad',lead:'Velvet flute',bass:'Fretless bass',cycles:['0325','5034','2500','3014'],pickup:0},
  {chords:'Chorus keys',lead:'Breath reed',bass:'Fretless bass',cycles:['3514','0524','5140','1400'],pickup:0}
 ]
};
function arrangeWaves(notes,context){
 const {style,take,plan,seed,section,stage,e,p,barEnergy,tone,near,add,pick,random}=context;
 const voice=waveSessions[style][take],vapor=style==='vaporwave',bars=plan.length;
 const rest=['Rest','Breakdown'].includes(section),build=section==='Build',verse=section==='Verse';
 const pad=p.pad,phrase=cycleHash(seed,22001+stage)%4;
 const pocket=Array.from({length:bars},(_,bar)=>{
  const head=bar%4===0,ending=bar%4===3,block=Math.floor(bar/4);
  const lean=(block+phrase)%2===0;
  // Alternate complete bars of space with shorter stops before a return.
  const dropout=vapor?((bar+stage)%4===(2+take)%4&&e<3||e<2&&ending&&lean):
    (ending&&(lean||verse)&&e<3||e===0&&bar%4===2);
  const drums=!rest&&(build||!dropout||(bar===0&&e>=1));
  const lead=!rest&&(build?ending:verse?bar%4===2:
    vapor?(bar%4===voice.pickup||bar%4===3&&e>=2):
    (head||bar%4===1&&e>1||bar%4===2&&(!lean||e>0)));
  return {head,ending,lean,drums,lead};
 });
 // Leave the percussion and responses on the player's existing independent
 // buses. A fill should have the foreground to itself, never compete with a solo.
 let write=0;
 for(const n of notes){
  const bar=Math.floor(n.beat/4),local=n.beat%4,slot=pocket[bar];
  if(['chords','lead','bass','arp',pad].includes(n.track))continue;
  if(n.track==='drums'||n.track===p.perc){
   if(!slot.drums||slot.ending&&!build&&local>=(vapor?2.4:3.2))continue;
   if(n.track===p.perc){
    // If the odd bar is a full stop, put the shaker in the preceding bar.
    if(bar%2===0&&pocket[bar+1]?.drums)continue;
    n.velocity*=vapor?.39:.45;
   }else{
    n.velocity*=n.hit==='hat'?(vapor?.57:.54):n.hit==='snare'?(vapor?.82:.92):(vapor?.82:.83);
    n.waveKit=vapor?'tape':'gated';
   }
  }else if(p.responding.includes(n.track)){
   if(slot.lead&&local>1.75&&!slot.ending)continue;
   n.velocity*=vapor?.59:.73;
  }
  notes[write++]=n;
 }
 notes.length=write;
 const line=pick(vapor?[[2,4,3,2],[4,6,4,2],[6,5,4,2],[4,2,1,0],[2,1,0,-1]]:
  [[4,4,5,7,6,4],[0,2,4,3,2,0],[4,7,6,4,5,4],[2,4,7,6,4,2],[7,6,4,2,3,4]],22030);
 const hits=vapor?pick([[.5,1.25,2.25],[.75,2,2.75],[0,1.5,2.25],[1,2.75]],22032):
  pick([[0,.75,1.5,2.5,3.25],[.5,1,1.75,2,3.5],[0,1.5,2,2.75],[0,.5,1,2.5,3]],22031);
 const wave=(track,beat,pitch,gate,velocity,extra={})=>add(track,beat,pitch,gate,velocity,{waveVoice:voice[track],...extra});
 const low=(d,center)=>near(tone(d),center);
 let prevChord,prevLead=vapor?68:72;
 const arp=pick([[0,2,1,3,2,1,2,3],[0,1,3,2,1,2,3,1],[0,1,2,1,3,2,1,2]],22042);
 for(let bar=0;bar<bars;bar++){
  const pos=bar*4,slot=pocket[bar],degree=plan[bar],change=bar===0||plan[bar-1]!==degree;
  const drive=barEnergy[bar],after=plan[(bar+1)%bars],second=bar%4>=2;
  let span=1;while(plan[bar+span]===degree)span++;
  const root=low(degree,54);
  const pitches=(vapor?[0,2,4,6]:[0,2,4]).map(step=>root+tone(degree+step)-tone(degree));
  const chord=nearestVoicing(pitches,prevChord);prevChord=chord;
  // Keep the color note above the guide tones, with a third and seventh
  // carried into the next voicing wherever possible.
  const ninth=low(degree+8,72);
  const upper=vapor?[...chord,ninth<=chord.at(-1)?ninth+12:ninth]:[...chord,chord[0]+12];
  if(change){
   const notesHeld=vapor?[low(degree+2,59),low(degree+6,65)]:[low(degree,60),low(degree+4,68)];
   notesHeld.forEach((pitch,i)=>add(pad,pos+i*.047,pitch,span*4-.10,(vapor?.232:.285)*(rest?1.2:1),{pan:i?.32:-.32}));
  }
  const soft=vapor||e===0||rest||take===1;
  let chords=change?[[0,span*4-.12,1]]:[];
  if(!rest&&vapor&&take!==2){
   chords=change?[[0,3.76,1]]:[[.25,3.55,.79]];
   if(take===3||take===1&&second)chords=[[0,1.76,.97],[2.38,1.48,.81]];
   else if(!change&&e<2)chords=[[1.5,2.28,.79]];
   if(change&&e<2&&span>1&&chords.length===1)chords[0][1]=Math.min(5.32,chords[0][1]+1.32);
  }else if(!rest&&!vapor&&!soft){
   chords=take===2?[[0,1.28,1],[1.5,.67,.76],[2.5,1.38,.88]]:
    [[0,slot.ending?3.6:3.91,1]];
   if(build&&second)chords=[[0,.86,1],[1.5,.41,.74],[2,.91,.93],[3,.39,.72]];
  }
  for(const [on,dur,level] of chords){
   for(const [i,pitch] of upper.entries()){
    const strum=i*(vapor?.026:.009);
    const vel=(vapor?.61:.56)*(i===upper.length-1?.72:1)*level*(.94+.12*random(22100+bar*19+i));
    wave('chords',pos+on+strum,pitch,dur-strum,vel,{chordVoice:p.chord,
     timbre:.89+drive*.08,...(!vapor&&slot.head&&e<=1&&stage%3===0?{scoop:-38}:{})});
   }
  }
  if(rest)continue;
  // The low part lands on a root and leads into the next chord by step.
  const bass=vapor?[[0,2.62],[.5,3],[0],[0,1.75,2.75]][take]:
   (e===0?[0,2.5]:take===1?[0,1.75,3]:take===2?[0,.75,1.5,2.5,3.25]:[0,.5,1,1.5,2,2.5,3,3.5]);
  if(!build||bar>0)for(const [i,on] of bass.entries()){
   if(slot.ending&&on>3.25||vapor&&slot.lead&&i>1)continue;
   if(vapor&&slot.ending&&(i>0||slot.lean&&!build))continue;
   const approach=i>0&&i===bass.length-1&&after!==degree&&on>2.48;
   const bassRoot=low(degree,38),pitch=approach?low(after-1,40):i&&i%4===3?bassRoot+12:i===2&&second?low(degree+4,43):bassRoot;
   const hold=((bass[i+1]??4)-on)*(vapor?(slot.lead?.72:.88):e===0?.98:.78);
   wave('bass',pos+on,pitch,hold,(vapor?.57:take===1?.74:take===0?.67:.55)*(i===0?1:i%2?.72:.88),{voice:voice.bass==='Upright bass'?'upright':p.bass,slide:approach});
  }
  // Leave the sequencer straight and let the soloist carry any bends.
  if(!slot.ending&&(!slot.lead||!vapor&&e>1||bars===4&&bar===0)){
   const count=vapor?4:e===3&&second?16:e===0?4:8;
   for(let j=0;j<count;j++){
    if(slot.lead&&j>count*.51)break;
    const pitch=upper[arp[(j+(bar%2)*3)%8]]+(upper[0]<55?12:0);
    const extra=vapor?.021:0;
    add('arp',pos+4*j/count+extra,pitch,2.28/count,(vapor?.14:.26)*(j%2?.76:1)*(slot.lead?.69:1),{voice:e<2?'pluck':'spark'});
   }
  }
  if(!slot.lead)continue;
  let rhythm=e===0?hits.slice(0,2):second?hits.slice(0,-1):hits;
  if(!vapor&&e===3&&!second)rhythm=[...new Set([...rhythm,2.25,3.5])].sort((a,b)=>a-b);
  if(vapor&&bar%4===3)rhythm=[.5,1.75];
  const returnShift=stage>0&&second?2:0;
  for(let i=0;i<rhythm.length;i++){
   const on=rhythm[i],last=i===rhythm.length-1;
   let step=line[(i+returnShift)%line.length];
   if(second&&i>0)step=4-step;
   if(section==='Bridge')step=4-step;
   if(!i||last)step=2*Math.round(step/2);
   if(last&&second)step=take===1?2:0;
   const pitch=low(degree+step,(vapor?67:72)*.61+prevLead*.39);
   const phraseEnd=last&&!pocket[bar+1]?.lead;
   const carry=phraseEnd&&after===degree&&bar+1<bars&&!slot.ending?(vapor?1.35:.65):0;
   const dur=((rhythm[i+1]??(4+carry))-on)*(last?.96:.87);
   const bend=dur>.63&&(last||!i&&second)?(vapor?-32:-68):0;
   wave('lead',pos+on+(vapor?.031:0),pitch,dur,(vapor?.48:.66)*(i===0?1:last?.92:.82),{voice:p.lead,scoop:bend});
   prevLead=pitch;
  }
 }
}


// Harmonic weights describe the fundamental, octave, fifth and higher partials.
// Each voice has a stable center and quiet, independently detuned sides.
const wavePatches={
 'Sunset unison':{partials:[.78,.72,.58,.52,.32,.34,.27,.19,.17,.12,.1,.08],open:4350,close:1970,attack:.052,decay:.32,sustain:.81,release:.48,width:10,gain:.219},
 'Cinema strings':{partials:[.92,.7,.36,.24,.32,.26,.13,.13,.16],open:4100,close:1940,attack:.165,decay:.92,sustain:.94,release:.87,width:8,gain:.207},
 'Poly keys':{partials:[.94,.46,.67,.4,.22,.33,.32,.21],open:4750,close:1560,attack:.016,decay:.18,sustain:.63,release:.39,width:6,gain:.27},
 'Octave lead':{partials:[.89,.83,.58,.49,.27,.18,.115,.078,.055,.04],open:4200,close:2100,attack:.022,decay:.23,sustain:.78,release:.32,width:5,gain:.31},
 'Electric violin':{partials:[.74,.48,.61,.68,.39,.26,.23,.2,.15],open:3250,close:2070,attack:.085,decay:.48,sustain:.88,release:.44,width:3,gain:.27},
 'Singing square':{partials:[.9,.21,.71,.16,.32,.13,.13,.06,.04],open:5050,close:2260,attack:.014,decay:.13,sustain:.68,release:.27,width:4,gain:.307},
 'Pulse bass':{partials:[1,.54,.39,.13,.17,.19,.23,.18,.10,.11,.07,.08,.04],open:2070,close:420,attack:.007,decay:.07,sustain:.67,release:.09,width:0,gain:.48},
 'Fretless bass':{partials:[1,.33,.35,.24,.08,.04,.05,.04],open:1060,close:305,attack:.017,decay:.145,sustain:.76,release:.19,width:0,gain:.34},
 'Worn electric piano':{partials:[1,.29,.15,.05,.042],open:1830,close:800,attack:.029,decay:.42,sustain:.71,release:.65,width:3,gain:.16,tine:true},
 'Glass tines':{partials:[1,.27,.16,.14,.09,.04],open:2400,close:940,attack:.018,decay:.31,sustain:.63,release:.78,width:3.8,gain:.175,tine:true},
 'Chorus keys':{partials:[1,.44,.18,.14,.11,.08,.04],open:2420,close:1170,attack:.017,decay:.29,sustain:.68,release:.61,width:5,gain:.19,tine:true},
 'Veil pad':{partials:[1,.38,.15,.09,.07,.025],open:1820,close:1280,attack:.32,decay:.74,sustain:.89,release:.97,width:6,gain:.138},
 'Velvet flute':{partials:[1,.23,.11,.09,.05],open:2390,close:1380,attack:.11,decay:.47,sustain:.84,release:.58,width:2.4,gain:.201},
 'Breath reed':{partials:[.96,.57,.38,.22,.13,.09,.08],open:2910,close:1630,attack:.065,decay:.26,sustain:.82,release:.37,width:2.1,gain:.216},
 'Vibraphone':{partials:[1,.16,.01,.23,.045],open:3700,close:1250,attack:.009,decay:.255,sustain:.31,release:.79,width:3,gain:.216}
};
const waveTables=new WeakMap();
function studioWave(c,patch,side){
 if(!waveTables.has(c))waveTables.set(c,new Map());
 const bank=waveTables.get(c);
 if(!bank.has(patch))bank.set(patch,new Map());
 const tables=bank.get(patch);
 if(tables.has(side))return tables.get(side);
 const re=new Float32Array(24),im=new Float32Array(24);
 patch.partials.forEach((weight,i)=>{
  // Slightly different phases let the upper harmonics move independently
  // while the fundamentals still sum reliably on a single speaker.
  const phase=.67*Math.sin(i*2.1)+side*.52*Math.sin(i*1.21);
  re[i+1]=weight*Math.sin(phase);im[i+1]=weight*Math.cos(phase);
 });
 const table=c.createPeriodicWave(re,im);tables.set(side,table);
 return table;
}
function playStudioWave(engine,patch,n,start,hold,knobs){
 const spec=wavePatches[n.waveVoice];
 if(!spec)return false;
 const chord=n.track==='chords',lead=n.track==='lead',bass=n.track==='bass';
 if(chord&&patch!==patches[styles[engine.characterStyle].patch])return false;
 const c=engine.ctx,tape=engine.characterStyle==='vaporwave',exp=n.expression||{};
 const env=c.createGain(),filter=c.createBiquadFilter(),pan=c.createStereoPanner();
 const sources=[],nodes=[filter,env,pan],freq=440*2**((n.pitch-69)/12);
 const releaseAt=hold+start,motion=(chord?knobs[1]/36:1)*(exp.motion??1);
 const color=(exp.tone??1)*(n.timbre??1)*(chord?2**((knobs[0]-55)/72):1);
 const tail=(exp.release??1)*(chord?2**((knobs[3]-45)/50):1);
 const strength=n.velocity*spec.gain;
 const design=engine.soundDesignEnabled?toneSettings(engine.characterStyle,n,hold,engine.phraseBeat):null;
 let end=releaseAt+spec.release*tail;
 if(chord)engine.wet.gain.setTargetAtTime(knobs[2]*.0085,c.currentTime,.03);
 if(design){
  end=applyToneEnvelope(filter,env,{start,hold,peak:strength,settings:design,baseSustain:spec.sustain,brightness:color,tailScale:tail,sampleRate:c.sampleRate});
 }else{
  const reach=start+Math.min(hold*.39,spec.attack*(exp.attack??1));
  const open=Math.min(13600,spec.open*color*(.58+.86*n.velocity));
  filter.Q.value=bass?1.15:.66;
  filter.frequency.setValueAtTime(open*(bass?.82:.29),start);
  filter.frequency.exponentialRampToValueAtTime(open,reach);
  filter.frequency.setTargetAtTime(spec.close*color,reach,spec.decay);
  env.gain.setValueAtTime(.0001,start);
  env.gain.linearRampToValueAtTime(strength,reach);
  env.gain.exponentialRampToValueAtTime(strength*spec.sustain,Math.min(releaseAt,reach+spec.decay));
  env.gain.setValueAtTime(strength*spec.sustain,releaseAt);
  env.gain.exponentialRampToValueAtTime(.0001,end);
 }
 pan.pan.value=chord?clamp((n.pitch-61)/78,-.25,.25):0;
 filter.connect(env).connect(pan).connect(engine.input(n.track));
 for(const side of bass?[0]:[0,-1,1]){
  const osc=c.createOscillator(),level=c.createGain();
  osc.setPeriodicWave(studioWave(c,spec,side));osc.frequency.value=freq;
  const fine=side*spec.width*motion;
  const scoop=n.slide?-85:n.scoop||0;
  osc.detune.setValueAtTime(fine+scoop,start);
  osc.detune.linearRampToValueAtTime(fine,start+Math.min(hold*.32,bass?.085:.31));
  level.gain.value=bass?1:!side?(chord?.61:.77):chord?.34:.21;
  osc.connect(level);
  if(side){
   const stereo=c.createStereoPanner();stereo.pan.value=side*(chord?.7:.45)*(exp.width??1);
   level.connect(stereo).connect(filter);nodes.push(stereo);
  }else level.connect(filter);
  sources.push(osc);nodes.push(level);
 }
 if(hold>.23&&motion&&(tape||lead)){
  const oscillator=c.createOscillator(),depth=c.createGain();
  oscillator.frequency.value=lead?4.86:n.slide?2.5:.31;
  depth.gain.setValueAtTime(0,start);
  depth.gain.setTargetAtTime((lead?10:bass?3:4.5)*motion,start+Math.min(.27,hold*.38),.13);
  oscillator.connect(depth);for(const src of sources)depth.connect(src.detune);
  sources.push(oscillator);nodes.push(depth);
 }
 if(spec.tine){
  // Parallel electric tine attack under the rounded sustain. It decays
  // before the pad peaks, keeping space for the phrase that answers it.
  if(engine.fmEnabled&&engine.fm&&!engine.fm.failed){
   engine.fm.play(patch,{...n,chordVoice:undefined,velocity:n.velocity*.80},start,Math.min(hold,.9),knobs);
  }else{
   const tine=c.createOscillator(),level=c.createGain();
   tine.frequency.value=freq*3.992;level.gain.setValueAtTime(.22,start);
   level.gain.exponentialRampToValueAtTime(.0001,start+.37);
   tine.connect(level).connect(filter);nodes.push(level);sources.push(tine);
  }
 }
 retainVoice(engine,sources,nodes,env,start,end);
 return true;
}
