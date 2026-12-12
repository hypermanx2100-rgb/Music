const $=id=>document.getElementById(id);
const paths={
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 install:'<path d="M8 3H4v18h16v-5M13 4h7v7M20 4 9 15"/>',
 note:'<path d="M9 17V6l11-3v12M9 10l11-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/>',
 tempo:'<path d="m10 4-6 16h16L15 4zM4 16h16M12 16l7-12"/>',
 waves:'<path d="M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0"/>',
 shuffle:'<path d="M3 6h2c7 0 7 12 14 12h2m-3-3 3 3-3 3M3 18h2c3 0 4-2 5-4m4-5c1-2 3-3 5-3h2m-3-3 3 3-3 3"/>',
 hold:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
 unlock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0m-4 7v3"/>',
 infinity:'<path d="M12 12c-3-4-4-5-6-5a5 5 0 0 0 0 10c4 0 8-10 12-10a5 5 0 0 1 0 10c-2 0-3-1-6-5z"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 shrink:'<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 0h-6v6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6" stroke-width="2.5"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 drums:'<ellipse cx="12" cy="10" rx="9" ry="3"/><path d="M3 10v7a9 3 0 0 0 18 0v-7M5 2l5 6m10-6-6 6M7 13v6m10-6v6"/>',
 chords:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v8H5V4m11 0v8h-2V4M8 12v8m8-8v8"/>',
 arp:'<path d="M2 18h5v-5h5V8h5V3h5m-9 17h4v-4h5"/>',
 bass:'<path d="M2 12Q5-4 8 12t6 0 6 0h2M2 17q3-9 6 0t6 0 6 0"/>',
 bells:'<path d="M4 17c3-2 2-6 2-8a6 6 0 0 1 12 0c0 2-1 6 2 8ZM10 20q2 2 4 0"/>',
 lead:'<path d="M2 17V8l5 9V8l5 9V8l5 9V8l5 9"/>',

 sliders:'<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
 folder:'<path d="M3 7V5h6l2 3h9v11H3V7Z"/>',cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
 save:'<path d="M4 3h13l4 4v14H3V3h1Zm3 0v7h10V3M7 21v-7h10v7"/>',
 reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 1 7"/>',wave:'<path d="M1 12h3l2-5 3 11 3-15 3 17 3-12 2 4h3"/>',
 spark:'<path d="m12 3 1.9 6.2L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3V9Zm12 0a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
 sequence:'<path d="M3 6h7m4 0h7M3 12h3m4 0h8M6 18h6m4 0h5" stroke-width="3"/>',
 play:'<path d="m6 3 14 9-14 9Z" fill="currentColor"/>',pause:'<path d="M7 4v16m10-16v16" stroke-width="5"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/>',
 loop:'<path d="m15 3 4 4-4 4m4-4H7a4 4 0 0 0-4 4m6 10-4-4 4-4m-4 4h12a4 4 0 0 0 4-4"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let audio=new AudioEngine();
const retiredAudio=new Map();
function retireAudio(engine){
 clearTimeout(retiredAudio.get(engine));retiredAudio.delete(engine);engine.silence();engine.fm?.dispose();
 for(const node of [engine.master,engine.analyser,engine.dry,engine.wet,engine.convolver,engine.reverbReturn,engine.roomReturn,engine.wideTail,engine.centerTail,...engine.buses.values()])node.disconnect();
}
function crossfadeAudio(boundary){
 const previous=audio,next=new AudioEngine(previous.ctx);
 next.sharedImpulse=previous.convolver.buffer;next.noise=previous.noise;
 next.hallIR=previous.hallIR;next.surfaceBuffer=previous.surfaceBuffer;
 next.trackLevels={...previous.trackLevels};
 next.setReverb(previous.reverbEnabled,previous.reverbAmount);
 next.volume=previous.volume;next.samples=previous.samples;next.soundDesignEnabled=soundDesignEnabled;next.ready();next.context=null;
 next.fmEnabled=fmEnabled;if(previous.fm&&!previous.fm.failed){next.fm=new FMEngine(next);next.fm.ready.catch(()=>paintFM());next.fmStatus='ready'}
 next.master.gain.setValueAtTime(0,next.ctx.currentTime);
 next.master.gain.setValueAtTime(0,boundary);next.master.gain.linearRampToValueAtTime(next.volume,boundary+.24);
 previous.releaseVoices(boundary);previous.master.gain.setTargetAtTime(.0001,boundary,.22);
 retiredAudio.set(previous,setTimeout(()=>retireAudio(previous),Math.max(0,boundary-previous.ctx.currentTime)*1000+1400));
 audio=next;
}
let patchIndex=0, knobs=[...patches[0].knobs],seed=crypto.getRandomValues(new Uint32Array(1))[0],variation=1,score=[],position=0,playing=false,loop=false,token=0,origin=0,timer,frame,auditionTimer,toastTimer;
// Each pair of comparison links uses identical take parameters. Saved sessions
// always supply their own version, independently of the comparison links.
const study=new URLSearchParams(location.search);
const previousVersion=['chiptune','cafe','acidHouse','garage'].includes(study.get('demo'))?18:17;
const currentArrangementVersion=study.get('mix')==='original'?previousVersion:19;
let energyIndex=1;
let styleId='synthwave',pendingStyle=null,tempoHome=startingTempo(styleId,seed);
let soundDesignEnabled=false;
let fmEnabled=true;audio.fmEnabled=true;
let requestStyle=null,soundOverrides={},studioEnabled=true,mediaSource='live',freshOnPlay=false,voiceSeed=seed,takeIndex=0,pendingTake=null;
let styleGroup=Object.keys(catalogGroups)[0];
function groupForStyle(id){
  return Object.keys(catalogGroups).find(name=>catalogGroups[name].includes(id))||styleGroup;
}
function defaultInstrumentSound(track){
  if(track==='chords'&&patchIndex!==styles[styleId]?.patch)return patch().name;
  if(arrangementVersion>=19&&styleId==='chiptune')return chipNames[takeIndex][track]||chipExtras[track]||instruments[track].sound;
  if(arrangementVersion>=18){
    const name=waveSessions[styleId]?.[takeIndex]?.[track];
    if(name)return name;
  }
  if(arrangementVersion>=17){
    const profile=activeTakeProfile();
    const name=signatureVoice(styleId,track==='chords'?{chordVoice:profile.chord}:{voice:profile[track],track});
    if(name)return wavePairs[name].name;
  }
  if(arrangementVersion>=17&&track==='arp')return catalogSounds[score.find(n=>n.track==='arp')?.voice||'pluck'].name;
  if(arrangementVersion>=13&&styles[styleId]){
    const take=activeTakeProfile();
    if(track==='chords'&&patchIndex===styles[styleId].patch&&take.chord)return characterSounds[take.chord]?.name||'Cassette electric piano';
    if(take[track])return (track==='drums'?catalogKits:catalogSounds)[take[track]]?.name||instruments[track].sound;
    if(track==='drums'&&take.kit)return catalogKits[take.kit].name;
    if(track==='arp'&&arrangementVersion>=14&&genreTakes[styleId])return take.comp==='chips'?'Pulse arpeggio':take.comp==='lift'?'Bright saw pluck':'Soft pulse pluck';
  }
  if(track==='chords'&&arrangementVersion>=11&&patchIndex===styles[styleId]?.patch){
    return characterSounds[genreCharacter[styleId]?.chord]?.name||'Cassette electric piano';
  }
  if(track==='bass'&&arrangementVersion>=11&&styleId==='liquid')return catalogSounds.reese.name;
  const profile=catalogProfiles[styleId];
  if(profile){
    if(track==='drums')return catalogKits[profile.kit].name;
    if(track==='bass'||track==='lead')return catalogSounds[profile[track]].name;
    if(track==='arp')return profile.comp==='chips'?'Pulse arpeggio':profile.comp==='lift'?'Bright saw pluck':'Soft pulse pluck';
  }
  if(arrangementVersion>=7 && track==='arp' && styleId==='synthwave')return 'Saw pluck';
  return instruments[track].sound;
}
let song=null,arrangementVersion=currentArrangementVersion,mix=defaultMix('synthwave',currentArrangementVersion),held=null,section='Hook',sectionIndex=0;
let queuedSeed=null,chordNames=[],displayedBar=-1;
let invalidateQueue=()=>true;
$('bpm').value=tempoHome;
const newSeed=()=>{let value;do{value=crypto.getRandomValues(new Uint32Array(1))[0]}while(value===seed);return value};
const evolving=()=>arrangementVersion<19||$('evolve').checked;
const notesFor=(phraseSeed,part,context=song,key=$('key').value)=>arrange(key,+$('length').value,phraseSeed,styleId,part,arrangementVersion,context,{effects:evolving()&&$('evolveEffects').checked,voiceSeed,take:takeIndex,energy:energyIndex});
const activeTakeProfile=()=>arrangementVersion>=19?ensemble19(styleId,takeIndex,energyIndex):arrangementVersion>=17?ensemble17(styleId,takeIndex,energyIndex):arrangementVersion>=16?performanceProfile(styleId,takeIndex,energyIndex):takeProfile(styleId,takeIndex,arrangementVersion);
const currentKit=()=>soundOverrides.drums||(styleId==='chiptune'&&arrangementVersion>=19?null:arrangementVersion>=13?activeTakeProfile().kit:studioKit(styleId));
function instrumentSound(track){
  const id=soundOverrides[track];
  return id?(track==='drums'?catalogKits:catalogSounds)[id].name:defaultInstrumentSound(track);
}
function canAddInstrument(track){
  if(Object.hasOwn(mix,track)||styleId==='classic')return false;
  if(arrangementVersion>=17)return activeTakeProfile().optional.includes(track);
  if(arrangementVersion>=16)return performancePalette(styleId,takeIndex,energyIndex).includes(track);
  if(arrangementVersion>=14&&genreTakes[styleId])return catalogPalette(takeProfile(styleId,takeIndex,arrangementVersion)).includes(track);
  if(catalogProfiles[styleId])return catalogPalette(catalogProfiles[styleId]).includes(track);
  if(instruments[track].catalog)return false;
  if(instruments[track].style)return arrangementVersion>=8&&styleId===instruments[track].style;
  return arrangementVersion>=3||!['accent','organ','rim','mallet','clav'].includes(track);
}
function paintRange(input){
  input.style.setProperty('--fill',100*(+input.value-input.min)/(input.max-input.min)+'%');
}
const trackButtons=new Map();
function indicateParts(){
 // Follow score events in the current phrase. A resting part stays enabled.
 if(!mixerVisible)return;
 if(playing&&!reducedMotion.matches){
   const beat=position*bpm()/60,parts=new Set();
   for(const n of score){
     if(n.beat>beat)break;
     if(n.beat+Math.max(n.duration,.25)>beat&&mix[n.track]&&audio.trackLevels[n.track]!==0)parts.add(n.track);
   }
   for(const [track,button] of trackButtons)button.classList.toggle('sounding',parts.has(track));
 }else for(const button of trackButtons.values())button.classList.remove('sounding');
}
function paintRest(){
 const resting=score.resting;
 for(const [track,button] of trackButtons){
   const rests=track===resting&&mix[track];
   button.classList.toggle('resting',!!rests);
   button.querySelector('small').textContent=rests?'Resting':instrumentSound(track);
 }
 $('restStatus').hidden=!resting||!mix[resting];
 $('restStatus').textContent=$('restStatus').hidden?'':instruments[resting].name+' rests in this phrase. Your mix is unchanged.';
}
function mixer(){
  paintSoundDesign();
  trackButtons.clear();
  $('pads').replaceChildren();
  const count=Object.keys(mix).length;
  $('pads').style.setProperty('--tracks',count>9?Math.ceil(count/2):count);
  $('pads').style.setProperty('--compact',count>7?Math.ceil(count/2):Math.min(6,count));
  paintPatchName();
  $('sounds').hidden=styleId==='classic'||arrangementVersion<9;
  for(const [track,enabled] of Object.entries(mix)){
    const button=document.createElement('button');
    trackButtons.set(track,button);
    button.className='pad';button.setAttribute('aria-pressed',enabled);
    button.setAttribute('aria-label',instruments[track].name+' instrument');
    const title=document.createElement('b');title.textContent=instruments[track].name;
    const sound=document.createElement('small');sound.textContent=instrumentSound(track);
    const wrap=document.createElement('div'),slider=document.createElement('input');
    wrap.className='channel';
    const palette=['#64eec0','#81c9ff','#f994b3','#ffc16d','#b6a1ff','#68dbe6','#e9bb8f'];
    const index=['chords','bass','lead','drums','arp','air','strings'].indexOf(track);
    wrap.style.setProperty('--track',palette[index>=0?index:$('pads').childElementCount%palette.length]);
    const symbol=paths[track]?track:({keys:'chords',organ:'chords',clav:'chords',air:'waves',strings:'waves',swell:'waves',choir:'waves',shaker:'sequence',tamb:'sequence',surface:'wave',mallet:'bells'})[track]||'note';
    button.innerHTML='<i>'+icon(symbol)+'</i><span class="led"></span>';
    button.append(title,sound);
    slider.type='range';slider.min=0;slider.max=125;slider.value=Math.round(100*(audio.trackLevels[track]??1));
    slider.setAttribute('aria-label',instruments[track].name+' volume');
    const readout=document.createElement('output');
    const paint=()=>{readout.value=slider.value+'%';slider.setAttribute('aria-valuetext',readout.value);paintRange(slider)};
    slider.oninput=()=>{audio.setTrackLevel(track,+slider.value/100);paint()};paint();
    slider.ondblclick=()=>{slider.value=100;slider.oninput()};
    button.title=title.textContent+' · '+sound.textContent+' · Tap to mute or unmute';
    wrap.append(button,slider,readout);
    button.onclick=()=>{mix[track]=!mix[track];button.setAttribute('aria-pressed',mix[track]);audio.fade(track,mix[track]);paintRest();invalidateQueue();drawRoll()};
    $('pads').append(wrap);
  }
  paintRest();
  $('addInstrument').disabled=!Object.keys(instruments).some(canAddInstrument);
}
function holdUI(){
  const locked=$('mode').value!=='endless'||Boolean(held);
  $('songMotion').hidden=arrangementVersion<19;
  $('evolve').disabled=$('breathe').disabled=locked;
  $('drift').disabled=locked||!evolving()||arrangementVersion<6;
  $('modulate').disabled=$('evolveEffects').disabled=locked||!evolving()||arrangementVersion<12;
  $('hold').innerHTML='<i>'+icon(held?'unlock':'hold')+'</i><span>'+(held?'Release':'Hold groove')+'</span>';
  $('miniHold').innerHTML=icon(held?'unlock':'hold');$('miniHold').ariaLabel=held?'Release groove':'Hold groove';
  $('miniHold').setAttribute('aria-pressed',Boolean(held));
  $('hold').setAttribute('aria-pressed',Boolean(held));
  $('heldOptions').hidden=!held;
  $('mode').parentElement.dataset.fixed=$('mode').value==='fixed';
  $('loop').hidden=$('loop').disabled=$('mode').value==='endless'||Boolean(held);
}
function phraseTitle(){
  paintRest();
  $('trackKey').textContent=$('key').value;
  $('trackTempo').textContent=bpm()+' BPM';
  $('miniStatus').textContent=$('styleStatus').textContent+' · '+bpm()+' BPM';
  paintIntensities();
  $('seqname').textContent=section+' · '+String(variation).padStart(2,'0');
  $('journeyStatus').textContent=(held?'Held groove':section)+' · '+$('key').value+' · '+bpm()+' BPM'+(score.form?' · '+score.form.description:'');
  const key=$('key').value,style=styleId;
  const take=arrangementVersion>=14&&genreTakes[style]?takeProfile(style,takeIndex,arrangementVersion):null;
  const plan=score.harmonicPlan||(take?genreTakeHarmony(style,+$('length').value,seed,takeIndex):null);
  chordNames=arrangementVersion>=5 && style!=='classic'
    ? (plan||harmonyFor(key,+$('length').value,seed,style,arrangementVersion)).map(degree=>chordName(key,degree,style,score.harmonyFamily||take?.harmony)) : [];
  displayedBar=-1;
  $('harmony').hidden=!chordNames.length;
  showChord();
}
function showChord(){
  if(!chordNames.length)return;
  const bar=Math.min(chordNames.length-1,Math.floor(position*bpm()/240));
  if(bar===displayedBar)return;
  displayedBar=bar;
  $('harmonicBar').textContent='Bar '+(bar+1)+' of '+chordNames.length;
  $('currentChord').textContent=chordNames[bar];
  $('nextChord').textContent=bar+1<chordNames.length?'Next bar · '+chordNames[bar+1]:'';
}
function generateLabel(){
  $('generateLabel').textContent=queuedSeed!==null?'Cancel queued variation':playing?'Queue groove variation':'Vary this groove';
}
const patch=()=>patches[patchIndex];
const bpm=()=>Math.min(180,Math.max(45,Number($('bpm').value)||90));
const duration=()=>Number($('length').value)*4*60/bpm();
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600)}
Object.keys(keyList).forEach(k=>$('key').add(new Option(k,k)));
function fitCanvas(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3000000/Math.max(1,w*h)));
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);return {ctx,w,h,ratio};
}
let heroVisible=true,mixerVisible=true;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const musicVisualizer=new MusicVisualizer();
function drawHero(t=0){
  const {ctx,w,h}=fitCanvas($('waves'));if(!w||!h)return;
  musicVisualizer.read(audio.analyser,audio.ctx?.sampleRate||44100,playing);
  musicVisualizer.draw(ctx,w,h,t,reducedMotion.matches);
}
function drawRoll(){
 const {ctx,w,h}=fitCanvas($('roll')),bars=+$('length').value,total=bars*4;
 ctx.clearRect(0,0,w,h);ctx.font='9px monospace';ctx.textBaseline='top';
 for(let i=0;i<total;i++){const x=i*w/total;ctx.fillStyle=i%4===0?'#39343f':'#27242c';ctx.fillRect(x,0,1,h);if(i%4===0&&(w/bars>36||i%8===0)){ctx.fillStyle='#8d849b';ctx.fillText(String(i/4+1).padStart(2,'0'),x+5,4)}}
 for(let y=22;y<h;y+=10){ctx.fillStyle='#24212b';ctx.fillRect(0,y,w,1)}
 const active=score.filter(n=>mix[n.track]&&n.track!=='surface');
 const pitches=active.map(n=>n.pitch);
 if(!pitches.length)return;
 const low=Math.min(...pitches),range=Math.max(...pitches)-low||1;
 const yFor=pitch=>h-6-(pitch-low)/range*(h-25);
 const colors={drums:'#a47fad',bass:'#7b9bb6',chords:'#76648f',lead:'#b8a0e9',arp:'#afcfc7',bells:'#d8bd95',tamb:'#e0b885',shaker:'#c8b99c',keys:'#9dc6cb',air:'#9ba5ce',answer:'#dbb3db',swell:'#8db9bc',organ:'#b1a4ef',mallet:'#e6b597',clav:'#b5cb8c',rim:'#bc978e',accent:'#f0a5d0',choir:'#b5c4d3',strings:'#d9ad99',guitar:'#ceaa8a',harp:'#a5d4bb',conga:'#d8a979',ride:'#d3c8a9'};
 for(const n of active){
   ctx.fillStyle=colors[n.track];
   ctx.fillRect(n.beat*w/total+1,yFor(n.pitch),Math.max(2,n.duration*w/total-2),3);
 }
}
function paintKnobs(){
 document.querySelectorAll('.knob').forEach((el,i)=>{el.style.setProperty('--angle',knobs[i]*2.7+'deg');el.style.setProperty('--turn',(knobs[i]*2.7-135)+'deg');el.querySelector('input').value=knobs[i];el.querySelector('output').textContent=knobs[i]+'%'});
}
['Brightness','Motion','Space','Release'].forEach((name,i)=>{
 const el=document.createElement('label');el.className='knob';el.innerHTML='<span class="rotary"><span class="pointer"></span></span><span>'+name+'</span><output class="dialvalue"></output><input type="range" min="0" max="100" aria-label="'+name+'">';
 el.querySelector('input').oninput=e=>{knobs[i]=+e.target.value;paintKnobs()};$('knobs').append(el);
});
let lastTimeLabel='';
function updateTransport(){
 showChord();
 const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 $('playhead').style.left=Math.min(100,position/duration()*100)+'%';
 const timeLabel=fmt(position)+' <b>/</b> '+fmt(duration());
 if(lastTimeLabel!==timeLabel){$('time').innerHTML=timeLabel;lastTimeLabel=timeLabel}
 const label=playing&&audio.ctx?.state==='running'?'Pause':'Play';
 const bars=+$('length').value;
 const bar=Math.min(bars,Math.floor(position/duration()*bars)+1);
 const count=(held&&$('develop').value==='loop'?'Loop':section)+' · Bar '+bar+' / '+bars;
 if($('barCount').textContent!==count)$('barCount').textContent=count;
 $('beatProgress').style.setProperty('--bars',bars);
 $('beatProgress').style.setProperty('--progress',Math.min(100,position/duration()*100)+'%');
 if($('play').textContent!==label){
   const live=label==='Pause';
   const markup=icon(live?'pause':'play');
   $('play').innerHTML=markup+'<span class="sr">'+label+'</span>';$('play').ariaLabel=label+' sequence';
   $('miniPlay').innerHTML=markup;$('miniPlay').ariaLabel=label;
   document.body.classList.toggle('playing',live);
 }
 const state=label==='Pause'?'Now playing':position?'Paused':'Ready to play';
 if($('playerState').textContent!==state)$('playerState').textContent=state;
 updateMini();indicateParts();
}
function stop(reset=true){token++;clearInterval(timer);cancelAnimationFrame(frame);clearTimeout(auditionTimer);if(playing)position=Math.min(duration(),Math.max(0,audio.ctx.currentTime-origin));playing=false;pendingStyle=null;pendingTake=null;requestStyle=null;paintStyles();if(reset){position=0;queuedSeed=null}invalidateQueue=()=>true;generateLabel();for(const engine of [...retiredAudio.keys()])retireAudio(engine);audio.silence();playbackGate.pause();drawHero();$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition';updateTransport()}
function nextPhrase(){
  if(queuedSeed!==null){
    const intro=$('mode').value==='endless'&&arrangementVersion>=3;
    return {fresh:true,seed:queuedSeed,variation:variation+1,section:intro&&arrangementVersion<6?'Intro':'Hook',index:0,song:intro?{stage:0}:null};
  }
  if(held){
    const stages=['Hook','Bridge','Hook','Breakdown'];
    const idx=$('develop').value==='develop'?sectionIndex+1:0;
    const part=stages[idx%stages.length];
    return {seed:held.seed,variation:held.variation,section:part==='Hook'?held.section:part,index:idx,song:held.song||null};
  }
  if($('mode').value==='endless' && arrangementVersion>=3){
    if(arrangementVersion>=12){
      const next=journeyStep({style:styleId,seed,song,key:$('key').value,tempo:bpm(),home:tempoHome,
        drift:evolving()&&$('drift').checked,modulate:evolving()&&$('modulate').checked,version:arrangementVersion,energy:energyIndex});
      if(arrangementVersion>=19)phraseMotion(next,{evolve:evolving(),breathe:$('breathe').checked,previous:song,
        mix,levels:audio.trackLevels,overrides:soundOverrides,parts:activeTakeProfile().parts});
      return {...next,index:0,variation:variation+1};
    }
    const next=advanceSong(seed,song||{stage:0},styleId,arrangementVersion);
    return {...next,index:0,variation:variation+1};
  }
  if($('mode').value==='endless')return {seed:newSeed(),variation:variation+1,section:'Hook',index:0};
  if(loop)return {seed,variation,section,index:0,song};
  return null;
}
async function start(){
  $('recordedAudio').pause();mediaSource='live';
  stop(false);
  if(freshOnPlay&&!held){
    if(arrangementVersion>=13)applyStyle(styleId,makeTake(styleId,newSeed(),takeIndex,currentArrangementVersion,{previousEnergy:energyIndex}),true);
    else{seed=newSeed();voiceSeed=seed;variation++;position=0;resetPhrase()}
  }
  freshOnPlay=false;
  const request=token;
  let p=patch(),seconds=60/bpm(),length=duration(),styleAt=Infinity;
  try{
    const preload=score.filter(n=>n.track==='chords');
    if(p.program!==undefined){
      // Every generated chord is diatonic and lies in this range.
      for(let pitch=48;pitch<=88;pitch+=4){
        preload.push({pitch,velocity:.4});
        if(styleId==='classic'||arrangementVersion>=12)preload.push({pitch,velocity:.8});
      }
    }
    await audio.prepare(p,preload);
    if(studioEnabled&&mix.drums){
      // Give a cold kit a short head start. A slow or offline connection can
      // still play immediately with the synthesized kit.
      await Promise.race([loadStudioKit(audio.ctx,currentKit()),
        new Promise(resolve=>setTimeout(resolve,180))]);
    }
    if(request!==token)return;
    audio.ctx.onstatechange=()=>{if(playing)updateTransport()};
    audio.soundDesignEnabled=soundDesignEnabled;
    audio.setVaporMix(styleId==='vaporwave'&&arrangementVersion>=4,seconds);
    audio.setStudio(styleId,studioEnabled,seed,seconds);
    for(const track of Object.keys(instruments))audio.fade(track,Boolean(mix[track]),true);
    if(position>=length-.01)position=0;
    let current={notes:score,cursor:0},next=null;
    while(current.cursor<score.length&&(score[current.cursor].beat+score[current.cursor].duration)*seconds<=position)current.cursor++;
    origin=audio.ctx.currentTime+.04-position;playing=true;generateLabel();
    invalidateQueue=()=>{if(next?.started)return false;next=null;return true};
    let lastScheduledAt=-Infinity;
    requestStyle=(id,take=null)=>{
      pendingStyle=id===styleId&&!take?null:id;pendingTake=pendingStyle?take:null;
      if(pendingStyle){
        if((studioEnabled||arrangementVersion<10)&&(id!=='chiptune'||currentArrangementVersion<19))loadStudioKit(audio.ctx,take?performanceProfile(id,take.index,take.energy).kit||studioKit(id):studioKit(id));
        const safe=Math.max(audio.ctx.currentTime+.004,lastScheduledAt+.001),bar=4*seconds;
        styleAt=origin+Math.max(1,Math.ceil((safe-origin)/bar))*bar;
        if(styleAt>origin+length)styleAt=origin+length+(next?4*60/next.tempo:0);
        queuedSeed=null;invalidateQueue();generateLabel();
      }else styleAt=Infinity;
      paintStyles();
    };
    function schedulePart(part,base,now,beatSeconds){
      if(!part.started && base<Math.min(now+.16,styleAt)){
        audio.beginPhrase(part.notes,p,base,beatSeconds);
        part.started=true;
      }
      while(part.cursor<part.notes.length && base+part.notes[part.cursor].beat*beatSeconds<Math.min(now+.16,styleAt-.00001)){
        const n=part.notes[part.cursor++],when=base+n.beat*beatSeconds,actual=Math.max(now+.002,when);
        const hold=when+n.duration*beatSeconds-actual;
        if(hold>.02 && Object.hasOwn(mix,n.track) && (mix[n.track]||(!n.hit&&hold>.2))){
          audio.event(p,applyInstrumentSound(n,soundOverrides),actual,hold,knobs);lastScheduledAt=actual;
        }
      }
    }
    function schedule(){
      const now=audio.ctx.currentTime;
      if(pendingStyle&&now+.045>=styleAt){
        const boundary=Math.max(styleAt,now+.002);
        crossfadeAudio(boundary);
        applyStyle(pendingStyle,pendingTake);pendingStyle=null;pendingTake=null;styleAt=Infinity;
        p=patch();seconds=60/bpm();length=duration();
        audio.setVaporMix(styleId==='vaporwave',seconds);
        audio.setStudio(styleId,studioEnabled,seed,seconds);
        if(studioEnabled&&mix.drums)loadStudioKit(audio.ctx,currentKit());
        for(const track of Object.keys(instruments))audio.fade(track,Boolean(mix[track]),true);
        current={notes:score,cursor:0};next=null;origin=boundary;position=0;paintStyles();updateTransport();
      }
      if(now>=origin+length+.5){
        // A suspended tab may miss the boundary. Resume with the intended phrase.
        current.cursor=current.notes.length;origin=now-length;
      }
      schedulePart(current,origin,now,seconds);
      if(now+.16>=origin+length){
        if(!next && origin+length<styleAt-.00001){
          const spec=nextPhrase();
          if(spec){
            const drift=evolving()&&arrangementVersion>=6&&$('mode').value==='endless'&&$('drift').checked&&!held;
            const tempo=spec.tempo??(drift?sectionTempo(styleId,spec.section,tempoHome,bpm()):bpm());
            next={...spec,tempo,notes:notesFor(spec.seed,spec.section,spec.song,spec.key??$('key').value),cursor:0};
          }
        }
        if(next)schedulePart(next,origin+length,now,60/next.tempo);
        if(now>=origin+length){
          if(!next){if(!pendingStyle)stop();return}
          origin+=length;seed=next.seed;variation=next.variation;section=next.section;sectionIndex=next.index;song=next.song||null;
          if(next.tempo!==bpm()&&audio.echoTaps){
            audio.echoTaps.forEach((tap,i)=>tap.delayTime.setTargetAtTime((i+1)*.375*60/next.tempo,origin,.10));
          }
          seconds=60/next.tempo;$('bpm').value=next.tempo;length=duration();
          tempoHome=next.home??tempoHome;
          if(next.key&&next.key!==$('key').value){
            const previous=$('key').value;$('key').value=next.key;
            notify(previous+' → '+next.key);
          }
          if(next.fresh){queuedSeed=null;held=null;holdUI();generateLabel()}
          position=Math.max(0,now-origin);
          current=next;score=next.notes;next=null;phraseTitle();drawRoll();
        }
      }
      position=Math.max(0,now-origin);
    }
    let lastTransport=0;
    function tick(t){
      if(!playing)return;
      if(t-lastTransport>50){updateTransport();lastTransport=t}
      frame=requestAnimationFrame(tick);
    }
    schedule();timer=setInterval(schedule,40);frame=requestAnimationFrame(tick);musicVisualizer.start();
  }catch(err){if(request===token){stop();notify(err.message==='Tap Play to restore audio.'?err.message:'Audio could not start. Tap Play to try again.')}console.error(err)}
}
function refreshScore(){
  stop();freshOnPlay=false;resetPhrase();
}
function resetPhrase(){
  held=null;song=arrangementVersion>=3&&$('mode').value==='endless'?{stage:0,...(arrangementVersion>=16?{energy:energyIndex}:{})}:null;section=song&&arrangementVersion<6?'Intro':'Hook';sectionIndex=0;score=notesFor(seed,section);
  holdUI();phraseTitle();drawRoll();updateTransport();
}
function usePatch(index,values){stop();setPatch(index,values);mixer()}
function paintPatchName(){
 const automatic=arrangementVersion>=17&&patchIndex===styles[styleId]?.patch;
 $('patchTitle').textContent=automatic?defaultInstrumentSound('chords'):patch().name;
 $('category').textContent=automatic?styles[styleId].name:patch().category;
 $('synth').textContent=automatic?'Style default':patch().engine;
}
function setPatch(index,values){patchIndex=index;knobs=values?[...values]:[...patch().knobs];paintPatchName();$('patchCount').textContent=String(index+1).padStart(2,'0')+' / '+String(patches.length).padStart(2,'0');paintKnobs();drawHero()}
$('play').onclick=()=>playing&&audio.ctx?.state==='running'?stop(false):start();
$('stop').onclick=()=>{
  stop();freshOnPlay=!held&&styleId!=='classic';
  $('journeyStatus').textContent=freshOnPlay?'Next Play starts a new performance.':'Held groove · '+$('key').value;
};
$('loop').onclick=()=>{loop=!loop;invalidateQueue();$('loop').setAttribute('aria-pressed',loop)};
let lastVolume=70;
$('mute').onclick=()=>{const slider=$('volume');slider.value=+slider.value?0:lastVolume;slider.dispatchEvent(new Event('input'))};
$('volume').oninput=e=>{
 paintRange(e.target);
 const audible=+e.target.value>0;
 if(audible)lastVolume=+e.target.value;
 $('mute').innerHTML=icon(audible?'volume':'mute');$('mute').ariaLabel=$('mute').title=audible?'Mute':'Unmute';
 const volume=+e.target.value/100;audio.level(volume);
 if(!volume)for(const old of retiredAudio.keys())old.master.gain.setTargetAtTime(0,old.ctx.currentTime,.015);
};
$('generate').onclick=()=>{
  if(pendingStyle)requestStyle(styleId);
  if(queuedSeed!==null){
    if(!invalidateQueue()){notify('The next phrase is starting');return}
    queuedSeed=null;generateLabel();notify('Queued variation canceled');return;
  }
  if(playing){
    const ready=invalidateQueue();
    queuedSeed=newSeed();generateLabel();
    notify(ready?'New variation queued for the end of this phrase':'New variation queued after the incoming phrase');
    return;
  }
  seed=newSeed();voiceSeed=seed;variation++;refreshScore();start();
};
$('prev').onclick=()=>usePatch((patchIndex+patches.length-1)%patches.length);$('next').onclick=()=>usePatch((patchIndex+1)%patches.length);
$('reset').onclick=()=>{knobs=[...patch().knobs];paintKnobs();notify('Patch controls reset')};
$('audition').onclick=async()=>{
 $('recordedAudio').pause();stop();const request=token,p=patch();
 const tone=score.find(n=>n.track==='chords')||{pitch:62},notes=[{...tone,velocity:.75}];
 try{
   await audio.prepare(p,notes);if(request!==token)return;
   const when=audio.ctx.currentTime+.02;
   const beat=60/bpm();
   if(studioEnabled||score.character||(score.groove && patchIndex===styles[styleId].patch)){
     audio.soundDesignEnabled=soundDesignEnabled;audio.setVaporMix(styleId==='vaporwave',beat);audio.setStudio(styleId,studioEnabled,seed,beat);
     audio.beginPhrase(score,p,when,beat);audio.fade('chords',true,true);
     audio.event(p,{...notes[0],track:'chords'},when,1.45,knobs);
   }else audio.sound(p,notes[0],when,1.45,knobs);
   $('audition').innerHTML='<i>'+icon('wave')+'</i>Playing';
   auditionTimer=setTimeout(()=>{
     audio.silence();playbackGate.pause();$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition';
   },2700);
 }
 catch{if(request===token){stop();notify('This instrument could not load. Try again.')}}
};
$('key').onchange=()=>{$('modulate').checked=false;refreshScore()};
$('length').onchange=refreshScore;$('bpm').onchange=()=>{tempoHome=bpm();$('bpm').value=tempoHome;$('drift').checked=false;refreshScore()};
const d=$('dialog'),body=$('dialogBody');
function show(title){$('dialogTitle').textContent=title;body.replaceChildren();if(!d.open)d.showModal()}
function choice(name,detail,color,selected,click){const b=document.createElement('button');b.className='pick'+(selected?' selected':'');const sw=document.createElement('span');sw.className='swatch';sw.style.setProperty('--accent',color);const txt=document.createElement('span');txt.textContent=name;const small=document.createElement('small');small.textContent=detail;txt.append(small);b.append(sw,txt);b.onclick=click;body.append(b)}
function library(){show('Patch Library');patches.forEach((p,i)=>{
 const automatic=arrangementVersion>=17&&i===styles[styleId]?.patch;
 const title=automatic?$('patchTitle').textContent:p.name;
 const label=automatic&&i!==patchIndex?'Style default':title;
 choice(label,automatic?styles[styleId].name+' · Style default':p.category+' · '+p.engine,p.color,i===patchIndex,()=>{usePatch(i);d.close()});
})}
function saved(){try{return JSON.parse(localStorage.getItem('phaseform.sessions.v1')||'[]')}catch{return []}}
function sessions(){show('Saved Sessions');const list=saved();if(!list.length){body.innerHTML='<p class="empty">Your saved sessions will appear here. Use “Save session” to keep a patch and its composition on this device.</p>';return}
 list.forEach(s=>choice(s.name,patches[s.patch].name+' · '+s.key+' · '+s.bpm+' BPM',patches[s.patch].color,false,()=>{
  $('key').value=s.key;$('length').value=s.bars;$('bpm').value=s.bpm;styleId=s.style||'classic';styleGroup=groupForStyle(styleId);tempoHome=s.tempoHome??s.bpm;$('evolve').checked=s.evolve??true;$('breathe').checked=s.breathe??true;$('drift').checked=Boolean(s.drift);$('modulate').checked=Boolean(s.modulate);$('evolveEffects').checked=s.evolveEffects??true;freshOnPlay=false;$('mode').value=s.mode||'fixed';arrangementVersion=s.arrangementVersion||1;takeIndex=s.take??0;energyIndex=intensityIndex(s.energy);studioEnabled=s.studio??(arrangementVersion>=10);setSoundDesign(s.soundDesign===true);setFM(s.fm===true,false);setReverb(s.reverb?.enabled!==false,s.reverb?.amount??50);mix=restoreMix(s.mix);audio.trackLevels=Object.fromEntries(Object.entries(s.levels||{}).filter(([k,v])=>Object.hasOwn(instruments,k)&&v>=0&&v<=1.25&&Number.isFinite(v)));soundOverrides=arrangementVersion>=9?validSounds(s.sounds):{};loop=Boolean(s.loop);$('loop').setAttribute('aria-pressed',loop);mixer();seed=s.seed;voiceSeed=s.voiceSeed??seed;variation=s.variation;usePatch(s.patch,s.knobs);refreshScore();section=s.section||'Hook';song=s.song||null;score=notesFor(seed,section);held=s.held||null;sectionIndex=s.sectionIndex||0;$('develop').value=s.develop||'loop';holdUI();phraseTitle();drawRoll();d.close();notify('Session loaded')
 }));
}
$('save').onclick=()=>{
 show('Save session');body.innerHTML='<form><label>Session name<input class="dialoginput" required maxlength="64"></label><button class="primary">Save session</button></form>';
 const input=body.querySelector('input');input.value=$('trackName').textContent+' '+String(variation).padStart(2,'0');input.select();
 body.querySelector('form').onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;
 const session={levels:audio.trackLevels,reverb:{enabled:audio.reverbEnabled,amount:audio.reverbAmount},energy:energyIndex,fm:fmEnabled,soundDesign:soundDesignEnabled,take:takeIndex,voiceSeed,tempoHome,evolve:$('evolve').checked,breathe:$('breathe').checked,drift:$('drift').checked,modulate:$('modulate').checked,evolveEffects:$('evolveEffects').checked,name:input.value.trim(),patch:patchIndex,knobs,seed,variation,arrangementVersion,style:styleId,mix,studio:studioEnabled,sounds:soundOverrides,mode:$('mode').value,section,song,held,sectionIndex,develop:$('develop').value,loop,key:$('key').value,bars:+$('length').value,bpm:bpm()};
 try{localStorage.setItem('phaseform.sessions.v1',JSON.stringify([session,...saved()]));d.close();notify('Session saved on this device')}catch{notify('Device storage is unavailable')}
 }
};
$('browse').onclick=library;$('close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{if(b.dataset.nav==='library')library();else if(b.dataset.nav==='sessions')sessions();else window.scrollTo({top:0,behavior:'smooth'})});
new ResizeObserver(()=>{drawHero();drawRoll()}).observe(document.querySelector('.content'));
for(const name of Object.keys(catalogGroups)){
 const button=document.createElement('button');
 button.type='button';button.textContent=name;button.setAttribute('aria-controls','styles');
 button.onclick=()=>{
   styleGroup=name;paintStyles();$('styles').scrollLeft=0;
   const row=$('styleGroups');
   row.scrollLeft=button.offsetLeft-row.offsetLeft-(row.clientWidth-button.offsetWidth)/2;
 };
 $('styleGroups').append(button);
}
for(const [id,style] of Object.entries(styles)){
 const button=document.createElement('button');
 button.className='styleChoice';button.dataset.style=id;
 const name=document.createElement('span'),detail=document.createElement('small');
 name.textContent=style.name;
 const check=document.createElement('i');check.innerHTML=icon('check');
 button.append(check,name,detail);
 button.onclick=()=>{
   if(playing){requestStyle(id);return}
   if(id!==styleId){stop();applyStyle(id)}
 };
 $('styles').append(button);
}
function paintVariants(){
 const list=$('variantChoices'),family=styles[styleId];
 $('variantPanel').hidden=!family;
 if(!family)return;
 const compare=$('compareMixes');
 compare.hidden=!['chiptune','vaporwave','synthwave','garage','acidHouse','cafe'].includes(styleId);
 compare.href='/listen/waves#'+styleId;
 if(list.dataset.style!==styleId){
  list.dataset.style=styleId;list.replaceChildren();
  for(const [index,variant] of takesFor(styleId,currentArrangementVersion).entries()){
   const button=document.createElement('button');
   button.className='variantChoice';button.type='button';
   button.textContent=variant.name.replace(/\b[a-z]/g,c=>c.toUpperCase());
   if(styleId==='chiptune')button.title=Object.values(chipNames[index]).join(' · ');
   button.onclick=()=>{
    if(arrangementVersion===currentArrangementVersion&&index===takeIndex){
     if(pendingStyle)requestStyle(styleId);
     return;
    }
    // Hold the seed and tempo. Honor manual key locks when changing modes.
    const take={seed,index,key:$('key').value,bpm:bpm(),energy:energyIndex};
    if(styleId==='chiptune'&&arrangementVersion>=19&&$('modulate').checked)take.key=chipKey(take.key,index);
    if(playing)requestStyle(styleId,take);else{stop();applyStyle(styleId,take)}
   };
   list.append(button);
  }
 }
 for(const [index,button] of [...list.children].entries()){
  const active=arrangementVersion>=14&&takeIndex===index;
  button.setAttribute('aria-pressed',active);
  button.dataset.queued=!!pendingTake&&pendingTake.index===index&&!active;
  if(active&&list.scrollWidth>list.clientWidth){
   list.scrollLeft+=button.getBoundingClientRect().left-list.getBoundingClientRect().left-(list.clientWidth-button.offsetWidth)/2;
  }
 }
}
function paintStyles(){
 paintVariants();
 for(const group of $('styleGroups').children)group.setAttribute('aria-pressed',group.textContent===styleGroup);
 const active=styles[styleId]?.name||'Original patch';
 $('styleStatus').textContent=active;
 const takeName=arrangementVersion>=13&&styleId!=='classic'?takeProfile(styleId,takeIndex,arrangementVersion).name:patch().name;
 $('trackName').textContent=$('miniTrack').textContent=takeName.replace(/\b[a-z]/g,c=>c.toUpperCase());
 $('miniStatus').textContent=active+' · '+bpm()+' BPM';
 paintIntensities();
 $('miniNext').disabled=$('newTake').disabled=styleId==='classic';
 $('newTake').lastElementChild.textContent=pendingTake?'Cancel take':'New take';
 $('takeStatus').textContent=pendingTake?'Next bar · '+takeProfile(styleId,pendingTake.index,currentArrangementVersion).name+' · '+pendingTake.bpm+' BPM':pendingStyle?'Next bar · '+styles[pendingStyle].name:'';
 $('styles').style.setProperty('--count',catalogGroups[styleGroup].length);
 for(const button of $('styles').children){
   const id=button.dataset.style,queued=pendingStyle===id;
   button.hidden=!catalogGroups[styleGroup].includes(id);
   if(!button.hidden&&!button.querySelector('canvas'))button.prepend(styleCover(id));
   button.setAttribute('aria-pressed',id===styleId);button.dataset.queued=queued;
   button.lastElementChild.textContent=queued?'Next bar':[performanceStyles[id].ranges[0][0],performanceStyles[id].ranges[3][1]].join('–')+' BPM';
 }
}
function applyStyle(id,take=null,respectLocks=false){
 take??=makeTake(id,newSeed(),-1,currentArrangementVersion);
 if(id!==styleId)audio.trackLevels={};
 styleId=id;seed=take.seed;takeIndex=take.index;energyIndex=intensityIndex(take.energy);voiceSeed=seed;variation=1;queuedSeed=null;freshOnPlay=false;
 if(!respectLocks||$('modulate').checked)$('key').value=take.key;
 if(!respectLocks||$('drift').checked){tempoHome=take.bpm;$('bpm').value=tempoHome}
 if(arrangementVersion<10)studioEnabled=true;
 arrangementVersion=currentArrangementVersion;soundOverrides={};mix=takeMix(id,takeIndex,currentArrangementVersion,energyIndex);position=0;
 setPatch(styles[id].patch);resetPhrase();mixer();paintStyles();generateLabel();
}
$('newTake').onclick=()=>{
 if(pendingTake){requestStyle(styleId);return}
 const take=makeTake(styleId,newSeed(),arrangementVersion>=13?takeIndex:-1,currentArrangementVersion,{previousEnergy:energyIndex});
 if(playing)requestStyle(styleId,take);
 else{stop();applyStyle(styleId,take)}
};
$('evolve').onchange=()=>{
 if(!evolving()){voiceSeed=seed;tempoHome=bpm()}
 invalidateQueue();holdUI();
 if(playing)notify('Evolve '+(evolving()?'on':'off')+' from the next phrase');
};
$('breathe').onchange=()=>{invalidateQueue();if(playing)notify('Breathe '+($('breathe').checked?'on':'off')+' from the next phrase')};
$('drift').onchange=()=>{tempoHome=bpm();invalidateQueue()};
$('modulate').onchange=()=>invalidateQueue();
$('evolveEffects').onchange=()=>{voiceSeed=seed;if(playing)invalidateQueue();else refreshScore()};
$('mode').onchange=()=>{if(!playing&&!held&&!position)refreshScore();else{invalidateQueue();holdUI()}};
$('hold').onclick=()=>{
 if(pendingStyle)requestStyle(styleId);
 if(!invalidateQueue()){notify('The next phrase is starting. Try Hold again in a moment.');return}
 if(queuedSeed!==null){
   queuedSeed=null;generateLabel();
 }
 if(held){held=null;$('mode').value='endless'}
 else{held={seed,variation,section,song,key:$('key').value};sectionIndex=0;$('develop').value='loop'}
 invalidateQueue();holdUI();
};
$('develop').onchange=()=>{sectionIndex=0;invalidateQueue()};
function paintSoundDesign(){
 const available=Boolean(toneStyles[styleId]);
 $('genreTone').checked=soundDesignEnabled;$('genreTone').disabled=!available;
 $('genreToneStatus').textContent=available?(soundDesignEnabled?'On · '+toneStyles[styleId].description:'Shape the filter, envelope and space for this style.'):'Available with a music style.';
}
function setSoundDesign(enabled){
 soundDesignEnabled=enabled;audio.setSoundDesign(enabled);paintSoundDesign();
}
$('genreTone').onchange=()=>setSoundDesign($('genreTone').checked);
function setReverb(enabled,amount){
 audio.setReverb(enabled,amount);
 for(const engine of retiredAudio.keys())engine.setReverb(audio.reverbEnabled,audio.reverbAmount);
 $('reverbEnabled').checked=audio.reverbEnabled;
 $('reverbAmount').value=audio.reverbAmount;$('reverbAmount').disabled=!audio.reverbEnabled;
 $('reverbAmount').setAttribute('aria-valuetext',audio.reverbAmount+' percent');
 $('reverbValue').value=audio.reverbAmount+'%';paintRange($('reverbAmount'));
}
$('reverbEnabled').onchange=()=>setReverb($('reverbEnabled').checked,+$('reverbAmount').value);
$('reverbAmount').oninput=()=>setReverb($('reverbEnabled').checked,+$('reverbAmount').value);
$('sounds').onclick=()=>{
 show('Instrument sounds');
 const mode=document.createElement('label'),toggle=document.createElement('input');
 mode.className='studioToggle';toggle.type='checkbox';toggle.checked=studioEnabled;
 mode.append(toggle,document.createTextNode('Studio mix'));body.append(mode);
 toggle.onchange=()=>{
   studioEnabled=toggle.checked;
   if(playing){
     audio.setStudio(styleId,studioEnabled,seed,60/bpm());
     audio.stage?.phrase(score,origin,60/bpm());
     if(studioEnabled)loadStudioKit(audio.ctx,currentKit());
   }
 };
 for(const [track,ids] of Object.entries(selectableSounds)){
   const row=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select');
   row.className='soundSelect';select.id='sound-'+track;label.htmlFor=select.id;label.textContent=track==='drums'?'Drum kit':instruments[track].name;
   const missing=!Object.hasOwn(mix,track);
   if(missing){
     const prompt=new Option('Choose a sound to add…','add');prompt.disabled=true;select.add(prompt);
   }
   select.add(new Option('Style default · '+defaultInstrumentSound(track),''));
   for(const id of ids)select.add(new Option((track==='drums'?catalogKits:catalogSounds)[id].name,id));
   select.value=missing?'add':soundOverrides[track]||'';
   select.onchange=()=>{
     if(select.value)soundOverrides[track]=select.value;
     else delete soundOverrides[track];
     if(!Object.hasOwn(mix,track)){mix[track]=true;audio.fade(track,true);drawRoll()}
     if(track==='drums'&&studioEnabled&&audio.ctx)loadStudioKit(audio.ctx,currentKit());
     mixer();
   };
   row.append(label,select);body.append(row);
 }
};
$('addInstrument').onclick=()=>{
 show('Add instrument');
 for(const [track,instrument] of Object.entries(instruments)){
   if(!canAddInstrument(track))continue;
   choice(instrument.name,instrumentSound(track),'#bba1ef',false,()=>{mix[track]=true;audio.fade(track,true);if(track==='drums'&&studioEnabled&&audio.ctx)loadStudioKit(audio.ctx,currentKit());mixer();drawRoll();d.close()});
 }
};
const hero=document.querySelector('.hero'),views=$('visualModes');
if(visualModesList.includes(study.get('view')))musicVisualizer.mode=study.get('view');
function closeViews(){
 views.hidden=true;$('viewPicker').setAttribute('aria-expanded','false');
}
for(const mode of visualModesList){
 const button=document.createElement('button');button.type='button';button.textContent=mode[0].toUpperCase()+mode.slice(1);
 button.setAttribute('aria-pressed',musicVisualizer.mode===mode);
 if(musicVisualizer.mode===mode)$('viewName').textContent=button.textContent;
 button.onclick=()=>{
   musicVisualizer.mode=mode;
   try{localStorage.setItem('phaseform.visual',mode)}catch{}
   $('viewName').textContent=button.textContent;
   for(const b of views.children)b.setAttribute('aria-pressed',b===button);
   closeViews();$('viewPicker').focus({preventScroll:true});drawHero();
 };
 views.append(button);
}
$('viewPicker').onclick=()=>{
 views.hidden=!views.hidden;$('viewPicker').setAttribute('aria-expanded',!views.hidden);
 if(!views.hidden)views.querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
document.addEventListener('click',e=>{if(!views.hidden&&!views.contains(e.target)&&!$('viewPicker').contains(e.target))closeViews()});
function updateMini(){
 const hidden=heroVisible||(!playing&&!position);
 if($('mini').hidden!==hidden)$('mini').hidden=hidden;
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{mixerVisible=entry.isIntersecting;if(mixerVisible)indicateParts()}).observe($('pads'));
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;updateMini()}).observe(hero);
$('miniPlay').onclick=()=>$('play').click();
$('miniNext').onclick=()=>$('newTake').click();
$('miniHold').onclick=()=>$('hold').click();
$('returnToPlayer').onclick=()=>hero.scrollIntoView({block:'center',behavior:reducedMotion.matches?'instant':'smooth'});
$('showExport').onclick=()=>{
 show('Export audio');
 const detail=document.createElement('p');
 detail.textContent=(held?'Held groove':$('trackName').textContent)+' · '+$('length').value+' bars · Stereo';
 body.append(detail,$('exportPanel'));
};
d.addEventListener('close',()=>{
 if(body.contains($('exportPanel')))document.querySelector('.seq').append($('exportPanel'));
});
$('export').addEventListener('click',()=>{if(d.open)d.close()});
function resizeHero(){
 requestAnimationFrame(()=>{
   const full=Boolean(hero.classList.contains('expanded')||document.fullscreenElement);
   document.body.classList.toggle('fullscreen',full);
   $('expand').title=$('expand').ariaLabel=full?'Exit fullscreen':'Fullscreen visualizer';
   $('expand').innerHTML=icon(full?'shrink':'expand');drawHero();
 });
}
$('expand').onclick=async()=>{
 closeViews();
 if(document.fullscreenElement){await document.exitFullscreen()}
 else if(hero.classList.contains('expanded'))hero.classList.remove('expanded');
 else{try{await hero.requestFullscreen()}catch{hero.classList.add('expanded')}}
 resizeHero();
};
new ResizeObserver(()=>drawHero()).observe($('waves'));
document.addEventListener('fullscreenchange',resizeHero);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(!views.hidden){closeViews();$('viewPicker').focus();return}
   if(hero.classList.contains('expanded')){hero.classList.remove('expanded');resizeHero()}
 }
 if(e.code==='Space'&&!e.repeat&&!d.open&&e.target===document.body){e.preventDefault();$('play').click()}
});

