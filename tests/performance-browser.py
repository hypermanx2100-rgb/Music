"""Built-app integration. --webkit checks the UI/audio path in WebKit; --audio-audit renders all 80 configurations. --wave-audit checks all seven wave ensembles."""
from pathlib import Path
import functools,http.server,threading,json,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT/'dist')));threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.webkit.launch() if '--webkit' in sys.argv else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=document-user-activation-required'])
  page=browser.new_page(**pw.devices['iPhone 13'],service_workers='block',accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:'+str(server.server_port));page.wait_for_function('currentArrangementVersion===18')
  assert page.locator('#intensityChoices button').count()==4
  for style in page.evaluate('Object.keys(styles)'):
   page.evaluate('style=>applyStyle(style)',style)
   for expected in [2,3,0,1]:
    old=page.evaluate('seed');page.click('#newTake');assert page.evaluate('energyIndex')==expected
    assert page.evaluate('seed')!=old;assert page.evaluate('score.performance.energy')==expected
    assert page.evaluate('()=>{const r=performanceStyles[styleId].ranges[energyIndex];return bpm()>=r[0]&&bpm()<=r[1]}')
   page.locator('#intensityChoices button').nth(0).click();assert page.evaluate('energyIndex')==0
   assert page.evaluate('score.every(n=>Number.isFinite(n.duration))')
  page.evaluate("applyStyle('synthwave',makeTake('synthwave',4581,-1,18,{energy:3}))");page.select_option('#length','4');page.click('#play');page.wait_for_function("playing&&audio.fmStatus==='ready'")
  page.wait_for_timeout(1000)
  assert page.evaluate("()=>{const x=new Float32Array(2048);audio.analyser.getFloatTimeDomainData(x);return x.some(v=>Math.abs(v)>.0001)}")
  before=page.evaluate('energyIndex');page.click('#newTake')
  assert page.evaluate('pendingTake.energy===0&&energyIndex===3');page.wait_for_function('!pendingTake&&energyIndex===0',timeout=6000)
  assert page.evaluate("playing&&bpm()>=72&&bpm()<=88&&audio.fmStatus==='ready'")
  page.click('#hold');finger=page.evaluate('JSON.stringify([score,held,seed,energyIndex])')
  page.uncheck('#fmEngine');page.check('#fmEngine');assert page.evaluate('JSON.stringify([score,held,seed,energyIndex])')==finger
  page.click('#play');page.click('#save');page.locator('.dialoginput').fill('Calm orchestration');page.locator('form button').click()
  assert page.evaluate('saved()[0].energy===0&&saved()[0].arrangementVersion===18')
  fingerprint=page.evaluate('JSON.stringify([score,held,seed,mix,energyIndex])')
  page.reload();page.click('[data-nav=sessions]');page.get_by_role('button',name='Calm orchestration',exact=False).click();assert page.evaluate('JSON.stringify([score,held,seed,mix,energyIndex])')==fingerprint
  # Keep old saved arrangements on their original generator until explicitly replaced.
  page.evaluate("()=>{const old={...saved()[0],name:'Earlier v15',arrangementVersion:15,held:null};delete old.energy;localStorage.setItem('phaseform.sessions.v1',JSON.stringify([old,...saved()]))}")
  page.click('[data-nav=sessions]');page.get_by_role('button',name='Earlier v15',exact=False).click();assert page.evaluate('arrangementVersion===15&&!score.performance')
  assert 'Saved arrangement' in page.locator('#intensityDescription').inner_text()
  page.locator('#intensityChoices button').nth(0).click();assert page.evaluate('arrangementVersion===18&&energyIndex===0')
  # Render the actual currently selected score and engine, including a long held chord.
  page.select_option('#exportFormat','mp3')
  with page.expect_download(timeout=60000) as download:page.click('#export')
  download.value.save_as('/tmp/phase-intensity-'+('webkit' if '--webkit' in sys.argv else 'chromium')+'.mp3')
  for width in [320,390,820]:
   page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  waves='--wave-audit' in sys.argv
  if '--audio-audit' in sys.argv or waves:
   results=[]
   for style in page.evaluate('Object.keys(waveSessions)' if waves else 'Object.keys(styles)'):
    group=page.evaluate('''async ([style,waves])=>{
     const results=[];
     const takes=waves?waveSessions[style].length:1;
     for(let take=0;take<takes;take++)for(let energy=0;energy<4;energy++){
      const p=performanceProfile(style,take,energy),beat=60/((p.range[0]+p.range[1])/2),ctx=new OfflineAudioContext(2,44100*6,44100),engine=new AudioEngine(ctx);engine.fmEnabled=true;
      const score=arrange(genreCharacter[style].key,4,4581,style,'Hook',18,{stage:0},{take,energy}),mix=takeMix(style,take,18,energy),patch=patches[styles[style].patch];
      await engine.prepare(patch,score);if(engine.fmStatus!=='ready')throw Error('MSFA unavailable');
      await loadStudioKit(ctx,p.kit);engine.setVaporMix(style==='vaporwave',beat);engine.setStudio(style,true,4581,beat);engine.beginPhrase(score,patch,0,beat);
      for(const n of score)if(mix[n.track]&&n.beat*beat<5.5)engine.event(patch,n,n.beat*beat,n.duration*beat,patch.knobs);
      await engine.fm.flush();const buffer=await ctx.startRendering();let peak=0,power=0;
      for(let ch=0;ch<2;ch++)for(const x of buffer.getChannelData(ch)){if(!Number.isFinite(x))throw Error('Nonfinite audio');peak=Math.max(peak,Math.abs(x));power+=x*x}
      if(engine.fm.failed)throw Error('FM processing failed');engine.fm.dispose();engine.silence();
      results.push({style,take,energy,peak,rms:Math.sqrt(power/(buffer.length*2))});
     }return results;
    }''',[style,waves])
    for row in group:assert .0001<row['rms']<.4 and row['peak']<1,row
    results+=group;print('Audio verified:',style,'four intensities',flush=True)
   Path('/tmp/phase-waves-audio.json' if waves else '/tmp/phase-intensity-audio.json').write_text(json.dumps(results,indent=2))
  assert not errors,errors;print('Verified all genre intensity controls, next-bar peak→calm tempo change, FM playback, held score, save/recall, legacy sessions, MP3 export and mobile layout.',flush=True);browser.close()
finally:server.shutdown()
