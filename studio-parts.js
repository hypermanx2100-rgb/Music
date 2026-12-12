// Version 19. Keep the pitch grid and the instrument together. The four
// default chip channels are monophonic, including the fast chord channel.
const chipNames=[
 {lead:'Quarter pulse',chords:'Pulse rolls',bass:'32-step triangle',drums:'Shift-register kit'},
 {lead:'FM bite',chords:'FM syncopation',bass:'Plucked FM',drums:'Short noise kit'},
 {lead:'Hollow square',chords:'Slow pulse rolls',bass:'32-step triangle',drums:'Dust kit'},
 {lead:'Razor pulse',chords:'Octave rolls',bass:'Triangle pedal',drums:'Rapid noise kit'}
];
const chipFinale={...genreTakes.chiptune[0],name:'Final stage',space:.72};
function chipKey(key,index){
 // Prefer the relative minor for the rapid pedal ostinato.
 const major=index!==3;
 return keyList[key][1]===major?key:relatedKeys(key).find(k=>keyList[k][1]===major)||key;
}
const chipExtras={arp:'Pulse echo',bells:'Coin chime'};
function ensemble19(style,take,energy){
 const p=ensemble17(style,take,energy);
 if(style==='chiptune'){
  p.name=takeProfile(style,take,19).name;
  p.parts=['chords','bass','lead','drums'];p.optional=Object.keys(chipExtras);
  p.responding=['lead'];return p;
 }
 if(waveSessions[style])return p;
 // A smaller rhythm section leaves space around the featured instrument.
 // Removed layers remain playable via Add instrument.
 const parts=new Set(p.parts);
 const remove=(...list)=>list.forEach(t=>parts.delete(t));
 const focus=performanceStyles[style].rhythm;
 if(!['hazy','trip','lofi','ambient'].includes(focus))remove('surface');
 if(['house','deep','acid','techno','jungle','garage','breaks','jazz'].includes(focus))remove(p.pad);
 if(['deep','house','liquid','garage','jazz','lofi','trip','dub','jungle','breaks'].includes(focus))remove('arp');
 if(['acid','techno','dub'].includes(focus)){
  remove(...p.responding);
  if(focus!=='techno')remove('arp');
  if(focus==='dub')remove('lead');
  if(focus==='techno')parts.add('rim');
 }
 if(focus==='jazz'){remove('swell');parts.add('ride');p.perc='ride'}
 if(focus==='garage')p.swing=[.12,.085,.145][take];
 if(focus==='lofi')p.swing=[.145,.085,.123][take];
 if(focus==='jazz')p.swing=take===2?.035:.154;
 if(focus==='jungle'&&energy>0)parts.add('arp');
 if(focus==='techno')p.perc='rim';
 // Only offer parts that have real written notes in this arrangement.
 const playable=new Set(['chords','lead',p.pad,...p.responding,'arp',p.texture,...(style==='ambient'?[]:['bass','drums',p.perc])]);
 p.parts=[...parts].filter(t=>playable.has(t));
 p.optional=[...playable].filter(t=>!parts.has(t));
 return p;
}
function writeChipBar({add,bar,degree,plan,near,tone,pick,take,stage,quiet,verse,bridge,build,intensity,ending}){
 const base=bar*4,reply=bar%2,turn=bar%4===2,funk=take===1,space=take===2,finale=take===3;
 const root=near(tone(degree),59),note=d=>root+tone(degree+d)-tone(degree);
 const roll=[note(0),note(2),note(4),note(7)];
 const part=(track,step,pitch,gate,vel,chip,more={})=>add(track,base+step/4,pitch,gate/4,vel,{chip,...more});
 const chops=quiet?[0,8]:funk?[1,4,7,10,14]:space?[0,6,10]:[0,4,8,12];
 for(const [i,s] of chops.entries()){
  const length=(chops[i+1]??16)-s;
  const pitches=finale?[roll[0],roll[2],roll[3],roll[1]]:funk?[roll[i%3]]:space?[roll[0],roll[2],roll[1],roll[2]]:
    (i+bar)%2?[roll[1],roll[2],roll[0]]:[roll[0],roll[1],roll[2]];
  const speed=quiet?4:finale?16:space?6:funk?4:12;
  part('chords',s,pitches[0],length*(quiet?.98:funk?.62:.9),quiet?.45:reply?.54:.46,
    funk?'fm':'roll',{pitches,speed,duty:space?.25:.5});
 }
 if(quiet)return;
 // Melodic cells answer one another. Repeat the opening interval through
 // chord changes, invert it on the bridge, resolve the last bar.
 const cell=finale?pick([[7,6,7,4,3,4,2,0],[0,2,3,4,7,4,5,4],[7,4,0,3,2,4,2,0]],3101):pick([[0,2,4,6,7,4,5,2],[4,7,6,4,2,3,1,0],[2,3,4,7,4,2,0,2],[0,4,3,2,4,7,9,7]],3101);
 const leadSteps=space?[0,6,11]:funk?[1,4,7,10,14]:pick([[0,2,4,7,10,12,14],[0,3,4,6,8,11,14],[0,2,5,6,9,12,15]],3110);
 let steps=reply?(space?[2,9]:funk?[2,5,8,11,15]:[0,3,6,8,12]):leadSteps;
 if(ending)steps=space?[0,8]:funk?[0,3,5,8,14]:[0,2,4,7,8,12];
 if(finale)steps=ending?[0,2,4,6,7,8,11,14]:reply?[0,1,3,6,8,9,11,14]:[0,2,3,4,6,7,9,12];
 if(intensity===0||verse)steps=steps.filter((s,i)=>!(i%2));
 if(intensity===3&&!space&&!ending)steps=[...new Set([...steps,13,15])].sort((a,b)=>a-b);
 if(build&&bar===0)steps=[];
 for(const [i,s] of steps.entries()){
  const offset=turn&&i>0?2:reply?3:0;
  const d=cell[(i+offset+(stage%3===1&&reply?1:0))%8];
  const index=ending&&i===steps.length-1?0:bridge?6-d:d;
  const pitch=finale&&ending&&s===14?near(tone(plan[bar+1]??plan[0]),77)-1:note(index)+12;
  const span=(steps[i+1]??16)-s;
  part('lead',s,pitch>89?pitch-12:pitch,span*(space?.95:funk?.64:turn?.92:.82),i===0?.73:.64,
    funk?'fm':'pulse',{duty:finale?(reply?.25:.125):space?.5:turn?.125:.25});
 }
 let line=funk?[0,3,6,7,10,13]:space?[0,6,10]:reply?[0,2,6,8,11,14]:[0,4,6,8,12,14];
 if(finale)line=[0,2,4,6,8,10,12,14];
 if(intensity===0)line=[0,8];
 const low=near(tone(degree),39);
 for(const [i,s] of line.entries()){
  let pitch=low+(i%3===1?7:i%3===2&&!space?12:0);
  if(finale)pitch=i%2?low+12:near(tone(0),37);
  if(s>=13)pitch=near(tone((plan[bar+1]??plan[0])-1),41);
  part('bass',s,pitch,((line[i+1]??16)-s)*(funk?.73:.93),i%2?.72:.82,funk?'fm':'triangle');
 }
 const kicks=finale?[0,3,6,8,10,14]:space?[0,6]:funk?[0,6,9]:reply?[0,6,10]:[0,8,14];
 const snare=space||intensity===0?[8]:[4,12];
 const grid=intensity>=2?[0,2,4,6,8,10,12,14]:[2,10];
 const hits=new Map(grid.map(s=>[s,'hat']));
 for(const s of kicks)hits.set(s,'kick');
 for(const s of snare)hits.set(s,'snare');
 if(ending&&intensity>1)for(const s of [13,15])hits.set(s,'snare');
 for(const [s,hit] of hits){
  if(build&&bar===0||build&&ending&&s>=12)continue;
  part('drums',s,{kick:36,snare:38,hat:42}[hit],hit==='hat'?.53:.94,
   hit==='kick'?.82:hit==='hat'?.39:s%4?.36:.65,'noise',{hit,period:space?2:funk?1:0});
 }
 // Optional countermelodies are written into the gaps in the four channels.
 for(const s of [2,6,10,14])part('arp',s,roll[(bar+s/4-.5)%3]+12,1.4,.37,'pulse',{duty:.125});
 if(reply)for(const [i,s] of [9,11].entries())part('bells',s,note(i?7:4)+12,1.8,.36,'fm');
}

