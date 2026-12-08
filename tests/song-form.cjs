// Run with node tests/song-form.cjs. The browser loads these two scripts in order.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['audio.js','arrangement.js']) {
  vm.runInContext(readFileSync(join(__dirname,'..',file),'utf8'),context);
}
const { styles, defaultMix, arrange, cycleForm, advanceSong, restoreMix, instruments } =
  vm.runInContext('({styles,defaultMix,arrange,cycleForm,advanceSong,restoreMix,instruments})',context);
assert.ok(!('sweep' in instruments));
assert.equal(restoreMix({sweep:true}).arp,true);
assert.equal(restoreMix({sweep:false,arp:true}).arp,true);
assert.equal(restoreMix({sweep:false}).arp,false);
assert.ok(!('sweep' in restoreMix({sweep:true})));
const forms = new Set();
for (const style of Object.keys(styles)) {
  const mix = defaultMix(style);
  for (let seed=1;seed<=32;seed++) {
    const form=cycleForm(seed);
    forms.add(form.join(','));
    let state={seed,section:'Intro',song:{stage:0}}, hook,closing;
    for (const section of form) {
      assert.equal(state.section,section);
      const score=arrange('D minor',4,state.seed,style,section,4,state.song);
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
    const opening=arrange('D minor',4,state.seed,style,'Intro',4,state.song);
    for(const note of closing){
      assert.ok(opening.some(n=>n.beat===note.beat-12 && n.track===note.track && n.pitch===note.pitch));
    }
  }
}
assert.ok(forms.size>=6);
console.log('Verified 128 cycles, recurring hooks, timed notes and cross-cycle handoffs.');
