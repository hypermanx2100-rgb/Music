// Sixteenth-note positions run from 0 to 15 in each bar. The bass and chord
// patterns have independent gates, so the two hands needn't accent the same beat.
const catalogGroups = {
  'Wave & synth':['synthwave','vaporwave','chillwave','darksynth','chiptune'],
  'House & techno':['house','deepHouse','acidHouse','techno','dubTechno','trance'],
  'Bass & breaks':['liquid','jungle','garage','breakbeat','futureBass'],
  'Downtempo & jazz':['lofi','tripHop','ambient','cafe']
};
const catalogProfiles = {
  chillwave:{name:'Chillwave',range:[80,100],patch:0,kit:'soft',swing:.08,harmony:'warm',
    kick:[0,10],snare:[4,12],hat:[2,6,10,14],bass:'round',line:[0,7,10],bassGate:2.5,
    comp:'bloom',lead:'flute',melody:[2,9,13],arpStep:2,pad:'choir',colors:['guitar','bells'],perc:'shaker',texture:'surface',
    parts:['chords','bass','drums','guitar','choir','lead','surface']},
  darksynth:{name:'Darksynth',range:[98,120],patch:0,kit:'machine',swing:0,harmony:'tension',
    kick:[0,6,8,11],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:'reese',line:[0,2,4,6,8,10,12,14],bassGate:.92,
    comp:'pedal',lead:'sync',melody:[0,7,12],arpStep:1,pad:'strings',colors:['accent','organ'],perc:'rim',texture:'swell',
    parts:['bass','drums','arp','strings','chords','lead','rim']},
  chiptune:{name:'Chiptune',range:[124,156],patch:1,kit:'chip',swing:0,harmony:'bright',
    kick:[0,8,14],snare:[4,12],hat:[2,6,10,14],bass:'chipBass',line:[0,4,6,8,12,14],bassGate:1.9,
    comp:'chips',lead:'pulse',melody:[0,2,5,8,11,14],arpStep:1,pad:'air',colors:['bells','mallet'],perc:'rim',texture:'swell',
    parts:['arp','bass','lead','drums','rim','bells']},
  deepHouse:{name:'Deep House',range:[114,124],patch:1,kit:'club',swing:.12,harmony:'soul',
    kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],bass:'round',line:[0,3,6,10,13],bassGate:1.8,
    comp:'pushed',lead:'glass',melody:[3,10],arpStep:2,pad:'choir',colors:['organ','clav'],perc:'conga',texture:'surface',
    parts:['drums','bass','chords','organ','conga','lead','surface']},
  acidHouse:{name:'Acid House',range:[120,136],patch:1,kit:'machine',swing:.05,harmony:'pedal',
    kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],bass:'acid',line:[0,2,3,6,7,8,10,12,15],bassGate:1.35,
    comp:'offbeat',lead:'pulse',melody:[6,11,14],arpStep:1,pad:'air',colors:['clav','accent'],perc:'tamb',texture:'swell',
    parts:['bass','drums','chords','tamb','clav','accent']},
  techno:{name:'Techno',range:[128,148],patch:0,kit:'metal',swing:0,harmony:'pedal',
    kick:[0,4,8,12],snare:[12],hat:[2,4,6,10,12,14,15],bass:'weight',line:[2,5,7,10,13,15],bassGate:1.1,
    comp:'metal',lead:'sync',melody:[1,7,10],arpStep:1,pad:'air',colors:['mallet','clav'],perc:'ride',texture:'swell',
    parts:['drums','bass','mallet','chords','ride','arp','swell']},
  dubTechno:{name:'Dub Techno',range:[110,127],patch:0,kit:'deep',swing:.03,harmony:'pedal',
    kick:[0,4,8,12],snare:[12],hat:[2,6,10,14],bass:'weight',line:[0,7,10],bassGate:3.7,
    comp:'echo',lead:'glass',melody:[5,14],arpStep:4,pad:'choir',colors:['organ','answer'],perc:'rim',texture:'surface',
    parts:['drums','bass','chords','rim','surface','choir']},
  trance:{name:'Trance',range:[132,146],patch:0,kit:'club',swing:0,harmony:'bright',
    kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],bass:'drive',line:[2,6,10,14],bassGate:1.8,
    comp:'lift',lead:'wideSaw',melody:[0,6,10],arpStep:1,pad:'strings',colors:['bells','answer'],perc:'tamb',texture:'swell',
    parts:['drums','bass','arp','lead','strings','chords','swell']},
  jungle:{name:'Jungle',range:[158,176],patch:1,kit:'break',swing:.08,harmony:'tension',
    kick:[0,3,8,10],snare:[4,7,12,14,15],hat:[0,2,3,6,8,10,13,14],bass:'weight',line:[0,6,11],bassGate:4.5,
    comp:'skank',lead:'reed',melody:[2,9],arpStep:2,pad:'strings',colors:['organ','mallet'],perc:'ride',texture:'surface',
    parts:['drums','bass','chords','organ','ride','lead','surface']},
  garage:{name:'UK Garage',range:[126,138],patch:1,kit:'skip',swing:.19,harmony:'soul',
    kick:[0,7,10],snare:[4,12],hat:[2,5,6,9,11,14,15],bass:'rubber',line:[1,6,9,14],bassGate:2.4,
    comp:'pushed',lead:'glass',melody:[3,7,11],arpStep:2,pad:'air',colors:['clav','mallet'],perc:'rim',texture:'surface',
    parts:['drums','bass','chords','rim','lead','mallet']},
  breakbeat:{name:'Breakbeat',range:[118,138],patch:1,kit:'break',swing:.07,harmony:'tension',
    kick:[0,6,9,11],snare:[4,12,15],hat:[0,2,4,7,8,10,13,14],bass:'reese',line:[0,3,6,10,13],bassGate:1.65,
    comp:'metal',lead:'sync',melody:[0,5,11],arpStep:2,pad:'air',colors:['guitar','clav'],perc:'conga',texture:'swell',
    parts:['drums','bass','chords','guitar','lead','conga']},
  futureBass:{name:'Future Bass',range:[140,162],patch:0,kit:'half',swing:.04,harmony:'bright',
    kick:[0,6,14],snare:[8],hat:[0,2,4,6,10,13,14,15],bass:'weight',line:[0,6,12],bassGate:3.8,
    comp:'pump',lead:'glass',melody:[2,7,12],arpStep:2,pad:'choir',colors:['bells','mallet'],perc:'shaker',texture:'swell',
    parts:['chords','drums','bass','lead','bells','shaker','swell']},
  lofi:{name:'Lo-fi Hip Hop',range:[68,88],patch:1,kit:'soft',swing:.2,harmony:'soul',
    kick:[0,7,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:'upright',line:[0,7,12],bassGate:2.9,
    comp:'lazy',lead:'flute',melody:[3,10],arpStep:4,pad:'strings',colors:['guitar','mallet'],perc:'rim',texture:'surface',
    parts:['chords','drums','bass','guitar','rim','lead','surface']},
  tripHop:{name:'Trip-Hop',range:[72,94],patch:1,kit:'deep',swing:.10,harmony:'tension',
    kick:[0,6,11],snare:[8],hat:[2,5,10,14],bass:'rubber',line:[0,5,11],bassGate:4.4,
    comp:'pedal',lead:'reed',melody:[2,9,15],arpStep:4,pad:'strings',colors:['guitar','bells'],perc:'rim',texture:'surface',
    parts:['drums','bass','strings','chords','lead','rim','surface']},
  ambient:{name:'Ambient',range:[48,68],patch:0,kit:'soft',swing:0,harmony:'warm',
    kick:[0],snare:[12],hat:[6,14],bass:'round',line:[0],bassGate:14,
    comp:'bloom',lead:'flute',melody:[5],arpStep:4,pad:'choir',colors:['harp','bells'],perc:'shaker',texture:'swell',
    parts:['chords','choir','harp','bells','swell']},
  cafe:{name:'Café Jazz',range:[88,116],patch:1,kit:'brush',swing:.26,harmony:'jazz',
    kick:[0,8],snare:[4,12],hat:[4,12],bass:'upright',line:[0,4,8,12],bassGate:3.55,
    comp:'comping',lead:'reed',melody:[2,6,9,14],arpStep:2,pad:'strings',colors:['guitar','mallet'],perc:'ride',texture:'surface',
    parts:['chords','bass','drums','ride','guitar','lead']}
};
const catalogChords={
  // [onset in sixteenths, length in sixteenths, relative velocity]
  bloom:[[0,15.7,.82]],pedal:[[0,9,.78],[12,3,.53]],chips:[[0,1,.52],[8,1,.45]],
  pushed:[[1,2.6,.88],[6,2,.67],[11,3,.79]],offbeat:[[2,1.4,.7],[6,1.4,.62],[14,1.5,.79]],
  metal:[[3,1.15,.86],[9,.9,.58],[14,1.3,.78]],echo:[[2,1.55,.9],[5,1.35,.47],[8,1.15,.26],[11,1,.14]],
  lift:[[0,7.3,.78],[8,7.4,.83]],skank:[[2,1.35,.73],[10,1.45,.85]],
  pump:[[1,2.65,.8],[5,2.6,.9],[9,2.6,.76],[13,2.65,.88]],
  lazy:[[0,7,.75],[10,4.5,.63]],comping:[[0,2.8,.82],[6,3,.65],[13,2.3,.77]]
};
const catalogHarmony={
  warm:[[0,3,5,3],[3,2,0,5],[5,3,0,2]],tension:[[0,0,5,4],[0,2,3,0],[0,6,5,3]],
  bright:[[0,4,5,3],[5,3,0,4],[3,5,4,0]],pedal:[[0,0,0,3],[0,0,5,0],[0,3,0,0]],
  soul:[[1,4,0,5],[3,2,1,4],[5,1,4,0]],jazz:[[1,4,0,0],[2,5,1,4],[0,5,1,4]]
};
function catalogProgression(profile,bars,seed){
  const choices=catalogHarmony[profile.harmony],plan=[];
  for(let bar=0;bar<bars;bar++){
    const group=Math.floor(bar/4),pick=cycleHash(seed,2501+group%3)%choices.length;
    plan.push(choices[pick][bar%4]);
  }
  return plan;
}
function catalogPalette(profile){
  return ['chords','bass','lead','drums','arp',profile.pad,...profile.colors,profile.perc,profile.texture];
}

