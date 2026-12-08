const styles = {
  synthwave: {name:'Synthwave', bpm:104, patch:0, bass:[0,.5,1,1.5,2,2.5,3,3.5], kicks:[0,2], snares:[1,3], hat:.5},
  vaporwave: {name:'Vaporwave', bpm:72, patch:1, bass:[0,2.75], kicks:[0,2.75], snares:[2], hat:1},
  liquid: {name:'Liquid D&B', bpm:172, patch:1, bass:[0,1.75,2.5], kicks:[0,1.75,2.5], snares:[1,3], hat:.5}
};
const instruments = {
  drums:{name:'Drums',sound:'Drum kit'}, bass:{name:'Bass',sound:'Sub bass'},
  chords:{name:'Chords',sound:'Active patch'}, lead:{name:'Lead',sound:'Glass lead'},
  arp:{name:'Arp',sound:'Pulse pluck'}, bells:{name:'Bells',sound:'FM chimes'}
};
function arrange(key,bars,seed,styleId,section='Hook'){
  const tune=makeScore(key,bars,seed);
  if(styleId==='classic')return tune.map(n=>({...n,track:'chords'}));
  const style=styles[styleId],notes=[];
  function add(track,beat,pitch,duration,velocity,hit){
    notes.push({track,beat,pitch,duration,velocity,hit});
  }
  for(let i=0;i<bars;i++){
    const base=4*i, bar=tune.filter(n=>n.beat>=base&&n.beat<base+4);
    const chord=bar.filter(n=>n.velocity<.6),melody=bar.filter(n=>n.velocity>=.6);
    for(const n of chord)notes.push({...n,track:'chords'});
    for(const [j,n] of melody.entries()){
      if(styleId==='vaporwave'&&j%2)continue;
      if(section==='Breakdown'&&j>0)continue;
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
    for(let b=0,j=0;b<4;b+=arpStep,j++)add('arp',base+b,chord[j%3].pitch+12,.27,.52);
    for(const b of [0,2.5])add('bells',base+b,chord[(i+Math.floor(b))%3].pitch+24,.75,.4);
  }
  return notes.sort((a,b)=>a.beat-b.beat);
}
