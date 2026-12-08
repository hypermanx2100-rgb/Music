// Run with node tests/song-form.cjs. The browser loads these two scripts in order.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['audio.js','arrangement.js']) {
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
for (const style of Object.keys(styles)) {
  const mix = defaultMix(style);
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
console.log('Verified 128 cycles, style-specific harmony, bass roots, recurring hooks, cross-cycle handoffs and legacy scores.');
