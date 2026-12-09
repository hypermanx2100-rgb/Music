async function encodeMp3(pcm,rate){
  if(document.documentElement.hasAttribute('data-hosted')){
    const worker=new Worker('/mp3-worker.js');
    try{
      return await new Promise((resolve,reject)=>{
        worker.onmessage=({data})=>data.blob?resolve(data.blob):reject(Error(data.error));
        worker.onerror=()=>reject(Error('MP3 encoder could not start'));
        worker.postMessage({pcm,rate},[pcm]);
      });
    }finally{worker.terminate()}
  }
  const response=await fetch('/export.mp3',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:pcm});
  if(!response.ok)throw Error('MP3 encoder unavailable');
  return response.blob();
}
// Render the same instrument events offline so exporting never interrupts the live mix.
async function exportGroove(){
  const button=$('export');
  const groove=held||{seed,section,song},style=styleId,seconds=60/bpm();
  const phrase=notesFor(groove.seed,groove.section,groove.song);
  const events=phrase.filter(n=>mix[n.track]).map(n=>applyInstrumentSound(n,soundOverrides));
  if(!events.length){notify('Enable an instrument before exporting.');return}
  const vaporMix=style==='vaporwave'&&arrangementVersion>=4;
  const sound=patch(),settings=[...knobs],rate=44100;
  const title=(styles[style]?.name||'Original patch')+' · '+$('key').value+' · '+bpm()+' BPM';
  const name='Phaseform-'+style+'-'+groove.seed+'.mp3';
  button.disabled=true;button.textContent='Rendering…';
  try{
    const context=new OfflineAudioContext(2,Math.ceil(duration()*rate),rate);
    const renderer=new AudioEngine(context);
    renderer.volume=audio.volume;
    await renderer.prepare(sound,events.filter(n=>n.track==='chords'));
    renderer.setVaporMix(vaporMix,seconds);
    renderer.beginPhrase(phrase,sound,0,seconds);
    for(const n of events)renderer.event(sound,n,n.beat*seconds,n.duration*seconds,settings);
    const result=await context.startRendering();
    // Interleaved little-endian PCM is the input contract of the MP3 endpoint.
    const pcm=new DataView(new ArrayBuffer(result.length*4));
    for(let ch=0;ch<2;ch++){
      const samples=result.getChannelData(ch);
      for(let i=0;i<samples.length;i++){
        const fade=Math.min(1,(samples.length-i)/(rate*.015));
        pcm.setInt16((i*2+ch)*2,Math.round(32767*Math.max(-1,Math.min(1,samples[i]*fade))),true);
      }
    }
    button.textContent='Encoding…';
    const url=URL.createObjectURL(await encodeMp3(pcm.buffer,rate)),link=document.createElement('a');
    link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
    const player=$('recordedAudio'),previous=player.getAttribute('src');
    player.src=url;
    if(previous)URL.revokeObjectURL(previous);
    $('recordingTitle').textContent=title;$('recording').hidden=false;
    notify('Groove exported as MP3');
  }catch(err){console.error(err);notify('MP3 export failed. Please try again.')}
  finally{button.disabled=false;button.textContent='Export MP3'}
}
$('export').onclick=exportGroove;
