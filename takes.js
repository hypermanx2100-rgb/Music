// A take changes the ensemble and its playing approach. The phrase seed still
// chooses the notes, so these are starting palettes, not recorded arrangements.
const vaporTakes=[
 {name:'Cassette dusk',chord:'cassette',bass:'round',lead:'reed',kit:'soft',range:[70,80],
  parts:['chords','choir','bass','lead','drums','surface'],comp:[[0,3.7]],line:[.5,2.5],gate:1.1,space:1.08},
 {name:'Glass atrium',chord:'tines',bass:'upright',lead:'glass',kit:'brush',range:[64,72],
  parts:['chords','choir','bass','mallet','surface'],comp:[[.25,1.45],[2.5,1.35]],line:[1,3],gate:.65,space:1.2},
 {name:'Slow orbit',chord:'cloud',bass:'round',lead:'flute',kit:'soft',range:[64,74],
  parts:['chords','strings','choir','lead','surface'],comp:[[0,3.94]],line:[.5],gate:2.8,space:1.32},
 {name:'Velvet pulse',chord:'garageKeys',bass:'rubber',lead:'reed',kit:'deep',range:[76,84],
  parts:['chords','bass','lead','organ','drums','shaker','surface'],comp:[[.5,.65],[1.75,.7],[3,.65]],line:[.25,1.75,3],gate:.55,space:.85}
];
function takesFor(style,version=13){
 if(version>=19&&style==='chiptune')return [...genreTakes.chiptune,chipFinale];
 if(version>=14&&genreTakes[style])return genreTakes[style];
 if(style==='vaporwave')return vaporTakes;
 const original=grooves[style].parts.filter(t=>style!=='synthwave'||t!=='answer'),p=catalogProfiles[style];
 const colors=original.filter(t=>!['chords','bass','drums','lead','arp'].includes(t));
 const quiet=original.filter(t=>!['lead','arp',...colors.slice(1)].includes(t));
 // Preserve the genre's pulse and original instrument palette in other styles.
 return [
  {name:'Full ensemble',parts:original,space:1},
  {name:'Open space',parts:quiet.length>=3?quiet:original.filter(t=>t!=='drums'),space:1.28},
  {name:'Rhythm & color',parts:[...new Set(['bass','drums',...original.filter(t=>t!=='lead'),...(p?[p.pad]:[])])],space:.82}
 ];
}
function takeProfile(style,index,version=13){return takesFor(style,version)[index]||takesFor(style,version)[0]}
function makeTake(style,seed,previous=-1,version=13,options={}){
 if(version>=16){
  const take=performanceTake(style,seed,previous,options);
  if(version>=19&&style==='chiptune'){
   const choices=takesFor(style,version).map((_,i)=>i).filter(i=>i!==previous);
   take.index=choices[cycleHash(seed,16101)%choices.length];
   take.key=chipKey(take.key,take.index);
  }
  return take;
 }
 const choices=takesFor(style,version).map((_,i)=>i).filter(i=>i!==previous);
 const index=choices[cycleHash(seed,9101)%choices.length],profile=takeProfile(style,index,version);
 const major=keyList[genreCharacter[style].key][1];
 const keys=Object.keys(keyList).filter(k=>keyList[k][1]===major);
 const [lo,hi]=profile.range||grooves[style].range;
 return {index,seed,key:keys[cycleHash(seed,9102)%keys.length],bpm:lo+cycleHash(seed,9103)%(hi-lo+1)};
}
function takeMix(style,index,version=13,energy=1){
 const parts=version>=19?ensemble19(style,index,energy).parts:version>=17?ensemble17(style,index,energy).parts:version>=16?performanceProfile(style,index,energy).parts:takeProfile(style,index,version).parts;
 return Object.fromEntries(parts.map(t=>[t,true]));
}
function takePerformance(notes,{style,key,seed,bars,section,index,version=13,song}){
 if(version>=14&&genreTakes[style])return arrangeGenreTake({style,key,seed,bars,section,index,song});
 const profile=takeProfile(style,index),out=[];
 for(const n of notes){
  if(style==='vaporwave'&&['chords','lead','bass','drums'].includes(n.track))continue;
  out.push({...n});
 }
 if(style==='vaporwave'){
  const quiet=['Rest','Breakdown'].includes(section),total=bars*4;
  const motif=Array.from({length:6},(_,i)=>cycleHash(seed,9200+i)%4);
  const [root,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  const plan=harmonyFor(key,bars,seed,style,13);
  const add=(track,beat,pitch,duration,velocity,extra={})=>{
   const dynamic=section==='Build'?.58+.42*beat/total:quiet?.78:1;
   if(beat<total)out.push({track,beat,pitch,duration:Math.min(duration,total-beat),velocity:velocity*dynamic,...extra});
  };
  for(let bar=0;bar<bars;bar++){
   const at=bar*4,degree=plan[bar],bass=36+root+scale[degree];
   const harmony=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
   const tones=[...new Set(harmony.map(n=>n.pitch))].sort((a,b)=>a-b);
   if(!tones.length)continue;
   const comp=quiet?[[0,3.8]]:profile.comp;
   for(const [onset,gate] of comp)for(const [j,pitch] of tones.entries()){
    add('chords',at+onset+j*.022,pitch,Math.min(gate,4-onset-j*.022),.45-j*.025,
      profile.chord==='cassette'?{}:{chordVoice:profile.chord});
   }
   const bassRhythm=quiet?[0]:index===3?[0,1.5,2.75]:index===1?[0,2]:[0,2.75];
   for(const [j,beat] of bassRhythm.entries())add('bass',at+beat,bass+(j&&bar%2?7:0),Math.min(1.7,4-beat-.04),.66,{voice:profile.bass});
   if(!quiet&&(section!=='Build'||bar>=bars/2)&&(bar+cycleHash(seed,9211))%3!==2){
    const rhythm=profile.line.filter((_,i)=>i===0||cycleHash(seed,9213+bar+i)%4!==0);
    for(const [j,beat] of rhythm.entries()){
     const tone=tones[motif[(j+bar%2*2)%motif.length]%tones.length];
     const pitch=tone<65?tone+12:tone;
     add('lead',at+beat,pitch,Math.min(profile.gate,4-beat-.05),.57+(j%2)*.07,{voice:profile.lead});
    }
   }
   if(!quiet&&(section!=='Build'||bar>=Math.floor(bars/4))){
    const kicks=index===3?[0,1.75,3]:[0,cycleHash(seed,9220+bar)%2?2.75:2.5];
    for(const beat of kicks)add('drums',at+beat,36,.25,.75,{hit:'kick',kit:profile.kit,tone:'vaporwave'});
    add('drums',at+2,38,.22,.63,{hit:'snare',kit:profile.kit,tone:'vaporwave'});
    const hats=index===3?[.5,1,1.5,2.5,3,3.5]:[.5,1.5,2.5,3.5];
    for(const beat of hats)add('drums',at+beat+.025,42,.09,.25+cycleHash(seed,9230+bar*16+beat*2)%4*.035,{hit:'hat',kit:profile.kit,tone:'vaporwave'});
   }
  }
 }
 out.sort((a,b)=>a.beat-b.beat);
 if(notes.groove)out.groove={...notes.groove,windows:style==='vaporwave'?[]:notes.groove.windows};
 out.character=style;out.performanceSeed=seed;out.take=index;
 return out;
}
