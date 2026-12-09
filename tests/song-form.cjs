// Run with node tests/song-form.cjs. Load the browser's score dependencies.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['audio.js','style-catalog.js','genre-character.js','evolution.js','genre-takes.js','takes.js','arrangement.js']) {
  vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),context);
}
const { styles, defaultMix, arrange, cycleForm, advanceSong, restoreMix, instruments, harmonyFor, chordName, nearestVoicing } =
  vm.runInContext('({styles,defaultMix,arrange,cycleForm,advanceSong,restoreMix,instruments,harmonyFor,chordName,nearestVoicing})',context);
assert.ok(!('sweep' in instruments));
assert.equal(restoreMix({sweep:true}).arp,true);
assert.equal(restoreMix({sweep:false,arp:true}).arp,true);
assert.equal(restoreMix({sweep:false}).arp,false);
assert.ok(!('sweep' in restoreMix({sweep:true})));
const forms = new Set();
const legacyScores={synthwave:'3226245b0a765ab4',vaporwave:'10e3acd81ebcb2cb',house:'ca89384213ebfccd',liquid:'aa5029e54ce2d1a8'};
assert.equal(chordName('D minor',0,'vaporwave'),'Dm9');
assert.equal(chordName('D minor',5,'vaporwave'),'B♭maj9');
assert.equal(chordName('C major',4,'vaporwave'),'G9');
assert.equal(chordName('G major',2,'vaporwave'),'Bm7(♭9)');
// From Dm9 to Fmaj9, keep A, C and E still while F moves up to G.
assert.deepEqual(nearestVoicing([57,60,64,67],[53,57,60,64]),[55,57,60,64]);
for (const style of Object.keys(legacyScores)) {
  const mix = defaultMix(style,5);
  const oldScore=arrange('D minor',4,4581,style,'Hook',4);
  assert.equal(createHash('sha256').update(JSON.stringify(oldScore)).digest('hex').slice(0,16),legacyScores[style]);
  for(const key of ['D minor','G major']){
    const paths=new Set();
    for(let seed=0;seed<64;seed++){
      const plan=harmonyFor(key,16,seed,style);
      assert.deepEqual(plan,harmonyFor(key,16,seed,style));
      assert.deepEqual(plan.slice(8,10),plan.slice(0,2));
      assert.ok(plan.every(d=>Number.isInteger(d)&&d>=0&&d<=6));
      paths.add(plan.join());
      if(seed===0){
        const events=arrange(key,16,seed,style,'Hook',5);
        const scale=key==='D minor'?[2,4,5,7,9,10,0]:[7,9,11,0,2,4,6];
        for(const [bar,degree] of plan.entries()){
          assert.equal(events.find(n=>n.track==='bass'&&n.beat===4*bar).pitch%12,scale[degree]);
        }
      }
    }
    assert.ok(paths.size>55);
  }
  for (let seed=1;seed<=32;seed++) {
    const form=cycleForm(seed);
    forms.add(form.join(','));
    let state={seed,section:'Intro',song:{stage:0}}, hook,closing;
    for (const section of form) {
      assert.equal(state.section,section);
      const score=arrange('D minor',4,state.seed,style,section,5,state.song);
      assert.ok(score.some(n=>mix[n.track]));
      assert.ok(score.every(n=>Object.hasOwn(instruments,n.track)));
      if(style==='vaporwave'&&section==='Intro'){
        assert.ok(score.filter(n=>n.track==='bass'||n.hit==='kick').every(n=>n.beat>=12));
      }
      assert.ok(score.every(n=>n.beat>=0 && n.duration>0 && n.beat+n.duration<=16.00001));
      if(section==='Hook'){
        const lead=score.filter(n=>n.track==='lead');
        if(hook)assert.deepEqual(lead,hook);
        hook=lead;
      }
      if(section==='Rest')closing=score.filter(n=>n.beat>=12);
      state=advanceSong(state.seed,state.song,style);
    }
    assert.equal(state.section,'Intro');
    assert.notEqual(state.seed,seed);
    const opening=arrange('D minor',4,state.seed,style,'Intro',5,state.song);
    for(const note of closing){
      assert.ok(opening.some(n=>n.beat===note.beat-12 && n.track===note.track && n.pitch===note.pitch));
    }
  }
}
assert.ok(forms.size>=6);
const {grooves,startingTempo,sectionTempo}=vm.runInContext('({grooves,startingTempo,sectionTempo})',context);
for(const style of Object.keys(legacyScores)){
  const [lo,hi]=grooves[style].range;
  const openings=new Set(),tempos=new Set();
  for(let seed=0;seed<32;seed++){
    const home=startingTempo(style,seed);
    tempos.add(home);assert.ok(home>=lo&&home<=hi);
    const form=cycleForm(seed,6);assert.equal(form[0],'Hook');assert.ok(!form.includes('Intro'));
    let state={seed,section:'Hook',song:{stage:0}},tempo=home;
    for(const part of form){
      assert.equal(state.section,part);
      const nextTempo=sectionTempo(style,part,home,tempo);
      assert.ok(nextTempo>=lo&&nextTempo<=hi&&Math.abs(nextTempo-tempo)<=2);tempo=nextTempo;
      state=advanceSong(state.seed,state.song,style,6);
    }
    assert.equal(state.section,'Hook');assert.notEqual(state.seed,seed);
    const score=arrange('D minor',4,seed,style,'Hook',6,{stage:0}).filter(n=>defaultMix(style)[n.track]);
    assert.ok(score.some(n=>n.beat===0&&n.hit==='kick'));
    assert.ok(score.every(n=>n.duration>0&&n.beat>=0&&n.beat+n.duration<=16.00001));
    openings.add(JSON.stringify(score.filter(n=>n.beat<4)));
    if(style==='liquid')assert.ok(score.some(n=>n.hit==='snare'&&n.velocity<.3));
    if(style==='house')assert.ok(score.filter(n=>n.track==='chords').every(n=>n.duration<=.44));
  }
  assert.ok(openings.size>=8&&tempos.size>=7);
}
console.log('Verified 128 cycles, style-specific harmony, bass roots, recurring hooks, cross-cycle handoffs and legacy scores.');

