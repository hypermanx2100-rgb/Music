// Each palette is a different way of playing the genre, not a different mix of
// the same score. Positions and gates use sixteenths; the seed writes the tune.
const takeBases={
 synthwave:{swing:0,harmony:'tension',bassGate:1.7,arpStep:2,pad:'air',colors:['bells','keys'],perc:'tamb',texture:'swell'},
 house:{swing:.10,harmony:'soul',bassGate:1.9,arpStep:2,pad:'air',colors:['clav','organ'],perc:'tamb',texture:'surface'},
 liquid:{swing:.04,harmony:'warm',bassGate:4.5,arpStep:2,pad:'air',colors:['keys','bells'],perc:'shaker',texture:'swell'}
};
const takeEighths=[0,2,4,6,8,10,12,14],takeOffbeats=[2,6,10,14],takeFour=[0,4,8,12];
function ensemble(name,chord,bass,lead,kit,comp,line,melody,kick,snare,hat,parts,extra={}){
 return {name,chord,bass,lead,kit,comp,line,melody,kick,snare,hat,parts:parts.split(' '),space:1,...extra};
}
const genreTakes={
 synthwave:[
  ensemble('Neon highway','analogBrass','drive','wideSaw','machine','lift',takeEighths,[0,6,10],[0,8,10],[4,12],takeOffbeats,
   'chords bass lead drums arp air tamb',{harmony:'tension',contour:[0,2,4,7,4,2],range:[96,110]}),
  ensemble('Midnight cinema','darkBrass','reese','sync','half','bloom',[0,7,12],[2,11],[0,6,14],[8],[2,5,10,14],
   'chords bass lead drums strings bells swell',{pad:'strings',colors:['bells','organ'],bassGate:5.8,leadGate:7,contour:[7,4,2,0,2,4],space:1.22,range:[92,102]}),
  ensemble('Electric boulevard','tines','rubber','pulse','club','pushed',[0,3,6,10,13],[3,7,12,14],[0,4,8,12],[4,12],[2,6,9,10,14],
   'chords bass lead drums keys clav shaker',{harmony:'bright',pad:'air',colors:['keys','clav'],perc:'shaker',swing:.08,leadGate:2.3,space:.86,range:[100,116]})
 ],
 house:[
  ensemble('Disco cut','disco','rubber','reed','club','pump',[0,3,6,9,14],[2,7,13],takeFour,[4,12],takeOffbeats,
   'chords bass drums lead clav tamb surface',{contour:[0,4,2,7,4,6]}),
  ensemble('Filter ballroom','organStab','drive','pluck','machine','offbeat',[2,6,10,14],[1,6,10,15],takeFour,[4,12,15],[0,2,6,8,10,14],
   'chords bass drums organ arp conga surface',{colors:['organ','guitar'],perc:'conga',bassGate:1.5,space:.82}),
  ensemble('Late disco','garageKeys','round','glass','deep','comping',[0,7,11],[3,11],takeFour,[4,12],[2,5,6,10,13,14],
   'chords bass drums lead guitar choir shaker',{pad:'choir',colors:['guitar','mallet'],perc:'shaker',bassGate:3.4,swing:.16,space:1.12})
 ],
 liquid:[
  ensemble('Rolling tide','tines','reese','glass','break','lazy',[0,6,11],[2,7,13],[0,6,10],[4,12],takeEighths,
   'chords bass drums lead keys air shaker'),
  ensemble('Soul break','garageKeys','round','reed','skip','comping',[0,3,9,14],[1,5,10,14],[0,3,8,11],[4,7,12,15],[2,5,6,10,13,14],
   'chords bass drums lead organ strings conga',{pad:'strings',colors:['organ','mallet'],perc:'conga',harmony:'soul',bassGate:2.8,space:.91}),
  ensemble('Atmospheric roller','cloud','weight','flute','break','bloom',[0,10],[4,12],[0,7,10,14],[4,12,14],[0,2,6,8,10,11,14,15],
   'chords bass drums lead choir bells surface',{pad:'choir',colors:['bells','harp'],texture:'surface',leadGate:7,bassGate:8,space:1.22})
 ],
 chillwave:[
  ensemble('Sun-bleached keys','tines','round','flute','soft','lazy',[0,7,10],[2,9,13],[0,10],[4,12],takeOffbeats,
   'chords bass drums lead guitar choir surface'),
  ensemble('Poolside pulse','garageKeys','rubber','glass','deep','pushed',[1,6,9,14],[3,7,12],[0,6,8,14],[4,12],[2,5,10,13,14],
   'chords bass drums lead organ shaker surface',{colors:['organ','mallet'],space:.88}),
  ensemble('Hazy horizon','cloud','weight','reed','half','bloom',[0,11],[4,12],[0,7],[8],[2,6,11,14],
   'chords bass drums lead strings harp surface',{pad:'strings',colors:['harp','bells'],bassGate:8,leadGate:7,space:1.3})
 ],
 darksynth:[
  ensemble('Motor circuit','darkBrass','reese','sync','machine','pedal',takeEighths,[0,7,12],[0,6,8,11],[4,12],takeEighths,
   'chords bass drums lead arp strings rim'),
  ensemble('Iron procession','metalStab','weight','wideSaw','metal','metal',[0,5,10,14],[2,10],[0,5,8,14],[8],[0,3,6,10,13,15],
   'chords bass drums lead organ ride swell',{colors:['organ','accent'],perc:'ride',bassGate:3.8,space:.85}),
  ensemble('Shadow runner','superSaw','drive','pulse','club','offbeat',[2,6,10,14],[1,4,9,14],takeFour,[4,12,15],takeOffbeats,
   'chords bass drums lead arp choir tamb',{pad:'choir',perc:'tamb',arpStep:2,harmony:'tension',space:1.12})
 ],
 chiptune:[
  ensemble('Pixel sprint','chipChord','chipBass','pulse','chip','chips',[0,4,6,8,12,14],[0,2,5,8,11,14],[0,8,14],[4,12],takeOffbeats,
   'chords bass drums lead arp bells',{contour:[0,2,4,7,9,7],arpPattern:[0,1,2,1]}),
  ensemble('Pocket funk','chipChord','rubber','pulse','chip','offbeat',[1,4,7,10,14],[1,4,7,10,15],[0,6,9],[4,12,15],[0,3,6,8,11,14],
   'bass drums lead arp mallet rim',{harmony:'soul',colors:['mallet','bells'],contour:[7,4,2,0,4,2],arpStep:2,arpPattern:[2,1,0,1]}),
  ensemble('Starfield','chipChord','chipBass','glass','chip','lift',[0,6,12],[0,7,12],[0,6],[8],[2,6,10,13,14,15],
   'chords bass drums lead bells air',{bassGate:4.8,leadGate:5.8,arpStep:4,space:1.12,contour:[0,7,4,9,7,2]})
 ],
 deepHouse:[
  ensemble('Basement velvet','garageKeys','round','glass','club','pushed',[0,3,6,10,13],[3,10],takeFour,[4,12],takeOffbeats,
   'chords bass drums lead organ conga surface'),
  ensemble('Organ afterhours','organStab','rubber','reed','deep','offbeat',[2,5,9,14],[2,6,13],takeFour,[4,12,15],[2,6,9,10,14],
   'chords bass drums lead clav rim surface',{perc:'rim',colors:['clav','guitar'],space:.84,swing:.17}),
  ensemble('Floating lounge','tines','weight','flute','soft','lazy',[0,7,12],[1,11],takeFour,[12],[2,5,6,10,13,14],
   'chords bass drums lead guitar choir shaker',{colors:['guitar','mallet'],perc:'shaker',bassGate:4.5,leadGate:6,space:1.18})
 ],
 acidHouse:[
  ensemble('Silver coil','acidStab','acid','pulse','machine','offbeat',[0,2,3,6,7,8,10,12,15],[6,11,14],takeFour,[4,12],takeOffbeats,
   'chords bass drums clav tamb accent',{arpPattern:[0,2,1,2]}),
  ensemble('Rubber reactor','organStab','acid','sync','club','metal',[1,4,6,9,11,14],[1,7,13],takeFour,[4,12,15],[2,5,6,10,13,14],
   'chords bass drums lead arp conga',{colors:['clav','organ'],perc:'conga',bassGate:.8,arpStep:2,swing:.11,space:.8}),
  ensemble('Warehouse spiral','metalStab','acid','pluck','metal','pedal',[0,3,5,8,11,12,14,15],[0,5,10],takeFour,[12],[0,2,3,6,8,10,14,15],
   'chords bass drums lead mallet ride swell',{colors:['mallet','accent'],perc:'ride',bassGate:2.1,space:1.12})
 ],
 techno:[
  ensemble('Steel grid','metalStab','weight','sync','metal','metal',[2,5,7,10,13,15],[1,7,10],takeFour,[12],[2,4,6,10,12,14,15],
   'chords bass drums arp mallet ride swell'),
  ensemble('Resonant tunnel','acidStab','acid','pluck','machine','offbeat',[0,3,6,8,11,14],[2,9,14],takeFour,[4,12],takeOffbeats,
   'chords bass drums lead clav tamb',{colors:['clav','accent'],perc:'tamb',bassGate:1.6,arpStep:2,space:.82}),
  ensemble('Deep mechanism','dubChord','round','glass','deep','echo',[0,7,12],[5,13],takeFour,[12,15],[2,6,9,10,14],
   'chords bass drums lead choir rim surface',{pad:'choir',colors:['organ','bells'],perc:'rim',texture:'surface',bassGate:3.8,space:1.25})
 ],
 dubTechno:[
  ensemble('Submerged chord','dubChord','weight','glass','deep','echo',[0,7,10],[5,14],takeFour,[12],takeOffbeats,
   'chords bass drums choir rim surface'),
  ensemble('Tape skank','organStab','round','reed','soft','skank',[0,6,11],[2,10],takeFour,[4,12],[2,5,6,10,14],
   'chords bass drums lead organ conga surface',{colors:['organ','guitar'],perc:'conga',swing:.12,space:1.14}),
  ensemble('Glacial pulse','cloud','reese','flute','deep','bloom',[0,9],[4,13],takeFour,[12,15],[2,6,10,13,14,15],
   'chords bass drums lead strings bells surface',{pad:'strings',colors:['bells','harp'],bassGate:7,leadGate:6,space:1.3})
 ],
 trance:[
  ensemble('Open sky','superSaw','drive','wideSaw','club','lift',[2,6,10,14],[0,6,10],takeFour,[4,12],takeOffbeats,
   'chords bass drums lead arp strings swell',{contour:[0,2,4,7,9,7]}),
  ensemble('Glass voyager','tines','round','spark','machine','pushed',[0,3,6,8,11,14],[1,4,8,13],takeFour,[4,12,15],[2,5,6,10,13,14],
   'chords bass drums lead arp bells air',{pad:'air',arpStep:2,contour:[7,4,2,0,2,4],space:.92}),
  ensemble('Night ascent','darkBrass','reese','sync','metal','pedal',[0,2,6,8,10,14],[2,9,14],takeFour,[12],[0,2,6,8,10,14,15],
   'chords bass drums lead choir organ ride',{pad:'choir',colors:['organ','accent'],perc:'ride',harmony:'tension',bassGate:1.2,space:1.12})
 ],
 jungle:[
  ensemble('Ragged break','organStab','weight','reed','break','skank',[0,6,11],[2,9],[0,3,8,10],[4,7,12,14,15],[0,2,3,6,8,10,13,14],
   'chords bass drums lead organ ride surface'),
  ensemble('Cloud break','cloud','round','flute','skip','bloom',[0,9,14],[4,12],[0,6,10,14],[4,12,15],[2,5,6,10,11,14],
   'chords bass drums lead choir bells surface',{pad:'choir',colors:['bells','harp'],harmony:'warm',leadGate:7,space:1.22}),
  ensemble('Reese fragments','metalStab','reese','sync','break','metal',[0,3,7,10,13],[1,7,13],[0,2,7,8,11],[4,6,12,14],[0,2,5,6,9,10,14,15],
   'chords bass drums lead clav rim swell',{colors:['clav','accent'],perc:'rim',texture:'swell',bassGate:2.2,space:.83})
 ],
 garage:[
  ensemble('Two-step glass','garageKeys','rubber','glass','skip','pushed',[1,6,9,14],[3,7,11],[0,7,10],[4,12],[2,5,6,9,11,14,15],
   'chords bass drums lead mallet rim'),
  ensemble('Organ shuffle','organStab','round','reed','club','offbeat',[0,3,7,11],[2,6,13],[0,4,8,12],[4,12,15],[2,6,10,13,14],
   'chords bass drums lead organ conga surface',{colors:['organ','clav'],perc:'conga',swing:.22,space:.86}),
  ensemble('Night bus','tines','weight','flute','deep','lazy',[0,6,12],[1,10],[0,6,11],[4,12],[1,5,6,10,14,15],
   'chords bass drums lead choir guitar surface',{pad:'choir',colors:['guitar','bells'],bassGate:4.4,leadGate:6,space:1.17})
 ],
 breakbeat:[
  ensemble('Break engine','metalStab','reese','sync','break','metal',[0,3,6,10,13],[0,5,11],[0,6,9,11],[4,12,15],[0,2,4,7,8,10,13,14],
   'chords bass drums lead guitar conga'),
  ensemble('Funk fracture','garageKeys','rubber','reed','skip','comping',[0,5,7,11,14],[2,6,10,14],[0,3,8,14],[4,7,12],[2,5,6,10,11,14],
   'chords bass drums lead clav organ tamb',{colors:['clav','organ'],perc:'tamb',harmony:'soul',swing:.14,space:.87}),
  ensemble('Wide-screen breaks','superSaw','weight','wideSaw','half','lift',[0,6,12],[0,9],[0,6,10,14],[8,15],[0,2,6,10,13,14,15],
   'chords bass drums lead strings bells swell',{pad:'strings',colors:['bells','mallet'],bassGate:4.8,leadGate:7,space:1.19})
 ],
 futureBass:[
  ensemble('Prismatic bounce','superSaw','weight','glass','half','pump',[0,6,12],[2,7,12],[0,6,14],[8],[0,2,4,6,10,13,14,15],
   'chords bass drums lead bells shaker swell'),
  ensemble('Gilded keys','tines','rubber','reed','skip','pushed',[0,3,7,11,14],[1,5,10,14],[0,5,11],[8,15],[2,5,6,10,14],
   'chords bass drums lead mallet clav conga',{colors:['mallet','clav'],perc:'conga',harmony:'soul',bassGate:2.3,space:.88}),
  ensemble('Cloud bloom','cloud','reese','wideSaw','deep','lift',[0,9],[3,11],[0,7,12],[8,14],[0,3,6,10,12,14],
   'chords bass drums lead choir harp swell',{colors:['harp','bells'],bassGate:7,leadGate:7,space:1.23})
 ],
 lofi:[
  ensemble('Dusty desk','dustyKeys','upright','flute','soft','lazy',[0,7,12],[3,10],[0,7,10],[4,12],takeEighths,
   'chords bass drums lead guitar rim surface'),
  ensemble('Jazz cassette','tines','round','reed','brush','comping',[0,4,9,13],[2,6,11,14],[0,6,11],[4,12,15],[2,6,10,14],
   'chords bass drums lead mallet ride surface',{colors:['mallet','guitar'],perc:'ride',harmony:'jazz',swing:.25,space:.85}),
  ensemble('Rain at dusk','cloud','weight','glass','half','bloom',[0,10],[1,12],[0,5,12],[8],[2,5,10,14],
   'chords bass drums lead strings harp surface',{colors:['harp','bells'],bassGate:8,leadGate:6,space:1.25})
 ],
 tripHop:[
  ensemble('Smoky basement','darkBrass','rubber','reed','deep','pedal',[0,5,11],[2,9,15],[0,6,11],[8],[2,5,10,14],
   'chords bass drums lead strings rim surface'),
  ensemble('Broken lounge','dustyKeys','upright','flute','soft','comping',[0,7,13],[3,7,12],[0,7,10],[4,12,15],[0,2,6,9,10,14],
   'chords bass drums lead guitar mallet shaker surface',{colors:['guitar','mallet'],perc:'shaker',harmony:'soul',swing:.18,space:.86}),
  ensemble('Dub noir','dubChord','weight','glass','half','echo',[0,9],[4,13],[0,3,10,14],[8,15],[2,6,11,14,15],
   'chords bass drums lead choir organ surface',{pad:'choir',colors:['organ','bells'],bassGate:7,leadGate:6,space:1.28})
 ],
 ambient:[
  ensemble('Suspended light','cloud','round','flute','soft','bloom',[0],[5],[],[],[],
   'chords choir harp bells swell',{leadGate:9,space:1.3}),
  ensemble('Glass garden','tines','upright','glass','brush','lazy',[0,10],[2,11],[],[],[6,14],
   'chords lead harp mallet surface',{colors:['harp','mallet'],texture:'surface',arpStep:4,leadGate:6,space:1.14}),
  ensemble('Slow current','dubChord','weight','reed','deep','pedal',[0,8],[0,10],[0],[],[2,10,14],
   'chords bass lead strings bells swell',{pad:'strings',colors:['bells','guitar'],bassGate:7,leadGate:7,space:1.25})
 ],
 cafe:[
  ensemble('After-hours quartet','tines','upright','reed','brush','comping',[0,4,8,12],[2,6,9,14],[0,8],[4,12],[4,12],
   'chords bass drums lead guitar ride'),
  ensemble('Mallet conversation','dustyKeys','upright','glass','brush','lazy',[0,6,10],[1,7,12],[0,7,10],[4,12,15],[2,6,10,14],
   'chords bass drums lead mallet rim surface',{colors:['mallet','guitar'],perc:'rim',swing:.17,space:.88}),
  ensemble('Organ corner','organStab','round','flute','soft','skank',[0,3,7,10,14],[3,8,13],[0,6,8,14],[4,12],[2,5,6,10,13,14],
   'chords bass drums lead organ guitar conga',{colors:['organ','guitar'],perc:'conga',harmony:'soul',swing:.13,space:.83})
 ]
};
for(const [style,palettes] of Object.entries(genreTakes)){
 genreTakes[style]=palettes.map(p=>({...takeBases[style],...catalogProfiles[style],...p}));
}
function takeSeed(seed,index){return cycleHash(seed,9300+index*101)}
function genreTakeHarmony(style,bars,seed,index){
 return catalogProgression(takeProfile(style,index,14),bars,takeSeed(seed,index));
}
function arrangeGenreTake({style,key,seed,bars,section,index,song}){
 const p=takeProfile(style,index,14);
 const notes=arrangeCatalog(key,bars,takeSeed(seed,index),style,section,song,p);
 // Voice leading belongs to the new harmony; preserve each palette's attacks.
 let previous=null;
 for(let bar=0;bar<bars;bar++){
  const group=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
  const pitches=[...new Set(group.map(n=>n.pitch))].sort((a,b)=>a-b);
  if(!pitches.length)continue;
  const next=nearestVoicing(pitches,previous);previous=next;
  for(const n of group){n.pitch=next[pitches.indexOf(n.pitch)];n.chordVoice=p.chord}
 }
 notes.character=style;notes.performanceSeed=seed;notes.take=index;notes.takeVersion=14;
 return notes;
}
