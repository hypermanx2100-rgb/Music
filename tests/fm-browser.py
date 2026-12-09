"""Real browser integration; npm run build first. Pass --webkit for Safari's engine."""
from pathlib import Path
import functools,http.server,threading,json,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root/'dist')));threading.Thread(target=s.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.webkit.launch() if '--webkit' in sys.argv else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=document-user-activation-required'])
  p=b.new_page(**pw.devices['iPhone 13'],service_workers='block',accept_downloads=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+str(s.server_port));p.wait_for_function("typeof FMEngine==='function'")
  p.evaluate("applyStyle('vaporwave',{index:0,seed:4581,key:'D minor',bpm:80})");p.click('#play');p.wait_for_function("playing&&audio.fmStatus==='ready'&&!audio.fm.failed");p.wait_for_timeout(900)
  assert p.evaluate('audio.fm.routes.size>=2')
  results=p.evaluate('''async()=>{
   const results=[];
   for(const style of Object.keys(styles)){
    const ctx=new OfflineAudioContext(2,44100*6,44100),engine=new AudioEngine(ctx);engine.fmEnabled=true;
    const score=arrange('D minor',4,4581,style,'Hook',15,{stage:0},{take:0}),mix=takeMix(style,0,15),patch=patches[styles[style].patch];
    await engine.prepare(patch,score);if(engine.fmStatus!=='ready')throw Error('MSFA not loaded');
    engine.setVaporMix(style==='vaporwave',.5);engine.setStudio(style,true,4581,.5);engine.beginPhrase(score,patch,0,.5);
    for(const n of score)if(mix[n.track]&&n.beat<10)engine.event(patch,n,n.beat*.5,n.duration*.5,patch.knobs);
    await engine.fm.flush();const buffer=await ctx.startRendering();
    if(engine.fm.failed)throw Error(style+' worklet failed');
    const channels=[buffer.getChannelData(0),buffer.getChannelData(1)];let peak=0,power=0;
    for(const data of channels)for(const x of data){if(!Number.isFinite(x))throw Error('non-finite audio');peak=Math.max(peak,Math.abs(x));power+=x*x}
    results.push({style,peak,rms:Math.sqrt(power/(channels[0].length*2)),fmParts:engine.fm.routes.size});engine.fm.dispose();
   }return results;
  }''')
  for r in results:assert .0001<r['rms']<.5 and r['peak']<1,r
  print('20 genre renders:',json.dumps(results),flush=True)
  p.click('#play');identity=p.evaluate('JSON.stringify([seed,takeIndex,score,mix])');p.uncheck('#fmEngine');assert p.evaluate('JSON.stringify([seed,takeIndex,score,mix])')==identity
  p.click('#save');p.locator('.dialoginput').fill('FM comparison');p.locator('form button').click();assert p.evaluate('saved()[0].fm===false')
  p.check('#fmEngine');p.click('[data-nav=sessions]');p.get_by_role('button',name='FM comparison',exact=False).click();assert not p.locator('#fmEngine').is_checked()
  p.evaluate("()=>{const old={...saved()[0],name:'Before MSFA',arrangementVersion:14};delete old.fm;localStorage.setItem('phaseform.sessions.v1',JSON.stringify([old,...saved()]))}")
  p.check('#fmEngine');p.click('[data-nav=sessions]');p.get_by_role('button',name='Before MSFA',exact=False).click();assert not p.locator('#fmEngine').is_checked()
  p.evaluate("applyStyle('vaporwave',{index:0,seed:4581,key:'D minor',bpm:80})");p.check('#fmEngine');p.select_option('#length','4');p.select_option('#exportFormat','wav')
  with p.expect_download(timeout=60000) as dl:p.click('#export')
  dest=Path('/tmp/phase-fm-'+('webkit' if '--webkit' in sys.argv else 'chromium')+'.wav');dl.value.save_as(str(dest));assert dest.stat().st_size>10000
  p.click('#play');p.wait_for_function('playing')
  for i in range(6):
   before=p.evaluate('seed');p.click('#newTake');p.wait_for_function('seed!=='+str(before),timeout=7000);p.wait_for_timeout(1600);assert p.evaluate("audio.fmStatus==='ready'&&!audio.fm.failed")
  p.click('#stop');p.wait_for_timeout(100);assert p.evaluate('!playing')
  assert not errors,errors
  q=b.new_page(service_workers='block');q.goto('http://127.0.0.1:'+str(s.server_port));q.evaluate("()=>{loadFM=ctx=>ctx.audioWorklet.addModule('/missing-fm-test.js')}");q.click('#play');q.wait_for_function("playing&&audio.fmStatus==='unavailable'");assert 'Original instruments' in q.locator('#fmEngineStatus').inner_text()
  print('Verified actual MSFA startup, genre renders, preference/save compatibility, offline WAV, six take crossfades and load-failure fallback.',flush=True);b.close()
finally:s.shutdown()
