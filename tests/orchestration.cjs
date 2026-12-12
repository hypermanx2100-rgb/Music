const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const c=vm.createContext({});
for(const name of ['audio','style-catalog','genre-character','evolution','genre-takes','takes','performance','musical-form','wave-studio','orchestration','arrangement'])
 vm.runInContext(fs.readFileSync(name+'.js','utf8'),c);
const {styles,arrange,instruments,genreCharacter,ensemble17,takesFor,cycleForm,takeMix}=vm.runInContext('({styles,arrange,instruments,genreCharacter,ensemble17,takesFor,cycleForm,takeMix})',c);
let total=0;
for(const style of Object.keys(styles)){
 const key=genreCharacter[style].key;
 const phrases=new Set();
 for(const take of takesFor(style,17).keys())for(let energy=0;energy<4;energy++){
  const profile=ensemble17(style,take,energy);
  const mix=takeMix(style,take,17,energy);
  for(const seed of [0,4581,543219]){
   const form=cycleForm(seed,17,style,energy);
   assert(form[0]==='Hook'&&form.includes('Rest'));
   for(const [stage,section] of ['Hook','Verse','Bridge','Breakdown','Build','Rest','Hook'].entries()){
    const bars=[4,8,16][stage%3];
    const notes=arrange(key,bars,seed,style,section,17,{stage},{take,energy});
    const info=[style,take,energy,section,seed].join('/');
    assert(notes.some(n=>mix[n.track]),info+' empty');
    if(!stage){
     for(const part of [...Object.keys(mix),...profile.optional])assert(notes.some(n=>n.track===part),info+' silent '+part);
     phrases.add(notes.filter(n=>n.track==='lead').map(n=>[n.pitch,n.beat,n.duration].join()).join('|'));
     assert.equal(JSON.stringify(notes),JSON.stringify(arrange(key,bars,seed,style,section,17,{stage},{take,energy})));
    }
    if(['Rest','Breakdown'].includes(section))assert(!notes.some(n=>['drums','lead','bass','arp'].includes(n.track)),info);
    if(style==='ambient')assert(!notes.some(n=>n.hit||n.track==='bass'),info);
    for(const n of notes){
     assert(instruments[n.track]&&n.pitch>=24&&n.pitch<=96&&n.velocity>0&&n.velocity<=1&&n.duration>0&&n.beat>=0&&n.beat+n.duration<=4*bars+.00001,info+JSON.stringify(n));
     if(n.track==='accent')assert(n.flutter&&Number.isFinite(n.bend),info);
    }
    total++;
   }
  }
 }
 assert(phrases.size>=18,style+' needs more melodic diversity '+phrases.size);
}
console.log('Verified '+total+' arrangements, all available parts, melodic variation, rests and drumless Ambient.');

// New arrangements are confined to the wave styles. The previous version
// remains the source of older saves and of the comparison links.
let waveCount=0;
for(const style of Object.keys(styles)){
 const key=genreCharacter[style].key;
 if(!['vaporwave','synthwave'].includes(style)){
  const score=v=>arrange(key,8,4581,style,'Hook',v,{stage:0},{take:0,energy:1});
  assert.deepEqual(score(17),score(18),style+' changed outside of the study');
  continue;
 }
 for(const take of takesFor(style,18).keys())for(let energy=0;energy<4;energy++){
  const p=ensemble17(style,take,energy);
  for(const seed of [0,2,33,1234,4581,543219,0xffffffff]){
   for(const [stage,section] of ['Hook','Verse','Bridge','Breakdown','Build','Rest','Hook'].entries()){
    const bars=[4,8,16][stage%3],info=[style,take,energy,seed,section].join('/');
    const score=v=>arrange(key,bars,seed,style,section,v,{stage},{take,energy});
    const notes=score(18);
    assert.equal(notes.takeVersion,18);
    assert(notes.length&&notes.some(n=>n.track==='chords'),info+' lost chord bed');
    if(!stage){
     assert.deepEqual(notes,score(18));
     assert(score(17).every(n=>!n.waveVoice&&!n.waveKit));
     for(const track of [...p.parts,...p.optional])assert(notes.some(n=>n.track===track),info+' missing '+track);
    }
    if(section==='Rest'||section==='Breakdown')assert(notes.every(n=>!n.hit&&n.track!=='lead'&&n.track!=='bass'),info);
    let previous=-1;
    for(const n of notes){
     assert(n.beat>=previous&&n.pitch>=24&&n.pitch<=96&&n.velocity>0&&n.velocity<=1&&n.duration>0&&n.beat+n.duration<=bars*4+.0001,info+JSON.stringify(n));
     if(n.track==='arp')assert(!n.scoop&&!n.slide,info+' swept arp');
     previous=n.beat;
    }
    waveCount++;
   }
  }
 }
}
console.log('Verified '+waveCount+' new wave scores and unchanged music for 18 other styles.');