function arrangeCatalog(key,bars,seed,style,section,song,profile){
  const p=profile||catalogProfiles[style],notes=[],plan=catalogProgression(p,bars,seed);
  const [tonic,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  const tone=degree=>tonic+scale[degree%7]+12*Math.floor(degree/7);
  const extended=['warm','soul','jazz'].includes(p.harmony);
  const stage=song?.stage||0,quiet=section==='Rest'||section==='Breakdown';
  const motif=p.contour?p.contour.map((degree,i)=>cycleHash(seed,1210+i)%5===0?(degree+2)%10:degree):
    Array.from({length:6},(_,i)=>[0,2,4,6,7,9][cycleHash(seed,1210+i)%6]);
  const colorBar=cycleHash(seed,975+stage)%2;
  for(let bar=0;bar<bars;bar++){
    const degree=plan[bar],base=bar*4,change=cycleHash(seed,317+bar),last=bar%4===3;
    const chord=[0,2,4,...(extended?[6]:[])].map(interval=>48+tone(degree+interval));
    const high=chord.map(pitch=>pitch<60?pitch+12:pitch).sort((a,b)=>a-b);
    const root=36+(tone(degree)%12),answer=(bar+colorBar)%2===1;
    // Swing delays the offbeat eighths. Odd sixteenths get half the delay.
    const timing=step=>step/4+(Math.floor(step)%4===2?p.swing:Math.floor(step)%2?p.swing*.5:0);
    function add(track,step,pitch,length,velocity,extra={}){
      const start=timing(step),duration=Math.min(length/4,4-start);
      if(duration<=0)return;
      notes.push({track,beat:base+start,pitch,duration,velocity,...extra});
    }
    if(p.texture==='surface'&&bar===0)notes.push({track:'surface',beat:0,pitch:60,duration:bars*4,
      velocity:.52,offset:cycleHash(seed,4002)/4294967296});
    if(p.texture==='swell'&&(last||bar===bars-1))add('swell',8,72,7.8,.40);
    const rhythm=!quiet&&(section!=='Build'||bar>=Math.floor(bars/3));
    const rest=section==='Rest'&&bar>=Math.floor(bars/2);
    if(rhythm){
      const hits=(pattern,hit,pitch,volume)=>pattern.forEach((step,i)=>{
        const ghost=hit==='snare'&&step%4!==0;
        const strength=ghost?.42:i%2?.85:1;
        add('drums',step,pitch,hit==='hat'?.45:1,volume*strength,{hit,kit:p.kit});
      });
      hits(p.kick,'kick',36,.90);hits(p.snare,'snare',38,.79);hits(p.hat,'hat',42,.51);
      if(last&&(change%3!==0)&&!p.snare.includes(15))add('drums',15,38,.62,.27,{hit:'snare',kit:p.kit});
    }
    if(!rest){
      const line=quiet?[0]:p.line;
      line.forEach((step,j)=>{
        const walk=p.bass==='upright'&&p.line.length===4;
        const offset=walk?[0,2,4,6][j]:j===0?0:[0,0,4,7][(j+bar+motif[0])%4];
        const pitch=root+tone(degree+offset)-tone(degree);
        const available=(line[j+1]??16)-step;
        add('bass',step,pitch,Math.min(quiet?9:p.bassGate,available),j===0?.77:.64,
          {voice:p.bass,slide:p.bass==='acid'&&j>0&&(change+j)%4===0});
      });
    }
    const attacks=rest?[[0,15,.48]]:quiet?[[0,12,.67]]:catalogChords[p.comp];
    for(const [step,gate,strength] of attacks){
      const strum=['comping','lazy','bloom'].includes(p.comp)?.086:.012;
      chord.forEach((pitch,i)=>add('chords',step+i*strum,pitch,gate-i*strum,.61*strength*(1-i*.055)));
    }
    if(!quiet&&(!answer||section==='Bridge'||bar===bars-1)){
      p.melody.forEach((step,j)=>{
        const degreeIndex=(j+(section==='Bridge'?2:0)+Math.floor(bar/2))%motif.length;
        const pitch=60+tone(degree+motif[degreeIndex]);
        const length=Math.min((p.melody[j+1]??16)-step,p.leadGate??(p.lead==='pulse'?1.7:4.2));
        add('lead',step,pitch,length,.65-j*.025,{voice:p.lead});
      });
    }
    if(!quiet){
      const pattern=p.arpPattern||(change%2?[0,1,2,1]:[2,0,1,2]);
      for(let step=0,i=0;step<16;step+=p.arpStep,i++){
        const pitch=high[pattern[i%4]]+(p.comp==='chips'&&i%4===3?12:0);
        add('arp',step,pitch,p.arpStep*(p.comp==='chips'?.86:.58),i%4===0?.48:.35,
          {voice:p.comp==='chips'?'pulse':p.comp==='lift'?'spark':'pluck'});
      }
    }
    const padLevel=rest?.42:quiet?.53:.39;
    for(const [i,pitch] of [high[0],high.at(-1)].entries())add(p.pad,i*.2,pitch,15.6-i*.2,padLevel-i*.065);
    if(!rest){
      // Two timbres trade short answers. Let either be switched into the live mix.
      const color=p.colors[answer?0:1];
      if(color==='guitar'){
        for(const step of [2,10])for(let i=0;i<2;i++)
          add(color,step+i*.10,high[i],3.3,.55-i*.06,{voice:'nylon'});
      }else if(color==='harp'){
        for(const [i,step] of [1,5,10].entries())add(color,step,high[i%high.length],4.9,.56,{voice:'harp'});
      }else{
        const steps=color==='organ'?[2,10]:color==='accent'?[10]:[5,12];
        for(const [i,step] of steps.entries())add(color,step,high[(i+bar)%high.length],color==='organ'?3:2.7,.48,
          color==='accent'?{bend:-75,flutter:1}:{});
      }
    }
    if(!quiet){
      const steps=p.perc==='ride'?[0,4,6,8,12,14]:p.perc==='conga'?[3,9,14]:
        p.perc==='shaker'?[1,3,5,7,9,11,13,15]:[4,11,12];
      for(const [i,step] of steps.entries())
        add(p.perc,step,p.perc==='conga'?55+i%3*3:65,1,i%3===0?.60:.40);
    }
    if(section==='Build')for(let i=notes.length-1;i>=0&&notes[i].beat>=base;i--){
      notes[i].velocity*=.65+.35*bar/Math.max(1,bars-1);
    }
  }
  return notes.sort((a,b)=>a.beat-b.beat);
}

// Filter frequencies are multiples of the played pitch, giving each patch
// a comparable brightness throughout its register.
const catalogSounds={
  neon:{name:'Neon lead'},dusk:{name:'Dusk pluck'},nocturne:{name:'Sub pulse'},
  round:{name:'Round bass',waves:[['triangle',1,.9],['sine',2,.22]],open:7,closed:3,decay:.14,sustain:.76,level:.29},
  reese:{name:'Detuned Reese',waves:[['sawtooth',1,.60,-8],['sawtooth',1,.56,7],['sine',1,.42]],open:11,closed:5,decay:.15,sustain:.83,level:.27},
  chipBass:{name:'Triangle bass',waves:[['triangle',1,.95],['square',2,.095]],open:18,closed:11,decay:.055,sustain:.88,level:.30},
  acid:{name:'Resonant acid bass',waves:[['sawtooth',1,.90],['square',1,.12]],open:29,closed:2.1,q:5.4,decay:.060,sustain:.52,level:.25},
  drive:{name:'Offbeat saw bass',waves:[['sawtooth',1,.80],['triangle',.5,.28]],open:16,closed:3.4,decay:.07,sustain:.57,level:.30},
  weight:{name:'Sub bass',waves:[['sine',1,.88],['triangle',2,.35]],open:6,closed:2.7,decay:.14,sustain:.88,attack:.017,level:.34},
  rubber:{name:'Rubber bass',waves:[['square',1,.67],['sine',1,.45]],open:13,closed:2.7,q:2.3,decay:.085,sustain:.61,level:.29},
  upright:{name:'Upright bass',waves:[['triangle',1,.8],['sine',2,.43],['sine',3,.22]],open:20,closed:3.2,decay:.11,sustain:.29,tail:.12,level:.31},
  flute:{name:'Breath flute',waves:[['sine',1,.88],['triangle',2,.20]],open:8,closed:4,decay:.22,sustain:.83,attack:.075,vibrato:7,tail:.15,level:.17},
  sync:{name:'Biting saw lead',waves:[['sawtooth',1,.75],['square',2,.25]],open:12,closed:3.4,q:1.7,decay:.10,sustain:.55,level:.14},
  pulse:{name:'Pulse lead',waves:[['square',1,.78],['triangle',2,.2]],open:19,closed:8,decay:.12,sustain:.80,tail:.034,level:.12},
  glass:{name:'Glass keys',waves:[['sine',1,.86],['sine',2,.34],['sine',4.01,.22]],open:15,closed:3,decay:.14,sustain:.34,tail:.25,level:.18},
  wideSaw:{name:'Twin saw lead',waves:[['sawtooth',1,.58,-9],['sawtooth',1,.58,9],['triangle',2,.2]],open:16,closed:6,decay:.25,sustain:.72,attack:.036,tail:.18,level:.15},
  reed:{name:'Mellow reed',waves:[['triangle',1,.7],['sine',3,.35],['sawtooth',1,.21]],open:9,closed:5,decay:.21,sustain:.82,attack:.04,vibrato:10,level:.18},
  spark:{name:'Bright saw pluck',waves:[['sawtooth',1,.7],['sine',2,.26]],open:19,closed:2.2,decay:.065,sustain:.26,tail:.14,level:.17},
  pluck:{name:'Soft pulse pluck',waves:[['square',1,.53],['sine',1,.41]],open:12,closed:3,decay:.055,sustain:.32,level:.16},
  nylon:{name:'Fingerpicked nylon',waves:[['triangle',1,.83],['sine',2,.43],['sine',3,.26],['sine',5.01,.12]],open:16,closed:2.4,decay:.095,sustain:.20,tail:.19,level:.21},
  harp:{name:'Harp pluck',waves:[['sine',1,.83],['sine',2,.43],['sine',3.005,.31],['sine',6,.12]],open:22,closed:3.5,decay:.24,sustain:.32,tail:.34,level:.24}
};
const catalogKits={
  soft:{name:'Dusty kit',kick:[110,48,.16],snare:[1400,.13,155],hat:4700},
  machine:{name:'Drum machine',kick:[158,44,.20],snare:[2400,.18,190],hat:6600},
  chip:{name:'Chip noise kit',kick:[204,61,.10],snare:[3100,.075,260],hat:7800},
  club:{name:'House kit',kick:[144,45,.26],snare:[2050,.14,202],hat:7100},
  metal:{name:'Industrial kit',kick:[162,42,.21],snare:[2850,.21,167],hat:5600},
  deep:{name:'Dub kit',kick:[114,42,.28],snare:[1280,.18,145],hat:4900},
  break:{name:'Break kit',kick:[148,54,.14],snare:[2050,.12,226],hat:6300},
  skip:{name:'Two-step kit',kick:[143,47,.17],snare:[2900,.10,245],hat:7400},
  half:{name:'Half-time kit',kick:[155,43,.24],snare:[1700,.23,187],hat:7600},
  brush:{name:'Brush kit',kick:[92,55,.14],snare:[1170,.19,132],hat:3900}
};

const selectableSounds={
  bass:['nocturne','round','upright','weight','drive','acid','reese','rubber','chipBass'],
  lead:['neon','dusk','flute','reed','glass','wideSaw','sync','pulse'],
  drums:Object.keys(catalogKits)
};
function validSounds(saved){
  return Object.fromEntries(Object.entries(saved||{}).filter(([role,id])=>selectableSounds[role]?.includes(id)));
}
function applyInstrumentSound(note,overrides){
  const id=overrides[note.track];
  if(!id)return note;
  if(note.track==='drums')return {...note,chip:undefined,kit:id,tone:undefined};
  return {...note,chip:undefined,waveVoice:undefined,voice:id,slideFrom:undefined,slide:id==='acid'&&note.slide};
}
