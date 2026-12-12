// Version 16. Intensity is a compositional input, separate from the take's sound
// palette. Positions below are beats in 4/4; all randomness is seeded.
const intensityNames=['Calm','Flowing','Driving','Peak'];
const intensityIndex=value=>Number.isInteger(value)&&value>=0&&value<4?value:1;
// Each genre keeps its own tempo, rhythm grammar, harmonic pace and timbral edges.
// calm/peak tuples: chords, bass, lead, kit. Intermediate levels retain take colors.
const performanceStyles={
 synthwave:{ranges:[[72,88],[90,106],[108,122],[124,138]],rhythm:'retro',span:[2,2,1,1],arp:[1,.5,.5,.25],harmony:'tension',calm:['cloud','round','spark','soft'],peak:['superSaw','drive','wideSaw','machine'],pad:'air',color:'keys',focus:'Long melodies → pulsing bass & anthemic hooks'},
 vaporwave:{ranges:[[52,64],[65,76],[77,86],[87,96]],rhythm:'vapor',span:[4,2,2,1],arp:[2,1,.75,.5],harmony:'warm',calm:['cassette','round','flute','soft'],peak:['garageKeys','rubber','reed','deep'],pad:'choir',color:'mallet',focus:'Suspended chords → syncopated cassette grooves'},
 chillwave:{ranges:[[64,78],[79,92],[93,104],[105,116]],rhythm:'hazy',span:[4,2,2,1],arp:[2,1,.5,.5],harmony:'warm',calm:['cloud','round','flute','soft'],peak:['tines','rubber','glass','skip'],pad:'choir',color:'guitar',focus:'Hazy space → sunlit rhythmic layers'},
 darksynth:{ranges:[[84,98],[99,112],[113,130],[131,148]],rhythm:'industrial',span:[4,2,2,1],arp:[1,.5,.25,.25],harmony:'tension',calm:['darkBrass','weight','reed','deep'],peak:['metalStab','reese','sync','metal'],pad:'strings',color:'organ',focus:'Dark sustained tension → aggressive sequences'},
 chiptune:{ranges:[[80,102],[103,124],[125,148],[149,170]],rhythm:'chip',span:[2,2,1,1],arp:[1,.5,.25,.25],harmony:'bright',calm:['chipChord','chipBass','pulse','chip'],peak:['chipChord','chipBass','pulse','chip'],pad:'air',color:'bells',focus:'Sparse pulse melodies → fast interlocking chip voices'},
 house:{ranges:[[104,112],[113,120],[121,126],[127,132]],rhythm:'house',span:[2,2,1,1],arp:[2,1,.5,.5],harmony:'soul',calm:['garageKeys','round','reed','deep'],peak:['disco','rubber','spark','club'],pad:'air',color:'clav',focus:'Relaxed disco comping → chopped funk & percussion'},
 deepHouse:{ranges:[[104,112],[113,118],[119,124],[125,130]],rhythm:'deep',span:[4,2,2,1],arp:[2,1,1,.5],harmony:'soul',calm:['tines','round','flute','deep'],peak:['organStab','rubber','glass','club'],pad:'choir',color:'organ',focus:'Warm chord space → rolling bass & organ replies'},
 acidHouse:{ranges:[[112,120],[121,128],[129,136],[137,144]],rhythm:'acid',span:[4,4,2,2],arp:[2,1,.5,.5],harmony:'pedal',calm:['organStab','acid','pluck','deep'],peak:['acidStab','acid','pulse','machine'],pad:'air',color:'clav',focus:'Restrained acid phrases → accented resonant runs'},
 techno:{ranges:[[112,124],[125,134],[135,144],[145,156]],rhythm:'techno',span:[4,4,2,2],arp:[2,1,.5,.25],harmony:'pedal',calm:['dubChord','weight','pluck','deep'],peak:['metalStab','acid','sync','metal'],pad:'air',color:'mallet',focus:'Minimal pulse → interlocking percussion & tension'},
 dubTechno:{ranges:[[92,104],[105,116],[117,128],[129,138]],rhythm:'dub',span:[4,4,2,2],arp:[2,2,1,.5],harmony:'pedal',calm:['dubChord','weight','flute','deep'],peak:['dubChord','round','glass','deep'],pad:'choir',color:'organ',focus:'Long dub echoes → busier skanks with open space'},
 trance:{ranges:[[112,124],[125,134],[135,142],[143,150]],rhythm:'trance',span:[2,2,1,1],arp:[1,.5,.25,.25],harmony:'bright',calm:['cloud','round','spark','soft'],peak:['superSaw','drive','wideSaw','club'],pad:'strings',color:'bells',focus:'Floating themes → offbeat drive & soaring arpeggios'},
 liquid:{ranges:[[144,154],[155,164],[165,172],[173,180]],rhythm:'liquid',span:[4,2,2,1],arp:[2,1,.5,.5],harmony:'warm',calm:['tines','round','flute','break'],peak:['garageKeys','reese','glass','break'],pad:'air',color:'keys',focus:'Soulful long phrases → rolling breaks & bass answers'},
 jungle:{ranges:[[144,154],[155,164],[165,172],[173,180]],rhythm:'jungle',span:[4,2,2,1],arp:[2,1,1,.5],harmony:'tension',calm:['cloud','weight','flute','break'],peak:['organStab','reese','reed','break'],pad:'choir',color:'organ',focus:'Atmospheric breaks → chopped snares & syncopated sub'},
 garage:{ranges:[[110,120],[121,128],[129,134],[135,142]],rhythm:'garage',span:[2,2,1,1],arp:[2,1,.5,.5],harmony:'soul',calm:['tines','round','flute','skip'],peak:['garageKeys','rubber','glass','skip'],pad:'choir',color:'mallet',focus:'Open swung keys → tightly syncopated two-step'},
 breakbeat:{ranges:[[92,108],[109,122],[123,134],[135,146]],rhythm:'breaks',span:[2,2,1,1],arp:[2,1,.5,.25],harmony:'tension',calm:['tines','round','reed','soft'],peak:['metalStab','reese','sync','break'],pad:'strings',color:'guitar',focus:'Laid-back break grooves → driving broken rhythms'},
 futureBass:{ranges:[[108,124],[125,140],[141,154],[155,170]],rhythm:'future',span:[2,2,1,1],arp:[2,1,.5,.25],harmony:'bright',calm:['cloud','weight','flute','half'],peak:['superSaw','reese','glass','half'],pad:'choir',color:'bells',focus:'Gentle half-time melodies → rhythmic chord hooks'},
 lofi:{ranges:[[56,66],[67,76],[77,86],[87,96]],rhythm:'lofi',span:[4,2,2,1],arp:[2,2,1,1],harmony:'jazz',calm:['dustyKeys','upright','flute','brush'],peak:['tines','round','reed','soft'],pad:'strings',color:'guitar',focus:'Sparse piano space → busier swung jazz phrases'},
 tripHop:{ranges:[[60,72],[73,84],[85,96],[97,108]],rhythm:'trip',span:[4,2,2,1],arp:[2,1,1,.5],harmony:'tension',calm:['darkBrass','weight','flute','deep'],peak:['dubChord','rubber','reed','half'],pad:'strings',color:'mallet',focus:'Noir sustained themes → layered broken grooves'},
 ambient:{ranges:[[45,54],[55,64],[65,76],[77,88]],rhythm:'ambient',span:[4,4,2,2],arp:[4,2,1,.5],harmony:'warm',calm:['cloud','round','flute','soft'],peak:['tines','round','glass','soft'],pad:'choir',color:'harp',focus:'Nearly still harmony → flowing pulses; no drum drop'},
 cafe:{ranges:[[72,86],[87,102],[103,118],[119,136]],rhythm:'jazz',span:[2,2,1,1],arp:[2,1,1,.5],harmony:'jazz',calm:['tines','upright','reed','brush'],peak:['garageKeys','upright','reed','brush'],pad:'air',color:'guitar',focus:'Ballad phrasing → walking bass & swung comping'}
};
function performanceProfile(style,take=0,energy=1){
 const e=intensityIndex(energy),rules=performanceStyles[style],base=takeProfile(style,take,15);
 const tuple=e===0?rules.calm:e===3?rules.peak:[base.chord,base.bass,base.lead,base.kit];
 const p={...base,chord:tuple[0],bass:tuple[1],lead:tuple[2],kit:tuple[3],energy:e,rules,
  pad:base.pad||rules.pad,colors:base.colors||[rules.color,'bells'],perc:base.perc||'shaker',
  texture:base.texture||'surface',harmony:e===0?rules.harmony:base.harmony||rules.harmony,
  range:rules.ranges[e],swing:base.swing??(['lofi','jazz'].includes(rules.rhythm)?.2:0)};
 // Calm still has a complete ensemble. Stronger levels add propulsion and replies.
 const rhythmParts=style==='ambient'?[]:['bass','drums',...(e>0?[p.perc]:[])];
 const motionParts=(style==='ambient'?e>0:e>1||['synthwave','trance','chiptune'].includes(style))?['arp']:[];
 p.parts=[...new Set(['chords','lead',p.pad,rules.color,p.texture,...rhythmParts,...motionParts,...(e>1?p.colors:[])])];
 return p;
}
function performancePalette(style,take,energy){const p=performanceProfile(style,take,energy);return [...new Set([...p.parts,'arp','bass','drums',p.pad,p.perc,...p.colors])].filter(t=>style!=='ambient'||!['drums','bass'].includes(t))}
function performanceTake(style,seed,previous,options={}){
 const energy=intensityIndex(options.energy??(previous<0?1:((options.previousEnergy??1)+1)%4));
 const choices=takesFor(style,15).map((_,i)=>i).filter(i=>i!==previous);
 const index=choices[cycleHash(seed,16101)%choices.length],p=performanceProfile(style,index,energy);
 const major=keyList[genreCharacter[style].key][1],keys=Object.keys(keyList).filter(k=>keyList[k][1]===major);
 return {seed,index,energy,key:keys[cycleHash(seed,16102)%keys.length],bpm:p.range[0]+cycleHash(seed,16103)%(p.range[1]-p.range[0]+1)};
}
function performanceForm(style,seed,energy=1){
 const e=intensityIndex(energy),family=formFamily(style),pick=n=>cycleHash(seed,16200+n);
 const form=['Hook'];
 const body=1+pick(1)%(e>1?3:2);for(let i=0;i<body;i++)form.push('Hook');
 if(family==='drift'||family==='intimate'){
  form.push(pick(2)%2?'Bridge':'Breakdown');if(e>1&&pick(3)%2)form.push('Build');
  form.push('Hook');if(pick(4)%2)form.push('Bridge','Hook');
 }else{
  form.push(pick(2)%2?'Bridge':'Breakdown');
  if(e>0||pick(3)%2)form.push('Build');form.push('Hook');
  if(pick(4)%2)form.push('Hook');
  if(e>1&&pick(5)%2)form.push('Breakdown','Build','Hook');
 }
 form.push('Rest');return form;
}
function performanceEnergy(style,energy,section,bar,bars,seed,stage=0){
 const e=intensityIndex(energy),x=bar/Math.max(1,bars-1);
 if(section==='Rest')return Math.max(0,.65*(1-x));
 if(section==='Breakdown')return .2+.25*x;
 if(section==='Build'){const low=Math.max(0,e-1.6);return low+(Math.min(3,e+.35)-low)*x}
 if(section==='Bridge')return Math.max(.2,e-.85)+.25*Math.sin(x*Math.PI);
 // Two-bar gestures rise then breathe; hook returns vary the supporting activity.
 return Math.max(0,Math.min(3,e+((bar+stage)%4===3?-.45:.15)*((cycleHash(seed,16300+stage)%3+1)/3)));
}
function performanceTempo(style,energy,section,home,current){
 const rule=performanceStyles[style];
 const stretch=['ambient','vaporwave','synthwave','chillwave','tripHop'].includes(style)?12:7;
 const shifts={Verse:-2,Rest:-stretch,Breakdown:-Math.round(stretch*.7),Bridge:-3,Build:2,Hook:0};
 const target=Math.max(rule.ranges[0][0],Math.min(rule.ranges[3][1],home+(shifts[section]||0)));
 return current+Math.max(-8,Math.min(8,target-current));
}
// Rhythm grammars preserve the style's accents even as the density changes.
const performanceRhythms={
 retro:{kick:[[0,2],[0,1.5,2,3.5],[0,2,2.75]],snare:[1,3],quietSnare:[2]},
 industrial:{kick:[[0,1.5,2,2.75],[0,.75,2,3.5],[0,1,2,3]],snare:[1,3],quietSnare:[2]},
 chip:{kick:[[0,2,3.5],[0,1.5,2.5],[0,2]],snare:[1,3],quietSnare:[2]},
 house:{kick:[[0,1,2,3]],snare:[1,3]},deep:{kick:[[0,1,2,3]],snare:[1,3]},acid:{kick:[[0,1,2,3]],snare:[1,3]},
 techno:{kick:[[0,1,2,3]],snare:[3]},dub:{kick:[[0,1,2,3]],snare:[3]},trance:{kick:[[0,1,2,3]],snare:[1,3]},
 vapor:{kick:[[0,2.75],[0,1.75,3],[.5,2.5]],snare:[2]},
 hazy:{kick:[[0,2.5],[0,1.5,3],[0,2.75]],snare:[1,3],quietSnare:[2]},
 liquid:{kick:[[0,1.5,2.5],[0,1.75,3.5],[0,.75,2.5]],snare:[1,3]},
 jungle:{kick:[[0,.75,2,2.5],[0,1.5,3.5],[0,.5,1.75,2.75]],snare:[1,3]},
 garage:{kick:[[0,1.75,2.5],[0,1.5,2.75],[0,.75,2.5,3.5]],snare:[1,3]},
 breaks:{kick:[[0,1.5,2.25],[0,.75,2,3.5],[0,1.75,2.75]],snare:[1,3]},
 future:{kick:[[0,1.5,3.5],[0,1.75,3],[0,.75,2.75]],snare:[2]},
 lofi:{kick:[[0,1.75,2.5],[0,1.5,3.25],[0,2.75]],snare:[1,3],quietSnare:[2]},
 trip:{kick:[[0,1.5,2.75],[0,.75,2.5],[0,2.75]],snare:[2]},
 jazz:{kick:[[0,2],[0,2.5],[0,1.75]],snare:[1,3]},ambient:{kick:[[]],snare:[]}
};
function composePerformance({style,key,bars,seed,section,song,take=0,energy=1,effects=true,voiceSeed=seed}){
 const e=intensityIndex(energy),p=performanceProfile(style,take,e),r=p.rules,kind=r.rhythm,stage=song?.stage||0,total=bars*4;
 const rnd=salt=>cycleHash(seed,16400+salt)/4294967296,pick=(values,salt)=>values[Math.floor(rnd(salt)*values.length)];
 const [root,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
 const tone=d=>root+scale[(d%7+7)%7]+12*Math.floor(d/7);
 const quiet=['Rest','Breakdown'].includes(section),bridge=section==='Bridge';
 const span=quiet?Math.max(2,r.span[e]):r.span[e];
 const vocabulary=catalogHarmony[p.harmony],progression=pick(vocabulary,12+take);
 const groupCount=Math.ceil(bars/span),degrees=[];
 for(let g=0;g<groupCount;g++){
  let d=progression[g%4];
  if(g>=4&&g%4>1)d=pick(vocabulary,13+Math.floor(g/4))[g%4];
  if(bridge)d=(d+(major?5:2))%7;
  degrees.push(d);
 }
 const plan=Array.from({length:bars},(_,bar)=>degrees[Math.floor(bar/span)]);
 const extended=['warm','jazz','soul'].includes(p.harmony)||style==='vaporwave';
 const chords=[];let lastVoicing;
 for(let bar=0;bar<bars;bar++){
  const intervals=style==='vaporwave'?[0,2,4,6,8]:extended?[0,2,4,6]:[0,2,4];
  const notes=intervals.map(d=>48+tone(plan[bar]+d));
  const voiced=nearestVoicing(notes,lastVoicing);chords.push(voiced);lastVoicing=voiced;
 }
 const out=[],energies=[];
 const swing=beat=>beat+(Math.round(beat*4)%4===2?p.swing:Math.round(beat*4)%2?p.swing*.45:0);
 function add(track,beat,pitch,duration,velocity,extra={}){
  if(beat<0||beat>=total||duration<=0)return;
  out.push({track,beat,pitch,duration:Math.min(duration,total-beat),velocity:Math.max(.08,Math.min(.9,velocity)),...extra});
 }
 // A six-note motif balances chord tones with stepwise passing notes. Strong
 // accents target chord tones; a response ends on root/third rather than wandering.
 const motif=[];
 for(let i=0;i<6;i++)motif.push(i===0?pick([0,2,4],50):Math.max(-1,Math.min(9,(i%3===0?pick([0,2,4,6],50+i):motif[i-1]+pick([-2,-1,1,2],60+i)))));
 const leadRhythms=e===0?[[.5,2.5],[1,3],[0,2]]:e===1?[[.5,1.75,3],[0,1.5,2.75],[.75,2,3.5]]:e===2?[[0,.75,1.5,2.5,3.25],[.5,1,1.75,2.5,3.5],[0,1,1.5,2.75,3.5]]:[[0,.5,1,1.75,2.5,3,3.5],[.25,.75,1.5,2,2.75,3.5],[0,.75,1.25,2,2.5,3.25,3.75]];
 const hook=pick(leadRhythms,71+take),drum=performanceRhythms[kind];
 const answerParts=[...new Set([r.color,...p.colors])],answer=answerParts[(stage+Math.floor(rnd(72)*answerParts.length))%answerParts.length];
 const repeating=['techno','acid','dub'].includes(kind),melodic=['ambient','vapor','hazy','jazz','lofi','liquid'].includes(kind);
 for(let bar=0;bar<bars;bar++){
  const at=bar*4,phase=bar%4,ending=phase===3||bar===bars-1,level=performanceEnergy(style,e,section,bar,bars,seed,stage),density=Math.round(level);
  energies.push(level);
  const chord=chords[bar],degree=plan[bar],bass=36+(tone(degree)%12);
  const breathe=phase===3&&section!=='Build',answerBar=phase===1||breathe;
  const onset=(track,offset,pitch,gate,velocity,extra={})=>add(track,at+swing(offset),pitch,Math.min(gate,4-swing(offset)),velocity,extra);
  // Sustained beds span actual harmonic groups; stabs follow genre-specific
  // comping rules and leave room for bass attacks and melodic answers.
  const chordChange=bar===0||plan[bar]!==plan[bar-1];
  let heldBars=1;while(bar+heldBars<bars&&plan[bar+heldBars]===degree)heldBars++;
  const held=quiet||kind==='ambient'||kind==='vapor'&&density<2||['retro','hazy','industrial','trance'].includes(kind)&&density===0;
  let comp;
  if(held)comp=chordChange?[[0,heldBars*4-.12]]:[];
  else if(['house','deep','acid'].includes(kind))comp=pick(density<2?[[[.5,.8],[2.5,1]],[[1.5,1.4]]]:[[[.5,.45],[1.75,.35],[2.5,.55],[3.5,.3]],[[.75,.5],[1.5,.6],[2.75,.45]]],101+bar%2);
  else if(kind==='dub')comp=density<2?[[.5,.5]]:[[.5,.38],[2.75,.4]];
  else if(kind==='techno')comp=density<2?[[.75,.4]]:pick([[[.75,.23],[2.25,.28],[3.5,.2]],[[.5,.3],[1.75,.22],[3,.25]]],102+bar%2);
  else if(kind==='jazz'||kind==='lofi')comp=density<2?[[0,1.7],[2.5,1.15]]:[[.5,.65],[1.75,.8],[3.25,.55]];
  else if(kind==='future')comp=density<2?[[0,2.8]]:[[0,.7],[.75,.4],[1.5,.35],[2.75,.6],[3.5,.4]];
  else if(kind==='chip')comp=density<2?[[0,1.8]]:[[0,.35],[1.5,.35],[2.75,.4]];
  else comp=density<2?[[0,3.5]]:[[0,1.6],[2,1.5]];
  for(const [offset,gate] of comp)chord.forEach((pitch,i)=>add('chords',at+swing(offset)+i*.012,pitch,Math.min(gate-i*.012,total-at-offset-i*.012),.47-i*.027,{...(p.chord==='cassette'?{}:{chordVoice:p.chord}),timbre:.7+.13*level}));
  if(chordChange){
   const padTones=[chord[1]||chord[0],chord.at(-1)];
   padTones.forEach((pitch,i)=>add(p.pad,at+i*.06,pitch<60?pitch+12:pitch,heldBars*4-.1-i*.06,.30-i*.035));
  }
  // Kick/snare accents identify the genre. Intensity changes their surrounding
  // syncopation, subdivisions, fills, and the space left before the next phrase.
  const drumsOn=kind!=='ambient'&&!quiet&&(section!=='Build'||bar>=Math.floor(bars*.25));
  if(drumsOn){
   let kicks=pick(drum.kick,115+take),snares=density===0&&drum.quietSnare?drum.quietSnare:drum.snare;
   if(density===0&&kicks.length>2&&!['house','deep','acid','techno','dub','trance'].includes(kind))kicks=kicks.filter((_,i)=>i%2===0);
   if(density>=2&&['liquid','jungle','breaks','garage','industrial'].includes(kind)&&phase%2)kicks=[...new Set([...kicks,pick([.75,1.75,2.75,3.5],116+phase)])];
   for(const beat of kicks)onset('drums',beat,36,.22,.78,{hit:'kick',kit:p.kit});
   for(const beat of snares)onset('drums',beat,38,.18,.69,{hit:'snare',kit:p.kit});
   const hats=density===0?[.5,2.5]:density===1?[.5,1.5,2.5,3.5]:Array.from({length:density===3?16:8},(_,i)=>i*(density===3?.25:.5));
   for(const beat of hats){if(breathe&&beat>3)continue;if(kind==='jazz'&&beat%1===0)continue;
    onset('drums',beat,42,.08,beat%1===.5?.39:.23,{hit:'hat',kit:p.kit});}
   if(density>=2&&['liquid','jungle','garage','breaks'].includes(kind))for(const beat of pick([[1.75,2.75],[.75,3.75],[2.5]],120+phase))onset('drums',beat,38,.09,.23,{hit:'snare',kit:p.kit});
   if(ending&&level>=1.4&&kind!=='dub'&&rnd(125+stage)>.25){
    const fill=level>2.4?[3.25,3.5,3.75]:[3.5,3.75];
    for(const [i,beat] of fill.entries())onset('drums',beat,38,.08,.23+i*.08,{hit:'snare',kit:p.kit});
   }
  }
  if(kind!=='ambient'&&(!quiet||bar===0)){
   let steps;
   if(density===0||quiet)steps=[0];
   else if(kind==='jazz')steps=density>1?[0,1,2,3]:[0,2];
   else if(kind==='acid')steps=pick(density>1?[[0,.5,.75,1.5,1.75,2,2.5,3,3.75],[0,.75,1.25,2,2.75,3.5]]:[[0,.75,2,3]],130+take);
   else if(['retro','industrial','chip','trance'].includes(kind))steps=density===1?[0,1.5,2.5]:Array.from({length:density===3?8:6},(_,i)=>density===3?i*.5:[0,.5,1.5,2,2.5,3.5][i]);
   else if(['house','deep','garage'].includes(kind))steps=pick(density>1?[[0,.75,1.5,2.5,3.25],[.5,1.5,2.25,3.5]]:[[0,1.75,3]],131+take);
   else if(['techno','dub'].includes(kind))steps=density===1?[0,2.5]:[.5,1.5,2.5,3.5];
   else steps=density===1?[0,2.75]:pick([[0,.75,1.75,2.5,3.25],[0,1.5,2.75,3.5]],132+take);
   for(const [i,beat] of steps.entries()){
    if(breathe&&beat>3.5)continue;
    const interval=i===0?0:kind==='jazz'?[0,2,4,6][i%4]:pick([0,0,4,7],140+i+phase*7);
    let pitch=bass+(tone(degree+interval)-tone(degree));while(pitch>57)pitch-=12;
    if(kind==='jazz'&&i===steps.length-1&&bar+1<bars&&density>1)pitch=36+(tone(plan[bar+1])%12)-1;
    const gate=density===0?3.6:Math.min((steps[i+1]??4)-beat-.04,kind==='jazz'?.78:['retro','acid','trance','chip'].includes(kind)?.37:1.35);
    onset('bass',beat,pitch,gate,.65,{voice:p.bass,slide:kind==='acid'&&i>0&&rnd(150+i+bar)>.55});
   }
  }
  // Calm lines sing over multiple beats; stronger hooks repeat a compact rhythm
  // before developing its ending. A separate player responds while the lead rests.
  const leadOn=!quiet&&(section!=='Build'||bar>=Math.floor(bars*.65))&&(!answerBar||section==='Bridge');
  if(leadOn){
   let steps=hook;if(density===0)steps=[hook[0],Math.max(hook[0]+1.5,2.5)];
   if(repeating)steps=steps.slice(0,density>1?3:1);
   if(kind==='ambient')steps=density<2?[pick([.5,1,2],160)]:[.5,2.5];
   for(const [i,beat] of steps.entries()){
    let interval=motif[(i+(phase===2?2:0))%motif.length];
    // Downbeat and phrase landing tones belong to the chord; passing tones connect them.
    if(i===0)interval=pick([0,2,4],165+phase%2);
    if(bridge)interval=4-interval;
    if(i===steps.length-1&&(phase===2||ending))interval=pick([0,2],166);
    let pitch=60+tone(degree+interval);while(pitch>86)pitch-=12;
    const gap=(steps[i+1]??4)-swing(beat),gate=Math.min(gap-.04,density===0?2.7:melodic?1.45:repeating?.35:.65);
    onset('lead',beat,pitch,gate,.58,{voice:p.lead});
   }
  }
  if(!quiet&&answerBar){
   const response=density===0?[2]:density===1?[2,3.25]:[1.5,2.25,3.25];
   for(const [i,beat] of response.entries()){
    const pitch=chord[(i+(bar%2))%chord.length]+(answer==='bells'?12:0);
    const voice=answer==='guitar'?'nylon':answer==='harp'?'harp':undefined;
    const articulation=answer==='accent'?{bend:(rnd(175+stage)>.5?-1:1)*(e>1?75:35),flutter:1}:voice?{voice}:{};
    onset(answer,beat,pitch,.6+.2*(3-density),.42,articulation);
   }
   // A cadence from the lead punctuates the final response without doubling it.
   if(ending&&density>0&&!repeating)onset('lead',3.5,60+tone(degree),.43,.50,{voice:p.lead});
  }
  if(!quiet&&(!breathe||level>2)&&!(kind==='jazz'&&e===0)){
   const step=r.arp[e]*(section==='Bridge'?2:1),pattern=pick([[0,1,2,3,2,1],[3,2,1,0,1,2],[0,2,1,3]],180+take);
   const gate=step*(e===0?.72:.53),voice=kind==='chip'?'pulse':e<2?'pluck':'spark';
   for(let beat=0,i=0;beat<4;beat+=step,i++){
    if(kind==='ambient'&&bar%2===1&&beat>1)continue;
    const note=chord[pattern[i%pattern.length]%chord.length];
    onset('arp',beat,note<65?note+12:note,gate,.25+(i%4===0?.08:0),{voice});
   }
  }
  if(!quiet&&kind!=='ambient'&&level>.65){
   const steps=level>2?[.25,.75,1.25,1.75,2.25,2.75,3.25,3.75]:[.5,1.5,2.5,3.5];
   for(const [i,beat] of steps.entries())onset(p.perc,beat,p.perc==='conga'?60:70,.13,i%2?.24:.38);
  }
  if(p.texture==='swell'&&ending)onset('swell',level<1?1:2,72,level<1?2.9:1.9,.32);
 }
 if(p.texture==='surface')add('surface',0,60,total,.42,{offset:rnd(190)});
 out.sort((a,b)=>a.beat-b.beat);
 // Preserve the established Vaporwave hall/chorus routing, including mute sends.
 if(style==='vaporwave')out.groove={style,seed,windows:[],hall:true};
 out.take=take;out.takeVersion=16;out.intensity=e;out.character=style;out.performanceSeed=seed;
 const voiced=evolvingPerformance(out,{style,key,seed,section,song,effects,voiceSeed});
 for(const n of voiced)if(n.expression){const level=energies[Math.min(bars-1,Math.floor(n.beat/4))];n.expression.tone*=.78+level*.14;n.expression.attack*=1.25-level*.12;}
 voiced.harmonicPlan=plan;voiced.harmonyFamily=p.harmony;
 voiced.performance={energy:e,name:intensityNames[e],barEnergy:energies,answer,span,focus:r.focus};
 voiced.form={description:quiet?'Space & sustain':section==='Build'?'Gathering momentum':bridge?'A different answer':'Theme, response & development'};
 return voiced;
}
