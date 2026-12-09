"""Run after npm run build; requires Python Playwright and Chromium.
Checks real audio routing when the switch changes in the middle of a held note.
"""
from pathlib import Path
import functools, http.server, threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT / 'dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        page = browser.new_page(service_workers='block')
        page.goto('http://127.0.0.1:' + str(server.server_port))
        page.wait_for_function("typeof ToneStage==='function'")
        results = page.evaluate('''async () => {
          const results=[];
          for(const style of ['synthwave','vaporwave','house','ambient','cafe']){
            const renders=[];
            for(const switched of [false,true]){
              const ctx=new OfflineAudioContext(2,32000*8,32000);
              const stage=new ToneStage({ctx,soundDesignEnabled:false},style,.5);
              const mute=ctx.createGain();mute.connect(ctx.destination);
              const input=stage.input('chords',mute);
              if(stage.input('bass',mute)!==mute||stage.sources.length)throw Error('Unexpected bass processing or bypass oscillators');
              const src=ctx.createOscillator(),level=ctx.createGain();
              src.type='sawtooth';src.frequency.value=220;level.gain.value=.12;
              src.connect(level).connect(input);src.start(0);src.stop(8);
              const first=ctx.suspend(2),second=ctx.suspend(5),third=ctx.suspend(7);
              const rendered=ctx.startRendering();
              await first;
              if(switched){stage.setEnabled(true);if(stage.sources.length!==2)throw Error('Expected shared modulation pair')}
              const count=stage.nodes.length;
              await ctx.resume();await second;
              if(switched){stage.setEnabled(false);stage.setEnabled(true);stage.setEnabled(false);if(stage.nodes.length!==count)throw Error('Toggle duplicated effects')}
              await ctx.resume();await third;
              // Muting must also silence the stereo returns.
              mute.gain.value=0;
              await ctx.resume();const buffer=await rendered;
              renders.push([buffer.getChannelData(0),buffer.getChannelData(1)]);
              const sources=[...stage.sources];stage.dispose();
              if(stage.strips.size)throw Error('Stage not disposed');
            }
            function rmsDiff(from,to){let sum=0,power=0,n=0;
              for(let ch=0;ch<2;ch++)for(let i=from*32000;i<to*32000;i++){
                const a=renders[0][ch][i],b=renders[1][ch][i];
                if(!Number.isFinite(b)||Math.abs(b)>=.9)throw Error('Unsafe PCM');
                sum+=(a-b)**2;power+=a*a;n++;
              }
              return Math.sqrt(sum/Math.max(1e-20,power));
            }
            const before=rmsDiff(.5,1.5),sustain=rmsDiff(3,4.5),bypass=rmsDiff(5.5,6.5);
            if(before>1e-5||sustain<.08||bypass>1e-5)throw Error(JSON.stringify({style,before,sustain,bypass}));
            if(renders[1].some(ch=>ch.slice(7.1*32000).some(x=>Math.abs(x)>1e-6)))throw Error('Mute leaked effects');
            results.push({style,before,sustain,bypass});
          }
          return results;
        }''')
        for result in results:
            print(result)
        browser.close()
finally:
    server.shutdown()
print('Verified held-note switching, sustained character, exact insert bypass, clean bass routing, shared modulation, mute and cleanup.')
