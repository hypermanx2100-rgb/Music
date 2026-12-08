const $=id=>document.getElementById(id);
const paths={
 sliders:'<path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
 folder:'<path d="M3 7V5h6l2 3h9v11H3V7Z"/>',cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
 save:'<path d="M4 3h13l4 4v14H3V3h1Zm3 0v7h10V3M7 21v-7h10v7"/>',
 reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 1 7"/>',wave:'<path d="M1 12h3l2-5 3 11 3-15 3 17 3-12 2 4h3"/>',
 spark:'<path d="m12 3 1.9 6.2L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.8L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3V9Zm12 0a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/>',
 sequence:'<path d="M3 6h7m4 0h7M3 12h3m4 0h8M6 18h6m4 0h5" stroke-width="3"/>',
 play:'<path d="m6 3 14 9-14 9Z" fill="currentColor"/>',pause:'<path d="M7 4v16m10-16v16" stroke-width="5"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/>',
 loop:'<path d="m15 3 4 4-4 4m4-4H7a4 4 0 0 0-4 4m6 10-4-4 4-4m-4 4h12a4 4 0 0 0 4-4"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const audio=new AudioEngine();
let patchIndex=0, knobs=[...patches[0].knobs],seed=35129,variation=1,score=[],position=0,playing=false,loop=false,token=0,origin=0,timer,frame,auditionTimer,toastTimer;
const patch=()=>patches[patchIndex];
const bpm=()=>Math.min(180,Math.max(45,Number($('bpm').value)||90));
const duration=()=>Number($('length').value)*4*60/bpm();
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600)}
Object.keys(keyList).forEach(k=>$('key').add(new Option(k,k)));
function fitCanvas(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);return {ctx,w,h};
}
function drawHero(t=0){
  const {ctx,w,h}=fitCanvas($('waves'));if(!w)return;
  const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1c1825');bg.addColorStop(.5,'#191321');bg.addColorStop(1,'#111018');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const glow=ctx.createRadialGradient(w*.76,h*.55,0,w*.76,h*.55,w*.48);
  glow.addColorStop(0,'#66518640');glow.addColorStop(.7,'#42245422');glow.addColorStop(1,'#0000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#baafdb21';for(let x=12;x<w;x+=15)for(let y=11;y<h;y+=15)ctx.fillRect(x,y,.9,.9);
  const colors=[['#9881e0','#b296ed','#f1d8ff','#bca7fd','#b59af3'],['#b76b77','#f29a7d','#f9d9ce','#efaa8a','#da7fab'],['#6c99c2','#63babb','#c2e6ec','#80c9d4','#86b7bf'],['#ae76b4','#cc8dcf','#ffe1eb','#dea9de','#b28ce8']][patchIndex];
  const grad=ctx.createLinearGradient(w*.18,0,w,0);
  for(let i=0;i<5;i++)grad.addColorStop(i/4,colors[i]);
  ctx.strokeStyle=grad;ctx.globalCompositeOperation='screen';
  // Project a folded ribbon. Each strand follows the same surface at a different depth.
  for(let line=0;line<145;line++){
    const s=line/144, phase=t*.00035,edge=Math.abs(s-.5)*2;
    ctx.lineWidth=line%6===0?.94:.52;
    ctx.globalAlpha=.16+.30*edge**2+.15*(.5+.5*Math.cos(s*32));
    ctx.beginPath();
    for(let n=0;n<=300;n++){
      const u=n/300,x=w*(.14+.92*u),amp=Math.min(1,u*2.4);
      const fold=2*Math.PI*(u*1.92+.35*s+.10*Math.sin(5*u+s*2)) + .055*Math.sin(phase);
      const envelope=.21+.92*Math.exp(-((u-.66)**2)/.105);
      const y=h*(.56+.045*Math.cos(u*8)+amp*envelope*(.28*Math.sin(fold)+.15*Math.sin(fold*.59+s*4.7)+.12*(s-.5)*Math.cos(u*8)+.028*Math.sin(fold*2+s*5)));
      if(n===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';const fade=ctx.createLinearGradient(w*.12,0,w*.52,0);fade.addColorStop(0,'#1c1825');fade.addColorStop(.47,'#1c1825d0');fade.addColorStop(1,'#1c182500');ctx.fillStyle=fade;ctx.fillRect(0,0,w*.52,h);
}
function drawRoll(){
 const {ctx,w,h}=fitCanvas($('roll')),bars=+$('length').value,total=bars*4;
 ctx.font='9px monospace';ctx.textBaseline='top';
 for(let i=0;i<total;i++){const x=i*w/total;ctx.fillStyle=i%4===0?'#39343f':'#27242c';ctx.fillRect(x,0,1,h);if(i%4===0&&(w/bars>36||i%8===0)){ctx.fillStyle='#8d849b';ctx.fillText(String(i/4+1).padStart(2,'0'),x+5,4)}}
 for(let y=22;y<h;y+=10){ctx.fillStyle='#24212b';ctx.fillRect(0,y,w,1)}
 const pitches=score.map(n=>n.pitch),low=Math.min(...pitches),range=Math.max(...pitches)-low||1;
 for(const n of score){const x=n.beat*w/total,y=h-6-(n.pitch-low)/range*(h-25);ctx.fillStyle=n.velocity>.6?'#b8a0e9':'#76648f';ctx.fillRect(x+1,y,Math.max(2,n.duration*w/total-2),3)}
}
function paintKnobs(){
 document.querySelectorAll('.knob').forEach((el,i)=>{el.style.setProperty('--angle',knobs[i]*2.7+'deg');el.style.setProperty('--turn',(knobs[i]*2.7-135)+'deg');el.querySelector('input').value=knobs[i];el.querySelector('output').textContent=knobs[i]+'%'});
}
['Brightness','Motion','Space','Release'].forEach((name,i)=>{
 const el=document.createElement('label');el.className='knob';el.innerHTML='<span class="rotary"><span class="pointer"></span></span><span>'+name+'</span><output class="dialvalue"></output><input type="range" min="0" max="100" aria-label="'+name+'">';
 el.querySelector('input').oninput=e=>{knobs[i]=+e.target.value;paintKnobs()};$('knobs').append(el);
});
function updateTransport(){
 const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 $('playhead').style.left=Math.min(100,position/duration()*100)+'%';
 $('time').innerHTML=fmt(position)+' <b>/</b> '+fmt(duration());
 $('play').innerHTML='<i>'+icon(playing?'pause':'play')+'</i>';$('play').ariaLabel=playing?'Pause sequence':'Play sequence';
}
function stop(reset=true){token++;clearInterval(timer);cancelAnimationFrame(frame);clearTimeout(auditionTimer);if(playing)position=Math.min(duration(),Math.max(0,audio.ctx.currentTime-origin));playing=false;if(reset)position=0;audio.silence();$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition';updateTransport()}
async function start(){
 stop(false);const request=token,p=patch();
 try{
   await audio.prepare(p,score);if(request!==token)return;
   if(position>=duration()-.01)position=0;
   const seconds=60/bpm();let cursor=score.findIndex(n=>n.beat*seconds+n.duration*seconds>position);if(cursor<0)cursor=0;
   origin=audio.ctx.currentTime+.04-position;playing=true;
   function schedule(){
     const now=audio.ctx.currentTime;
     while(cursor<score.length&&origin+score[cursor].beat*seconds<now+.16){
       const n=score[cursor++],when=origin+n.beat*seconds;
       const actual=Math.max(now+.003,when),hold=when+n.duration*seconds-actual;
       if(hold>.02)audio.sound(p,n,actual,hold,knobs);
     }
   }
   let lastDraw=0;
   function tick(t){
     position=Math.max(0,audio.ctx.currentTime-origin);
     if(position>=duration()){stop();if(loop)start();return}
     updateTransport();if(t-lastDraw>130&&!matchMedia('(prefers-reduced-motion: reduce)').matches){drawHero(t);lastDraw=t}
     frame=requestAnimationFrame(tick);
   }
   schedule();timer=setInterval(schedule,45);frame=requestAnimationFrame(tick);
 }catch{if(request===token){stop();notify('Audio could not start. Check the audio engine and try again.')}}
}
function refreshScore(){stop();score=makeScore($('key').value,+$('length').value,seed);$('seqname').textContent='Variation '+String(variation).padStart(2,'0');drawRoll();updateTransport()}
function usePatch(index,values){stop();patchIndex=index;knobs=values?[...values]:[...patch().knobs];$('patchTitle').textContent=patch().name;$('category').textContent=patch().category;$('synth').textContent=patch().engine;$('patchCount').textContent=String(index+1).padStart(2,'0')+' / 04';paintKnobs();drawHero()}
$('play').onclick=()=>playing?stop(false):start();
$('stop').onclick=()=>stop();$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',loop)};
$('volume').oninput=e=>audio.level(+e.target.value/100);
$('generate').onclick=()=>{seed=crypto.getRandomValues(new Uint32Array(1))[0];variation++;refreshScore();start()};
$('prev').onclick=()=>usePatch((patchIndex+3)%4);$('next').onclick=()=>usePatch((patchIndex+1)%4);
$('reset').onclick=()=>{knobs=[...patch().knobs];paintKnobs();notify('Patch controls reset')};
$('audition').onclick=async()=>{
 stop();const request=token,p=patch(),notes=score.slice(0,1).map(n=>({...n,pitch:n.pitch+12,velocity:.75}));
 try{await audio.prepare(p,notes);if(request!==token)return;audio.sound(p,notes[0],audio.ctx.currentTime+.02,1.45,knobs);$('audition').innerHTML='<i>'+icon('wave')+'</i>Playing';auditionTimer=setTimeout(()=>$('audition').innerHTML='<i>'+icon('volume')+'</i>Audition',2200)}
 catch{if(request===token)notify('This instrument could not load. Try again.')}
};
$('key').onchange=$('length').onchange=refreshScore;$('bpm').onchange=()=>{$('bpm').value=bpm();refreshScore()};
const d=$('dialog'),body=$('dialogBody');
function show(title){$('dialogTitle').textContent=title;body.replaceChildren();if(!d.open)d.showModal()}
function choice(name,detail,color,selected,click){const b=document.createElement('button');b.className='pick'+(selected?' selected':'');const sw=document.createElement('span');sw.className='swatch';sw.style.setProperty('--accent',color);const txt=document.createElement('span');txt.textContent=name;const small=document.createElement('small');small.textContent=detail;txt.append(small);b.append(sw,txt);b.onclick=click;body.append(b)}
function library(){show('Patch Library');patches.forEach((p,i)=>choice(p.name,p.category+' · '+p.engine,p.color,i===patchIndex,()=>{usePatch(i);d.close()}))}
function saved(){try{return JSON.parse(localStorage.getItem('phaseform.sessions.v1')||'[]')}catch{return []}}
function sessions(){show('Saved Sessions');const list=saved();if(!list.length){body.innerHTML='<p class="empty">Your saved sessions will appear here. Use “Save session” to keep a patch and its composition on this device.</p>';return}
 list.forEach(s=>choice(s.name,patches[s.patch].name+' · '+s.key+' · '+s.bpm+' BPM',patches[s.patch].color,false,()=>{
  $('key').value=s.key;$('length').value=s.bars;$('bpm').value=s.bpm;seed=s.seed;variation=s.variation;usePatch(s.patch,s.knobs);refreshScore();d.close();notify('Session loaded')
 }));
}
$('save').onclick=()=>{
 show('Save session');body.innerHTML='<form><label>Session name<input class="dialoginput" required maxlength="64"></label><button class="primary">Save session</button></form>';
 const input=body.querySelector('input');input.value=patch().name+' '+String(variation).padStart(2,'0');input.select();
 body.querySelector('form').onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;
 const session={name:input.value.trim(),patch:patchIndex,knobs,seed,variation,key:$('key').value,bars:+$('length').value,bpm:bpm()};
 try{localStorage.setItem('phaseform.sessions.v1',JSON.stringify([session,...saved()]));d.close();notify('Session saved on this device')}catch{notify('Device storage is unavailable')}
 }
};
$('browse').onclick=library;$('close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{if(b.dataset.nav==='library')library();else if(b.dataset.nav==='sessions')sessions();else window.scrollTo({top:0,behavior:'smooth'})});
new ResizeObserver(()=>{drawHero();drawRoll()}).observe(document.querySelector('.content'));
paintKnobs();refreshScore();drawHero();