for (const [style,seed,counts] of [['synthwave',781,[7,15,29.5]],['vaporwave',462983,[.75,16.75]]]) {
  const score=arrange('D minor',8,seed,style,'Hook',7,{stage:0});
  assert.deepEqual(Array.from(score.groove.windows,w=>w.start),counts);
  assert.deepEqual(score,arrange('D minor',8,seed,style,'Hook',7,{stage:0}));
  const rhythm=notes=>notes.filter(n=>['lead','drums','bass'].includes(n.track));
  assert.deepEqual(rhythm(score),rhythm(arrange('D minor',8,seed,style,'Hook',6,{stage:0})));
  for (const key of ['D minor','C major']) for (const length of [4,8,16]) for (let k=0;k<12;k++) {
    for (const part of ['Hook','Bridge','Rest','Breakdown','Build']) {
      const notes=arrange(key,length,k,style,part,7,{stage:2});
      const lead=notes.filter(n=>n.track==='lead');
      const replies=notes.filter(n=>n.color);
      if (!['Hook','Bridge'].includes(part)) assert.equal(replies.length,0);
      for (const n of replies) {
        assert.ok(n.duration>0 && n.beat+n.duration<=length*4);
        assert.ok(!lead.some(l=>n.beat<l.beat+l.duration && l.beat<n.beat+n.duration));
      }
    }
  }
}
console.log('Verified repeatable pluck and cassette-key answers, lead rests and quiet sections.');

