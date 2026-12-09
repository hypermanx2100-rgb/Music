const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const c=vm.createContext({});vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../playback.js'),'utf8'),c);
const PlaybackGate=vm.runInContext('PlaybackGate',c);
function fixture(ios=true){
 const events=[],session={};let blob;
 Object.defineProperty(session,'type',{set:v=>events.push('session:'+v)});
 const browser={navigator:{userAgent:ios?'iPhone':'Desktop',platform:'',maxTouchPoints:0,audioSession:session},setTimeout,clearTimeout,
  Blob:class{constructor(parts,options){blob={parts,options}}},URL:{createObjectURL:()=> 'blob:test'},
  Audio:class{constructor(){this.paused=true;events.push('media-created')}setAttribute(){}play(){events.push('media-play');this.paused=false;return Promise.resolve()}pause(){events.push('media-pause');this.paused=true}}};
 const context={state:'suspended',resume(){events.push('resume');this.state='running';return Promise.resolve()}};
 return {gate:new PlaybackGate(browser),browser,context,events,get blob(){return blob}};
}
(async()=>{
 const f=fixture();const ready=f.gate.unlock(f.context);
 // Media activation and resume must happen inside the click, before any await.
 assert.deepEqual(f.events,['session:playback','media-created','media-play','resume']);await ready;
 const media=f.gate.media;assert.equal(media.loop,true);assert.equal(media.playsInline,true);assert.equal(media.paused,false);
 const wav=new DataView(f.blob.parts[0]);assert.equal(wav.getUint32(24,true),8000);assert.equal(wav.getUint32(40,true),16000);
 f.gate.pause();assert.equal(media.paused,true);f.context.state='interrupted';await f.gate.unlock(f.context);assert.equal(f.gate.media,media);assert.equal(f.context.state,'running');
 assert.equal(f.events.filter(e=>e==='media-created').length,1);
 const desktop=fixture(false);await desktop.gate.unlock(desktop.context);assert.deepEqual(desktop.events,['session:playback','resume']);
 const old=fixture();delete old.browser.navigator.audioSession;await old.gate.unlock(old.context);assert.ok(old.events.includes('media-play'));
 const blocked=fixture();blocked.context.resume=()=>Promise.resolve();await assert.rejects(blocked.gate.unlock(blocked.context),/Tap Play/);
 const noPermission=fixture();noPermission.context.resume=()=>Promise.reject(new Error('Denied'));await assert.rejects(noPermission.gate.unlock(noPermission.context),/Denied/);
 const noMedia=fixture();noMedia.gate.mediaElement().play=()=>Promise.reject(new Error('Media denied'));await noMedia.gate.unlock(noMedia.context);assert.equal(noMedia.context.state,'running');
 const throws=fixture();throws.gate.mediaElement().play=()=>{throw new Error('Media unsupported')};await throws.gate.unlock(throws.context);assert.equal(throws.context.state,'running');
 const pending=fixture();pending.context.resume=()=>new Promise(()=>{});pending.browser.setTimeout=fn=>setTimeout(fn,0);await assert.rejects(pending.gate.unlock(pending.context),/Tap Play/);
 console.log('Verified iPhone media unlock within the Play gesture, old-Safari fallback, shared native player, interruption resume, pause cleanup and desktop routing.');
})().catch(error=>{console.error(error);process.exitCode=1});
