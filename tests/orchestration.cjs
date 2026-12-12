const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const c=vm.createContext({});
for(const name of ['audio','style-catalog','genre-character','evolution','genre-takes','takes','performance','musical-form','orchestration','arrangement'])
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
