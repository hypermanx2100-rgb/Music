class MusicVisualizer {
 constructor(){
  this.wave=new Float32Array(2048);this.frequencies=new Uint8Array(1024);
  this.bands=new Float32Array(56);this.peaks=new Float32Array(56);
  this.bass=0;this.mid=0;this.treble=0;this.level=0;this.mode='spectrum';this.last=0;this.frame=0;
 }
 read(analyser,rate,active){
  const bins=this.frequencies,signal=this.wave;
  if(active&&analyser){analyser.getByteFrequencyData(bins);analyser.getFloatTimeDomainData(signal)}
  else{
   bins.fill(0);signal.fill(0);this.bands.fill(0);this.peaks.fill(0);
   this.level=this.bass=this.mid=this.treble=0;return;
  }
  let power=0;
  for(const sample of signal)power+=sample*sample;
  const rms=Math.sqrt(power/signal.length);
  // A noise gate and fixed soft gain make quiet music visible while silence
  // stays flat. The animation uses the actual post-volume output.
  this.level=Math.min(1,Math.sqrt(rms*5));
  const band=(lo,hi)=>{
   const begin=Math.max(1,Math.floor(lo*2048/rate)),end=Math.min(bins.length,Math.ceil(hi*2048/rate));
   let sum=0;for(let i=begin;i<end;i++)sum+=bins[i]*bins[i];
   return Math.sqrt(sum/Math.max(1,end-begin))/255;
  };
  this.bass+=(band(35,200)-this.bass)*.48;
  this.mid+=(band(240,2400)-this.mid)*.40;
  this.treble+=(band(3000,12000)-this.treble)*.52;
  for(let b=0;b<this.bands.length;b++){
   const from=Math.max(1,Math.floor(35*(14000/35)**(b/56)*2048/rate));
   const to=Math.min(bins.length,Math.max(from+1,Math.ceil(35*(14000/35)**((b+1)/56)*2048/rate)));
   let sum=0;for(let i=from;i<to;i++)sum+=bins[i];
   const target=rms>.00008?Math.min(1,(sum/Math.max(1,to-from)/255)**1.6):0;
   this.bands[b]+=(target-this.bands[b])*(target>this.bands[b]?.72:.22);
   this.peaks[b]=Math.max(this.bands[b],this.peaks[b]-.018);
  }
 }
 draw(ctx,w,h,t,reduced){
  const expanded=document.fullscreenElement||document.querySelector('.hero').classList.contains('expanded');
  const top=expanded?Math.max(115,h*.19):w<650?100:75,bottom=h-(expanded?90:86),height=Math.max(35,bottom-top);
  const left=expanded?w*.09:20,right=w-left,width=right-left,center=top+height*.5;
  const hues={synthwave:280,vaporwave:319,house:30,liquid:191};
  const hue=hues[styleId]??(170+Object.keys(styles).indexOf(styleId)*19)%360;
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#171329');bg.addColorStop(1,'#080e18');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const glow=ctx.createRadialGradient(w*.53,center,0,w*.53,center,w*.6);
  glow.addColorStop(0,'hsla('+hue+',80%,55%,'+(.06+this.bass*.16)+')');glow.addColorStop(1,'transparent');
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#ffffff0e';ctx.lineWidth=1;
  for(let i=0;i<4;i++){const y=top+i*height/3;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke()}
  if(this.mode==='spectrum'){
   const gap=width/56;
   for(let b=0;b<56;b++){
    const amplitude=this.bands[b],bar=2+height*.86*amplitude;
    ctx.fillStyle='hsla('+(hue+b*.9)+',80%,'+(48+amplitude*30)+'%,.85)';
    ctx.fillRect(left+b*gap,bottom-bar,Math.max(2,gap*.66),bar);
    ctx.fillStyle='#f1e8ffba';ctx.fillRect(left+b*gap,bottom-2-height*.86*this.peaks[b],Math.max(2,gap*.66),1.5);
   }
  }else if(this.mode==='waveform'){
   // Trigger on the first upward zero crossing for a readable held tone.
   let trigger=0;
   for(let i=1;i<512;i++)if(this.wave[i-1]<=0&&this.wave[i]>0){trigger=i;break}
   for(let trail=2;trail>=0;trail--){
    ctx.strokeStyle='hsla('+(hue+trail*18)+',85%,75%,'+(trail?.16:.95)+')';
    ctx.lineWidth=trail?5:1.8;ctx.beginPath();
    for(let i=0;i<=480;i++){
     const value=Math.tanh(this.wave[trigger+i*3]*3.7),x=left+i*width/480,y=center-value*height*.44;
     if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }ctx.stroke();
   }
  }else{
   // Several thin ribbons deform separately with bass, midrange, treble and
   // waveform amplitude. Travel stops under the reduced-motion preference.
   const phase=reduced?0:t*.0006;
   ctx.globalCompositeOperation='screen';
   for(let strand=0;strand<22;strand++){
    const offset=(strand-10.5)*height*.012;
    ctx.strokeStyle='hsla('+(hue+strand*2)+',80%,'+(57+strand%5*6)+'%,.55)';
    ctx.lineWidth=strand%6?1:1.6;ctx.beginPath();
    for(let i=0;i<=160;i++){
     const u=i/160,envelope=Math.sin(Math.PI*u);
     const curve=Math.sin(u*9+phase+strand*.055)*this.bass*.23+
       Math.sin(u*17-phase*1.3+strand*.1)*this.mid*.14+
       Math.sin(u*41+phase)*this.treble*.055+this.wave[i*10]*.46;
     const y=center+offset+height*envelope*curve,x=left+u*width;
     if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }ctx.stroke();
   }ctx.globalCompositeOperation='source-over';
  }
  if(this.mode==='spectrum'){
   ctx.fillStyle='#a6a5bb';ctx.font='10px system-ui';ctx.textAlign='left';
   for(const [label,f] of [['60',60],['250',250],['1k',1000],['4k',4000],['12k Hz',12000]]){
    const x=left+Math.log(f/35)/Math.log(14000/35)*width;
    ctx.fillText(label,Math.min(right-32,x),bottom+14);
   }
  }
 }
 start(){
  cancelAnimationFrame(this.frame);this.last=0;
  const step=t=>{
   if(!playing){this.frame=0;drawHero(t);return}
   const interval=reducedMotion.matches?180:33;
   if(t-this.last>=interval&&heroVisible&&!document.hidden){drawHero(t);this.last=t}
   this.frame=requestAnimationFrame(step);
  };
  this.frame=requestAnimationFrame(step);
 }
}
