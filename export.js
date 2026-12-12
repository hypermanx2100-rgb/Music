async function encodeGroove(render,format){
  const worker=new Worker('/studio-export-1.js');
  const localMp3=format==='mp3'&&!document.documentElement.hasAttribute('data-hosted');
  try{
    const channels=[0,1].map(i=>render.getChannelData(i).slice().buffer);
    const result=await new Promise((resolve,reject)=>{
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
      worker.onerror=()=>reject(Error('Audio encoder could not start'));
      worker.postMessage({channels,rate:render.sampleRate,format:localMp3?'pcm':format},channels);
    });
    if(!localMp3)return result.blob;
    const response=await fetch('/export.mp3',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:result.pcm});
    if(!response.ok)throw Error('MP3 encoder unavailable');
    return response.blob();
  }finally{worker.terminate()}
}
// Render the same instrument events offline so exporting never interrupts the live mix.
async function exportGroove(){
  const button=$('export'),format=$('exportFormat').value;
  const groove=held||{seed,section,song},style=styleId,seconds=60/bpm();
  const phrase=notesFor(groove.seed,groove.section,groove.song,groove.key??$('key').value);
  const events=phrase.filter(n=>mix[n.track]&&audio.trackLevels[n.track]!==0).map(n=>applyInstrumentSound(n,soundOverrides));
  if(!events.length||!audio.volume){notify('Raise the volume and enable an instrument to export.');return}
  const vaporMix=style==='vaporwave'&&arrangementVersion>=4;
  const sound=patch(),settings=[...knobs],rate=44100,studio=studioEnabled,kit=currentKit();
  const reverb={enabled:audio.reverbEnabled,amount:audio.reverbAmount};
  const title=(styles[style]?.name||'Original patch')+' · '+$('key').value+' · '+bpm()+' BPM';
  const name='Phaseform-'+style+'-'+groove.seed+'.'+format;
  button.disabled=true;button.textContent='Rendering…';
  let renderer;
  try{
    const context=new OfflineAudioContext(2,Math.ceil(duration()*rate),rate);
    renderer=new AudioEngine(context);
    renderer.trackLevels={...audio.trackLevels};
    renderer.setReverb(reverb.enabled,reverb.amount);
    renderer.fmEnabled=fmEnabled;renderer.volume=audio.volume;renderer.soundDesignEnabled=soundDesignEnabled;
    await renderer.prepare(sound,events.filter(n=>n.track==='chords'));
    if(fmEnabled&&renderer.fmStatus!=='ready')throw Error('FM export engine unavailable');
    if(studio&&events.some(n=>n.track==='drums'))await loadStudioKit(context,kit);
    renderer.setVaporMix(vaporMix,seconds);
    renderer.setStudio(style,studio,groove.seed,seconds);
    renderer.beginPhrase(phrase,sound,0,seconds);
    for(const n of events)renderer.event(sound,n,n.beat*seconds,n.duration*seconds,settings);
    if(renderer.fm)await renderer.fm.flush();
    const result=await context.startRendering();
    if(renderer.fm?.failed)throw Error('FM export failed');
    button.textContent='Encoding…';
    const url=URL.createObjectURL(await encodeGroove(result,format)),link=document.createElement('a');
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    const player=$('recordedAudio'),previous=player.getAttribute('src');
    player.src=url;
    if(previous)URL.revokeObjectURL(previous);
    $('recordingTitle').textContent=title;$('recording').hidden=false;
    notify('Groove exported as '+format.toUpperCase());
  }catch(err){console.error(err);notify('Audio export failed. Please try again.')}
  finally{renderer?.fm?.dispose();button.disabled=false;button.textContent='Export'}
}
$('export').onclick=exportGroove;