// Keep exported playback on the native media path, independent of Web Audio
// suspension when a phone locks its screen.
$('recordedAudio').onplay=()=>{stop();mediaSource='recording'};
$('repeatRecording').onchange=()=>{$('recordedAudio').loop=$('repeatRecording').checked};
// Recover a browser interruption without generating a new take or changing the mix.
let audioRecovery=null;
async function recoverAudio(){
 if(document.hidden||!playing||audio.ctx?.state==='running'||audioRecovery)return;
 const engine=audio,request=token;
 audioRecovery=playbackGate.unlock(engine.ctx);
 try{await audioRecovery}catch{
  if(request===token&&playing){stop(false);notify('Audio was interrupted. Tap Play to resume.')}
 }finally{audioRecovery=null;if(playing)updateTransport()}
}
document.addEventListener('visibilitychange',recoverAudio);
window.addEventListener('pageshow',recoverAudio);
window.addEventListener('focus',recoverAudio);
if('mediaSession' in navigator){
 navigator.mediaSession.metadata=new MediaMetadata({title:'Phaseform',artist:'Sound Studio'});
 navigator.mediaSession.setActionHandler('play',()=>mediaSource==='recording'?$('recordedAudio').play():start());
 navigator.mediaSession.setActionHandler('pause',()=>mediaSource==='recording'?$('recordedAudio').pause():stop(false));
}
$('resetLevels').onclick=()=>{
 for(const slider of $('pads').querySelectorAll('input')){slider.value=100;slider.oninput()}
 notify('Instrument levels reset');
};
const demos={
 chiptune:{seed:4581,index:0,key:'C major',energy:2,bpm:144},
 cafe:{seed:4581,index:0,key:'F major',energy:1,bpm:112},
 acidHouse:{seed:4581,index:0,key:'A minor',energy:2,bpm:134},
 garage:{seed:4581,index:0,key:'F major',energy:2,bpm:132},
 synthwave:{seed:4581,index:0,key:'D minor',energy:2,bpm:113},
 vaporwave:{seed:4581,index:0,key:'F major',energy:1,bpm:70}
};
const demo=study.get('demo');
if(Object.hasOwn(demos,demo)){styleId=demo;styleGroup=groupForStyle(styleId)}
const initialTake=Object.hasOwn(demos,demo)?demos[styleId]:makeTake(styleId,seed,-1,currentArrangementVersion);
seed=voiceSeed=initialTake.seed;
takeIndex=initialTake.index;energyIndex=initialTake.energy;mix=takeMix(styleId,takeIndex,currentArrangementVersion,energyIndex);$('key').value=initialTake.key;tempoHome=initialTake.bpm;$('bpm').value=tempoHome;
setPatch(styles[styleId].patch);paintFM();mixer();refreshScore();drawHero();paintRange($('volume'));paintRange($('reverbAmount'));

