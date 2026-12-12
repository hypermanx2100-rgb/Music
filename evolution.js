// Musical decisions are seeded separately from note generation. A saved phrase
// reproduces its voicing, articulation and production choices in the renderer.
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
function relatedKeys(key){
  const [root,major]=keyList[key];
  return Object.keys(keyList).filter(next=>{
    const [pitch,mode]=keyList[next],distance=(pitch-root+12)%12;
    return mode===major?[5,7].includes(distance):distance===(major?9:3);
  });
}
function journeyStep({style,seed,song,key,tempo,home,drift,modulate,version=12,energy=1}){
  const next=advanceSong(seed,song||{stage:0},style,version,energy);
  let nextKey=key,nextHome=home;
  if(next.seed!==seed){
    const cycle=(song?.cycle||0)+1,sinceKey=(song?.sinceKey||0)+1;
    next.song={...next.song,cycle,sinceKey,lastKey:song?.lastKey};
    if(drift){
      const [lo,hi]=version>=16?performanceStyles[style].ranges[intensityIndex(energy)]:grooves[style].range;
      const target=version>=16?lo+cycleHash(next.seed,16420)%(hi-lo+1):startingTempo(style,next.seed);
      nextHome=clamp(home+clamp(target-home,-6,6),lo,hi);
    }
    if(modulate&&(sinceKey>=2||cycleHash(next.seed,723)%3!==0)){
      let choices=relatedKeys(key).filter(candidate=>candidate!==song?.lastKey);
      if(!choices.length)choices=relatedKeys(key);
      // Keep a style's preferred mode more often, while allowing relative keys.
      const preferred=keyList[genreCharacter[style].key][1];
      choices=choices.concat(choices.filter(candidate=>keyList[candidate][1]===preferred));
      nextKey=choices[cycleHash(next.seed,727)%choices.length]||key;
      if(nextKey!==key)Object.assign(next.song,{lastKey:key,fromKey:key,sinceKey:0});
    }
  }
  return {...next,key:nextKey,home:nextHome,
    tempo:drift?(version>=16?performanceTempo(style,energy,next.section,nextHome,tempo):sectionTempo(style,next.section,nextHome,tempo)):tempo};
}
function productionProfile(style,seed,section,stage=0){
  const unit=salt=>cycleHash(seed,salt)/4294967296;
  const quiet=['Rest','Breakdown'].includes(section);
  const contours={Verse:[.72,.94],Hook:[.86,1.06],Build:[.55,1.20],Bridge:[.82,.96],Breakdown:[.72,.84],Rest:[.80,.48]};
  const contour=contours[section]||contours.Hook;
  return {
    section,seed,
    tone:.82+unit(8101)*.36,attack:.82+unit(8102)*.36,
    release:.85+unit(8103)*.32,motion:.75+unit(8104)*.5,
    cutoff:contour.map(value=>value*(.88+unit(8110+stage)*.23)),
    echo:(quiet?1.22:section==='Build'?.78:1)*(.86+unit(8111+stage)*.25),
    room:(quiet?1.16:section==='Build'?.82:1)*(.92+unit(8112+stage)*.16),
    width:clamp(.82+unit(8106)*.3,0,1.12),
    // More bloom for sustained styles; keep chip and jazz articulation dry.
    chorus:['chiptune','cafe','acidHouse','techno'].includes(style)?0:
      (['vaporwave','ambient','chillwave','trance'].includes(style)?.18:.09)
  };
}
function evolvingPerformance(notes,{style,key,seed,section,song,effects=true,voiceSeed=seed,version=17}){
  const stage=song?.stage||0;
  const production=productionProfile(style,effects?seed:voiceSeed,effects?section:'Hook',effects?stage:0);
  if(notes.take!==undefined){
    const take=takeProfile(style,notes.take,notes.takeVersion);production.room*=take.space;production.echo*=take.space;
  }
  const palette=notes.takeVersion>=17?ensemble17(style,notes.take,notes.intensity):notes.takeVersion>=16?performanceProfile(style,notes.take,notes.intensity):notes.takeVersion>=14?takeProfile(style,notes.take,notes.takeVersion):catalogProfiles[style];
  const colors=palette?[palette.pad,...palette.colors,palette.perc]:
    {synthwave:['air','answer','arp'],vaporwave:['bells','shaker','air'],house:['clav','organ','tamb'],liquid:['keys','shaker','air']}[style];
  const resting=colors[cycleHash(seed,8300+stage)%colors.length];
  const restBar=cycleHash(seed,8301+stage)%4;
  const result=[];
  for(const original of notes){
    const n={...original};
    // Keep the hook and rhythm section recognizable. A supporting player can
    // sit out a bar on a return, independently of the user's instrument fader.
    if(version<19&&stage>0&&section!=='Build'&&n.track===resting&&Math.floor(n.beat/4)%4===restBar)continue;
    if(!['drums','tamb','shaker','rim','ride','conga','swell','surface'].includes(n.track)){
      const tick=Math.round(n.beat*96)+n.pitch*131;
      const touch=cycleHash(seed,8400+tick)/4294967296;
      n.expression={tone:production.tone*(.94+.12*touch),attack:production.attack,
        release:production.release,motion:production.motion,width:production.width,touch};
      n.velocity*=.96+.08*touch;
    }
    result.push(n);
  }
  if(notes.groove)result.groove=notes.groove;
  result.character=style;result.performanceSeed=seed;result.production=production;
  if(notes.take!==undefined)result.take=notes.take;
  if(notes.takeVersion!==undefined)result.takeVersion=notes.takeVersion;
  result.key=key;
  return result;
}

// Motion belongs to the incoming phrase. Capture it once so a held groove,
// exports and a saved replay have the same instrumentation and articulation.
function phraseMotion(next,{evolve,breathe,previous,mix,levels={},overrides={},parts}){
 const {song,section,seed}=next;
 const stage=song.stage,cycle=song.cycle||0;
 const roll=salt=>cycleHash(seed,19000+37*stage+cycle*71+salt);
 const quiet=section==='Rest'||section==='Breakdown';
 const target=quiet?0:section==='Build'?.42:section==='Verse'?-.46:(roll(1)%17-8)/12;
 song.density=evolve?clamp((previous?.density||0)*.35+target,-.82,.82):0;
 song.resting=null;
 if(!breathe||!stage||quiet||previous?.resting||section==='Build'||roll(2)%100>=62)return;
 // An instrument the listener has added or adjusted is never volunteered.
 const active=parts.filter(t=>mix[t]&&(levels[t]??1)>0&&!['surface','swell'].includes(t));
 if(active.length<4)return;
 const candidates=active.filter(t=>!['air','choir','strings','chords','drums'].includes(t)&&
   !overrides[t]&&(levels[t]??1)===1);
 if(candidates.length)song.resting=candidates[roll(3)%candidates.length];
}
function applyPhraseRest(score,song){
 const part=song?.resting;
 if(!part||!score.some(n=>n.track===part))return;
 for(let i=score.length-1;i>=0;i--)if(score[i].track===part)score.splice(i,1);
 score.resting=part;
}
