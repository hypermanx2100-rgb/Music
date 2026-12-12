// Version 17. Patterns use sixteenth-note positions. The existing 61 ensembles
// supply the players, backbeat and basic rhythm. Each genre supplies the hooks,
// answer timing, register, and the way a hook connects to its next chord.
const scoresByStyle = {
 //                        chord degrees                   second half of hook      answer          sustain   lead centre
 synthwave: {cycles:['0526','0563','5260','0536','3065'], reply:[0,4,7,10,12],  fills:[2,6,11],   gate:1.25,center:72},
 vaporwave: {cycles:['3214','3250','0352','2514','3105'], reply:[3,10,14],      fills:[4,11],     gate:2.7, center:68},
 chillwave: {cycles:['3504','5304','0325','2534','0503'], reply:[2,6,12],       fills:[3,9,14],   gate:1.9, center:70},
 darksynth: {cycles:['0056','0206','0504','0063','0654'], reply:[0,3,6,8,14],   fills:[0,7,12],   gate:.62, center:66},
 chiptune:  {cycles:['0453','5034','0414','5403','3504'], reply:[0,3,4,6,10,12,14],fills:[0,6,8,12],gate:.48,center:75},
 house:     {cycles:['1414','5354','2314','5153','3505'], reply:[2,5,10,13],    fills:[2,7,10,14],gate:.44, center:70},
 deepHouse: {cycles:['5251','1514','3140','0352','2531'], reply:[3,6,13],       fills:[3,10,14],  gate:.9,  center:68},
 acidHouse: {cycles:['0003','0060','0500','0030','0606'], reply:[3,7,10],       fills:[2,11],     gate:.29, center:69},
 techno:    {cycles:['0005','0020','0050','0300','0600'], reply:[1,7,11],       fills:[3,9,14],   gate:.26, center:65},
 dubTechno: {cycles:['0003','0053','0300','0060','0203'], reply:[6,13],         fills:[2,11],     gate:.54, center:66},
 trance:    {cycles:['0563','5260','0526','3650','3056'], reply:[0,4,6,8,10,14],fills:[2,6,12],   gate:1.35,center:74},
 liquid:    {cycles:['0536','6350','3052','5263','5063'], reply:[0,7,10,14],    fills:[2,7,12],   gate:1.65,center:71},
 jungle:    {cycles:['0053','0630','3600','0205','5006'], reply:[1,4,8,11],     fills:[2,9,15],   gate:.76, center:67},
 garage:    {cycles:['5140','3251','1540','3452','3035'], reply:[1,4,7,10,14],  fills:[2,5,11],   gate:.48, center:71},
 breakbeat: {cycles:['0063','0056','0635','0306','6023'], reply:[0,3,7,11,14],  fills:[2,8,11],   gate:.67, center:69},
 futureBass:{cycles:['3504','5340','5043','3450','0415'], reply:[0,3,8,11,14],  fills:[0,5,10],   gate:1.05,center:73},
 lofi:      {cycles:['2514','3251','1405','0351','3514'], reply:[2,7,11],       fills:[3,6,12],   gate:1.32,center:67},
 tripHop:   {cycles:['0354','0506','6030','0025','0524'], reply:[4,11,14],      fills:[2,9],      gate:1.84,center:66},
 ambient:   {cycles:['0305','3053','0523','0350','5032'], reply:[2,11],         fills:[4,12],     gate:3.5, center:73},
 cafe:      {cycles:['1405','2514','0514','3251','1400'], reply:[0,3,6,8,10,14],fills:[1,6,10],   gate:1.15,center:70}
};
function songForm(style,seed,e){
 const base=performanceForm(style,seed,e),family=formFamily(style);
 // Separate statements of the theme with space for the rhythm section.
 const form=base.map((section,i)=>section==='Hook'&&i>0&&base[i-1]==='Hook'&&i%2?'Verse':section);
 if(family==='club'||family==='breakbeat'){
  const b=form.findIndex(s=>s==='Bridge'||s==='Breakdown');
  if(form[b+1]!=='Build')form.splice(b+1,0,'Build');
 }else if(family==='drift'&&e<2&&form.length>5)form.splice(1,1);
 return form;
}
function ensemble17(style,take,energy){
 const p=performanceProfile(style,take,energy);
 if(style==='vaporwave'){
  p.colors=[['strings','mallet'],['bells','harp'],['strings','guitar'],['organ','mallet']][take];
  p.swing=[.10,.14,.06,.16][take];p.pad='choir';
 }
 const responding=[...new Set([...p.colors,p.rules.color])];
 const ambient=style==='ambient';
 p.parts=[...new Set(['chords','lead',...(!ambient?['bass','drums']:[]),
  ...(p.parts.includes('arp')?['arp']:[]),p.pad,responding[0],...(energy>1?[responding[1]]:[]),
  ...(!ambient&&energy>0?[p.perc]:[]),p.texture])].filter(Boolean);
 p.responding=responding;
 p.optional=[...new Set([...responding,'arp',...(!ambient?[p.perc]:[])])].filter(t=>!p.parts.includes(t));
 return p;
}
function orchestrateSong({style,key,seed,bars,section,song,take=0,energy=1,effects=true,voiceSeed=seed,version=17}){
 const e=intensityIndex(energy),modern=version>=19,p=modern?ensemble19(style,take,e):ensemble17(style,take,e),chart=scoresByStyle[style],r=p.rules;
 const stage=song?.stage||0,quiet=section==='Rest'||section==='Breakdown',bridge=section==='Bridge';
 const verse=section==='Verse',build=section==='Build',kind=r.rhythm,total=bars*4;
 const atmospheric=['vapor','ambient','hazy'].includes(kind),sparse=['techno','acid','dub'].includes(kind);
 const four=['house','deep','techno','acid','dub','trance'].includes(kind),broken=['liquid','jungle','garage','breaks'].includes(kind);
 const random=salt=>cycleHash(seed,17000+take*700+salt)/4294967296;
 const pick=(set,salt)=>set[Math.floor(random(salt)*set.length)];
 const [tonic,major]=keyList[key],scale=major?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
 const tone=d=>tonic+scale[(d%7+7)%7]+12*Math.floor(d/7);
 const near=(pitch,center)=>pitch+12*Math.round((center-pitch)/12);
 const span=quiet?Math.max(2,r.span[e]):Math.min(r.span[e],bars/2);
 const session=version>=18&&waveSessions[style]?.[take];
 const cycles=modern&&kind==='chip'&&take===3?['0564','0354','5024','0304']:session?session.cycles:chart.cycles;
 const cycle=pick(cycles,1),turnaround=pick(cycles.filter(v=>v!==cycle),2);
 const plan=Array.from({length:bars},(_,i)=>{
  const group=Math.floor(i/span),slot=group%4;
  let degree=+(group>=4&&slot>=2?turnaround:cycle)[slot];
  if(bridge)degree=(degree+(major?5:2))%7;
  if(verse&&slot===3)degree=+turnaround[3];
  // Save diminished chords for short passing motion.
  if(degree===(major?6:1))degree=4;
  return degree;
 });
 const extended=['soul','warm','jazz'].includes(p.harmony)||style==='vaporwave';
 const chords=[];let prior;
 for(const degree of plan){
  const steps=extended?[0,2,4,6]:[0,2,4];
  const base=steps.map(i=>48+tone(degree+i));
  if(base[0]>59)for(let i=0;i<base.length;i++)base[i]-=12;
  const chord=nearestVoicing(base,prior);prior=chord;
  // Keep the ninth above the seventh, out of the bass register.
  if(style==='vaporwave'){
   const ninth=near(tone(degree+8),72);
   chords.push([...chord,ninth<=chord.at(-1)?ninth+12:ninth]);
  }else chords.push(chord);
 }
 const notes=[],barEnergy=[],swing=Math.min(.17,p.swing||0);
 const time=step=>step/4+(step%4===2?swing:step%2?swing*.42:0);
 function add(track,beat,pitch,duration,velocity,extra={}){
  if(beat<0||beat>=total||duration<.025)return;
  notes.push({track,beat,pitch,duration:Math.min(total-beat,duration),velocity:clamp(velocity,.04,.92),...extra});
 }
 // First and last gestures are landmarks. Interior intervals come from a
 // bounded walk, so repeating a motif over new harmony retains its contour.
 const motif=[pick([0,2,4],3)];
 for(let i=1;i<8;i++)motif.push(clamp(motif[i-1]+pick([-2,-1,-1,1,1,2,3],4+i),-2,8));
 const useMotif=p.melody||[[0,6,12],[3,9,14],[4,11],[2,5,10,14]][take];
 const sorted=values=>Array.from(new Set(values)).sort((a,b)=>a-b);
 const baseRhythm=sorted([...useMotif,...(random(13)<.55?[pick(chart.reply,14)]:[])]);
 const rhythm=performanceRhythms[kind],kick=pick(rhythm.kick,15);
 const downbeat=four?[0,4,8,12]:(p.kick||kick.map(t=>t*4));
 const arpShape=pick([[0,1,2,3,2,1,0,2],[2,1,0,1,3,1,2,1],[0,2,1,2,0,1,3,2]],16);
 const alternate=stage>0&&stage%3!==0;
 let lastLead=chart.center;
 for(let bar=0;bar<bars;bar++){
  const base=bar*4,phase=bar%4,ending=phase===3||bar===bars-1,response=bar%2===1;
  const progress=bar/(bars-1),degree=plan[bar],chord=chords[bar];
  const level=clamp(performanceEnergy(style,e,section,bar,bars,seed,stage)-(verse?.85:0)+(modern&&!quiet?song?.density||0:0),0,3),intensity=Math.round(level);
  barEnergy.push(level);
  if(modern&&kind==='chip'){
   writeChipBar({add,bar,degree,plan,near,tone,pick,take,stage,quiet,verse,bridge,build,intensity,ending});
   continue;
  }
  const change=!bar||plan[bar-1]!==degree;
  let count=1;while(plan[bar+count]===degree)count++;
  const touch=(i,spread=.06)=>1+(random(80+bar*23+i)-.5)*spread*2;
  const swung=(step,lag=0)=>base+time(step)+lag;
  const at=(track,step,note,dur,v,more={},lag=0)=>add(track,swung(step,lag),note,Math.min(dur,4-time(step)-lag),v*touch(step),more);
  const gap=(steps,i)=>time(steps[i+1]??16)-time(steps[i]);
  // Hold common pad pitches across the harmonic span. A few sustained voices
  // carry the tail through a rest, including sections with no rhythm players.
  if(change){
   const top=chord.at(-1),low=chord[1];
   for(const [i,n] of [low,top].entries()){
    const pitch=i?near(n,71):near(n,60);
    const delay=i*.047;
    add(p.pad,base+delay,pitch,count*4-.09-delay,(atmospheric?.30:.22)*(quiet?1.12:1),{pan:i?.32:-.32});
   }
  }
  let comp=catalogChords[p.comp]||catalogChords.lift;
  if(kind==='vapor')comp=p.comp.map(([t,len])=>[t*4,len*4,.85]);
  const held=quiet||kind==='ambient'||(atmospheric&&intensity===0)||(!four&&p.comp==='bloom')||(['retro','trance','industrial'].includes(kind)&&intensity===0);
  if(held)comp=change?[[0,count*16-.34,.86]]:[];
  else if(kind==='jazz'&&response)comp=[[2,3,.75],[7,2.5,.58],[12,3,.82]];
  else if((kind==='house'||kind==='deep')&&response&&intensity>0)comp=[[2,2.2,.8],[7,1.6,.61],[10,2.6,.88],...(ending?[]:[[14,1.5,.59]])];
  else if(intensity===0&&comp.length>1)comp=[[comp[0][0],Math.min(9,comp[0][1]*1.8),.76]];
  if(modern&&!session&&!held)comp=answerComp(kind,comp,bar,take,intensity);
  for(const [j,[step,length,vel]] of comp.entries()){
   const strum=atmospheric||kind==='jazz'||kind==='lofi'?.021:.006;
   const delayed=swung(step);
   const duration=held?count*4-.09:Math.min(length/4,swung(comp[j+1]?.[0]??16)-delayed-.018);
   for(const [i,pitch] of chord.entries()){
    const roll=(response&&atmospheric?chord.length-1-i:i)*strum;
    add('chords',delayed+roll,pitch,duration-roll,(.63-i*.038)*vel*touch(j),{
     ...(p.chord==='cassette'?{}:{chordVoice:p.chord}),timbre:.76+level*.11+progress*.09,
     ...(kind==='retro'&&held&&bar===0&&stage%3===0?{scoop:-52}:{}),
    });
   }
  }
  if(p.texture==='surface'&&!bar)add('surface',0,60,total,.38,{offset:random(33)});
  if(p.texture==='swell'&&(ending||build&&bar===bars-2)&&(!quiet||bar===bars-1))
   at('swell',build?4:8,72,build?2.93:1.92,build?.32:.19);
  if(quiet)continue;
  if(kind!=='ambient'&&(!build||progress>=.23)){
   let kicks=downbeat;
   if(intensity===0&&!four&&kicks.length>2)kicks=[kicks[0],kicks.find(k=>k>=8)??10];
   if(!four&&response&&intensity>0)kicks=sorted([0,...kick.map(t=>4*t).filter(s=>s>0)]);
   if(modern&&intensity>0){
    if(kind==='garage')kicks=response?[0,5,10]:[0,7,10];
    if(kind==='jungle'&&response)kicks=ending?[0,3,6,10,13]:[0,7,10];
    if(kind==='breaks'&&response)kicks=[0,3,8,10];
    if(kind==='trip'&&response)kicks=[0,6,11];
   }
   if(!four&&ending&&intensity>1)kicks=sorted([...kicks.filter(s=>s<13),pick([13,14,15],22+bar)]);
   if(build&&bar===bars-1)kicks=kicks.filter(s=>s<12);
   const snare=intensity===0&&rhythm.quietSnare?rhythm.quietSnare.map(v=>v*4):
     (p.snare||rhythm.snare.map(t=>t*4));
   const drum=(step,hit,volume,late=0)=>at('drums',step,{kick:36,snare:38,hat:42}[hit],hit==='hat'?.085:.21,volume,{hit,kit:p.kit},late);
   const lag=['vapor','lofi','trip','jazz'].includes(kind)?.028:0;
   for(const step of kicks)drum(step,'kick',step===0?.82:step%4?.56:.73);
   const ghosts=modern&&kind==='jungle'&&intensity>0?(ending?[2,7,9,11,14,15]:[3,7,11]):broken&&intensity>0?pick([[7,11],[3,15],[6,10,14]],35+phase):[];
   const fill=ending&&(build||intensity>=2&&random(40+bar+stage)>.4)&&!atmospheric&&!sparse;
   for(const step of sorted([...snare,...ghosts,...(fill?[13,14,15]:[])])){
    const backbeat=snare.includes(step)&&step%4===0;
    drum(step,'snare',backbeat?(kind==='jazz'?.39:.66):fill&&step>=13?.22+.1*(step-13):.19,lag);
   }
   const offbeats=[2,6,10,14],hatBase=p.hat||offbeats;
   const hats=intensity===0?[2,10]:intensity===1?hatBase:
     sorted([...hatBase,...offbeats,...(intensity===3?[0,4,8,12,3,7,15]:[0,8])]);
   for(const step of hats){
    if((ending&&step>=13)||(kind==='jazz'&&step%4===0))continue;
    drum(step,'hat',(step%4===2?.34:step%2?.15:.22)*(atmospheric?.7:1),.004*random(67+step));
   }
  }
  if(kind!=='ambient'){
   // Bass articulates the pocket, with a short pickup approaching the next root.
   let line=kind==='vapor'?p.line.map(t=>t*4):p.line;
   if(intensity===0)line=kind==='jazz'?[0,8]:[0];
   else if(kind==='jazz')line=intensity>=2?[0,4,8,12]:[0,8];
   else if(kind==='trance')line=intensity>=2?[2,5,6,10,13,14]:[2,6,10,14];
   else if(kind==='acid')line=sorted([...line,...(intensity>1?[0,3,6,9,11,14]:[0,7])]);
   else if(intensity>=2)line=sorted([...line,...(kind==='retro'||kind==='industrial'?[0,2,6,8,10,14]:[0,6,10])]);
   else if(line.length>5)line=line.filter((s,i)=>i%2===0||s===14);
   if(ending&&intensity>=1&&!atmospheric&&kind!=='jazz')line=sorted([...line.filter(s=>s<14),14]);
   if(modern&&intensity>0){
    if(kind==='jazz'&&take!==2)line=[0,4,8,12];
    if(kind==='trance'&&intensity>=2)line=intensity===3?[1,2,3,5,6,7,9,10,11,13,14,15]:[2,5,6,10,13,14];
    if(kind==='garage'&&response)line=[0,3,7,10,14];
    if(kind==='dub')line=response?[0,10]:[0,6,12];
    if(kind==='liquid')line=response?[0,10]:[0,6,12];
    if(kind==='jungle'&&response)line=[0,6,11];
    if(kind==='future'&&response)line=[0,6,10];
   }
   if(build&&progress<.4)line=[0];
   for(const [i,step] of line.entries()){
    const next=plan[bar+1]??plan[0],bassPitch=near(tone(degree),kind==='jazz'?41:37);
    const approach=step>=12&&i===line.length-1&&intensity>=1&&next!==degree;
    const leap=i===0?0:kind==='jazz'?[0,2,4,6][i]:pick([0,0,4,7],410+i+phase*13);
    let pitch=bassPitch+tone(degree+leap)-tone(degree);
    if(approach)pitch=kind==='jazz'?near(tone(next),40)-1:near(tone(next-1),39);
    const articulation=['acid','retro','chip','trance','industrial'].includes(kind)?.76:kind==='jazz'?.9:.94;
    const gate=Math.min(gap(line,i)*articulation,intensity===0?3.6:atmospheric?2.3:broken?1.8:1.35);
    at('bass',step,pitch,gate,i===0?.72:step%4?.55:.64,{voice:p.bass,slide:kind==='acid'&&i>0&&random(470+step)>.54});
   }
   const percussion={ride:[0,4,6,8,12,14],conga:[3,6,10,13],rim:[4,11,12],tamb:[2,6,10,14],shaker:[1,3,5,7,9,11,13,15]};
   for(const [i,step] of percussion[p.perc].entries()){
    if(ending&&step>12||intensity===0&&i%2)continue;
    at(p.perc,step,p.perc==='conga'?55+i%3*3:70,.12,(i%2?.25:.38)*(p.perc==='tamb'?.64:.83));
   }
  }
  // A two-bar question and answer. The melody keeps its opening gesture
  // when it returns, then develops the rhythm and closes on a chord tone.
  const leadBar=(!response||bridge&&!ending)&&(!verse||phase===2)&&(!build||progress>=.65);
  if(leadBar){
   const variation=phase===2||bar>=4&&alternate;
   let steps=variation?sorted([baseRhythm[0],...chart.reply.filter(s=>s>baseRhythm[0])]):baseRhythm;
   if(variation&&alternate)steps=sorted([...steps.filter((_,i)=>i!==1),pick(chart.reply,491+stage)]);
   if(e>=2&&!sparse&&!verse&&!atmospheric)steps=sorted([...steps,...chart.reply.slice(1,e===3?5:3)]);
   if(intensity===0)steps=kind==='ambient'||sparse?[steps[0]]:[steps[0],Math.max(steps[0]+5,steps.at(-1))].filter(v=>v<16);
   if(sparse)steps=steps.slice(0,intensity<2?1:2);
   if(bridge)steps=chart.reply.filter((_,i)=>!response||i<2);
   for(const [i,step] of steps.entries()){
    const last=i===steps.length-1;
    let d=motif[(i+(variation&&i>0?2:0))%motif.length];
    if(bridge)d=4-d;
    if(!i||step%8===0)d=2*Math.round(d/2);
    if(last&&variation)d=pick([0,2,4],499);
    const pitch=near(tone(degree+d),.42*lastLead+.58*chart.center+Math.min(2,intensity));
    lastLead=pitch;
    const envelope=Math.min(gap(steps,i)*.93,chart.gate*(intensity===0?2.25:intensity>=2?.85:1.23)*(last?1.45:1));
    const gesture=last&&envelope>.72&&['retro','trance','hazy','liquid'].includes(kind)&&variation;
    at('lead',step,pitch,envelope,i===0?.64:last?.58:.52,{voice:p.lead,...(gesture?{scoop:-85}:{})},atmospheric||kind==='jazz'?.027:0);
   }
  }
  // Every addable player has a real part. Extra colours trade the answer or
  // play a short pickup while the first player rests.
  if(response&&!build||build&&ending){
   for(const [index,track] of p.responding.entries()){
    let steps=chart.fills;
    if(index===0){
     if(e===0||ending&&alternate)steps=steps.slice(0,1);
     else if(ending)steps=steps.slice(0,2);
    }else if(index===1&&ending)steps=[kind==='ambient'?12:14];
    else if(index===2&&!ending)steps=[0];
    else continue;
    for(const [i,step] of steps.entries()){
     const pitch=near(chord[(i+index+(ending?0:1))%chord.length],['bells','harp'].includes(track)?75:66);
     const extra=track==='accent'?{bend:ending?-84:49,flutter:1}:track==='guitar'?{voice:'nylon'}:track==='harp'?{voice:'harp'}:{};
     at(track,step,pitch,Math.min(gap(steps,i)*.86,atmospheric?1.95:kind==='house'?.35:.82),index?.33:.47,extra);
    }
   }
  }
  if(!ending||build){
   const interval=r.arp[e]*(bridge||verse?2:1);
   const pitches=chord.slice(0,3);pitches.push(pitches[0]+12);
   for(let j=0;j*interval<4;j++){
    if((leadBar&&intensity<2&&j*interval>=2)||(build&&progress<.4))continue;
    const idx=arpShape[(j+(response?2:0))%arpShape.length];
    const pitch=pitches[idx]+(pitches[0]<57?12:0);
    const v=(j%4===0?.32:.225)*(leadBar?.73:1);
    at('arp',4*j*interval,pitch,Math.min(.82,interval*(atmospheric?.8:.59)),v,{voice:kind==='chip'?'pulse':intensity<2?'pluck':'spark'});
   }
  }
 }
 if(modern&&!session&&kind!=='chip')shapeEnsemble(notes,kind,total);
 if(session)arrangeWaves(notes,{style,take,plan,seed,section,stage,e,p,barEnergy,tone,near,add,pick,random});
 notes.sort((a,b)=>a.beat-b.beat);
 if(style==='vaporwave')notes.groove={style,seed,windows:[],hall:true};
 notes.take=take;notes.takeVersion=session?18:modern?19:17;notes.intensity=e;
 const result=evolvingPerformance(notes,{style,key,seed,section,song,effects,voiceSeed,version});
 if(modern&&kind==='chip')result.production.room*=.24;
 for(const n of result){
  const activity=barEnergy[Math.floor(n.beat/4)];
  // Leave the attack transient audible without letting repeated hats and
  // jingles mask the upper harmonics of sustained notes.
  if(modern&&song?.density&&n.track==='arp')n.velocity*=1+.16*song.density;
  if(n.hit==='hat')n.velocity*=.82;
  if(n.track==='tamb')n.velocity*=.70;

  if(n.track==='choir'&&style==='vaporwave')n.velocity*=.79;
  if(n.track==='bass'&&style==='vaporwave')n.velocity*=1.12;
  if(n.expression){n.expression.tone*=.83+activity*.115;n.expression.attack*=1.12-activity*.085}
  if(quiet)n.velocity*=.91-.25*(n.beat/total);
  if(build)n.velocity*=.70+.33*(n.beat/total);
 }
 if(modern)applyPhraseRest(result,song);
 result.harmonicPlan=plan;result.harmonyFamily=style==='vaporwave'?'ninth':p.harmony;
 result.performance={energy:e,name:intensityNames[e],barEnergy,answer:p.responding[0],span,focus:r.focus};
 result.form={description:quiet?'Sustained harmony':verse?'Rhythm variation':bridge?'Melodic inversion':build?'Building to the hook':'Call and response'};
 return result;
}
