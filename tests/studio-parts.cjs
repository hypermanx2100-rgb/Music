const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({});
for(const name of ['audio','style-catalog','genre-character','evolution','genre-takes','takes','performance','musical-form','wave-studio','studio-parts','orchestration','arrangement'])
 vm.runInContext(fs.readFileSync(name+'.js','utf8'),c);
const {makeTake,styles,arrange,instruments,genreCharacter,ensemble19,takesFor,takeMix,phraseMotion,applyInstrumentSound}=vm.runInContext('({makeTake,styles,arrange,instruments,genreCharacter,ensemble19,takesFor,takeMix,phraseMotion,applyInstrumentSound})',c);
let total=0;
const chipTakes=new Set();
for(let seed=0,previous=-1;seed<90;seed++){
 const take=makeTake('chiptune',seed,previous,19);
 assert.notEqual(take.index,previous);
 assert.equal(take.key.endsWith('minor'),take.index===3);
 previous=take.index;chipTakes.add(previous);
}
assert.equal(chipTakes.size,4);
assert.equal(takesFor('chiptune',18).length,3);
for(const style of Object.keys(styles)){
 for(const take of takesFor(style,19).keys())for(let energy=0;energy<4;energy++){
  const key=style==='chiptune'&&take===3?'A minor':genreCharacter[style].key;
  const {parts,optional}=ensemble19(style,take,energy),mix=takeMix(style,take,19,energy);
  assert.equal(new Set([...parts,...optional]).size,parts.length+optional.length,style);
  for(const [stage,section] of ['Hook','Verse','Bridge','Breakdown','Build','Rest','Hook'].entries()){
   const seed=4581+stage,bars=4;
   const next={seed,song:{stage},section},test=[style,take,energy,section].join('/');
   phraseMotion(next,{evolve:true,breathe:true,mix,parts});
   const notes=arrange(key,bars,seed,style,section,19,next.song,{take,energy});
   assert(notes.some(n=>mix[n.track]),test+' empty');
   if(!stage){
    for(const t of [...parts,...optional])assert(notes.some(n=>n.track===t),test+' silent '+t);
    assert.equal(JSON.stringify(notes),JSON.stringify(arrange(key,bars,seed,style,section,19,next.song,{take,energy})));
   }
   if(notes.resting)assert(!notes.some(n=>n.track===notes.resting));
   if(['Rest','Breakdown'].includes(section))assert(!notes.some(n=>['drums','lead','bass','arp'].includes(n.track)),test);
   const end={};
   for(const n of notes){
    assert(instruments[n.track]&&n.pitch>=24&&n.pitch<=96&&n.velocity>0&&n.velocity<=1&&n.duration>0&&n.beat>=0&&n.beat+n.duration<=4*bars+.00001,test+JSON.stringify(n));
    if(style==='chiptune'){
     assert(n.chip&&Number.isFinite(n.pitch),test);
     assert((end[n.track]||0)<=n.beat+.00001,test+' overlap '+n.track);
     end[n.track]=n.beat+n.duration;
     assert(!applyInstrumentSound(n,{[n.track]:'glass'}).chip);
    }
   }
   total++;
  }
 }
}
const parts=['drums','chords','lead','bass','arp','bells'],mix={drums:true,chords:true,bass:true,lead:true,arp:true,bells:false};
const options={parts,mix,overrides:{bass:'round'},levels:{arp:.8}};
let rests=0;
for(let seed=0;seed<100;seed++){
 const step=extra=>{
  const next={seed,section:'Hook',song:{stage:1}};
  phraseMotion(next,{...options,evolve:true,breathe:true,...extra});return next.song;
 };
 assert.equal(step({breathe:false}).resting,null);
 assert.equal(step({evolve:false}).density,0);
 assert.equal(step({previous:{resting:'lead'}}).resting,null);
 assert.equal(step({mix:{lead:true}}).resting,null);
 const s=step({evolve:false});
 if(s.resting){assert.equal(s.resting,'lead');rests++}
}
assert(rests>25&&rests<90,rests);
console.log('Verified',total,'genre scores, four independent chip channels and independent motion switches.');
