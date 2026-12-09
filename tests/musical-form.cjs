const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c=vm.createContext({});
for(const f of ['audio','style-catalog','genre-character','evolution','genre-takes','takes','musical-form','arrangement'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
const api=vm.runInContext('({styles,arrange,takesFor,takeMix,keyList,cycleForm,advanceSong,journeyStep})',c),{styles,arrange,takesFor,takeMix,keyList,cycleForm,advanceSong}=api;
let count=0;
for(const style of Object.keys(styles))for(let take=0;take<takesFor(style,15).length;take++)for(const seed of [0,113,4581])for(const bars of [4,8,16]){
 const mix=takeMix(style,take,15);
 for(const section of ['Hook','Build','Bridge','Breakdown','Rest']){
  const score=arrange('D minor',bars,seed,style,section,15,{stage:2},{take});
  assert.equal(JSON.stringify(score),JSON.stringify(arrange('D minor',bars,seed,style,section,15,{stage:2},{take})));
  assert(score.some(n=>mix[n.track]),style+' empty');
  assert.equal(score.harmonicPlan.length,bars);
  for(const n of score){assert(Number.isFinite(n.pitch)&&n.pitch>=24&&n.pitch<=108,style+' pitch '+n.pitch);assert(n.duration>0&&n.beat>=0&&n.beat+n.duration<=bars*4+.0001,style+' bounds');assert(n.velocity>0&&n.velocity<=1,style+' velocity')}
  if(['Rest','Breakdown'].includes(section))assert(!score.some(n=>n.track==='lead'),style+' lead rests');
  // Chord names and bass remain aligned after the harmony is slowed or moved.
  const scale=[0,2,3,5,7,8,10];
  for(let bar=0;bar<bars;bar++){
   const chord=score.filter(n=>n.track==='chords'&&n.beat<bar*4+1&&n.beat+n.duration>bar*4);
   if(style!=='vaporwave'&&chord.length>=3)assert(chord.some(n=>n.pitch%12===(2+scale[score.harmonicPlan[bar]])%12),JSON.stringify({style,take,seed,bars,section,bar,plan:score.harmonicPlan,chord:chord.map(n=>[n.pitch,n.beat,n.duration])}));
  }
  count++;
 }
 const form=cycleForm(seed,15,style);assert.equal(form[0],'Hook');assert.equal(form.at(-1),'Rest');
 let state={seed,song:{stage:0}};
 for(let i=1;i<form.length;i++){state=advanceSong(state.seed,state.song,style,15);assert.equal(state.section,form[i]);assert.equal(state.seed,seed)}
 state=advanceSong(state.seed,state.song,style,15);assert.notEqual(state.seed,seed);assert.equal(state.section,'Hook');
}
const vapor=arrange('D minor',8,4581,'vaporwave','Hook',15,{stage:0},{take:0});
assert(vapor.some(n=>n.duration>4),'sustained harmony carries across bar lines');
const forms=new Set(Object.keys(styles).map(style=>JSON.stringify(cycleForm(4581,15,style))));assert(forms.size>=4,'genre-specific form');
console.log('Verified '+count+' structured arrangements, genre forms, playable rests, phrase bounds, harmonic labels, sustained ties and reproducibility.');

for(const style of ['synthwave','vaporwave','house','liquid']){
 const melodies=new Set();
 for(let seed=0;seed<50;seed++){
  const score=arrange('D minor',4,seed,style,'Hook',15,{stage:0},{take:0});
  melodies.add(JSON.stringify(score.filter(n=>n.track==='lead').map(n=>[n.beat,n.pitch,n.duration])));
 }
 assert(melodies.size>=40,style+' melodic variety at the same key, tempo and palette');
}
console.log('Verified melodic variety without relying on tempo, key or instrument changes.');
