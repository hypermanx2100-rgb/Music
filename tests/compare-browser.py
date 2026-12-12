"""Compare previous and new arrangements at the same musical position."""
from pathlib import Path
import functools,http.server,threading,sys
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(Path(__file__).resolve().parents[1]/'dist')));threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
  name='webkit' if '--webkit' in sys.argv else 'chromium'
  b=p.webkit.launch() if name=='webkit' else p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  page=b.new_page(service_workers='block',**(p.devices['iPhone 13'] if name=='webkit' else dict(viewport={'width':1000,'height':850})))
  page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url+'/listen/waves.html');page.wait_for_function('document.querySelectorAll(".play:enabled").length===2')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for i,id in enumerate(['vaporwave','synthwave']):
   card=page.locator('article').nth(i)
   card.locator('.play').click();page.wait_for_timeout(1100)
   t=card.evaluate("e=>[e.querySelector('audio').currentTime,e.querySelector('audio').paused,Number(e.querySelector('input').max)]")
   assert t[0]>t[2] and not t[1],t
   card.get_by_text('Previous mix').click();page.wait_for_timeout(350)
   u=card.evaluate("e=>e.querySelector('audio').currentTime")
   assert 0<u<3,(t,u)
   orig=card.locator('a.open').get_attribute('href')
   card.get_by_text('New mix').click();page.wait_for_timeout(400)
   assert card.evaluate("e=>e.querySelector('audio').currentTime")>t[2]
   card.locator('.play').click()
   link=card.locator('a.open').get_attribute('href')
   for version,s in [(17,orig),(18,link)]:
    tab=b.new_page(service_workers='block')
    tab.goto(url+s);assert tab.evaluate('[styleId,arrangementVersion,score.takeVersion,seed,energyIndex]')==[id,version,version,4581,[1,2][i]]
    assert tab.locator('#trackName').inner_text()==['Cassette Dusk','Neon Highway'][i]
    tab.close()
  assert not errors,errors;print('Passed',name,flush=True);b.close()
server.shutdown()
