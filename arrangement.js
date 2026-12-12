const styles = {
  synthwave: {name:'Synthwave', bpm:104, patch:0, bass:[0,.5,1,1.5,2,2.5,3,3.5], kicks:[0,2], snares:[1,3], hat:.5},
  vaporwave: {name:'Vaporwave', bpm:75, patch:1, bass:[0,2.75], kicks:[0,2.75], snares:[2], hat:1},
  house: {name:'French house', bpm:122, patch:1, bass:[0,.75,1.5,2.5,3.25], kicks:[0,1,2,3], snares:[1,3], hat:.5},
  liquid: {name:'Liquid D&B', bpm:172, patch:1, bass:[0,1.75,2.5], kicks:[0,1.75,2.5], snares:[1,3], hat:.5},
  ...Object.fromEntries(Object.entries(catalogProfiles).map(([id,p])=>[id,{name:p.name,patch:p.patch}]))
};
const instruments = {
  accent:{name:'Phrase accents',sound:'Bend & vibrato'}, clav:{name:'Clav',sound:'Muted strings'},
  organ:{name:'Organ',sound:'Drawbars'}, mallet:{name:'Mallets',sound:'Resonant bars'}, rim:{name:'Rim clicks',sound:'Wood & shell'},
  drums:{name:'Drums',sound:'Drum kit'}, bass:{name:'Bass',sound:'Sub bass'},
  chords:{name:'Chords',sound:'Active patch'}, lead:{name:'Lead',sound:'Glass lead'},
  arp:{name:'Arp',sound:'Square pluck'}, bells:{name:'Bells',sound:'FM chimes'},
  tamb:{name:'Tambourine',sound:'Metal jingles'}, shaker:{name:'Shaker',sound:'Soft grains'},
  keys:{name:'Soft keys',sound:'Felt piano'}, air:{name:'Air pad',sound:'Stereo saws'},
  answer:{name:'Echo line',sound:'Triangle synth'}, swell:{name:'Swell',sound:'Noise wash'},
  choir:{name:'Choir pad',sound:'Held vowel chords',style:'vaporwave'},
  strings:{name:'Bowed strings',sound:'Soft string swells',style:'vaporwave'},
  surface:{name:'Record surface',sound:'Vinyl air & ticks',style:'vaporwave'},
  guitar:{name:'Nylon guitar',sound:'Fingerpicked strings',catalog:true},harp:{name:'Harp',sound:'Harp pluck',catalog:true},
  conga:{name:'Congas',sound:'Hand drums',catalog:true},ride:{name:'Ride',sound:'Ride cymbal',catalog:true}
};
const grooves={
  synthwave:{range:[92,116],parts:['bass','arp','chords','drums','lead','air','answer','accent']},
  vaporwave:{range:[64,84],parts:['chords','air','bass','drums','shaker','lead','bells','accent']},
  house:{range:[116,128],parts:['drums','bass','clav','chords','organ','tamb','shaker','rim']},
  liquid:{range:[164,176],parts:['drums','bass','keys','chords','shaker','air','rim','swell']},
  ...Object.fromEntries(Object.entries(catalogProfiles).map(([id,p])=>[id,{range:p.range,parts:p.parts}]))
};
function startingTempo(style,seed){
  const [lo,hi]=grooves[style].range;
  return lo+cycleHash(seed,312)%(hi-lo+1);
}
function sectionTempo(style,part,home,current){
  const [lo,hi]=grooves[style].range;
  const shift={Rest:-4,Breakdown:-3,Bridge:-1,Hook:1,Build:3}[part]||0;
  const target=Math.max(Math.min(lo,home),Math.min(Math.max(hi,home),home+shift));
  return current+Math.max(-2,Math.min(2,target-current));
}
function restoreMix(saved){
  if(!saved)return {chords:true};
  const {sweep,...mix}=saved;
  if(sweep!==undefined)mix.arp=Boolean(sweep||mix.arp);
  return mix;
}
function defaultMix(style,version=6){
  if(style==='vaporwave'&&version>=8)
    return Object.fromEntries([...grooves.vaporwave.parts,'choir','strings','surface'].map(part=>[part,true]));
  if(version>=6)return Object.fromEntries(grooves[style].parts.map(part=>[part,true]));
  const colors={
    synthwave:['arp','tamb','air','answer','accent','organ','clav'],
    vaporwave:['keys','air','shaker','bells','accent','mallet','organ'],
    liquid:['tamb','shaker','keys','swell','accent','mallet','rim'],
    house:['clav','organ','tamb','shaker','accent','rim','air']
  };
  return Object.fromEntries(['drums','bass','chords','lead',...colors[style]].map(track=>[track,true]));
}

