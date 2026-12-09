const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const c=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'../tone-design.js'),'utf8'),c);
const {toneStyles,toneRecipes,toneSettings,applyToneEnvelope,toneDriveCurve}=vm.runInContext('({toneStyles,toneRecipes,toneSettings,applyToneEnvelope,toneDriveCurve})',c);
const {toneSpaces,toneLayer,ToneStage}=vm.runInContext('({toneSpaces,toneLayer,ToneStage})',c);
assert.deepEqual(Object.keys(toneSpaces),Object.keys(toneStyles));
for(const track of ['bass','drums','shaker','tamb','surface','swell'])assert.equal(toneLayer(track),null);
for(const track of ['chords','lead','keys','air','choir','strings','arp','guitar','mallet'])assert.ok(toneLayer(track));
for(const p of Object.values(toneSpaces)){
 assert.ok(p.cut>100&&p.cut<10000&&p.depth>=0&&p.depth<=1650&&p.cycle>=1);
 assert.ok(p.q<=1.6&&p.chorus<=.34&&p.wow<.013&&Math.abs(p.gain)<=4);
}
assert.equal(Object.keys(toneStyles).length,20);
for(const style of Object.keys(toneStyles))for(const role of ['chords','bass','lead','arp'])for(const voice of ['wideSaw','tines','weight','cloud','upright','reed']){
 for(const hold of [.021,.08,.4,1,8])for(const beat of [60/180,60/45]){
  const n={track:role,voice,pitch:role==='bass'?36:76,velocity:.65},s=toneSettings(style,n,hold,beat);
  assert.deepEqual(s,toneSettings(style,n,hold,beat));
  assert.ok(toneRecipes[s.recipe]);assert.ok(s.open>0&&s.open<=16000&&s.closed>0&&s.closed<=10000);
  assert.ok(s.release>0&&s.release<=1.5&&s.q<=3.8);
  const events=[];const param=()=>({cancelScheduledValues(){},setValueAtTime(v,t){events.push([v,t])},exponentialRampToValueAtTime(v,t){assert.ok(v>0);events.push([v,t])},setTargetAtTime(v,t,d){assert.ok(d>0);events.push([v,t])}});
  const filter={frequency:param(),Q:{}},env={gain:param()};
  const end=applyToneEnvelope(filter,env,{start:2,hold,peak:.05,baseSustain:.5,settings:s,sampleRate:22050});
  assert.ok(end>2+hold);assert.ok(events.every(([v,t])=>Number.isFinite(v)&&Number.isFinite(t)&&t>=2&&t<=end));
 }
 const quiet=toneSettings(style,{track:role,voice,pitch:60,velocity:.2},1,.5),strong=toneSettings(style,{track:role,voice,pitch:60,velocity:.9},1,.5);
 assert.ok(strong.open>=quiet.open&&strong.strike>quiet.strike);
}
assert.equal(toneSettings('classic',{track:'lead'},1),null);
assert.equal(toneSettings('synthwave',{track:'drums'},1),null);
assert.equal(toneSettings('acidHouse',{track:'bass',voice:'weight',pitch:36,velocity:.6},1).drive,0);
assert.equal(toneSettings('house',{track:'chords',voice:'cloud',pitch:60,velocity:.6},1).recipe,'softPad');
for(const a of [0,.2,.65,.85]){const x=toneDriveCurve(a);assert.equal(x,toneDriveCurve(a));assert.ok(x.every(Number.isFinite));assert.equal(x[512],0);assert.ok(Math.max(...x)<=1)}
console.log('Verified 20 deterministic genre recipes, instrument exceptions, envelope timing, velocity response, frequency/resonance limits and bounded saturation.');