const ambience=['choir','strings','surface'];
for(const style of Object.keys(legacyScores)){
  for(const track of ambience){
    assert.equal(Boolean(defaultMix(style,8)[track]),style==='vaporwave');
    assert.ok(!defaultMix(style,7)[track]);
  }
  if(style!=='vaporwave'){
    assert.deepEqual(arrange('D minor',8,27,style,'Hook',8),arrange('D minor',8,27,style,'Hook',7));
  }
}
for(const key of Object.keys(vm.runInContext('keyList',context)))for(let seed=0;seed<16;seed++){
  for(const section of ['Hook','Rest','Build','Bridge','Breakdown']){
    const notes=arrange(key,8,seed,'vaporwave',section,8);
    const choir=notes.filter(n=>n.track==='choir'),surface=notes.filter(n=>n.track==='surface');
    assert.deepEqual(notes,arrange(key,8,seed,'vaporwave',section,8));
    assert.ok(notes.groove.hall && surface.length===1 && surface[0].duration===32);
    assert.ok(choir.some(n=>n.duration>4));
    const chords=arrange(key,8,seed,'vaporwave','Hook',6).filter(n=>n.track==='chords');
    for(let bar=0;bar<8;bar++){
      const at=4*bar,voices=choir.filter(n=>n.beat<=at && at<n.beat+n.duration);
      assert.equal(voices.length,3);
      const classes=chords.filter(n=>Math.floor(n.beat/4)===bar).map(n=>n.pitch%12);
      assert.ok(voices.every(n=>classes.includes(n.pitch%12)));
      for(const n of voices.filter(n=>n.beat===at))
        assert.ok(!choir.some(old=>old.pitch===n.pitch && old.beat+old.duration===at));
    }
    const melody=notes.filter(n=>n.track==='lead');
    for(const n of notes.filter(n=>n.track==='strings'))
      assert.ok(!melody.some(m=>n.beat<m.beat+m.duration && m.beat<n.beat+n.duration));
    assert.ok(notes.every(n=>n.duration>0&&n.beat>=0&&n.beat+n.duration<32.00001));
  }
}
console.log('Verified held chord tones, string answers, record surface and versioned mixes.');

const {catalogGroups,catalogProfiles,catalogPalette,catalogSounds,catalogKits,selectableSounds,validSounds,applyInstrumentSound}=
  vm.runInContext('({catalogGroups,catalogProfiles,catalogPalette,catalogSounds,catalogKits,selectableSounds,validSounds,applyInstrumentSound})',context);
for(const id of Object.keys(legacyScores)){
  assert.deepEqual(arrange('D minor',8,17,id,'Hook',9),arrange('D minor',8,17,id,'Hook',8));
  assert.deepEqual(defaultMix(id,9),defaultMix(id,8));
}
const listed=Object.values(catalogGroups).flat();
assert.equal(listed.length,20);
assert.deepEqual([...new Set(listed)].sort(),Object.keys(styles).sort());
const fingerprints=new Set();
for(const [id,profile] of Object.entries(catalogProfiles)){
  const palette=catalogPalette(profile);
  assert.equal(new Set(palette).size,10);
  assert.ok(palette.every(track=>instruments[track]));
  assert.ok(profile.parts.every(track=>palette.includes(track)));
  assert.ok(catalogSounds[profile.bass]&&catalogSounds[profile.lead]&&catalogKits[profile.kit]);
  for(const key of ['C major','E minor'])for(const seed of [0,73,1099]){
    for(const section of ['Hook','Bridge','Breakdown','Rest','Build']){
      const score=arrange(key,4,seed,id,section,9,{stage:1});
      assert.deepEqual(score,arrange(key,4,seed,id,section,9,{stage:1}));
      assert.ok(score.some(n=>defaultMix(id,9)[n.track]));
      assert.ok(score.every(n=>palette.includes(n.track)&&n.duration>0&&n.beat+n.duration<=16.00001&&
        n.velocity>0&&Number.isFinite(n.pitch)&&(!n.voice||catalogSounds[n.voice])));
      if(section==='Hook')assert.deepEqual([...new Set(score.map(n=>n.track))].sort(),Array.from(palette).sort());
    }
  }
  const signature=arrange('D minor',8,17,id,'Hook',9).filter(n=>defaultMix(id,9)[n.track])
    .map(n=>[n.track,n.hit,n.pitch,n.beat,n.duration]);
  fingerprints.add(JSON.stringify(signature));
  let state={seed:17,song:{stage:0}};
  for(let i=0;i<12;i++)state=advanceSong(state.seed,state.song,id,9);
  assert.notEqual(state.seed,17);
}
assert.equal(fingerprints.size,Object.keys(catalogProfiles).length);
for(const [role,ids] of Object.entries(selectableSounds)){
  for(const id of ids){
    const overrides=validSounds({[role]:id});
    const n=applyInstrumentSound({track:role,pitch:60,beat:2,tone:'house'},overrides);
    assert.equal(role==='drums'?n.kit:n.voice,id);
    assert.equal(n.beat,2);
  }
}
assert.equal(Object.keys(validSounds({bass:'missing',drums:'acid'})).length,0);
console.log('Verified 20 selectable styles, ten playable parts for each added style, sound choices and distinct score patterns.');

