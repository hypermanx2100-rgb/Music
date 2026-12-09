const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const c=vm.createContext({});for(const f of ['audio','style-catalog','genre-character','evolution','genre-takes','takes','performance','musical-form','arrangement'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),c);
const a=vm.runInContext('({styles,arrange,performanceStyles,performanceProfile,performanceForm,performancePalette,performanceTake,takeMix,journeyStep,makeTake,instruments,catalogSounds,characterSounds,takesFor})',c);
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const saved=require('./fixtures/performances-v15.json');
for(const [style,list] of Object.entries(saved))for(const [i,section] of ['Hook','Bridge','Rest'].entries())assert.equal(hash(a.arrange('D minor',8,4581,style,section,15,{stage:2},{take:0})),list[i],style+' legacy');
assert.deepEqual(Object.keys(a.performanceStyles).sort(),Object.keys(a.styles).sort());
let count=0;const audit=[];
for(const style of Object.keys(a.styles)){
 const r=a.performanceStyles[style],summary={style,tempos:r.ranges,events:[],leadGates:[]};
 const forms=new Set(),melodies=new Set();let energy=0,previous=-1;
 for(let i=0;i<12;i++){
  const next=a.makeTake(style,900+i,previous,16,{previousEnergy:energy});
  if(previous>=0)assert.equal(next.energy,(energy+1)%4);
  assert.notEqual(next.index,previous);assert(next.bpm>=r.ranges[next.energy][0]&&next.bpm<=r.ranges[next.energy][1]);energy=next.energy;previous=next.index;
 }
 for(let energy=0;energy<4;energy++){
  const p=a.performanceProfile(style,0,energy),mix=a.takeMix(style,0,16,energy);
  if(energy)assert(r.ranges[energy][0]>r.ranges[energy-1][1]);
  for(const track of a.performancePalette(style,0,energy))assert(a.instruments[track],track);
  const hook=a.arrange('D minor',8,4581,style,'Hook',16,{stage:0},{take:0,energy});
  const active=hook.filter(n=>mix[n.track]);summary.events.push(active.length);
  const lead=hook.filter(n=>n.track==='lead');summary.leadGates.push(lead.reduce((s,n)=>s+n.duration,0)/lead.length);
  for(const take of a.takesFor(style,15).keys())for(const seed of [0,91,4581])for(const bars of [4,8,16])for(const section of ['Hook','Build','Bridge','Breakdown','Rest']){
   const score=a.arrange('D minor',bars,seed,style,section,16,{stage:2},{take,energy});
   assert.equal(hash(score),hash(a.arrange('D minor',bars,seed,style,section,16,{stage:2},{take,energy})),style+' reproducibility');
   assert(score.some(n=>mix[n.track]),style+' empty '+section);assert.equal(score.harmonicPlan.length,bars);
   for(const n of score){
    assert(a.instruments[n.track]);assert(Number.isFinite(n.pitch)&&n.pitch>=24&&n.pitch<=108,JSON.stringify({style,energy,section,n}));
    assert(n.duration>0&&n.beat>=0&&n.beat+n.duration<=bars*4+.0001,JSON.stringify({style,energy,section,n}));
    assert(n.velocity>0&&n.velocity<=1);if(n.voice)assert(a.catalogSounds[n.voice],n.voice);if(n.chordVoice)assert(a.characterSounds[n.chordVoice],n.chordVoice);
    if(n.track==='accent')assert(Number.isFinite(n.bend)&&Number.isFinite(n.flutter)&&n.flutter>0,'valid accent pitch envelope');
   }
   if(['Rest','Breakdown'].includes(section))assert(!score.some(n=>['drums','lead','arp'].includes(n.track)),style+' rest');
   if(style==='ambient')assert(!score.some(n=>n.track==='drums'),'ambient stays ambient');
   if(['house','deepHouse','acidHouse','techno','dubTechno','trance'].includes(style)&&section==='Hook')for(let bar=0;bar<bars;bar++){
    const kicks=score.filter(n=>n.hit==='kick'&&Math.floor(n.beat/4)===bar).map(n=>n.beat-bar*4);assert.deepEqual(Array.from(kicks),[0,1,2,3],style+' floor pulse');
   }
   count++;
  }
 }
 assert(summary.events[3]>summary.events[0]*1.4,style+' intensity must change musical activity, not only tempo');
 assert(summary.leadGates[0]>summary.leadGates[3],style+' calm melodic sustain');
 const low=a.arrange('D minor',8,4581,style,'Hook',16,{stage:0},{take:0,energy:0});
 const high=a.arrange('D minor',8,4581,style,'Hook',16,{stage:0},{take:0,energy:3});
 for(const track of ['chords','lead','arp',...(style==='ambient'?[]:['bass','drums'])]){
  const rhythm=s=>s.filter(n=>n.track===track).map(n=>[n.beat,n.duration,n.hit]);assert.notEqual(hash(rhythm(low)),hash(rhythm(high)),style+' '+track+' musical contrast');
 }
 for(let seed=0;seed<50;seed++){
  forms.add(JSON.stringify(a.performanceForm(style,seed,2)));
  const score=a.arrange('D minor',4,seed,style,'Hook',16,{stage:0},{take:0,energy:2});melodies.add(hash(score.filter(n=>n.track==='lead').map(n=>[n.pitch,n.beat,n.duration])));
 }
 assert(forms.size>=4,style+' varied forms');assert(melodies.size>=35,style+' melodic variety');
 // Whole journeys breathe, keep related-key handling, and honor a locked tempo.
 let state={seed:4581,song:{stage:0},key:'D minor',tempo:r.ranges[2][0],home:r.ranges[2][0]};const tempos=new Set(),sections=new Set();
 for(let i=0;i<40;i++){
  const next=a.journeyStep({...state,style,energy:2,version:16,drift:true,modulate:true});assert(Math.abs(next.tempo-state.tempo)<=8);assert(next.tempo>=r.ranges[0][0]&&next.tempo<=r.ranges[3][1]);
  assert.equal(a.journeyStep({...state,style,energy:2,version:16,drift:false,modulate:false}).tempo,state.tempo);
  tempos.add(next.tempo);sections.add(next.section);state=next;
 }
 assert(tempos.size>=4);assert(sections.has('Rest')&&sections.has('Hook'));audit.push(summary);
}
fs.writeFileSync('/tmp/phase-performance-audit.json',JSON.stringify(audit,null,2));
console.log('Verified '+count+' scores across all 20 genres × 4 intensities, genuine rhythm/sustain differences at fixed seed/key, genre anchors, varied forms and melodies, bounded tempo evolution, and unchanged v15 saves.');