// Place each color against the chord and the four-bar phrase, leaving rests for the hook.
function layerBar(add, {style,section,bar,bars,seed,chord,version}){
  const at=bar*4, phase=bar%4, ending=phase===3 || bar===bars-1;
  const sparse=section==='Breakdown', bridge=section==='Bridge';
  const pick=(seed>>>((bar%4)*4))&3;
  const pitch=index=>chord[index%3].pitch;
  const note=(track,offset,key,length,velocity)=>add(track,at+offset,key,Math.min(length,4-offset),velocity);
  // A common tone or close inversion carries across chord changes above the bass.
  const inner=chord.map(n=>n.pitch).map(n=>n<60?n+12:n).sort((a,b)=>a-b);
  if(sparse || phase%2===0 || style==='vaporwave'){
    note('air',0,inner[0],3.95,.50);
    note('air',.08,inner[2]+12,3.85,.29);
  }
  if(style==='vaporwave'||sparse||phase%2===1){
    const offset=sparse?0:style==='liquid'?1.5:.5;
    for(let v=0;v<3;v++)note('keys',offset+v*.045,inner[v],3.7-offset-v*.045,.61-v*.07);
  }
  if(!sparse){
    const backbeat=style==='liquid'?[.75,1.5,3.5]:style==='synthwave'?[1,3]:[2.04];
    for(const b of backbeat)note('tamb',b,54,.18,b>=3?.82:.62);
    if(ending)note('tamb',3.77,54,.12,.42);
  }
  const spacing=style==='liquid'?.5:1;
  for(let b=0;b<4;b+=spacing){
    if(sparse&&b%2!==0)continue;
    const offset=b+(style==='vaporwave'?.56:.25);
    note('shaker',offset,70,.12,b%1===0?.56:.34);
  }
  // Answer on the tail of alternate bars, moving up in the bridge.
  if(phase%2===1||bridge){
    note('answer',2.5,pitch(pick)+12,.55,.62);
    if(!sparse)note('answer',3.25,pitch(pick+1)+(bridge?24:12),.64,.50);
  }
  if(ending)note('swell',sparse?1:2,72,sparse?2.95:1.95,.72);
  if(version===1)return;
  const pattern=pick%2?[0,2,1,2]:[0,1,2,1];
  const step=style==='vaporwave'?1:style==='liquid'?.5:.25;
  for(let j=0;j<4/step;j++){
    if((sparse&&j%4!==0)||(style==='synthwave'&&phase%2===0&&j%2===1))continue;
    const degree=pattern[(bridge?3-j%4:j%4)];
    note('arp',j*step,pitch(degree)+12,step*.60,j%4===0?.56:.38);
  }
}
// Degree weights are relative to the selected key. Holds, common tones and
// cadences then adjust the odds according to where we are in the phrase.
const harmonyStyles = {
  synthwave:{major:[6,2,2,5,6,7,0],minor:[7,0,5,4,3,7,6],hold:.14,common:1.6,fifth:1.4},
  vaporwave:{major:[5,6,5,7,2,5,0],minor:[6,0,7,6,5,7,3],hold:1.3,common:2.8,fifth:.95},
  house:{major:[7,6,2,6,4,4,0],minor:[8,0,4,7,4,3,6],hold:1.65,common:.9,fifth:2.2},
  liquid:{major:[4,5,4,6,3,7,0],minor:[7,0,5,6,5,7,3],hold:.45,common:1.8,fifth:1.7}
};
function harmonyFor(key,bars,seed,style,version=5){
  if(catalogProfiles[style])return catalogProgression(catalogProfiles[style],bars,seed);
  const profile=harmonyStyles[style],major=keyList[key][1];
  const home=0,relative=major?5:2,weights=major?profile.major:profile.minor;
  const openings=style==='vaporwave'?[home,relative,3,relative]:style==='house'?[home,home,3,relative]:[home,home,relative,5];
  const plan=[version>=6?openings[cycleHash(seed,415)%openings.length]:home];
  for(let bar=1;bar<bars;bar++){
    // Reprise the opening of a longer phrase, then give it another ending.
    if(bar>=8&&bar%8<2){plan.push(plan[bar%8]);continue}
    const previous=plan[bar-1];
    const odds=weights.map((weight,degree)=>{
      const step=(degree-previous+7)%7;
      if(step===0)weight*=plan[bar-2]===previous?0:profile.hold;
      if(step===2||step===5)weight*=profile.common;
      if(step===3)weight*=profile.fifth;
      if(bar%4===3 && (degree===4||degree===(major?3:6)))weight*=2.5;
      if(bar%4===0 && (degree===home||degree===relative))weight*=3;
      return weight;
    });
    let roll=cycleHash(seed,900+bar)/4294967296*odds.reduce((sum,weight)=>sum+weight,0);
    plan.push(odds.findIndex(weight=>(roll-=weight)<0));
  }
  return plan;
}
function chordName(key,degree,style,harmony=catalogProfiles[style]?.harmony){
  const [root,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  const notes=key==='D minor'||key==='F major'?['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']:['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
  const interval=n=>(scale[(degree+n)%7]-scale[degree]+12)%12;
  const name=notes[(root+scale[degree])%12];
  const quality=interval(4)===6?'dim':interval(2)===3?'m':'';
  if(['warm','soul','jazz'].includes(harmony)){
    if(quality==='dim')return name+'m7♭5';
    return name+(interval(6)===11?'maj7':quality+'7');
  }
  if(style!=='vaporwave')return name+quality;
  const seventh=interval(6)===11?'maj':quality;
  return name+seventh+(interval(1)===1?'7(♭9)':'9');
}
function arrange(key,bars,seed,styleId,section='Hook',version=2,song=null,options={}){
  if(version>=17&&styleId!=='classic')return orchestrateSong({style:styleId,key,bars,seed,section,song,...options,version});
  if(version>=16&&styleId!=='classic')return composePerformance({style:styleId,key,bars,seed,section,song,take:options.take??0,...options});
  if(version>=15&&styleId!=='classic'){
    const source=arrange(key,bars,seed,styleId,section,14,song,options);
    return structuredScore(source,{style:styleId,key,bars,seed,section,song,take:options.take??0});
  }
  const finish=notes=>{
    let voiced=version>=11?stylePerformance(notes,styleId,seed,section):notes;
    if(version>=13)voiced=takePerformance(voiced,{style:styleId,key,seed,bars,section,index:options.take??0,version,song});
    return version>=12?evolvingPerformance(voiced,{style:styleId,key,seed,section,song,...options}):voiced;
  };
  if(version>=14&&genreTakes[styleId]){
    const notes=arrangeGenreTake({style:styleId,key,seed,bars,section,index:options.take??0,song});
    return evolvingPerformance(notes,{style:styleId,key,seed,section,song,...options});
  }
  if(catalogProfiles[styleId]){
    const notes=arrangeCatalog(key,bars,seed,styleId,section,song);
    if(version>=10)notes.performanceSeed=seed;
    return finish(notes);
  }
  const plan=version>=5 && styleId!=='classic'?harmonyFor(key,bars,seed,styleId,version):null;
  const tune=makeScore(key,bars,seed,plan);
  if(styleId==='classic')return tune.map(n=>({...n,track:'chords'}));
  const style=styles[styleId],notes=[];
  function add(track,beat,pitch,duration,velocity,hit){
    notes.push({track,beat,pitch,duration,velocity,hit});
  }
  for(let i=0;i<bars;i++){
    const base=4*i, bar=tune.filter(n=>n.beat>=base&&n.beat<base+4);
    const chord=bar.filter(n=>n.velocity<.6),melody=bar.filter(n=>n.velocity>=.6);
    for(const n of chord){
      const stabs=version>=2 && styleId==='liquid' && section!=='Breakdown';
      if(styleId==='house'){
        for(const offset of [.5,1.75,2.5])notes.push({...n,beat:n.beat+offset,duration:.28,track:'chords'});
      }else notes.push({...n,duration:stabs?.8:n.duration,track:'chords'});
    }
    for(const [j,n] of melody.entries()){
      if(styleId==='vaporwave'&&j%2)continue;
      if(section==='Breakdown'&&j>0)continue;
      if(version>=2 && styleId==='synthwave' && i%2===1 && n.beat>=base+2.5)continue;
      notes.push({...n,pitch:n.pitch+(section==='Bridge'? -5:0),track:'lead'});
    }
    const root=chord[0].pitch;
    if(version>=3){
      for(const b of (styleId==='house'?[.5,1.75,2.5,3.5]:[.75,2.5]))
        add('clav',base+b,chord[(i+Math.floor(b))%3].pitch,.18,.58);
      for(const n of chord.slice(1))add('organ',base+(styleId==='house'?.5:0),n.pitch,styleId==='house'?.6:3.5,.40);
      for(const b of (styleId==='liquid'?[.75,2.75]:[1.5,3]))add('rim',base+b,69,.12,.55);
      if(i%2===0)for(const b of [1,2.5])add('mallet',base+b,chord[(i+Math.floor(b))%3].pitch+12,.8,.56);
    }
    const bassSteps=section==='Breakdown'?[0]:style.bass;
    bassSteps.forEach((offset,j)=>add('bass',base+offset,root-12+(j%4===3&&styleId==='synthwave'?12:0),
      styleId==='synthwave'?.39:Math.min(1.55,(bassSteps[j+1]??4)-offset-.05),.79));
    if(section!=='Breakdown'){
      for(const b of style.kicks)add('drums',base+b,36,.3,.93,'kick');
      for(const b of style.snares)add('drums',base+b,38,.23,.83,'snare');
      if(styleId==='liquid'&&i%2)add('drums',base+3.75,38,.12,.32,'snare');
    }
    for(let b=0;b<4;b+=style.hat){
      const swing=styleId==='vaporwave'&&b%2?.07:0;
      add('drums',base+b+swing,42,.12,b%1===0?.48:.31,'hat');
    }
    const arpStep=styleId==='vaporwave'?1:.5;
    layerBar(add,{style:styleId,section,bar:i,bars,seed,chord,version});
    if(version===1)for(let b=0,j=0;b<4;b+=arpStep,j++)add('arp',base+b,chord[j%3].pitch+12,.27,.52);
    for(const b of [0,2.5])add('bells',base+b,chord[(i+Math.floor(b))%3].pitch+24,.75,.4);
  }
  let voiced=styleId==='vaporwave' && version>=4 ? vaporPhrase(notes,key,bars,seed,section,version) : notes;
  const ambient=styleId==='vaporwave'&&version>=8;
  const harmony=ambient?voiced.filter(n=>n.track==='chords'):null;
  if(version>=6)voiced=styleGroove(voiced,styleId,seed,section,bars);
  if(version>=3)voiced=orchestrate(voiced,{key,bars,seed,styleId,section,song,version});
  if(ambient)voiced=vaporRoomParts(voiced,harmony,bars,seed,section,song);
  voiced.sort((a,b)=>a.beat-b.beat);
  if(version>=7 && (styleId==='synthwave'||styleId==='vaporwave')){
    const windows=['Hook','Bridge'].includes(section)?answerPlan(voiced,styleId,seed,bars*4):[];
    if(windows.length)voiced=voiceFeature(voiced,windows,styleId);
    voiced.groove={style:styleId,seed,windows};
    if(ambient)voiced.groove.hall=true;
  }
  if(version>=10)voiced.performanceSeed=seed;
  return finish(voiced);
}

// Keep three singers in a middle register. Reuse the exact pitch of a shared
// chord tone when possible, then minimize the distance the other voices move.
function choirVoicing(chord,previous){
  const classes=new Set(chord.map(n=>n.pitch%12)),pitches=[];
  for(let p=52;p<=74;p++)if(classes.has(p%12))pitches.push(p);
  const center=[55,62,69];
  let best,cost=Infinity;
  for(const low of pitches)for(const mid of pitches)for(const high of pitches){
    if(mid-low<3||high-mid<3||high-low>18)continue;
    const triad=[low,mid,high];
    if(new Set(triad.map(p=>p%12)).size!==3)continue;
    const distance=triad.reduce((sum,p,i)=>sum+.28*Math.abs(p-center[i])+
      (previous?Math.abs(p-previous[i])-(previous.includes(p)?7:0):0),0);
    if(distance<cost){cost=distance;best=triad}
  }
  return best;
}

function vaporRoomParts(notes,harmony,bars,seed,section,song){
  const stage=song?.stage||0;
  const pocket=bar=>cycleHash(seed,2139+Math.floor(bar/4)*13+stage)%4;
  const phrase=notes.filter(n=>{
    const bar=Math.floor(n.beat/4),place=bar%4,open=pocket(bar);
    if(n.track==='air')return place===(open+2)%4;
    if(place!==open)return true;
    if(n.track==='shaker'||n.hit==='hat')return false;
    return n.track!=='bass'||n.beat%4===0;
  });
  let previous,held=new Map(),answer;
  for(let bar=0;bar<bars;bar++){
    const beat=bar*4,chord=harmony.filter(n=>Math.floor(n.beat/4)===bar);
    const pitches=choirVoicing(chord,previous),next=new Map();
    for(const [i,pitch] of pitches.entries()){
      let note=held.get(pitch);
      if(note)note.duration+=4;
      else{
        note={track:'choir',beat,pitch,duration:4,velocity:[.61,.53,.46][i]};
        phrase.push(note);
      }
      next.set(pitch,note);
    }
    held=next;previous=pitches;
    // Choose one bow stroke per pair of bars. A seeded preference breaks ties
    // where both bars offer space. Leave the rest section to the choir.
    if(section!=='Rest'){
      const lead=phrase.filter(n=>n.track==='lead'&&n.beat>=beat&&n.beat<beat+4)
        .sort((a,b)=>a.beat-b.beat);
      const preference=bar%2===cycleHash(seed,3171+Math.floor(bar/2))%2?.35:0;
      let pos=beat+.12;
      for(const entry of [...lead,{beat:beat+3.96,duration:0}]){
        const length=entry.beat-pos;
        if(length>1.05&&(!answer||length+preference>answer.weight)){
          answer={weight:length+preference,note:{track:'strings',beat:pos,duration:Math.min(2.95,length),
            pitch:pitches[2]+(pitches[2]<65?12:0),velocity:.58}};
        }
        pos=Math.max(pos,entry.beat+entry.duration+.12);
      }
      if(bar%2===1||bar===bars-1){
        if(answer)phrase.push(answer.note);
        answer=null;
      }
    }
  }
  phrase.push({track:'surface',beat:0,pitch:60,duration:bars*4,velocity:.68,
    offset:cycleHash(seed,3119)/4294967296});
  return phrase;
}

function styleGroove(notes,style,seed,section,bars){
  const variation=cycleHash(seed,516)%3;
  const result=[];
  const leadPhrases=new Set();
  for(const n of notes){
    const beat=n.beat%4,bar=Math.floor(n.beat/4);
    if(style==='vaporwave'){
      if(n.track==='shaker' && (Math.round(beat*4)+variation)%4===3)continue;
      if(n.track==='lead'&&bar%4===variation)continue;
      if(n.track==='bells'&&bar%4!==variation)continue;
    }
    if(style==='synthwave'&&n.track==='bass'){
      const octave=Math.floor(beat*2)%4===(variation+1)%4;
      result.push({...n,tone:style,pitch:n.pitch%12+36+(octave?12:0),velocity:beat%1===0?.86:.64});continue;
    }
    if(style==='synthwave'&&n.track==='lead'){
      const halfBar=Math.floor(n.beat/2);
      if(leadPhrases.has(halfBar))continue;
      leadPhrases.add(halfBar);
      result.push({...n,tone:style,duration:Math.min(4-beat,beat<2?1.35:.84)});continue;
    }
    if(style==='house'&&n.track==='chords'){
      const longChop=Math.floor(beat)===((bar+variation)%3);
      result.push({...n,tone:style,duration:longChop?.44:.18});continue;
    }
    if(style==='house'&&n.track==='bass'){
      result.push({...n,tone:style,pitch:n.pitch%12+36+(beat===3.25?12:0),duration:Math.min(n.duration,.43)});continue;
    }
    if(style==='house'&&n.track==='drums'&&n.hit==='hat'&&beat%1===0)continue;
    if(style==='house'&&n.track==='clav'&&beat===3.5&&bar%2===variation%2)continue;
    if(style==='liquid'){
      if(n.hit==='kick'&&beat===1.75&&bar%2===variation%2)continue;
      if(n.track==='bass'){
        if(beat===1.75)continue;
        result.push({...n,tone:style,pitch:30+(n.pitch-30+120)%12,duration:beat===0?2.30:1.35});continue;
      }
    }
    result.push(n.track==='drums'?{...n,tone:style}:n);
  }
  if(style==='liquid'&&section!=='Breakdown'){
    for(let bar=0;bar<bars;bar++){
      const base=bar*4,ghost=[.75,2.75,3.25][(bar+variation)%3];
      result.push({track:'drums',tone:style,hit:'snare',pitch:38,beat:base+ghost,duration:.10,velocity:.25});
      for(const step of [.75,2.25,3.75])result.push({track:'drums',tone:style,hit:'hat',pitch:42,beat:base+step,duration:.07,velocity:.28});
    }
  }
  return result;
}

// Try each inversion in the electric piano's register. Keep the voices
// in order and choose the smallest total move from the preceding chord.
function nearestVoicing(tones,previous){
  if(!previous)return tones;
  let best=tones,bestDistance=Infinity;
  for(let inversion=0;inversion<tones.length;inversion++){
    const offsets=tones.slice(inversion).concat(tones.slice(0,inversion).map(pitch=>pitch+12));
    for(let low=48+(offsets[0]%12);low+offsets.at(-1)-offsets[0]<=84;low+=12){
      const pitches=offsets.map(pitch=>low+pitch-offsets[0]);
      const distance=pitches.reduce((sum,pitch,i)=>sum+Math.abs(pitch-previous[i]),0);
      if(distance<bestDistance){best=pitches;bestDistance=distance}
    }
  }
  return best;
}
// A slow harmonic bed, a foreground phrase, and a quieter sixteenth-note pulse.
function vaporPhrase(notes,key,bars,seed,section,version){
  const [tonic,major]=keyList[key];
  const scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
  const replaced=new Set(['chords','lead','bass','shaker']);
  const phrase=notes.filter(n=>!replaced.has(n.track));
  const highLine=cycleHash(seed,881)%3;
  let previous;
  for(let bar=0;bar<bars;bar++){
    const base=bar*4;
    const triad=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
    const root=triad[0].pitch,degree=scale.indexOf((root-tonic+120)%12);
    const tone=step=>root+scale[(degree+step)%7]-scale[degree]+12*Math.floor((degree+step)/7);
    const add=(track,beat,pitch,duration,velocity)=>phrase.push({track,beat:base+beat,pitch,duration,velocity});
    // Open the voicing above a separately articulated bass root.
    const tones=[2,4,6,8].map(tone);
    const voicing=version>=5?nearestVoicing(tones,previous):tones;
    voicing.forEach((pitch,j)=>add('chords',.018*j,pitch,3.70-j*.04,.55-j*.035));
    previous=voicing;
    const bass=root>=54?root-24:root-12;
    add('bass',0,bass,section==='Breakdown'?3.4:1.52,.70);
    if(section!=='Breakdown'){
      add('bass',1.75,bass,.62,.54);
      add('bass',2.75,bass+(bar%2===1?7:0),.93,.64);
    }
    // A sustained call leaves space for a higher, shorter answer on the next bar.
    if(bar%2===0){
      add('lead',.5,tone(7+highLine),1.35,.68);
      add('lead',2.25,tone(6+highLine),1.35,.59);
    }else if(section!=='Breakdown'){
      add('lead',1.25,tone(4+highLine),.55,.54);
      add('lead',2,tone(6+highLine),bar%4===3?1.7:.98,.66);
    }
    const stride=section==='Breakdown'?2:1;
    for(let j=0;j<16;j+=stride){
      if(j%4===3 && (bar+j)%3===0)continue;
      const late=j%2?.012:0;
      add('shaker',j/4+late,70,.1,[.56,.24,.43,.28][j%4]);
    }
  }
  return phrase;
}

// Each cycle keeps one melodic seed. Section order, orchestration, and the next
// cycle's seed are derived separately so a returning hook retains its melody.
function cycleHash(seed,salt){
  let x=Math.imul(seed^salt,0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return (x^(x>>>16))>>>0;
}
function cycleForm(seed,version=5,style='synthwave',energy=1){
  if(version>=17)return songForm(style,seed,energy);
  if(version>=16)return performanceForm(style,seed,energy);
  if(version>=15)return structuredForm(style,seed);
  const pick=cycleHash(seed,19);
  if(version>=6)return ['Hook',...(pick&1?['Build','Hook']:[]),
    pick&4?'Bridge':'Breakdown',...(pick&8?['Build']:[]),'Hook','Rest'];
  return ['Intro',...(pick&1?['Build']:[]),'Hook',...(pick&2?['Hook']:[]),
    pick&4?'Bridge':'Breakdown',...(pick&8?['Build']:[]),'Hook','Rest'];
}
function advanceSong(seed,song,style,version=5,energy=1){
  const stage=song.stage+1,form=cycleForm(seed,version,style,song.energy??energy);
  if(stage<form.length)return {seed,song:{...song,stage},section:form[stage]};
  return {seed:cycleHash(seed,613),section:version>=6?'Hook':'Intro',song:{stage:0,carry:songTone(seed),voice:cycleVoice(style,seed),lastBuild:buildMethod(seed,song)}};
}
function songTone(seed){return cycleHash(seed,43)}
const anchors={synthwave:['organ','answer','chords'],vaporwave:['keys','bells','organ'],house:['clav','organ','chords'],liquid:['mallet','keys','chords']};
function cycleVoice(style,seed){const profile=catalogProfiles[style];return (profile?[profile.pad,...profile.colors]:anchors[style])[cycleHash(seed,31)%3]}
function buildMethod(seed,song){
  const method=cycleHash(seed,47)%3;
  return method===song?.lastBuild?(method+1)%3:method;
}
function orchestrate(notes,{key,bars,seed,styleId,section,song,version}){
  const total=bars*4,stage=song?.stage||0,choice=cycleHash(seed,stage+101);
  const anchor=version>=6?({synthwave:'chords',vaporwave:'chords',house:'clav',liquid:'keys'})[styleId]:section==='Intro'&&song?.voice?song.voice:cycleVoice(styleId,seed),strong=new Set(['drums','bass','lead','arp','tamb','rim']);
  const entrance=['chords',styleId==='house'?'organ':'air',styleId==='liquid'?'shaker':'bass'][choice%3];
  const opening=section==='Intro',resting=section==='Rest',building=section==='Build';
  const method=buildMethod(seed,song);
  const restPoint=.42+(choice%4)*.07;
  const result=notes.filter(n=>{
    const progress=n.beat/total;
    if(opening){
      if(version>=4&&styleId==='vaporwave'&&(n.track==='bass'||n.hit==='kick'))return progress>=.75;
      if(n.track===anchor)return progress>=.18;
      if(n.track===entrance)return progress>=.16;
      if(strong.has(n.track))return progress>=.55+(choice%3)*.1 && n.track!=='lead';
      return progress>=.34;
    }
    if(resting)return progress<restPoint && n.track!=='arp' && (!strong.has(n.track)||progress<.24);
    if(building){
      if(n.track===anchor)return true;
      if(method===1 && n.track==='drums')return progress<.45||progress>.85;
      if(method===2 && ['lead','bass'].includes(n.track))return progress>.77;
      return progress>=(strong.has(n.track)?.30:0) && (n.track!=='lead'||progress>.7);
    }
    if(section==='Breakdown')return !['rim','clav','lead','arp'].includes(n.track);
    if(section==='Bridge')return !['organ','tamb'].includes(n.track);
    if(section==='Hook' && stage>1 && progress<.34){
      // Rotate the supporting color on a return while the lead keeps its hook.
      const restingColor=['organ','answer','arp','shaker','rim'][choice%5];
      if(n.track===restingColor)return false;
    }
    return true;
  });
  if(building)for(let i=0;i<result.length;i++){
    const n=result[i],lift=n.beat/total;
    result[i]={...n,velocity:n.velocity*(.66+.34*lift)};
  }
  if(opening||resting){
    const motif=opening?(song?.carry??songTone(seed)):songTone(seed);
    const index=motif%3, reply=(index+1+(motif>>>8)%2)%3;
    const delay=[.75,1,1.5,1.75,2.25][(motif>>>12)%5];
    const [root,major]=keyList[key];
    const octave=(motif>>>15)%3===0?12:0;
    const tones=[60+root,60+root+(major?4:3),67+root].map(pitch=>pitch+octave);
    const beat=opening?0:total-4;
    for(const [offset,degree] of [[0,index],[delay,reply]]){
      result.push({track:anchor,beat:beat+offset,pitch:tones[degree],velocity:.57,duration:offset?3.95-delay:delay*.9});
    }
    // Keep a pulse or a sustained harmony underneath the final thinning-out.
    if(resting)for(let beat=Math.ceil(total*restPoint);beat<total-4;beat+=2)
      result.push({track:anchor,beat,pitch:tones[index],velocity:.38,duration:1.96});
  }
  // One accent per eligible phrase. Stages between gestures give a bend space.
  const gesture=opening?(choice%3!==0):building?(stage>1&&choice%3===0):section==='Hook'&&(stage%2===0)&&(choice%3!==1);
  if(gesture){
    const beat=opening?0:total-(styleId==='house'?1:3);
    const harmony=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===Math.floor(beat/4));
    const voices=styleId==='synthwave'&&opening?harmony:harmony.slice(-1);
    for(const n of voices)result.push({track:'accent',beat,pitch:n.pitch+12,
      duration:opening?Math.min(6,total):total-beat-.05,velocity:voices.length>1?.42:.65,
      bend:styleId==='house'?65:choice%2===0?-200:100,flutter:styleId==='house'?2:1});
  }
  return result;
}

// Choose one answer in a two-bar phrase only if the melody leaves a usable rest.
// The selected groove and the register of its upper voices supply the pitches.
function answerPlan(notes, style, seed, total) {
  const vapor=style==='vaporwave';
  const lead=notes.filter(n=>n.track==='lead');
  const candidates=[];
  for(let base=0;base<total;base+=4){
    const end=base+4;
    if(!notes.some(n=>n.track===(vapor?'chords':'arp') && n.beat>=base && n.beat<end))continue;
    const active=lead.filter(n=>n.beat<end && n.beat+n.duration>base);
    let pos=base;
    const gaps=[];
    for(const n of active){
      if(n.beat>pos)gaps.push([pos,n.beat]);
      pos=Math.max(pos,n.beat+n.duration);
    }
    if(pos<end)gaps.push([pos,end]);
    for(const [l,r] of gaps){
      const latest=r-.07;
      const start=Math.ceil((l+(l===base?0:.10))*4)/4;
      const free=latest-start;
      if(vapor){
        // Let the chord land first. Give its upper notes a generous lead-free interval.
        if(free<1.55)continue;
        const s=Math.max(start,base+.75);
        if(latest-s<1.55)continue;
        candidates.push({bar:base/4,start:s,end:r,pocket:base,score:r-s});
      }else{
        if(l<=base || free<.9)continue;
        candidates.push({bar:base/4,start,end:r,pocket:Math.max(base,start-.5),
          score:free+(r===end?.50:0)});
      }
    }
  }
  const chosen=[];
  for(let pair=0;pair<total/8;pair++){
    const group=candidates.filter(w=>Math.floor(w.bar/2)===pair);
    group.sort((a,b)=>Math.round((b.score-a.score)*1000)||(b.bar-a.bar));
    const w=group.find(w=>!chosen.length||w.start-chosen.at(-1).start>=5.5);
    if(w)chosen.push(w);
  }
  // Leave space for a plain two-bar phrase in a densely patterned hook.
  if(chosen.length>=4)chosen.splice(1+cycleHash(seed,240)%2,1);
  return chosen;
}

function voiceFeature(notes, windows, genre) {
  const vapor=genre==='vaporwave',result=[];
  const skip=new Set(),substitute=new Map(),extras=[];
  for(const w of windows){
    const base=4*w.bar;
    const chord=notes.filter(n=>n.track==='chords' && n.beat>=base && n.beat<base+1)
      .sort((a,b)=>a.pitch-b.pitch);
    if(chord.length<3)continue;
    if(vapor){
      const a=chord.at(-2),b=chord.at(-1);
      // The upper voicing gets played as a reply; the lower notes keep the harmony.
      for(const n of [a,b])substitute.set(n,{...n,duration:Math.min(n.duration,Math.max(.26,w.start-n.beat-.30))});
      const first=w.start+.25;
      const second=first+.75;
      extras.push({...a,beat:first,duration:.48,color:'tine'},
                  {...b,beat:second,duration:Math.min(1.24,w.end-second-.08),color:'tine'});
      if(w.end-w.start>2.8){
        extras.push({...a,beat:w.end-.65,duration:.42,color:'tine',velocity:a.velocity*.85});
      }
    }else{
      // Reuse the pluck's register; a rest and unequal note lengths define its rhythm.
      for(const n of notes){
        if(n.track==='arp'&&n.beat>=w.pocket&&n.beat<w.end)skip.add(n);
        if(n.track==='answer'&&n.beat<w.end&&n.beat+n.duration>w.start)skip.add(n);
      }
      const length=w.end-w.start,long=length>=1.55;
      const pattern=long?[[0,0,.32],[.5,2,.18],[1.25,1,.39]]:[[0,0,.16],[.25,2,.15],[.625,1,.25]];
      for(const [offset,degree,hold] of pattern){
        if(w.start+offset>=w.end-.08)continue;
        const n=chord[degree%chord.length];
        extras.push({track:'arp',pitch:n.pitch+12,beat:w.start+offset,
                    duration:Math.min(hold,length-offset-.025),velocity:degree===2?.50:.46,color:'pluck'});
      }
    }
  }
  for(const n of notes)if(!skip.has(n))result.push(substitute.get(n)||n);
  return result.concat(extras).sort((a,b)=>a.beat-b.beat);
}