vm.runInContext(readFileSync(join(__dirname,'..','studio-mix.js'),'utf8'),context);
const kitFor=vm.runInContext('studioKit',context);
for(const style of Object.keys(styles)){
  const kit=kitFor(style);
  assert.ok(catalogKits[kit]);
  const score9=arrange('F major',4,103,style,'Hook',9);
  const score10=arrange('F major',4,103,style,'Hook',10);
  assert.equal(score10.performanceSeed,103);
  assert.equal(JSON.stringify(score9),JSON.stringify(score10));
}
for(const kit of Object.keys(catalogKits)){
  // The playback offsets depend on the sample count of all twelve FLAC slots.
  const bank=readFileSync(join(__dirname,'..','web-assets','audio','kit-1-'+kit+'.flac'));
  assert.equal(bank.toString('ascii',0,4),'fLaC');
  const stream=bank.readBigUInt64BE(18);
  assert.equal(Number(stream>>44n),32000);
  assert.equal(Number(stream>>41n&7n)+1,2);
  assert.equal(Number(stream&0xfffffffffn),12*16384);
}
console.log('Verified the new and legacy scores play the same composition and every stereo kit has twelve complete strikes.');

const {genreCharacter,characterSounds,keyList}=vm.runInContext('({genreCharacter,characterSounds,keyList})',context);
for(const id of Object.keys(styles)){
  const profile=genreCharacter[id];
  assert.ok(keyList[profile.key]);
  for(const key of ['D minor','F major'])for(const bars of [4,16])for(const seed of [0,791]){
    for(const section of ['Hook','Rest','Build','Bridge','Breakdown']){
      const before=arrange(key,bars,seed,id,section,10);
      const after=arrange(key,bars,seed,id,section,11);
      assert.equal(after.character,id);
      assert.equal(after.performanceSeed,seed);
      assert.deepEqual(after,arrange(key,bars,seed,id,section,11));
      assert.deepEqual(after.groove,before.groove);
      assert.ok(after.some(n=>defaultMix(id,11)[n.track]));
      assert.ok(after.every((n,i)=>n.beat>=0&&n.duration>0&&n.beat+n.duration<=bars*4+.00001&&
        n.velocity>0&&Number.isFinite(n.pitch)&&(!i||n.beat>=after[i-1].beat)&&
        (!n.voice||catalogSounds[n.voice])&&(!n.chordVoice||characterSounds[n.chordVoice])));
      // Voicing changes preserve the chord's pitch classes and drum timing.
      assert.deepEqual(after.filter(n=>n.track==='drums'),before.filter(n=>n.track==='drums'));
      for(let bar=0;bar<bars;bar++){
        const pitchClasses=notes=>Array.from(new Set(notes.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar).map(n=>n.pitch%12))).sort();
        assert.deepEqual(pitchClasses(after),pitchClasses(before));
      }
    }
  }
}
// Sparse dub repeats come from the delay bus, not extra chord attacks.
const dub=arrange('D minor',4,791,'dubTechno','Hook',11);
assert.ok(dub.filter(n=>n.track==='chords').every(n=>n.beat%4<1.2));
assert.ok(dub.filter(n=>n.track==='lead').length<arrange('D minor',4,791,'dubTechno','Hook',10).filter(n=>n.track==='lead').length);
assert.ok(arrange('A minor',4,791,'liquid','Hook',11).filter(n=>n.track==='bass').every(n=>n.voice==='reese'));
console.log('Verified version 11 across 20 styles: repeatable phrasing, chord harmony, phrase bounds, drum timing and playable voices.');

