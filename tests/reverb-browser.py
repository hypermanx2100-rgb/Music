"""Build first. Real reverb routing, live controls, persistence and MP3 checks.
Pass --webkit for Safari's engine (requires Playwright WebKit and host libraries).
"""
from pathlib import Path
import functools,http.server,threading,json,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=pw.webkit.launch() if '--webkit' in sys.argv else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=document-user-activation-required'])
  page=browser.new_page(**pw.devices['iPhone 13'],service_workers='block',accept_downloads=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:'+str(server.server_port))
  page.wait_for_function("typeof audio!=='undefined'&&typeof audio.setReverb==='function'")
  assert page.locator('#reverbEnabled').is_checked()
  assert page.evaluate('audio.reverbAmount===50&&audio.reverbEnabled')
  slider=page.locator('#reverbAmount');slider.focus();slider.press('End')
  assert slider.input_value()=='100' and page.locator('#reverbValue').inner_text()=='100%'
  page.uncheck('#reverbEnabled');assert slider.is_disabled()
  page.check('#reverbEnabled');assert slider.input_value()=='100' and slider.is_enabled()
  page.evaluate("applyStyle('synthwave',makeTake('synthwave',4581,-1,16,{energy:3}))")
  page.select_option('#length','4');page.click('#play');page.wait_for_function("playing&&audio.fmStatus==='ready'")
  page.click('#hold');identity=page.evaluate('JSON.stringify([score,seed,held])')
  page.wait_for_timeout(600)
  assert page.evaluate('Math.abs(audio.reverbReturn.gain.value-2)<.001')
  page.uncheck('#reverbEnabled');page.wait_for_timeout(600)
  assert page.evaluate('audio.reverbReturn.gain.value<.0001&&audio.ctx.state===\'running\'&&playing')
  assert identity==page.evaluate('JSON.stringify([score,seed,held])')
  assert page.evaluate('()=>{const x=new Float32Array(2048);audio.analyser.getFloatTimeDomainData(x);return x.some(v=>Math.abs(v)>.0001)}')
  # New engines created for a bar-aligned crossfade retain the chosen bypass/amount.
  old=page.evaluate('seed');page.click('#newTake');page.wait_for_function('!pendingTake&&seed!=='+str(old),timeout=7000)
  page.wait_for_timeout(1600);assert page.evaluate('!audio.reverbEnabled&&audio.reverbAmount===100&&audio.reverbReturn.gain.value===0&&retiredAudio.size===0')
  page.click('#play');page.click('#save');page.locator('.dialoginput').fill('Reverb off at 100');page.locator('form button').click()
  assert page.evaluate('saved()[0].reverb.enabled===false&&saved()[0].reverb.amount===100')
  page.reload();page.click('[data-nav=sessions]');page.get_by_role('button',name='Reverb off at 100',exact=False).click()
  assert not page.locator('#reverbEnabled').is_checked() and slider.input_value()=='100' and slider.is_disabled()
  page.evaluate("()=>{const old={...saved()[0],name:'Before reverb controls'};delete old.reverb;localStorage.setItem('phaseform.sessions.v1',JSON.stringify([old,...saved()]))}")
  page.click('[data-nav=sessions]');page.get_by_role('button',name='Before reverb controls',exact=False).click()
  assert page.locator('#reverbEnabled').is_checked() and slider.input_value()=='50'
  # Observe the actual offline renderer's chosen settings; encode/decode its MP3.
  slider.focus();slider.press('End');page.uncheck('#reverbEnabled')
  page.evaluate("()=>{window.exportReverb=[];const original=AudioEngine.prototype.setReverb;AudioEngine.prototype.setReverb=function(enabled,amount){if(this.context instanceof OfflineAudioContext)exportReverb.push({enabled,amount});return original.call(this,enabled,amount)}}")
  page.select_option('#exportFormat','mp3')
  with page.expect_download(timeout=60000) as download:page.click('#export')
  download.value.save_as('/tmp/phase-reverb-'+('webkit' if '--webkit' in sys.argv else 'chromium')+'.mp3')
  assert page.evaluate('exportReverb.length===1&&!exportReverb[0].enabled&&exportReverb[0].amount===100')
  assert page.evaluate("async()=>{const ctx=new OfflineAudioContext(2,1,44100),b=await ctx.decodeAudioData(await (await fetch($('recordedAudio').src)).arrayBuffer());return b.numberOfChannels===2&&b.getChannelData(0).some(x=>Math.abs(x)>.001)}")
  # Isolate each real return. Bypass and zero must silence the effect, 100% must
  # double the original return, and the direct path must be invariant.
  results=page.evaluate('''async()=>{
   const results=[];
   for(const route of ['patch','studio','hall','direct'])for(const [enabled,amount] of [[false,100],[true,0],[true,50],[true,100]]){
    const c=new OfflineAudioContext(2,44100,22050),engine=new AudioEngine(c);
    const ir=c.createBuffer(2,11025,22050);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=Math.sin(i*1.7+ch)*Math.exp(-i/1900)*.03}
    engine.sharedImpulse=ir;engine.setReverb(enabled,amount);await engine.ready();
    let destination;
    if(route==='patch')destination=engine.convolver;
    if(route==='direct')destination=engine.dry;
    if(route==='studio'||route==='hall'){
     if(route==='studio')engine.setStudio('ambient',true);
     else{engine.vaporNodes=[];engine.vaporSends=[];engine.connectVaporHall()}
     destination=engine.bus('chords');destination.disconnect(engine.dry);destination.disconnect(engine.convolver);
    }
    const impulse=c.createBuffer(1,100,22050);impulse.getChannelData(0)[0]=.01;
    const source=c.createBufferSource();source.buffer=impulse;source.connect(destination);source.start(.01);
    const buffer=await c.startRendering();let power=0,peak=0;
    for(let ch=0;ch<2;ch++)for(const x of buffer.getChannelData(ch)){if(!Number.isFinite(x))throw Error('Nonfinite reverb audio');power+=x*x;peak=Math.max(peak,Math.abs(x))}
    results.push({route,enabled,amount,power,peak});engine.stage?.dispose();
   }return results;
  }''')
  for route in ['patch','studio','hall','direct']:
   group=[r for r in results if r['route']==route]
   assert all(r['peak']<1 for r in group)
   assert group[2]['power']>1e-12,group
   if route=='direct':assert max(r['power'] for r in group)-min(r['power'] for r in group)<1e-12,group
   else:
    assert group[0]['power']<1e-15 and group[1]['power']<1e-15,group
    assert 3.99<group[3]['power']/group[2]['power']<4.01,group
  page.check('#reverbEnabled');slider.focus();slider.press('Home');assert page.evaluate('audio.reverbAmount===0')
  slider.press('End')
  for width in [320,390,820]:
   page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.set_viewport_size({'width':390,'height':844});page.locator('.reverbControls').screenshot(path='/tmp/phase-reverb-controls.png')
  assert not errors,errors
  print('Passed live reverb smoothing/bypass, unchanged score, crossfade persistence, saved/legacy sessions, real MP3 export, all three isolated effect returns and invariant direct audio, plus mobile layout.',flush=True)
  print(json.dumps(results),flush=True);browser.close()
finally:server.shutdown()