if(Object.hasOwn(demos,demo)){
 const card=$('styles').querySelector('[aria-pressed=true]');
 const family=$('styleGroups').querySelector('[aria-pressed=true]');
 for(const active of [card,family])if(active){
  const row=active.parentElement;
  row.scrollLeft=active.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-active.offsetWidth)/2;
 }
}
if(document.documentElement.hasAttribute('data-hosted')){
  const install=$('install'),standalone=matchMedia('(display-mode: standalone)');
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let promptEvent=null;
  const updateInstall=()=>{install.hidden=standalone.matches||navigator.standalone||(!promptEvent&&!ios)};
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event;updateInstall()});
  window.addEventListener('appinstalled',()=>{promptEvent=null;install.hidden=true});
  standalone.addEventListener('change',updateInstall);
  install.onclick=async()=>{
    if(promptEvent){
      const event=promptEvent;promptEvent=null;await event.prompt();await event.userChoice;updateInstall();
    }else{
      show('Install Phaseform');
      body.innerHTML='<p class="empty">In Safari, open the Share menu, choose <b>Add to Home Screen</b>, then tap <b>Add</b>.</p>';
    }
  };
  updateInstall();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
}

function paintFM(){
 $('fmEngine').checked=fmEnabled;
 $('fmEngineStatus').textContent=!fmEnabled?'Original instruments · FM is off.':audio.fmStatus==='unavailable'?'FM could not load. Original instruments are playing.':audio.fmStatus==='ready'?'MSFA engine ready · Six-operator FM instruments.':'MSFA engine · Loads on Play. Turn off to compare.';
}
async function setFM(enabled,prepare=true){
 fmEnabled=enabled;audio.fmEnabled=enabled;$('fmEngine').checked=enabled;
 if(!enabled)audio.fm?.panic();
 if(enabled&&prepare&&playing){await audio.prepare(patches[1],[])}
 paintFM();
}
$('fmEngine').onchange=()=>setFM($('fmEngine').checked);
document.addEventListener('fmstatus',paintFM);

