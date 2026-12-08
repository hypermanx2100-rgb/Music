const styles = {
  synthwave: {name:'Synthwave', bpm:104, patch:0, bass:[0,.5,1,1.5,2,2.5,3,3.5], kicks:[0,2], snares:[1,3], hat:.5},
  vaporwave: {name:'Vaporwave', bpm:72, patch:1, bass:[0,2.75], kicks:[0,2.75], snares:[2], hat:1},
  liquid: {name:'Liquid D&B', bpm:172, patch:1, bass:[0,1.75,2.5], kicks:[0,1.75,2.5], snares:[1,3], hat:.5}
};
const instruments = {
  drums:{name:'Drums',sound:'Drum kit'}, bass:{name:'Bass',sound:'Sub bass'},
  chords:{name:'Chords',sound:'Active patch'}, lead:{name:'Lead',sound:'Glass lead'},
  sweep:{name:'Sweeping arp',sound:'Legato glide'},
  arp:{name:'Arp',sound:'Square pluck'}, bells:{name:'Bells',sound:'FM chimes'},
  tamb:{name:'Tambourine',sound:'Metal jingles'}, shaker:{name:'Shaker',sound:'Soft grains'},
  keys:{name:'Soft keys',sound:'Felt piano'}, air:{name:'Air pad',sound:'Stereo saws'},
  answer:{name:'Echo line',sound:'Triangle synth'}, swell:{name:'Swell',sound:'Noise wash'}
};
function defaultMix(style){
  const colors={
    synthwave:['sweep','tamb','air','answer'],
    vaporwave:['keys','air','shaker','bells'],
    liquid:['tamb','shaker','keys','swell']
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
function arrange(key,bars,seed,styleId,section='Hook',version=2){
  const tune=makeScore(key,bars,seed);
  if(styleId==='classic')return tune.map(n=>({...n,track:'chords'}));
  const style=styles[styleId],notes=[],contour=[];
  function add(track,beat,pitch,duration,velocity,hit){
    notes.push({track,beat,pitch,duration,velocity,hit});
  }
  for(let i=0;i<bars;i++){
    const base=4*i, bar=tune.filter(n=>n.beat>=base&&n.beat<base+4);
    const chord=bar.filter(n=>n.velocity<.6),melody=bar.filter(n=>n.velocity>=.6);
    // Carry one pitch contour across the phrase, including changes of harmony.
    const steps=styleId==='liquid'||section==='Breakdown'?2:4;
    for(let j=0;j<steps;j++){
      const phase=(i*steps+j)%(steps*2);
      const degree=phase<=steps?phase:steps*2-phase;
      const pitch=chord[degree%3].pitch+12+12*Math.floor(degree/3);
      contour.push({beat:base+4*j/steps,pitch});
    }
    for(const n of chord){
      const stabs=version>=2 && styleId==='liquid' && section!=='Breakdown';
      notes.push({...n,duration:stabs?.8:n.duration,track:'chords'});
    }
    for(const [j,n] of melody.entries()){
      if(styleId==='vaporwave'&&j%2)continue;
      if(section==='Breakdown'&&j>0)continue;
      if(version>=2 && styleId==='synthwave' && i%2===1 && n.beat>=base+2.5)continue;
      notes.push({...n,pitch:n.pitch+(section==='Bridge'? -5:0),track:'lead'});
    }
    const root=chord[0].pitch;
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
  contour.push({beat:bars*4,pitch:contour[0].pitch});
  notes.push({track:'sweep',beat:0,pitch:contour[0].pitch,duration:bars*4,velocity:.68,contour});
  return notes.sort((a,b)=>a.beat-b.beat);
}