// Fourier coefficients of a variable-duty pulse, or of a stepped 4-bit
// triangle. PeriodicWave removes harmonics above Nyquist on mobile too.
const chipTables=new WeakMap();
function chipTable(c,duty){
 if(!chipTables.has(c))chipTables.set(c,new Map());
 const cache=chipTables.get(c);
 if(!cache.has(duty)){
  const re=new Float32Array(97),im=new Float32Array(97);
  for(let k=1;k<re.length;k++){
   if(duty)re[k]=2*Math.sin(Math.PI*k*duty)/(Math.PI*k);
   else for(let j=0;j<32;j++){
    const a=(Math.min(j,31-j)-7.5)/7.5;
    re[k]+=a*(Math.sin((j+1)*Math.PI*k/16)-Math.sin(j*Math.PI*k/16))/(Math.PI*k);
   }
  }
  cache.set(duty,c.createPeriodicWave(re,im));
 }
 return cache.get(duty);
}
function chipDrum(c,n,source){
 const kick=n.hit==='kick',snare=n.hit==='snare';
 const length=(kick?.118:snare?.088:.034)*(1-n.period*.08);
 const buffer=c.createBuffer(1,Math.ceil(length*c.sampleRate),c.sampleRate),data=buffer.getChannelData(0);
 let bits=0x7fff,clock=0,phase=0;
 for(let i=0;i<data.length;i++){
  const t=i/c.sampleRate,x=t/length;
  const hz=kick?620*2**(-5*x):snare?4600*(1-.56*x):12800;
  clock+=hz/c.sampleRate;
  if(clock>=1){
   clock--;bits=(bits>>1)|(((bits^(bits>>1))&1)<<14);
  }
  phase+=(kick?55+185*2**(-12*x):180)*2*Math.PI/c.sampleRate;
  const noise=(bits&1)*2-1;
  const raw=kick?Math.sin(phase)+.14*noise*Math.exp(-x*30):snare?.68*noise+.32*Math.sin(phase):noise;
  data[i]=raw*Math.min(1,i/12)*Math.exp(-(kick?3:4.1)*x)*(1-x**4);
 }
 source.buffer=buffer;
 return length;
}
function playChip(engine,patch,n,start,hold,knobs){
 const chord=n.track==='chords';
 if(chord&&patch!==patches[styles.chiptune.patch])return false;
 const c=engine.ctx,env=c.createGain(),pan=c.createStereoPanner(),filter=c.createBiquadFilter();
 const isDrum=n.chip==='noise',fm=n.chip==='fm',bass=n.track==='bass',lead=n.track==='lead';
 const source=isDrum?c.createBufferSource():c.createOscillator(),sources=[source],nodes=[env,pan,filter];
 const freq=pitch=>440*2**((pitch-69)/12),hz=freq(n.pitch);
 const motion=chord?knobs[1]/Math.max(1,patch.knobs[1]):1;
 const decay=chord?2**((knobs[3]-patch.knobs[3])/60):1;
 const amount=chord?.175:bass?.28:lead?.277:isDrum?({kick:.36,snare:.35,hat:.15}[n.hit]):.16;
 if(chord)engine.wet.gain.setTargetAtTime(knobs[2]*.003,c.currentTime,.03);
 if(isDrum)hold=chipDrum(c,n,source);
 else{
  source.frequency.setValueAtTime(hz,start);
  if(fm){
   const mod=c.createOscillator(),depth=c.createGain();
   mod.frequency.value=hz*(bass?2:chord?3:2);
   depth.gain.setValueAtTime(hz*(bass?2.9:chord?1.9:2.6)*motion,start);
   depth.gain.setTargetAtTime(hz*(bass?.24:.63),start+.005,bass?.056:.082);
   mod.connect(depth).connect(source.frequency);sources.push(mod);nodes.push(depth);
  }else source.setPeriodicWave(chipTable(c,n.duty||0));
  if(n.chip==='roll'){
   const ticks=Math.max(1,Math.round(n.duration*n.speed*(.68+.32*motion)));
   for(let i=1;i<ticks;i++)source.frequency.setValueAtTime(freq(n.pitches[i%n.pitches.length]),start+i*hold/ticks);
  }
  if(lead&&hold>.16)for(let i=0;.12+i/60<hold;i++)
   source.detune.setValueAtTime(Math.round(Math.sin(i*.6)*5)*3,start+.12+i/60);
 }
 filter.frequency.value=Math.min(c.sampleRate*.45,(bass?3200:chord?5800:9400)*(n.expression?.tone??1)*(chord?2**((knobs[0]-patch.knobs[0])/56):1));
 filter.Q.value=.54;pan.pan.value=chord?-.04:lead?.12:n.track==='arp'?.28:0;
 source.connect(filter).connect(env).connect(pan).connect(engine.input(n.track));
 const peak=n.velocity*amount,release=start+hold+.005*decay;
 env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(peak,start+.0016);
 env.gain.linearRampToValueAtTime(peak*(fm?.6:.88),start+hold);
 env.gain.linearRampToValueAtTime(0,release);
 retainVoice(engine,sources,nodes,env,start,release);return true;
}