function paintIntensities(){
 const panel=$('intensityChoices');if(!panel)return;
 const available=Boolean(performanceStyles[styleId]);$('intensityPanel').hidden=!available;
 if(!available)return;
 if(!panel.children.length)for(const [index,name] of intensityNames.entries()){
  const button=document.createElement('button');button.className='intensityChoice';button.textContent=name;button.dataset.energy=index;
  const bars=document.createElement('i');bars.ariaHidden=true;
  bars.innerHTML=[1,2,3,4].map(n=>'<b style="height:'+(n*3+2)+'px;opacity:'+(n<=index+1?1:.22)+'"></b>').join('');
  button.prepend(bars);
  button.onclick=()=>{
   if(arrangementVersion>=currentArrangementVersion&&energyIndex===index&&!pendingTake)return;
   const take=makeTake(styleId,newSeed(),takeIndex,currentArrangementVersion,{energy:index});
   if(arrangementVersion>=19){
    take.index=pendingTake?.index??takeIndex;
    take.key=$('key').value;
    if(!$('drift').checked)take.bpm=bpm();
   }
   if(playing)requestStyle(styleId,take);else{stop();applyStyle(styleId,take)}
  };panel.append(button);
 }
 for(const button of panel.children){
  const index=+button.dataset.energy;
  button.setAttribute('aria-pressed',arrangementVersion>=16&&energyIndex===index);
  button.dataset.queued=Boolean(pendingTake&&pendingTake.energy===index);
  button.title=performanceStyles[styleId].ranges[index].join('–')+' BPM';
  button.setAttribute('aria-label',intensityNames[index]+', '+button.title);
 }
 $('intensityDescription').textContent=arrangementVersion<16?'Saved arrangement. Choose an intensity or New take to start a new performance.':
  performanceStyles[styleId].focus;
}
