// iOS can run a Web Audio graph (including its visualizer) while its output is
// still in a silent/ambient route. Activate media playback from the Play gesture,
// including a native-media fallback for Safari versions without Audio Session.
class PlaybackGate {
 constructor(browser=globalThis){this.browser=browser;this.media=null}
 get appleMobile(){
  const n=this.browser.navigator;
  return /iPhone|iPad|iPod/.test(n.userAgent)||(n.platform==='MacIntel'&&n.maxTouchPoints>1);
 }
 mediaElement(){
  if(this.media)return this.media;
  // Original one-second silent PCM WAV. Native media selects the music output
  // route; the existing Web Audio graph continues to carry the actual music.
  const rate=8000,samples=rate,data=new ArrayBuffer(44+samples*2),view=new DataView(data);
  const word=(at,text)=>{for(let i=0;i<text.length;i++)view.setUint8(at+i,text.charCodeAt(i))};
  word(0,'RIFF');view.setUint32(4,36+samples*2,true);word(8,'WAVE');word(12,'fmt ');
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
  word(36,'data');view.setUint32(40,samples*2,true);
  const media=this.media=new this.browser.Audio();media.loop=true;media.preload='auto';
  media.playsInline=true;media.setAttribute('playsinline','');media.disableRemotePlayback=true;
  media.src=this.browser.URL.createObjectURL(new this.browser.Blob([data],{type:'audio/wav'}));
  return media;
 }
 async unlock(context){
  const browser=this.browser;
  // Do both calls synchronously, before awaiting: iOS needs the trusted gesture.
  try{if(browser.navigator.audioSession)browser.navigator.audioSession.type='playback'}catch{}
  const native=this.appleMobile?this.mediaElement():null;
  let mediaReady=Promise.resolve(true);
  try{if(native)mediaReady=Promise.resolve(native.play()).catch(()=>false)}catch{}
  const resumed=Promise.resolve(context.resume());
  let timer;
  try{
   await Promise.race([Promise.all([mediaReady,resumed]),new Promise((_,reject)=>{
    timer=browser.setTimeout(()=>reject(new Error('Tap Play to restore audio.')),2500);
   })]);
   if(context.state!=='running')throw new Error('Tap Play to restore audio.');
  }finally{browser.clearTimeout(timer)}
 }
 pause(){this.media?.pause()}
}
const playbackGate=new PlaybackGate();