// Sixteenth positions, gate (in sixteenths) and touch. Use the take's own
// groove in the opening bars, then answer with a style-specific comp.
function answerComp(kind,comp,bar,take,level){
 const response=bar%2;
 switch(kind){
  case 'house':return response?[[1,1.5,.91],[6,2,.74],[9,1.5,.96],[14,1.75,.84]]:comp;
  case 'deep':return response?[[2,5,.82],[10,4,.71]]:comp;
  case 'acid':return bar%4===0?[[2,1.5,.72],[11,1.4,.57]]:bar%4===3?[[14,1.6,.84]]:[];
  case 'techno':return response?[[3,1.25,.63],[11,1,.71]]:[[6,1.25,.72]];
  case 'dub':return response?(bar%4===3?[[10,1.8,.67]]:[]):[[take===1?2:6,2.5,.98]];
  case 'liquid':return response?[[3,9,.76]]:[[0,7,.89],[10,4,.69]];
  case 'jungle':return response?[[2,1.6,.89],[11,2,.65]]:[[6,1.7,.81]];
  case 'garage':return response?[[1,2.2,.89],[6,1.75,.66],[11,2.3,.97]]:[[0,3,.93],[7,2,.8],[14,1.6,.7]];
  case 'breaks':return response?[[3,2,.77],[10,1.75,.96]]:comp;
  case 'future':return level>0?response?[[1,5,.9],[7,2,.78],[10,5,.96]]:[[1,6,.94],[9,5,.83]]:comp;
  case 'jazz':return response?[[2,3.1,.85],[7,2.4,.62],[12,3,.92]]:[[0,3.4,.83],[6,2,.76],[10,4,.9]];
  case 'trip':return response?[[3,8,.66]]:[[0,12,.83]];
  case 'lofi':return response?[[2,6,.78],[11,3,.75]]:[[0,8,.9],[10,4,.58]];
  case 'industrial':return response?[[0,2.3,.98],[6,1.6,.8],[12,2.3,.92]]:comp;
  default:return comp;
 }
}
function shapeEnsemble(notes,kind,total){
 // Changes of register, attack, and articulation do more here than boosting
 // the full mix. Leave each individual player's fader downstream.
 let lastBass;
 for(const n of notes){
  const b=Math.floor(n.beat/4),phase=n.beat/total,beat=n.beat%4;
  const color=t=>n.timbre=(n.timbre??1)*t;
  if(n.track==='chords'){
   switch(kind){
    case 'house':color(.53+phase*1.32);break;
    case 'deep':n.velocity*=1.14;color(.88);break;
    case 'dub':color(b%4===0?1.28:.74);break;
    case 'trance':color(.68+phase*.84);break;
    case 'future':n.velocity*=1.18;color(beat<2?1.32:.9);break;
    case 'lofi':case 'trip':color(.8);break;
    case 'garage':n.velocity*=1.43;break;
    case 'jazz':n.velocity*=1.13;break;
    case 'hazy':case 'ambient':color(.72+.28*Math.sin(phase*Math.PI));break;
   }
  }
  if(n.track==='bass'){
   if(kind==='acid'){
    const accent=[0,1.5,2.75].includes(beat)||beat>=3.5;
    const tied=lastBass&&lastBass.pitch!==n.pitch&&n.beat-lastBass.beat<=.51&&(n.slide||accent);
    if(tied){
     lastBass.duration=n.beat-lastBass.beat;
     n.slideFrom=lastBass.pitch;
    }
    n.slide=!!tied;
    color(accent?1.62:.74+.33*phase);
    n.velocity=accent?.87:.55;
   }
   if(kind==='garage'||kind==='jazz')n.velocity*=.68;
   if(kind==='industrial'&&b%2)n.duration*=.64;
   if(kind==='trance')n.duration=Math.min(n.duration,.38);
   lastBass=n;
  }
  if(n.track==='lead'){
   if(kind==='ambient'||kind==='hazy'){n.velocity*=.75;color(.88)}
   if(['acid','techno','jungle','dub'].includes(kind))n.velocity*=.7;
   if(kind==='garage'||kind==='liquid'||kind==='jazz')n.velocity*=1.19;
  }
  if(n.hit){
   if(['jazz','lofi','garage','acid'].includes(kind))n.velocity*=n.hit==='kick'?.64:.77;
   if(kind==='acid'&&n.hit==='hat')n.velocity*=.62;
   if(kind==='jazz'&&n.hit==='hat')n.velocity*=.42;
   if(kind==='jungle'&&n.hit==='snare'&&beat%1!==0)n.velocity*=1.25;
  }
  if(n.track==='ride'&&kind==='jazz')n.velocity*=beat===1||beat===3?1.17:.84;
  if(n.track==='arp'&&kind==='trance'){
   n.duration*=.76;n.velocity*=1.22;
   color(.64+phase*1.14);
  }
  if(n.track==='arp'&&kind==='jungle')n.velocity*=.59;
  if(['strings','choir','air'].includes(n.track)&&['ambient','hazy','trip'].includes(kind)){
   n.velocity*=kind==='ambient'?1.24:1.16;
   if(kind==='ambient'&&n.pan>0&&n.pitch<74)n.pitch+=12;
  }
  n.velocity=Math.min(.96,n.velocity);
 }
}