const {journeyStep,relatedKeys,productionProfile}=vm.runInContext('({journeyStep,relatedKeys,productionProfile})',context);
const pitchSet=key=>{
  const [root,major]=keyList[key];
  return (major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10]).map(n=>(n+root)%12);
};
for(const key of Object.keys(keyList))for(const next of relatedKeys(key)){
  assert.notEqual(next,key);
  assert.ok(pitchSet(key).filter(n=>pitchSet(next).includes(n)).length>=6);
}
for(const style of Object.keys(styles)){
  const [lo,hi]=grooves[style].range,initialKey=genreCharacter[style].key;
  let state={style,seed:791,song:{stage:0},section:'Hook',key:initialKey,home:Math.round((lo+hi)/2),tempo:Math.round((lo+hi)/2),drift:true,modulate:true};
  const keys=new Set(),tempos=new Set(),tones=new Set();
  for(let i=0;i<60;i++){
    const next=journeyStep(state);
    assert.deepEqual(next,journeyStep(state));
    assert.ok(next.tempo>=lo&&next.tempo<=hi&&Math.abs(next.tempo-state.tempo)<=2);
    if(next.key!==state.key){
      assert.equal(next.song.stage,0);assert.equal(state.section,'Rest');
      assert.ok(relatedKeys(state.key).includes(next.key));
    }
    if(i<12){
      const notes=arrange(next.key,4,next.seed,style,next.section,12,next.song);
      assert.deepEqual(notes,arrange(next.key,4,next.seed,style,next.section,12,next.song));
      assert.ok(notes.some(n=>defaultMix(style,12)[n.track]));
      assert.ok(notes.every(n=>Number.isFinite(n.pitch)&&n.velocity>0&&n.beat>=0&&n.duration>0&&n.beat+n.duration<=16.00001));
      tones.add(JSON.stringify(notes.production));
    }
    const locked=journeyStep({...state,drift:false,modulate:false});
    assert.equal(locked.key,state.key);assert.equal(locked.tempo,state.tempo);assert.equal(locked.home,state.home);
    keys.add(next.key);tempos.add(next.tempo);state={...state,...next};
  }
  assert.ok(keys.size>=3&&tempos.size>=4&&tones.size>=4,style);
  const a=arrange(initialKey,4,19,style,'Hook',12,{stage:0},{effects:false,voiceSeed:91});
  const b=arrange(initialKey,4,821,style,'Rest',12,{stage:4},{effects:false,voiceSeed:91});
  assert.deepEqual(a.production,b.production);
  assert.notDeepEqual(productionProfile(style,19,'Hook'),productionProfile(style,821,'Hook'));
}
console.log('Verified 1,200 endless transitions: related-key changes after rests, bounded tempo drift, varied production, repeatability and locked controls.');

const {takesFor,takeMix,makeTake}=vm.runInContext('({takesFor,takeMix,makeTake})',context);
for(const style of Object.keys(styles)){
  let previous=-1;
  for(let seed=0;seed<40;seed++){
    const take=makeTake(style,seed,previous);
    assert.deepEqual(take,makeTake(style,seed,previous));
    assert.notEqual(take.index,previous);previous=take.index;
  }
  for(let index=0;index<takesFor(style).length;index++){
    const mix=takeMix(style,index),palette=takesFor(style)[index];
    assert.ok(Object.keys(mix).every(t=>instruments[t]));
    for(const part of ['Hook','Build','Bridge','Breakdown','Rest']){
      const notes=arrange('F major',4,819,style,part,13,{stage:2},{take:index});
      assert.deepEqual(notes,arrange('F major',4,819,style,part,13,{stage:2},{take:index}));
      assert.equal(notes.take,index);
      assert.ok(notes.some(n=>mix[n.track]));
      assert.ok(notes.every(n=>n.duration>0&&n.beat>=0&&n.beat+n.duration<=16.00001&&Number.isFinite(n.pitch)&&n.velocity>0));
    }
    const played=new Set();
    for(let seed=0;seed<12;seed++)for(const n of arrange('F major',4,seed,style,'Hook',13,{stage:0},{take:index}))played.add(n.track);
    assert.ok(Object.keys(mix).every(track=>played.has(track)),style+' '+palette.name);
  }
}
const vaporSignatures=new Set();
for(let take=0;take<4;take++)vaporSignatures.add(JSON.stringify(arrange('F major',4,819,'vaporwave','Hook',13,null,{take}).filter(n=>takeMix('vaporwave',take)[n.track])));
assert.equal(vaporSignatures.size,4);
console.log('Verified distinct non-repeating take palettes, playable ensembles, phrase bounds, and repeatable saved takes.');
