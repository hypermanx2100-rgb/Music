"""Chiptune variations, independent phrase motion, export and a held rest."""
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
        p.goto('http://127.0.0.1:'+str(server.server_port)+'/?demo=chiptune&view=skyline')
        assert p.locator('#viewName').inner_text()=='Skyline'
        assert p.locator('#pads button').count()==4
        p.select_option('#length','4')
        p.uncheck('#evolve')
        assert p.locator('#drift').is_disabled() and p.locator('#drift').is_checked()
        assert p.evaluate("nextPhrase().song.resting==='lead'&&nextPhrase().tempo===144")
        p.uncheck('#breathe')
        assert p.evaluate("!nextPhrase().song.resting&&nextPhrase().song.density===0")
        p.check('#breathe')
        p.click('#play')
        p.wait_for_function("playing&&musicVisualizer.level>0")
        p.wait_for_function("score.resting==='lead'",timeout=13000)
        assert p.locator('#restStatus').is_visible()
        assert p.evaluate("mix.lead && !score.some(n=>n.track==='lead') && bpm()===144")
        p.click('#hold')
        assert p.locator('#breathe').is_disabled()
        p.click('#play')
        p.click('#save')
        p.locator('.dialoginput').fill('Chip rest')
        p.click('form button')
        p.reload()
        p.click('[data-nav=sessions]')
        p.get_by_role('button',name='Chip rest',exact=False).click()
        assert p.evaluate("held&&score.resting==='lead'&&!$('evolve').checked&&$('breathe').checked&&mix.lead")
        p.click('#hold')
        assert p.evaluate("!nextPhrase().song.resting")
        p.check('#evolve')
        assert p.locator('#drift').is_enabled()
        p.click('#play')
        p.wait_for_function("playing&&musicVisualizer.level>0")
        for i in [1,2,3,0]:
            p.locator('.variantChoice').nth(i).click()
            p.wait_for_function('playing&&!pendingTake&&takeIndex==='+str(i),timeout=9500)
            p.wait_for_timeout(520)
            assert p.evaluate("score.take===takeIndex&&bpm()===144&&seed===4581&&musicVisualizer.level>0")
        p.click('#play')
        p.select_option('#exportFormat','mp3')
        with p.expect_download(timeout=60000) as download:p.click('#export')
        download.value.save_as('/tmp/chip-'+('webkit' if wk else 'chromium')+'.mp3')
        for style in p.evaluate("Object.keys(styles)"):
            p.evaluate('style=>applyStyle(style)',style)
            count=p.locator('.variantChoice').count()
            assert count>=3
            for index in range(count):
                p.locator('.variantChoice').nth(index).click()
                assert p.evaluate("score.take===takeIndex&&takeIndex==="+str(index))
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        print('Passed all style variations, independent Evolve and Breathe, held rests, recall, live Chiptune transitions and MP3 export.')
        browser.close()
finally:
    server.shutdown()
