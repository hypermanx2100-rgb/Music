const $=id=>document.getElementById(id);
const paths={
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
const audio=new AudioEngine();
let patchIndex=0, knobs=[...patches[0].knobs],seed=crypto.getRandomValues(new Uint32Array(1))[0],variation=1,score=[],position=0,playing=false,loop=false,token=0,origin=0,timer,frame,auditionTimer,toastTimer;
const currentArrangementVersion=10;
let styleId='synthwave',pendingStyle=null,tempoHome=startingTempo(styleId,seed);
let requestStyle=null,soundOverrides={},studioEnabled=true;
let styleGroup=Object.keys(catalogGroups)[0];
function groupForStyle(id){
  return Object.keys(catalogGroups).find(name=>catalogGroups[name].includes(id))||styleGroup;
}
function defaultInstrumentSound(track){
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
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const notesFor=(phraseSeed,part,context=song)=>arrange($('key').value,+$('length').value,phraseSeed,styleId,part,arrangementVersion,context);
function instrumentSound(track){
  const id=soundOverrides[track];
  return id?(track==='drums'?catalogKits:catalogSounds)[id].name:defaultInstrumentSound(track);
}
function canAddInstrument(track){
  if(Object.hasOwn(mix,track)||styleId==='classic')return false;
  if(catalogProfiles[styleId])return catalogPalette(catalogProfiles[styleId]).includes(track);
  if(instruments[track].catalog)return false;
  if(instruments[track].style)return arrangementVersion>=8&&styleId===instruments[track].style;
  return arrangementVersion>=3||!['accent','organ','rim','mallet','clav'].includes(track);
}
function mixer(){
  $('pads').replaceChildren();
  $('sounds').hidden=styleId==='classic'||arrangementVersion<9;
  for(const [track,enabled] of Object.entries(mix)){
    const button=document.createElement('button');
    button.className='pad';button.setAttribute('aria-pressed',enabled);
    button.setAttribute('aria-label',instruments[track].name+' instrument');
    const title=document.createElement('b');title.textContent=instruments[track].name;
    const sound=document.createElement('small');sound.textContent=instrumentSound(track);
    button.append(title,sound);
    button.onclick=()=>{mix[track]=!mix[track];button.setAttribute('aria-pressed',mix[track]);audio.fade(track,mix[track]);drawRoll()};
    $('pads').append(button);
  }
  $('addInstrument').disabled=!Object.keys(instruments).some(canAddInstrument);
}
function holdUI(){
  $('drift').disabled=$('mode').value!=='endless'||Boolean(held)||arrangementVersion<6;
  $('hold').textContent=held?'Release groove':'Hold groove';
  $('hold').setAttribute('aria-pressed',Boolean(held));
  $('heldOptions').hidden=!held;
  $('loop').disabled=$('mode').value==='endless'||Boolean(held);
}
function phraseTitle(){
  $('seqname').textContent=section+' · '+String(variation).padStart(2,'0');
  const key=$('key').value,style=styleId;
  chordNames=arrangementVersion>=5 && style!=='classic'
    ? harmonyFor(key,+$('length').value,seed,style,arrangementVersion).map(degree=>chordName(key,degree,style)) : [];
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
  $('generateLabel').textContent=queuedSeed!==null?'Cancel queued variation':playing?'Queue next variation':'Generate music';
}
const patch=()=>patches[patchIndex];
const bpm=()=>Math.min(180,Math.max(45,Number($('bpm').value)||90));
const duration=()=>Number($('length').value)*4*60/bpm();
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600)}
Object.keys(keyList).forEach(k=>$('key').add(new Option(k,k)));
function fitCanvas(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);return {ctx,w,h,ratio};
}
let heroArt=null,heroVisible=true;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function buildHeroArt(w,h,ratio){
  // Draw static detail once at display resolution. Playback only composites two
  // layers, leaving the main thread free to schedule notes on a phone.
  function layer(){
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    const context=canvas.getContext('2d');context.scale(ratio,ratio);return canvas;
  }
  const background=layer(),ribbon=layer();
  let ctx=background.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1c1825');bg.addColorStop(.5,'#191321');bg.addColorStop(1,'#111018');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const glow=ctx.createRadialGradient(w*.76,h*.55,0,w*.76,h*.55,w*.48);
  glow.addColorStop(0,'#66518640');glow.addColorStop(.7,'#42245422');glow.addColorStop(1,'#0000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#baafdb21';for(let x=12;x<w;x+=15)for(let y=11;y<h;y+=15)ctx.fillRect(x,y,.9,.9);
  ctx=ribbon.getContext('2d');
  const colors=[['#9881e0','#b296ed','#f1d8ff','#bca7fd','#b59af3'],['#b76b77','#f29a7d','#f9d9ce','#efaa8a','#da7fab'],['#6c99c2','#63babb','#c2e6ec','#80c9d4','#86b7bf'],['#ae76b4','#cc8dcf','#ffe1eb','#dea9de','#b28ce8']][patchIndex];
  const grad=ctx.createLinearGradient(w*.18,0,w,0);
  for(let i=0;i<5;i++)grad.addColorStop(i/4,colors[i]);
  ctx.strokeStyle=grad;ctx.globalCompositeOperation='screen';
  // Project a folded ribbon. Each strand follows the same surface at a different depth.
  for(let line=0;line<145;line++){
    const s=line/144,edge=Math.abs(s-.5)*2;
    ctx.lineWidth=line%6===0?.94:.52;
    ctx.globalAlpha=.16+.30*edge**2+.15*(.5+.5*Math.cos(s*32));
    ctx.beginPath();
    for(let n=0;n<=300;n++){
      const u=n/300,x=w*(.14+.92*u),amp=Math.min(1,u*2.4);
      const fold=2*Math.PI*(u*1.92+.35*s+.10*Math.sin(5*u+s*2));
      const envelope=.21+.92*Math.exp(-((u-.66)**2)/.105);
      const y=h*(.56+.045*Math.cos(u*8)+amp*envelope*(.28*Math.sin(fold)+.15*Math.sin(fold*.59+s*4.7)+.12*(s-.5)*Math.cos(u*8)+.028*Math.sin(fold*2+s*5)));
      if(n===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  return {background,ribbon,w,h,ratio,patch:patchIndex};
}
function drawHero(t=0){
  const {ctx,w,h,ratio}=fitCanvas($('waves'));if(!w||!h)return;
  if(!heroArt||heroArt.w!==w||heroArt.h!==h||heroArt.ratio!==ratio||heroArt.patch!==patchIndex){
    heroArt=buildHeroArt(w,h,ratio);
    const fade=ctx.createLinearGradient(w*.12,0,w*.52,0);
    fade.addColorStop(0,'#1c1825');fade.addColorStop(.47,'#1c1825d0');fade.addColorStop(1,'#1c182500');
    heroArt.fade=fade;
  }
  let energy=0;
  if(playing&&audio.analyser){
    audio.analyser.getByteFrequencyData(audio.spectrum);
    for(let i=1;i<=6;i++)energy+=audio.spectrum[i]/1530;
  }
  ctx.drawImage(heroArt.background,0,0,w,h);
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.translate(w*.58,h*.56);ctx.rotate(.012*Math.sin(t*.00032));
  ctx.scale(1.025,1+energy*.32+.02*Math.sin(t*.00063));
  ctx.drawImage(heroArt.ribbon,-w*.58,-h*.56,w,h);ctx.restore();
  ctx.fillStyle=heroArt.fade;ctx.fillRect(0,0,w*.52,h);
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
 const label=playing?'Pause':'Play';
 if($('play').textContent!==label){$('play').innerHTML='<i>'+icon(playing?'pause':'play')+'</i>'+label;$('play').ariaLabel=label+' sequence'}
}
function stop(reset=true){token++;clearInterval(timer);cancelAnimationFrame(frame);clearTimeout(auditionTimer);if(playing)position=Math.min(duration(),Math.max(0,audio.ctx.currentTime-origin));playing=false;pendingStyle=null;requestStyle=null;paintStyles();if(reset){position=0;queuedSeed=null}invalidateQueue=()=>true;generateLabel();audio.silence();$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition';updateTransport()}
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
  const request=token;
  let p=patch(),seconds=60/bpm(),length=duration(),styleAt=Infinity;
  try{
    const preload=score.filter(n=>n.track==='chords');
    if(p.program!==undefined){
      // Every generated chord is diatonic and lies in this range.
      for(let pitch=48;pitch<=88;pitch+=4){
        preload.push({pitch,velocity:.4});
        if(styleId==='classic')preload.push({pitch,velocity:.8});
      }
    }
    await audio.prepare(p,preload);
    if(studioEnabled&&mix.drums){
      // Give a cold kit a short head start. A slow or offline connection can
      // still play immediately with the synthesized kit.
      await Promise.race([loadStudioKit(audio.ctx,soundOverrides.drums||studioKit(styleId)),
        new Promise(resolve=>setTimeout(resolve,180))]);
    }
    if(request!==token)return;
    audio.setVaporMix(styleId==='vaporwave'&&arrangementVersion>=4,seconds);
    audio.setStudio(styleId,studioEnabled,seed,seconds);
    for(const track of Object.keys(instruments))audio.fade(track,Boolean(mix[track]),true);
    if(position>=length-.01)position=0;
    let current={notes:score,cursor:0},next=null;
    while(current.cursor<score.length&&(score[current.cursor].beat+score[current.cursor].duration)*seconds<=position)current.cursor++;
    origin=audio.ctx.currentTime+.04-position;playing=true;generateLabel();
    invalidateQueue=()=>{if(next?.started)return false;next=null;return true};
    let lastScheduledAt=-Infinity;
    requestStyle=id=>{
      pendingStyle=id===styleId?null:id;
      if(pendingStyle){
        if(studioEnabled||arrangementVersion<10)loadStudioKit(audio.ctx,studioKit(id));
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
        audio.releaseVoices(boundary);
        applyStyle(pendingStyle);pendingStyle=null;styleAt=Infinity;
        p=patch();seconds=60/bpm();length=duration();
        audio.setVaporMix(styleId==='vaporwave',seconds);
        audio.setStudio(styleId,studioEnabled,seed,seconds);
        if(studioEnabled&&mix.drums)loadStudioKit(audio.ctx,soundOverrides.drums||studioKit(styleId));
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
            const drift=arrangementVersion>=6&&$('mode').value==='endless'&&$('drift').checked&&!held;
            const tempo=drift?sectionTempo(styleId,spec.section,tempoHome,bpm()):bpm();
            next={...spec,tempo,notes:notesFor(spec.seed,spec.section,spec.song),cursor:0};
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
          if(next.fresh){queuedSeed=null;held=null;holdUI();generateLabel()}
          position=Math.max(0,now-origin);
          current=next;score=next.notes;next=null;phraseTitle();drawRoll();
        }
      }
      position=Math.max(0,now-origin);
    }
    let lastDraw=0,lastTransport=0;
    function tick(t){
      if(!playing)return;
      if(t-lastTransport>50){updateTransport();lastTransport=t}
      if(t-lastDraw>65&&heroVisible&&!document.hidden&&!reducedMotion.matches){drawHero(t);lastDraw=t}
      frame=requestAnimationFrame(tick);
    }
    schedule();timer=setInterval(schedule,40);frame=requestAnimationFrame(tick);
  }catch(err){if(request===token){stop();notify('Playback could not start. Check the selected instrument and try again.')}console.error(err)}
}
function refreshScore(){
  stop();resetPhrase();
}
function resetPhrase(){
  held=null;song=arrangementVersion>=3&&$('mode').value==='endless'?{stage:0}:null;section=song&&arrangementVersion<6?'Intro':'Hook';sectionIndex=0;score=notesFor(seed,section);
  holdUI();phraseTitle();drawRoll();updateTransport();
}
function usePatch(index,values){stop();setPatch(index,values)}
function setPatch(index,values){patchIndex=index;knobs=values?[...values]:[...patch().knobs];$('patchTitle').textContent=patch().name;$('category').textContent=patch().category;$('synth').textContent=patch().engine;$('patchCount').textContent=String(index+1).padStart(2,'0')+' / 04';paintKnobs();drawHero()}
$('play').onclick=()=>playing?stop(false):start();
$('stop').onclick=()=>stop();$('loop').onclick=()=>{loop=!loop;invalidateQueue();$('loop').setAttribute('aria-pressed',loop)};
$('volume').oninput=e=>audio.level(+e.target.value/100);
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
  seed=newSeed();variation++;refreshScore();start();
};
$('prev').onclick=()=>usePatch((patchIndex+3)%4);$('next').onclick=()=>usePatch((patchIndex+1)%4);
$('reset').onclick=()=>{knobs=[...patch().knobs];paintKnobs();notify('Patch controls reset')};
$('audition').onclick=async()=>{
 $('recordedAudio').pause();stop();const request=token,p=patch();
 const tone=score.find(n=>n.track==='chords')||{pitch:62},notes=[{pitch:tone.pitch,velocity:.75}];
 try{
   await audio.prepare(p,notes);if(request!==token)return;
   const when=audio.ctx.currentTime+.02;
   const beat=60/bpm();
   if(studioEnabled||(score.groove && patchIndex===styles[styleId].patch)){
     audio.setVaporMix(styleId==='vaporwave',beat);audio.setStudio(styleId,studioEnabled,seed,beat);
     audio.beginPhrase(score,p,when,beat);audio.fade('chords',true,true);
     audio.event(p,{...notes[0],track:'chords'},when,1.45,knobs);
   }else audio.sound(p,notes[0],when,1.45,knobs);
   $('audition').innerHTML='<i>'+icon('wave')+'</i>Playing';
   auditionTimer=setTimeout(()=>{
     audio.silence();$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition';
   },2700);
 }
 catch{if(request===token)notify('This instrument could not load. Try again.')}
};
$('key').onchange=$('length').onchange=refreshScore;$('bpm').onchange=()=>{tempoHome=bpm();$('bpm').value=tempoHome;$('drift').checked=false;refreshScore()};
const d=$('dialog'),body=$('dialogBody');
function show(title){$('dialogTitle').textContent=title;body.replaceChildren();if(!d.open)d.showModal()}
function choice(name,detail,color,selected,click){const b=document.createElement('button');b.className='pick'+(selected?' selected':'');const sw=document.createElement('span');sw.className='swatch';sw.style.setProperty('--accent',color);const txt=document.createElement('span');txt.textContent=name;const small=document.createElement('small');small.textContent=detail;txt.append(small);b.append(sw,txt);b.onclick=click;body.append(b)}
function library(){show('Patch Library');patches.forEach((p,i)=>choice(p.name,p.category+' · '+p.engine,p.color,i===patchIndex,()=>{usePatch(i);d.close()}))}
function saved(){try{return JSON.parse(localStorage.getItem('phaseform.sessions.v1')||'[]')}catch{return []}}
function sessions(){show('Saved Sessions');const list=saved();if(!list.length){body.innerHTML='<p class="empty">Your saved sessions will appear here. Use “Save session” to keep a patch and its composition on this device.</p>';return}
 list.forEach(s=>choice(s.name,patches[s.patch].name+' · '+s.key+' · '+s.bpm+' BPM',patches[s.patch].color,false,()=>{
  $('key').value=s.key;$('length').value=s.bars;$('bpm').value=s.bpm;styleId=s.style||'classic';styleGroup=groupForStyle(styleId);tempoHome=s.tempoHome??s.bpm;$('drift').checked=Boolean(s.drift);$('mode').value=s.mode||'fixed';arrangementVersion=s.arrangementVersion||1;studioEnabled=s.studio??(arrangementVersion>=10);mix=restoreMix(s.mix);soundOverrides=arrangementVersion>=9?validSounds(s.sounds):{};loop=Boolean(s.loop);$('loop').setAttribute('aria-pressed',loop);mixer();seed=s.seed;variation=s.variation;usePatch(s.patch,s.knobs);refreshScore();section=s.section||'Hook';song=s.song||null;score=notesFor(seed,section);held=s.held||null;sectionIndex=s.sectionIndex||0;$('develop').value=s.develop||'loop';holdUI();phraseTitle();drawRoll();d.close();notify('Session loaded')
 }));
}
$('save').onclick=()=>{
 show('Save session');body.innerHTML='<form><label>Session name<input class="dialoginput" required maxlength="64"></label><button class="primary">Save session</button></form>';
 const input=body.querySelector('input');input.value=patch().name+' '+String(variation).padStart(2,'0');input.select();
 body.querySelector('form').onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;
 const session={tempoHome,drift:$('drift').checked,name:input.value.trim(),patch:patchIndex,knobs,seed,variation,arrangementVersion,style:styleId,mix,studio:studioEnabled,sounds:soundOverrides,mode:$('mode').value,section,song,held,sectionIndex,develop:$('develop').value,loop,key:$('key').value,bars:+$('length').value,bpm:bpm()};
 try{localStorage.setItem('phaseform.sessions.v1',JSON.stringify([session,...saved()]));d.close();notify('Session saved on this device')}catch{notify('Device storage is unavailable')}
 }
};
$('browse').onclick=library;$('close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{if(b.dataset.nav==='library')library();else if(b.dataset.nav==='sessions')sessions();else window.scrollTo({top:0,behavior:'smooth'})});
new ResizeObserver(()=>{drawHero();drawRoll()}).observe(document.querySelector('.content'));
for(const name of Object.keys(catalogGroups)){
 const button=document.createElement('button');
 button.type='button';button.textContent=name;button.setAttribute('aria-controls','styles');
 button.onclick=()=>{styleGroup=name;paintStyles()};
 $('styleGroups').append(button);
}
for(const [id,style] of Object.entries(styles)){
 const button=document.createElement('button');
 button.className='styleChoice';button.dataset.style=id;
 const name=document.createElement('span'),detail=document.createElement('small');
 name.textContent=style.name;button.append(name,detail);
 button.onclick=()=>{
   if(playing){requestStyle(id);return}
   if(id!==styleId){stop();applyStyle(id)}
 };
 $('styles').append(button);
}
function paintStyles(){
 for(const group of $('styleGroups').children)group.setAttribute('aria-pressed',group.textContent===styleGroup);
 const active=styles[styleId]?.name||'Original patch';
 $('styleStatus').textContent=pendingStyle?active+' → '+styles[pendingStyle].name+' next bar':active;
 for(const button of $('styles').children){
   const id=button.dataset.style,queued=pendingStyle===id;
   button.hidden=!catalogGroups[styleGroup].includes(id);
   button.setAttribute('aria-pressed',id===styleId);button.dataset.queued=queued;
   button.lastElementChild.textContent=queued?'Next bar':grooves[id].range.join('–')+' BPM';
 }
}
function applyStyle(id){
 styleId=id;seed=newSeed();variation=1;queuedSeed=null;
 tempoHome=startingTempo(id,seed);$('bpm').value=tempoHome;
 if(arrangementVersion<10)studioEnabled=true;
 arrangementVersion=currentArrangementVersion;soundOverrides={};mix=defaultMix(id,arrangementVersion);position=0;
 setPatch(styles[id].patch);resetPhrase();mixer();paintStyles();generateLabel();
}
$('drift').onchange=()=>{tempoHome=bpm();invalidateQueue()};
$('mode').onchange=()=>{if(!playing&&!held&&!position)refreshScore();else{invalidateQueue();holdUI()}};
$('hold').onclick=()=>{
 if(pendingStyle)requestStyle(styleId);
 if(queuedSeed!==null){
   if(!invalidateQueue()){notify('The next phrase is starting');return}
   queuedSeed=null;generateLabel();
 }
 if(held){held=null;$('mode').value='endless'}
 else{held={seed,variation,section,song};sectionIndex=0;$('develop').value='loop'}
 invalidateQueue();holdUI();
};
$('develop').onchange=()=>{sectionIndex=0;invalidateQueue()};
$('sounds').onclick=()=>{
 show('Instrument sounds');
 const mode=document.createElement('label'),toggle=document.createElement('input');
 mode.className='studioToggle';toggle.type='checkbox';toggle.checked=studioEnabled;
 mode.append(toggle,document.createTextNode('Studio mix'));body.append(mode);
 toggle.onchange=()=>{
   studioEnabled=toggle.checked;
   if(playing){
     audio.setStudio(styleId,studioEnabled,seed,60/bpm());
     if(studioEnabled)loadStudioKit(audio.ctx,soundOverrides.drums||studioKit(styleId));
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
     if(track==='drums'&&studioEnabled&&audio.ctx)loadStudioKit(audio.ctx,soundOverrides.drums||studioKit(styleId));
     mixer();
   };
   row.append(label,select);body.append(row);
 }
};
$('addInstrument').onclick=()=>{
 show('Add instrument');
 for(const [track,instrument] of Object.entries(instruments)){
   if(!canAddInstrument(track))continue;
   choice(instrument.name,instrumentSound(track),'#bba1ef',false,()=>{mix[track]=true;audio.fade(track,true);if(track==='drums'&&studioEnabled&&audio.ctx)loadStudioKit(audio.ctx,soundOverrides.drums||studioKit(styleId));mixer();drawRoll();d.close()});
 }
};
const hero=document.querySelector('.hero');
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting}).observe(hero);
function resizeHero(){requestAnimationFrame(()=>{drawHero();$('expand').ariaLabel=hero.classList.contains('expanded')||document.fullscreenElement?'Exit fullscreen':'Fullscreen visualizer'})}
$('expand').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen()}
 else if(hero.classList.contains('expanded'))hero.classList.remove('expanded');
 else{try{await hero.requestFullscreen()}catch{hero.classList.add('expanded')}}
 resizeHero();
};
document.addEventListener('fullscreenchange',resizeHero);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hero.classList.contains('expanded')){hero.classList.remove('expanded');resizeHero()}});
let mediaSource='live';
$('recordedAudio').onplay=()=>{stop();mediaSource='recording'};
$('repeatRecording').onchange=()=>{$('recordedAudio').loop=$('repeatRecording').checked};
if('audioSession' in navigator){try{navigator.audioSession.type='playback'}catch{}}
if('mediaSession' in navigator){
 navigator.mediaSession.metadata=new MediaMetadata({title:'Phaseform',artist:'Sound Studio'});
 navigator.mediaSession.setActionHandler('play',()=>mediaSource==='recording'?$('recordedAudio').play():start());
 navigator.mediaSession.setActionHandler('pause',()=>mediaSource==='recording'?$('recordedAudio').pause():stop(false));
}
mixer();paintKnobs();refreshScore();drawHero();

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
