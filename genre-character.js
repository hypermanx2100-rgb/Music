// Independent voicing and production choices for each style. Versioned scores
// keep saved performances reproducible when the current palette advances.
const genreCharacter={
 synthwave:{key:'D minor',chord:'analogBrass',cutoff:7200,delay:.75,echo:.16,feedback:.31,pan:.16,rest:4},
 vaporwave:{key:'F major',chord:'cassette',cutoff:4400,delay:.75,echo:.10,feedback:.33,pan:.27,rest:2},
 house:{key:'G major',chord:'disco',cutoff:5900,delay:.5,echo:.10,feedback:.19,pan:.17,rest:4},
 liquid:{key:'A minor',chord:'tines',cutoff:8200,delay:.75,echo:.18,feedback:.37,pan:.25,rest:4},
 chillwave:{key:'C major',chord:'cloud',cutoff:4400,delay:.75,echo:.22,feedback:.43,pan:.32,rest:3},
 darksynth:{key:'E minor',chord:'darkBrass',cutoff:4200,delay:.5,echo:.13,feedback:.27,pan:.15,rest:4},
 chiptune:{key:'C major',chord:'chipChord',cutoff:14500,delay:.5,echo:.025,feedback:.08,pan:.12,rest:4},
 deepHouse:{key:'F major',chord:'tines',cutoff:5800,delay:.75,echo:.13,feedback:.29,pan:.21,rest:4},
 acidHouse:{key:'A minor',chord:'acidStab',cutoff:9000,delay:.75,echo:.12,feedback:.33,pan:.14,rest:2},
 techno:{key:'D minor',chord:'metalStab',cutoff:6900,delay:.75,echo:.18,feedback:.38,pan:.12,rest:2},
 dubTechno:{key:'D minor',chord:'dubChord',cutoff:3400,delay:.75,echo:.39,feedback:.61,pan:.31,rest:2},
 trance:{key:'E minor',chord:'superSaw',cutoff:10800,delay:.75,echo:.23,feedback:.43,pan:.35,rest:4},
 jungle:{key:'A minor',chord:'organStab',cutoff:7400,delay:.75,echo:.20,feedback:.41,pan:.20,rest:3},
 garage:{key:'F major',chord:'garageKeys',cutoff:8200,delay:.75,echo:.11,feedback:.24,pan:.20,rest:2},
 breakbeat:{key:'E minor',chord:'disco',cutoff:7600,delay:.5,echo:.10,feedback:.22,pan:.17,rest:3},
 futureBass:{key:'C major',chord:'superSaw',cutoff:12000,delay:.75,echo:.16,feedback:.32,pan:.38,rest:3},
 lofi:{key:'F major',chord:'dustyKeys',cutoff:3500,delay:.75,echo:.09,feedback:.25,pan:.22,rest:2},
 tripHop:{key:'A minor',chord:'dustyKeys',cutoff:4000,delay:.75,echo:.23,feedback:.46,pan:.23,rest:2},
 ambient:{key:'C major',chord:'cloud',cutoff:5100,delay:1.5,echo:.32,feedback:.62,pan:.40,rest:2},
 cafe:{key:'F major',chord:'tines',cutoff:8800,delay:.5,echo:.025,feedback:.10,pan:.18,rest:3}
};
const characterSounds={
 analogBrass:{name:'Analog brass',waves:[['sawtooth',1,.58,-7],['sawtooth',1,.52,7],['triangle',.5,.14]],open:13,closed:4.5,decay:.32,sustain:.68,attack:.075,tail:.40,level:.105,spread:.52},
 darkBrass:{name:'Dark brass',waves:[['sawtooth',1,.64,-11],['square',1,.31,8]],open:9,closed:2.3,q:1.1,decay:.13,sustain:.67,attack:.025,tail:.17,level:.105,spread:.35},
 disco:{name:'Filtered disco',waves:[['sawtooth',1,.62,-4],['square',2,.12,4],['triangle',1,.3]],open:15,closed:2.8,q:1.3,decay:.075,sustain:.26,tail:.08,level:.13,spread:.24},
 tines:{name:'Warm electric piano',waves:[['sine',1,.83],['sine',2,.36],['sine',4.01,.21],['sine',6.98,.065]],open:17,closed:3.2,decay:.25,sustain:.35,tail:.35,level:.145,spread:.18},
 cloud:{name:'Cloud pad',waves:[['triangle',1,.67,-5],['sawtooth',1,.26,5],['sine',2,.30]],open:10,closed:5,decay:1.2,sustain:.90,attack:.62,tail:.95,level:.125,spread:.73},
 chipChord:{name:'Pulse chords',waves:[['square',1,.68],['triangle',2,.2]],open:25,closed:12,decay:.035,sustain:.52,tail:.025,level:.08,spread:0},
 acidStab:{name:'Acid stabs',waves:[['square',1,.55],['sawtooth',1,.25]],open:11,closed:2,q:1.6,decay:.055,sustain:.20,tail:.085,level:.095,spread:.20},
 metalStab:{name:'Metallic stabs',waves:[['sine',1,.65],['sine',2.01,.35],['sawtooth',1,.18]],open:18,closed:2.8,q:1.7,decay:.035,sustain:.16,tail:.12,level:.14,spread:.22},
 dubChord:{name:'Dub stabs',waves:[['sawtooth',1,.52,-6],['sawtooth',1,.47,6],['sine',.5,.18]],open:7,closed:1.5,q:1.4,decay:.10,sustain:.21,tail:.25,level:.13,spread:.58},
 superSaw:{name:'Wide saw chords',waves:[['sawtooth',1,.44,-13],['sawtooth',1,.40,11],['sawtooth',1,.30,1],['sine',.5,.13]],open:24,closed:7.8,decay:.26,sustain:.70,attack:.025,tail:.26,level:.095,spread:.86},
 organStab:{name:'Organ chops',waves:[['sine',1,.85],['sine',2,.42],['sine',3,.26],['sine',4,.1]],open:15,closed:9,decay:.08,sustain:.82,tail:.075,level:.14,spread:.22},
 garageKeys:{name:'Garage keys',waves:[['sine',1,.76],['sine',2,.46],['sine',3.99,.21]],open:19,closed:4,decay:.09,sustain:.25,tail:.16,level:.155,spread:.25},
 dustyKeys:{name:'Dusty piano',waves:[['sine',1,.85],['triangle',2,.22],['sine',4.01,.12]],open:8,closed:2,decay:.19,sustain:.41,attack:.015,tail:.27,level:.15,spread:.26}
};
function stylePerformance(notes,style,seed,section){
 const p=genreCharacter[style],result=[];
 let previous;
 const voicings=new Map();
 // Choose compact inversions and retain common pitches. Existing Vaporwave
 // voices already use extended, voice-led chords and expressive tine answers.
 if(style!=='vaporwave'){
  const bars=Math.ceil(Math.max(...notes.map(n=>n.beat+n.duration))/4);
  for(let bar=0;bar<bars;bar++){
   const chord=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
   const pitches=[...new Set(chord.map(n=>n.pitch))].sort((a,b)=>a-b);
   if(pitches.length<3)continue;
   const next=nearestVoicing(pitches,previous);
   voicings.set(bar,new Map(pitches.map((pitch,i)=>[pitch,next[i]])));previous=next;
  }
 }
 for(const original of notes){
  const n={...original},bar=Math.floor(n.beat/4),step=n.beat%4;
  const space=(bar+cycleHash(seed,6123)%p.rest)%p.rest===p.rest-1;
  if(space&&['lead','bells','answer','accent'].includes(n.track)&&section!=='Build')continue;
  if(style==='ambient'&&['harp','bells','arp'].includes(n.track)&&step>2)continue;
  if(style==='dubTechno'&&n.track==='chords'&&step>=1.2)continue;
  if(n.track==='chords'){
   n.pitch=voicings.get(bar)?.get(n.pitch)??n.pitch;
   if(p.chord!=='cassette')n.chordVoice=p.chord;
   // Phrase-scale filter movement brings the next return into focus.
   n.timbre=.68+.32*(bar%4)/3;
   if(['house','acidHouse','techno','dubTechno'].includes(style))n.timbre=.45+.55*(bar%4)/3;
  }
  if(style==='liquid'&&n.track==='bass')n.voice='reese';
  if(style==='cafe'&&n.track==='bass'&&step>=3){
   const next=notes.find(note=>note.track==='bass'&&Math.floor(note.beat/4)===bar+1);
   if(next)n.pitch=next.pitch+(next.pitch>n.pitch?-1:1);
  }
  if(['lofi','tripHop','vaporwave','chillwave','cafe'].includes(style)&&['lead','keys','guitar'].includes(n.track)){
   const lag=.012+.016*(cycleHash(seed,Math.round(n.beat*96))%7)/6;
   n.beat+=lag;n.duration=Math.max(.02,n.duration-lag);
  }
  result.push(n);
 }
 result.sort((a,b)=>a.beat-b.beat);
 if(notes.groove)result.groove=notes.groove;
 result.performanceSeed=seed;result.character=style;
 return result;
}
