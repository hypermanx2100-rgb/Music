const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const vm=require('node:vm'),c=vm.createContext({});
for(const file of ['audio.js','style-catalog.js','genre-character.js','evolution.js','genre-takes.js','takes.js','arrangement.js'])
 vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),c);
const {genreTakes,takeProfile,takesFor,takeMix,makeTake,arrange,instruments,catalogSounds,catalogKits,characterSounds,genreTakeHarmony,keyList}=vm.runInContext('({genreTakes,takeProfile,takesFor,takeMix,makeTake,arrange,instruments,catalogSounds,catalogKits,characterSounds,genreTakeHarmony,keyList})',c);
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
// These are saved v13 scores from before the expanded take engine existed.
const saved=require('./fixtures/takes-v13.json');
for(const [style,scores] of Object.entries(saved))for(let take=0;take<scores.length;take++)
 assert.equal(hash(arrange('D minor',4,4581,style,'Hook',13,null,{take})),scores[take],style+' saved v13');
assert.equal(Object.keys(genreTakes).length,19);
const signature=(score,track)=>JSON.stringify(score.filter(n=>n.track===track).map(n=>[n.beat,n.duration,n.hit]));
for(const [style,palettes] of Object.entries(genreTakes)){
 const drums=new Set(),bass=new Set(),chords=new Set(),melody=new Set(),sounds=new Set(),active=new Set();
 for(let take=0;take<palettes.length;take++){
  const p=takeProfile(style,take,14),mix=takeMix(style,take,14);
  assert.ok(characterSounds[p.chord],style+' chord');assert.ok(catalogKits[p.kit]);
  assert.ok(catalogSounds[p.bass]);assert.ok(catalogSounds[p.lead]);
  // Same key and seed: no credit for transposition, tempo, or volume changes.
  const score=arrange('D minor',8,4581,style,'Hook',14,null,{take});
  for(const id of Object.keys(mix)){
   assert.ok(instruments[id],style+' '+id);
   assert.ok(score.some(n=>n.track===id),style+' silent enabled part: '+id);
  }
  drums.add(signature(score,'drums'));bass.add(signature(score,'bass'));chords.add(signature(score,'chords'));
  const lead=score.filter(n=>n.track==='lead');
  melody.add(JSON.stringify(lead.map(n=>[n.beat,n.duration,n.pitch-lead[0].pitch])));
  sounds.add(JSON.stringify([p.chord,p.bass,p.lead,p.kit]));
  active.add(hash(score.filter(n=>mix[n.track]).map(n=>[n.track,n.beat,n.duration,n.voice,n.chordVoice,n.hit])));
  for(const key of ['D minor','C major','F♯ minor'])for(const seed of [0,7,41,4581,4294967295]){
   if(!keyList[key])continue;
   for(const section of ['Hook','Build','Bridge','Breakdown','Rest']){
    const notes=arrange(key,4,seed,style,section,14,{stage:3},{take});
    assert.equal(hash(notes),hash(arrange(key,4,seed,style,section,14,{stage:3},{take})),style+' reproducibility');
    const enabled=notes.filter(n=>mix[n.track]);assert.ok(enabled.length);
    for(const n of notes){
     assert.ok(Number.isFinite(n.beat)&&n.beat>=0&&n.beat<16,style+' beat');
     assert.ok(Number.isFinite(n.duration)&&n.duration>0&&n.beat+n.duration<=16.00001,style+' duration');
     assert.ok(Number.isFinite(n.pitch)&&n.pitch>=24&&n.pitch<110,style+' pitch');
     assert.ok(Number.isFinite(n.velocity)&&n.velocity>0&&n.velocity<=1,style+' velocity');
     if(n.voice)assert.ok(catalogSounds[n.voice],n.voice);
    }
    if(section==='Rest'||section==='Breakdown')assert.ok(!notes.some(n=>n.track==='drums'),style+' quiet section');
    // The displayed roots are the exact harmonic plan used by the arranger.
    const [tonic,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
    for(const [bar,degree] of genreTakeHarmony(style,4,seed,take).entries()){
     const tones=notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
     assert.ok(tones.some(n=>n.pitch%12===(tonic+scale[degree])%12),style+' harmony');
    }
   }
  }
 }
 for(const [name,set] of Object.entries({drums,bass,chords,melody,sounds,active}))assert.equal(set.size,palettes.length,style+' repeats '+name);
 let previous=-1;
 for(let seed=0;seed<80;seed++){
  const t=makeTake(style,seed,previous,14);assert.notEqual(t.index,previous);previous=t.index;
  assert.ok(takesFor(style,14)[t.index]);
 }
}
// Vaporwave keeps its approved composition and palette at the new version.
for(let take=0;take<4;take++)for(const section of ['Hook','Rest','Build'])
 assert.equal(hash(arrange('F major',8,819,'vaporwave',section,14,null,{take})),hash(arrange('F major',8,819,'vaporwave',section,13,null,{take})));
console.log('Verified 57 genre arrangements: distinct rhythms, melodies and sound palettes at identical key/seed, every enabled part playable, quiet sections, harmonic labels, repeatable saves and unchanged Vaporwave/v13 scores.');
