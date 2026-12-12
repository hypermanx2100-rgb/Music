"""Player, visualizers, instrument levels, saved mix and offline rendering on the built site."""
from pathlib import Path
import functools, http.server, threading, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(('127.0.0.1',0), functools.partial(Handler, directory=str(ROOT/'dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        wk = '--webkit' in sys.argv
        browser = pw.webkit.launch() if wk else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        p = browser.new_page(**pw.devices['iPhone 13'], service_workers='block',accept_downloads=True)
        errors = []
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto('http://127.0.0.1:'+str(server.server_port))
        p.wait_for_function("typeof currentArrangementVersion!=='undefined'")
        p.set_default_timeout(12000)
        p.evaluate("applyStyle('synthwave',{seed:4581,index:0,key:'D minor',energy:1,bpm:102})")
        for width in [320,360,390,430,540,700,768,900,1024,1280,1440]:
            p.set_viewport_size({'width':width,'height':844})
            for mode in ['fixed','endless']:
                p.select_option('#mode',mode)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(mode,width)
                assert p.evaluate("""()=>['play','newTake','hold','volume','mode'].every(id=>{
                 const r=$(id).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>20
                })"""), (mode,width)
        p.set_viewport_size({'width':390,'height':844})
        for family in p.locator('#styleGroups button').all()[::-1]:
            family.click()
            for style in p.locator('.styleChoice:visible').all():
                assert style.locator('canvas').count()==1
                style.click()
                assert style.get_attribute('aria-pressed')=='true'
        p.evaluate("applyStyle('synthwave',{seed:4581,index:0,key:'D minor',energy:1,bpm:102})")
        p.select_option('#length','4')
        p.click('#play')
        p.wait_for_function("playing&&audio.fmStatus==='ready'&&musicVisualizer.level>0")
        for name in ['Spectrum','Waveform','Ribbons','Orbit','Waterfall','Skyline','Bloom','Prism','Horizon']:
            p.click('#viewPicker')
            p.locator('#visualModes button').get_by_text(name,exact=True).click()
            p.wait_for_timeout(150)
            assert p.evaluate('musicVisualizer.mode')==name.lower()
            assert p.locator('#viewName').inner_text()==name
            assert p.evaluate("musicVisualizer.bands.some(x=>x>0)")
        p.click('#expand')
        p.wait_for_function("document.body.classList.contains('fullscreen')")
        p.click('#expand')
        p.wait_for_function("!document.body.classList.contains('fullscreen')")
        p.click('#mute')
        p.wait_for_function('audio.volume===0&&musicVisualizer.level<0.001')
        p.click('#mute')
        p.wait_for_function('audio.volume===.7&&musicVisualizer.level>.01')
        def level(value):
            p.locator('[aria-label="Bass volume"]').evaluate("(s,v)=>{s.value=v;s.dispatchEvent(new Event('input'))}",value)
        level(37)
        p.wait_for_function("Math.abs(audio.bus('bass').gain.value-.37)<.001")
        bass = p.locator('[aria-label="Bass instrument"]')
        bass.click()
        level(45)
        p.wait_for_function("audio.bus('bass').gain.value<.001")
        bass.click()
        p.wait_for_function("Math.abs(audio.bus('bass').gain.value-.45)<.001")
        p.click('#newTake')
        p.wait_for_function("!pendingTake&&energyIndex===2&&Math.abs(audio.bus('bass').gain.value-.45)<.001")
        p.evaluate("window.scrollTo(0,document.body.scrollHeight)")
        p.click('#miniHold')
        assert p.evaluate('Boolean(held)')
        p.click('#miniPlay')
        assert not p.evaluate('playing')
        p.click('#save')
        p.locator('.dialoginput').fill('Mix recall')
        p.click('form button')
        p.click('#resetLevels')
        assert p.evaluate('audio.trackLevels.bass===1')
        p.click('[data-nav=sessions]')
        p.get_by_role('button',name='Mix recall',exact=False).click()
        assert p.evaluate('audio.trackLevels.bass===.45')
        # Route a single stem through the real instrument buses and decode WAV.
        p.evaluate("""()=>{for(const button of document.querySelectorAll('.pad[aria-pressed=true]')){
         if(button.ariaLabel!=='Bass instrument')button.click()
        }}""")
        powers=[]
        for value in [25,100]:
            level(value)
            p.click('#showExport')
            p.select_option('#exportFormat','wav')
            with p.expect_download(timeout=60000):
                p.click('#export')
            powers.append(p.evaluate("""async()=>{
             const ctx=new OfflineAudioContext(2,1,44100);
             const buf=await ctx.decodeAudioData(await (await fetch($('recordedAudio').src)).arrayBuffer());
             return buf.getChannelData(0).reduce((p,v)=>p+v*v,0);
            }"""))
        assert powers[0]>0 and powers[1]>powers[0]*6,powers
        assert not errors,errors
        print('Passed player widths, 20 style cards, nine active visualizers, fullscreen, mute, per-track levels, mini controls, recall and decoded WAV level changes.', powers,flush=True)
        browser.close()
finally:
    server.shutdown()
