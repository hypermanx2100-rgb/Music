// Version 15: separate harmony, melodic phrases and ensemble roles from sound design.
// Older saved arrangements continue through their original generators.
const formFamilies={
 drift:['vaporwave','ambient','chillwave'],
 breakbeat:['liquid','jungle','breakbeat','garage','futureBass'],
 club:['house','deepHouse','techHouse','acidHouse','techno','dubTechno','trance'],
 intimate:['lofi','tripHop','cafe']
};
function formFamily(style){return Object.keys(formFamilies).find(k=>formFamilies[k].includes(style))||'retro'}
function structuredForm(style,seed){
 const family=formFamily(style),pick=cycleHash(seed,15001)%2;
 const forms={
  drift:[['Hook','Hook','Breakdown','Hook','Bridge','Rest'],['Hook','Bridge','Hook','Rest','Rest']],
  breakbeat:[['Hook','Hook','Breakdown','Build','Hook','Hook','Rest'],['Hook','Bridge','Build','Hook','Hook','Rest']],
  club:[['Hook','Hook','Hook','Breakdown','Build','Hook','Hook','Rest'],['Hook','Hook','Bridge','Hook','Breakdown','Build','Hook','Rest']],
  intimate:[['Hook','Bridge','Hook','Hook','Rest'],['Hook','Hook','Bridge','Hook','Rest']],
  retro:[['Hook','Hook','Bridge','Build','Hook','Rest'],['Hook','Bridge','Hook','Breakdown','Build','Hook','Rest']]
 };
 return forms[family][pick];
}
function structuredHarmony(style,key,bars,seed,take,section){
 const old=genreTakes[style]?genreTakeHarmony(style,bars,seed,take):harmonyFor(key,bars,seed,style,14);
 const family=formFamily(style),span=family==='drift'?(style==='ambient'?4:2):['club','breakbeat'].includes(family)?2:1;
 const plan=old.map((_,bar)=>old[Math.floor(bar/span)%old.length]);
 // A bridge visits the relative area before the hook's original harmony returns.
 if(section==='Bridge')for(let i=0;i<plan.length;i++)plan[i]=(plan[i]+(keyList[key][1]?5:2))%7;
 return {old,plan,span};
}
function structuredScore(source,{style,key,bars,seed,section,song,take}){
 const family=formFamily(style),stage=song?.stage||0,total=bars*4;
 const {old,plan,span}=structuredHarmony(style,key,bars,seed,take,section);
 const [tonic,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
 const tone=d=>tonic+scale[(d%7+7)%7]+12*Math.floor(d/7);
 const percussion=new Set(['drums','shaker','tamb','rim','conga','ride','surface','swell']);
 const pads=new Set(['air','strings','choir']);
 const profile=takeProfile(style,take,14),parts=profile.parts;
 const colors=parts.filter(t=>!['chords','bass','drums','lead','arp','surface','swell','shaker','tamb','rim','conga','ride'].includes(t)&&!pads.has(t));
 const answer=colors[(Math.floor(stage/2)+cycleHash(seed,15019))%Math.max(1,colors.length)]||'lead';
 const quiet=['Rest','Breakdown'].includes(section),bridge=section==='Bridge',build=section==='Build';
 const transposed=source.filter(n=>n.track!=='lead').map(n=>{
  if(percussion.has(n.track))return {...n};
  const bar=Math.min(bars-1,Math.floor(n.beat/4));
  // Shift by diatonic degrees, keeping borrowed/chromatic color at the same offset.
  let best=0,error=Infinity;
  for(let d=-7;d<70;d++){const distance=Math.abs(n.pitch-tone(d));if(distance<error){best=d;error=distance}}
  let pitch=tone(best+plan[bar]-old[bar])+n.pitch-tone(best);
  const low=n.track==='bass'?24:48,high=n.track==='bass'?60:96;
  while(pitch<low)pitch+=12;while(pitch>high)pitch-=12;
  return {...n,pitch};
 });
 // Anchor inversions to the previous chord; do not jump the whole chord with its root.
 let previous=null;const voicings=[];
 for(let bar=0;bar<bars;bar++){
  const group=transposed.filter(n=>n.track==='chords'&&Math.floor(n.beat/4)===bar);
  const pitches=[...new Set(group.map(n=>n.pitch))].sort((a,b)=>a-b);
  const next=nearestVoicing(pitches,previous);voicings.push(next);previous=next;
  for(const n of group)n.pitch=next[pitches.indexOf(n.pitch)];
 }
 const result=[];
 for(const n of transposed){
  const bar=Math.floor(n.beat/4),local=n.beat%4,phase=bar%4,progress=n.beat/total;
  const foreground=colors.includes(n.track),space=phase===1||phase===3;
  // One player answers the lead. Other ornaments leave the same space open.
  if(foreground&&(!space||n.track!==answer||local<2))continue;
  if(n.track==='arp'&&(quiet||(phase===3&&local>=2)))continue;
  if(quiet&&['bass','drums','lead','arp',...colors].includes(n.track)&&progress>.25)continue;
  if(build&&foreground&&progress<.65)continue;
  if(build&&n.hit==='hat'&&progress<.35)continue;
  if(bridge&&n.track==='arp')continue;
  // Keep the genre's kick/snare grammar; vary only subdivisions and phrase endings.
  if(n.hit==='hat'&&phase===1&&Math.floor(local*4)%4===2)continue;
  if(n.track==='bass'&&phase===3&&local>3.35)continue;
  if(pads.has(n.track)&&voicings[bar]?.length){
   const chord=voicings[bar];n.pitch=chord.reduce((a,b)=>Math.abs(b-n.pitch)<Math.abs(a-n.pitch)?b:a,chord[0]);
   if(n.pitch<60)n.pitch+=12;
  }
  result.push(n);
 }
 // A reproducible question / answer motif with a cadence, rather than a fresh
 // random melody on each bar. Its rhythm belongs to the selected genre/palette.
 const exemplar=source.find(n=>n.track==='lead')||{voice:profile.lead,velocity:.59};
 // A bounded melodic walk supplies many motifs, with the palette's contour
 // acting as an influence rather than a fixed tune. Recall it on every hook.
 const motif=[];
 for(let i=0;i<6;i++){
  const pick=cycleHash(seed,15020+i*73+take*31);
  const anchor=profile.contour?.[i]??[0,2,4,6][pick%4];
  const previous=motif[i-1]??anchor;
  motif.push(i===0||pick%3===0?anchor:Math.max(0,Math.min(9,previous+[-2,-1,1,2][pick%4])));
 }
 const rhythms=family==='drift'?[[.5,2.5],[1,3]]:family==='club'?[[.5,1.75,3],[.75,2.5,3.25]]:
  family==='breakbeat'?[[.25,1.5,2.75],[.5,1.75,3.25]]:family==='intimate'?[[.5,2],[.75,2.5]]:[[0,1.5,2.5],[.5,1.75,3]];
 let rhythm=profile.melody?profile.melody.map(step=>step/4):[...rhythms[cycleHash(seed,15021)%rhythms.length]];
 // Keep the take's groove while allowing a pickup or an omitted inner note.
 rhythm=rhythm.filter((_,i)=>i===0||i===rhythm.length-1||cycleHash(seed,15040+i)%4!==0);
 if(cycleHash(seed,15041)%3===0&&rhythm[0]>.25)rhythm[0]-=.25;
 if(profile.swing)rhythm=rhythm.map(beat=>beat+(Math.round(beat*4)%4===2?profile.swing:0));
 for(let bar=0;bar<bars;bar++){
  const phase=bar%4,last=bar===bars-1;
  if(quiet||(build&&bar<bars-1)||phase===1)continue;
  const answerBar=phase===3,steps=answerBar?[2.5]:rhythm;
  for(const [i,offset] of steps.entries()){
   let interval=motif[(i+(phase===2?2:0))%motif.length];if(bridge)interval=4-interval;
   if(last||answerBar)interval=cycleHash(seed,15022)%2?2:0;
   let pitch=60+tone(plan[bar]+interval);while(pitch>84)pitch-=12;
   const maxGate=family==='drift'?2.6:family==='intimate'?1.1:profile.leadGate?profile.leadGate/4:.7;
   const duration=Math.min(maxGate,(steps[i+1]??4)-offset-.06);
   result.push({...exemplar,track:'lead',beat:bar*4+offset,pitch,duration,velocity:(exemplar.velocity||.6)*(answerBar?.86:1),voice:exemplar.voice||profile.lead});
  }
 }
 // Carry sustained chord/pad voices across a held harmony instead of reattacking
 // every bar. Gaps and intentional syncopated comping still articulate normally.
 const sustain=family==='drift'||['bloom','hold'].includes(profile.comp);
 const tied=[];
 for(const n of result.sort((a,b)=>a.beat-b.beat)){
  const canTie=pads.has(n.track)||(sustain&&n.track==='chords');
  const prev=canTie?tied.findLast(p=>p.track===n.track&&p.pitch===n.pitch&&p.voice===n.voice&&p.chordVoice===n.chordVoice):null;
  if(prev&&n.beat-prev.beat>2&&n.beat-(prev.beat+prev.duration)<.5&&n.beat>=prev.beat+prev.duration-.1){
   prev.duration=n.beat+n.duration-prev.beat;
  }else tied.push({...n});
 }
 // Copy non-index score metadata used by effects, exports and the visualizer.
 for(const k of Object.keys(source))if(!/^\d+$/.test(k))tied[k]=source[k];
 tied.harmonicPlan=plan;tied.form={family,span,stage,answer,description:quiet?'Space & sustain':build?'Building toward the return':bridge?'Contrasting answer':'Theme & response'};
 return tied;
}
