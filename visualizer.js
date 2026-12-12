const visualModesList=['horizon','skyline','bloom','spectrum','waveform','prism','ribbons','orbit','waterfall'];
class MusicVisualizer {
 constructor(){
  this.wave=new Float32Array(2048);this.frequencies=new Uint8Array(1024);
  this.bands=new Float32Array(56);this.peaks=new Float32Array(56);
  this.bass=0;this.mid=0;this.treble=0;this.level=0;this.mode='horizon';
  try{
   const saved=localStorage.getItem('phaseform.visual');
   if(visualModesList.includes(saved))this.mode=saved;
  }catch{}
  this.last=0;this.frame=0;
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
  const expanded=!!document.fullscreenElement||document.querySelector('.hero').classList.contains('expanded');
  const portrait=w<670&&!expanded, time=reduced||!this.level?0:t*.001;
  const x=w*(expanded?.5:portrait?.695:.68),y=h*(expanded?.48:portrait?.44:.48);
  const base=Math.min(w,h),r=base*(expanded?.142:portrait?.168:.233);
  if(this.mode==='skyline'){
   this.skyline(ctx,w,h,portrait?w*.32:x,time,portrait);return;
  }
  const key=[w,h,expanded,ctx.canvas.width,this.mode==='horizon'].join('-');
  if(this.cacheKey!==key){
   this.cacheKey=key;
   this.back=document.createElement('canvas');
   this.back.width=ctx.canvas.width;this.back.height=ctx.canvas.height;
   const b=this.back.getContext('2d');b.scale(this.back.width/w,this.back.height/h);
   this.sky(b,w,h,x,y,r,expanded);
  }
  ctx.drawImage(this.back,0,0,w,h);
  if(this.mode==='horizon'){
   this.terrain(ctx,w,h,x,y,r,time,expanded);return;
  }
  const width=expanded||portrait?w*.91:w*.6, height=portrait?h*.45:h*.72;
  const cx=expanded||portrait?w*.5:w*.66,cy=portrait?h*.455:h*.525;
  ctx.save();ctx.translate(cx,cy);
  const g=ctx.createLinearGradient(-width/2,0,width/2,0);
  ['#40b7f8','#57f5d2','#c8ffda','#ffb679','#ff718d'].forEach((c,i)=>g.addColorStop(i/4,c));
  ctx.fillStyle=ctx.strokeStyle=g;ctx.lineJoin='round';ctx.lineCap='round';
  const bands=this.bands, count=bands.length;
  if(this.mode==='bloom')this.bloom(ctx,width,height,time);
  else if(this.mode==='prism')this.prism(ctx,width,height,time);
  else if(this.mode==='spectrum'){
   const step=width/count;
   for(let i=0;i<count;i++){
    const bar=2+bands[i]*height*.95;
    const xx=step*(i+.5)-width/2;
    ctx.globalAlpha=.85;ctx.beginPath();ctx.roundRect(xx-step*.33,height*.44-bar,step*.66,bar,step*.18);ctx.fill();
    ctx.globalAlpha=.52;ctx.fillRect(xx-step*.33,height*.44-this.peaks[i]*height*.95-6,step*.66,2);
   }
  }else if(this.mode==='orbit'){
   const rad=Math.min(width*.31,height*.38),pulse=rad*(.69+this.bass*.24);
   ctx.rotate(time*.21);
   for(let i=0;i<8;i++){
    ctx.lineWidth=i===0?2:1;ctx.globalAlpha=1-i*.115;ctx.beginPath();
    for(let j=0;j<=384;j++){
     const a=Math.PI*2*j/384,m=pulse+rad*(.025*i+.065*Math.sin(4*a+time+i*.43)+.11*Math.sin(2*a+time*2+i*.3)*this.level+this.wave[j%384]*.78*Math.sin(a/2));
     ctx.lineTo(Math.cos(a)*m,Math.sin(a)*m);
    }
    ctx.closePath();ctx.stroke();
   }
   ctx.globalAlpha=.86;ctx.lineWidth=1.6;
   for(let j=0;j<224;j++){
    const a=2*Math.PI*j/224,amp=bands[Math.floor(Math.abs(55-j%112))];
    const m=pulse+rad*.36,n=m+2+amp*rad*.48;
    ctx.beginPath();ctx.moveTo(Math.cos(a)*m,Math.sin(a)*m);ctx.lineTo(Math.cos(a)*n,Math.sin(a)*n);ctx.stroke();
   }
  }else if(this.mode==='waterfall'){
   if(!this.level)this.history=[];
   else if(!this.history||t-this.historyTime>65){
    this.historyTime=t;this.history??=[];this.history.unshift(bands.slice());this.history.length=Math.min(this.history.length,36);
   }
   for(let i=35;i>=0;i--){
    const row=this.history?.[i]||bands, depth=i/36, scale=1-depth*.35;
    const yy=height*(.49-depth*.73);
    ctx.lineWidth=1.45;ctx.globalAlpha=1-depth*.81;ctx.beginPath();
    for(let j=0;j<count;j++){
     const amp=row[j]*scale*height*.42;
     ctx.lineTo(width*(j/(count-1)-.5)*scale,yy-amp);
    }
    ctx.stroke();ctx.lineTo(width*scale*.5,yy+1);ctx.lineTo(-width*scale*.5,yy+1);
    ctx.fillStyle='#071518';ctx.fill();
   }
  }else{
   const trace=this.mode==='waveform';
   let start=0;
   while(start<600&&(this.wave[start]>0||this.wave[start+1]<=0))start++;
   for(let i=trace?2:25;i>=0;i--){
    ctx.lineWidth=trace?[1.7,5,13][i]:1.1;
    ctx.globalAlpha=trace?[1,.19,.05][i]:.92-i*.031;
    ctx.beginPath();
    for(let j=0;j<=600;j++){
     const pos=j/600, sample=this.wave[start+2*j];
     const v=trace?Math.tanh(sample*6)*.48:Math.sin(pos*Math.PI)*(
       Math.sin(pos*11-time*2+i*.12)*(.095+.28*this.bass)+
       Math.cos(pos*21+time*1.8-i*.17)*(.045+.13*this.mid)+sample*.2);
     ctx.lineTo((pos-.5)*width,v*height);
    }
    ctx.stroke();
   }
  }
  ctx.restore();
 }
 // Pixel roofs are log-frequency meters. Heights are quantized to the
 // window grid, and the moving glints in the water follow the same bands.
 skyline(c,w,h,x,time,portrait){
  const rand=artRandom(404),line=h*(portrait?.59:.72);
  const gradient=c.createLinearGradient(0,0,0,h);
  for(const [k,col] of [[0,'#0a0d2b'],[.31,'#37265a'],[.535,'#ae528b'],[.68,'#fc9784'],[.74,'#332961'],[1,'#0c132c']])gradient.addColorStop(k,col);
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  const unit=Math.min(h,w),moon=unit*(portrait?.12:.141),y=line-unit*(portrait?.295:.39);
  artGlow(c,x,y,moon*4,moon*4,'#ffbb8466');
  for(let i=0;i<Math.min(520,w*h/760);i++){
   const a=rand()*w,b=rand()*line;
   c.fillStyle=i%3?'#a9cfffaa':'#fff8ec';c.fillRect(a,b,i%9?1:2,i%9?1:2);
  }
  const pixel=Math.max(1,moon/21);
  for(let j=-21;j<=21;j++){
   const size=Math.round(Math.sqrt(441-j*j))*pixel;
   c.fillStyle=j<0?'#fff5c7':'#ffdda8';c.fillRect(x-size,y+j*pixel,2*size,pixel+1);
  }
  for(let i=0;i<85;i++){
   const step=w/84,hh=h*(.04+.17*rand());
   c.fillStyle=rand()<.5?'#553866':'#694077';c.fillRect(step*i,line-hh,step+1,hh);
  }
  const step=w/56,cell=Math.min(step/3.5,Math.max(4,h/44));
  for(let i=0;i<56;i++){
   const left=i*step,band=this.bands[(i+31)%56];
   const rises=Math.sin(i*7.5)*.04+.14+rand()*.11;
   const rows=Math.max(3,Math.round(line*(rises+.52*band)/cell));
   const top=line-rows*cell;
   const color=['#73f6ff','#c1a3ff','#ffbac8','#ffdb8e'][i%4];
   c.fillStyle=['#101a39','#241941','#101630'][i%3];c.fillRect(left,top,step+1,line-top);
   c.fillStyle=color;c.fillRect(left,top,step*.91,Math.max(1,cell*.22));
   if(i%4===0){
    c.fillRect(left+step*.5,top-cell*2.2,1,cell*2.2);
    c.fillStyle='#ff607d';c.fillRect(left+step*.5-1,top-cell*2.2-1,3,3);
   }
   const cols=Math.max(1,Math.floor(step/cell));
   c.fillStyle=color;
   for(let j=1;j<rows;j++)for(let m=0;m<cols-1;m++){
    // Keep each window tied to its floor rather than reseeding every frame.
    const hash=cycleHash(303+i*199+j,m)%100;
    if(hash<24+band*35)c.fillRect(left+(m+.6)*cell,line-j*cell,cell*.53,cell*.35);
   }
   const depth=h-line;
   c.fillStyle='#0e1333';c.fillRect(left,line,step+1,depth);
   c.fillStyle=color;
   for(let j=0;j<12;j++){
    const q=(j+.5)/12,dx=Math.sin(57*i+32*q+time*.94)*step*(.22+q);
    c.globalAlpha=(.2+.65*band)*(1-q);
    c.fillRect(left+dx,line+q*depth,step*(.25+.48*Math.cos(i+j)**2),1+q*2);
   }
   c.globalAlpha=1;
  }
  artGlow(c,x,line,w*.36,h*.26,'#ff719129');
 }
 bloom(c,w,h,time){
  const r=Math.min(w*.39,h*.49);
  artGlow(c,0,0,r*2.6,r*1.9,'#351c6966');
  c.save();c.globalCompositeOperation='lighter';c.rotate(time*.066);
  for(let layer=0;layer<3;layer++){
   const count=[18,13,9][layer],delta=Math.PI*2/count;
   const color=['#5da5ff','#3bf3be','#ff946a'][layer];
   const radius=r*[.92,.68,.41][layer];
   c.save();c.rotate(time*[.04,-.17,.21][layer]);
   for(let i=0;i<count;i++){
    c.rotate(delta);
    const index=(i*3+layer*9)%56,amp=this.bands[index],peak=this.peaks[index];
    const reach=radius*(.68+.44*amp+.16*this.bass);
    const curl=radius*(.05+.09*Math.sin(time+i*.5)+.16*this.mid);
    const thick=radius*(.16+this.treble*.13);
    c.strokeStyle=color;
    for(let j=0;j<9;j++){
     const q=j/8,tip=reach*(.72+.28*q);
     c.beginPath();c.moveTo(r*.04,0);
     c.bezierCurveTo(.5*tip,curl-thick*q,.8*tip,-thick*q,tip,0);
     c.bezierCurveTo(.7*tip,thick*q,.29*tip,curl+thick*q,r*.04,0);
     c.globalAlpha=.085+.18*q+.17*amp;c.lineWidth=j===8?1.25:.64;c.stroke();
    }
    c.globalAlpha=.6;c.fillStyle=color;c.beginPath();
    c.arc(reach+radius*(.05+.12*(peak-amp)),0,Math.max(1.1,r*(.008+.009*amp)),0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  c.globalAlpha=1;artGlow(c,0,0,r*.23,r*.23,'#ffcca9c0');
  c.restore();
 }
 prism(c,w,h,time){
  const size=Math.min(h*.39,w*.25),left=-w*.5,right=w*.5;
  artGlow(c,0,0,size*2.4,size*1.4,'#4267db55');
  c.save();c.globalCompositeOperation='lighter';
  // One incoming waveform splits into seven independent frequency bands.
  // Average adjacent bins to avoid having the upper bands disappear.
  const colors=['#ff5066','#ff8a55','#ffcd56','#52ff99','#3fdcf9','#6392ff','#d274ff'];
  for(let k=0;k<7;k++){
   let amp=0;for(let i=0;i<8;i++)amp+=this.bands[k*8+i]/8;
   c.strokeStyle=colors[k];c.fillStyle=colors[k];
   for(let j=0;j<6;j++){
    c.globalAlpha=j===0?.94:.18;c.lineWidth=j===0?1.55:.82;c.beginPath();
    for(let i=0;i<=110;i++){
     const u=i/110,x=u*right;
     const flare=.44+.48*amp;
     const y=h*u*((k-3)*.115*flare+(.018+.067*amp)*Math.sin(u*8-time*1.7+k+j*.18)+.006*j);
     c.lineTo(x,y);
     if(j===0&&i%6===0)c.fillRect(x,y,1.4,1.4+amp*6);
    }
    c.stroke();
   }
  }
  c.globalAlpha=1;
  for(let j=0;j<3;j++){
   c.strokeStyle=['#56fff599','#ffffffcc','#82b7ff70'][j];c.beginPath();
   for(let i=0;i<=350;i++){
    const u=i/350,y=Math.tanh(this.wave[i*4]*6)*h*.18*Math.sin(u*Math.PI);
    c.lineTo(left*(1-u),y*(.8+.15*j)+h*(1-u)*(.035-.027*j));
   }
   c.stroke();
  }
  c.rotate(-.12+.17*Math.sin(time*.38));
  for(let i=0;i<15;i++){
   const scale=size*(1-i*.061)*(.91+this.bass*.21);
   c.rotate(.028+.024*Math.sin(time+i*.32)+this.mid*.049);
   c.beginPath();c.moveTo(0,-scale);c.lineTo(.866*scale,.5*scale);c.lineTo(-.866*scale,.5*scale);c.closePath();
   c.globalAlpha=.82-i*.041;c.strokeStyle=['#9fe6ff','#88c4ff','#e0baff'][i%3];c.lineWidth=i?1:2;c.stroke();
   c.globalAlpha=.024;c.fillStyle='#658bff';c.fill();
  }
  c.restore();artGlow(c,0,0,size*.47,size*.47,'#defaffbd');
 }
 sky(c,w,h,x,y,r,expanded){
  const rand=artRandom(7754), horizon=this.mode==='horizon';
  const bg=c.createLinearGradient(0,0,0,h);
  for(const [k,col] of [[0,'#07121b'],[.29,'#0b2430'],[.68,'#13646e'],[1,'#06121c']])bg.addColorStop(k,col);
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  artGlow(c,x,y-r,r*4.4,r*2.1,'#008a956c');
  if(!horizon){
   c.fillStyle='#07131b99';c.fillRect(0,0,w,h);
   artGlow(c,x,y,w*.38,h*.62,'#16a69840');return;
  }
  // The sky and distant landscape are painted only when the viewport changes.
  const line=y+r*.82;
  artGlow(c,x,line,r*5.7,r*1.86,'#fa7386aa');
  artGlow(c,x,line,r*3,r*1.85,'#ff8742a0');
  artGlow(c,x,line,r*2.3,r*.42,'#ffba7e');
  for(let i=0;i<Math.min(3800,w*h*.0035);i++){
   const xx=rand()*w, yy=rand()*line;
   const rad=rand()**5+.26;
   c.fillStyle='rgba(206,255,255,'+(.12+rand()*.68)*(1-yy/line*.7)+')';
   c.beginPath();c.arc(xx,yy,rad*.79,0,Math.PI*2);c.fill();
   if(rand()<.025)artGlow(c,xx,yy,5,5,'#99fff36b');
  }
  for(let i=0;i<3;i++){
   const xx=x+r*[-2.3,2.4,-4.9][i],yy=y-r*[1.25,.72,.24][i];
   const g=c.createLinearGradient(xx,yy,xx+r,yy-r*.45);g.addColorStop(0,'#a3f9f9bd');g.addColorStop(1,'#7fd9ed00');
   c.strokeStyle=g;c.lineWidth=.75;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+r,yy-r*.45);c.stroke();
  }
  artGlow(c,x,y,1.75*r,1.75*r,'#ff7155bc');
  const sun=c.createLinearGradient(0,y-r,0,y+r);
  ['#ffefad','#ffc17e','#ff8568','#ff516b','#fa3975'].forEach((col,i)=>sun.addColorStop(i*.25,col));
  c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.fillStyle=sun;
  c.fillRect(x-r,y-r,2*r,r*.86);
  for(let i=0;i<10;i++)c.fillRect(x-r,y+r*(i*.122-.128),2*r,r*(.11-.008*i));
  c.restore();
  for(let i=0;i<80;i++){
   c.fillStyle='rgba(255,229,200,'+rand()*.18+')';const xx=x+(rand()-.5)*r*10,yy=y+(.8-rand()**2*1.3)*r;
   c.fillRect(xx,yy,r*rand()*.84,.3+rand()*.78);
  }
  for(let j=0;j<4;j++){
   const step=Math.max(1,w/1300);
   c.beginPath();c.moveTo(0,line);
   for(let xx=0;xx<=w+step;xx+=step){
    const a=(xx-x)/r,d=Math.min(1,Math.abs(a)*.51);
    const ridges=.49+.22*Math.sin(a*2+j)+.17*Math.sin(a*6-j*2)+.06*Math.sin(14*a+j*4)+.04*Math.sin(a*31)+rand()*.07;
    c.lineTo(xx,line+(j-1)*r*.067-(.02+Math.pow(d,1.6)*ridges)*r*(1.45-j*.159));
   }
   c.lineTo(w,line+r);c.lineTo(0,line+r);
   c.fillStyle=['#50557280','#2a44589e','#142f48b5','#0c2337cc'][j];c.fill();
  }
  const sea=c.createLinearGradient(0,line,0,h);
  sea.addColorStop(0,'#ffada0');sea.addColorStop(.055,'#b87176');sea.addColorStop(.17,'#4c4d63');sea.addColorStop(.47,'#194556');sea.addColorStop(1,'#071b2a');
  c.fillStyle=sea;c.fillRect(0,line,w,h-line);
  artGlow(c,x,line,r*1.6,r*.19,'#ffe7b1');
  for(let i=0;i<w*1.6;i++){
   const q=rand()**1.6;
   c.fillStyle=rand()>.4?'#aff4ff2b':'#000b1c42';c.fillRect(rand()*w,line+q*(h-line),rand()*27,q+.3);
  }
 }
 terrain(c,w,h,x,y,r,time,expanded){
  const line=y+r*.82, left=h-line, audio=this.level,rand=artRandom(53);
  c.save();
  if(audio)artGlow(c,x,y,r*1.9,r*1.9,'rgba(255,169,106,'+audio*.33+')');
  for(let i=0;i<170;i++){
   const a=rand(),q=a**2;
   c.fillStyle='rgba(255,211,158,'+(.8-.79*q)*rand()+')';
   c.fillRect(x+(rand()-.5)*r*(1.29-q*.36)+Math.sin(time*2+i*5)*5,line+q*left,rand()*r*.24,1.2*q+.7);
  }
  const rows=expanded?44:35, columns=Math.ceil(w/5), previous=new Float32Array(columns+1);
  for(let row=0;row<=rows;row++){
   const z=row/rows,q=z**1.45, yy=line+left*q*1.52;
   c.beginPath();c.moveTo(0,h+r);
   for(let j=0;j<=columns;j++){
    const xx=w*j/columns,u=(xx-x)/r,dist=Math.abs(u);
    const side=Math.min(1,Math.max(0,(dist-.45-q*.57)/(2.9+q)));
    const ridge=1.04+.41*Math.sin(u*1.52+q*5+time*.5)+.20*Math.cos(u*2.5-q*9+time*.6)+.14*Math.sin(u*4.8+q*2+time*.25);
    const bin=Math.min(54,dist*8),index=Math.floor(bin);
    const amp=this.bands[index]+(this.bands[index+1]-this.bands[index])*(bin-index);
    const elev=side*(.66+.32*Math.sin(q*5+.7)+.23*q)*ridge*(1+amp*.36)+.058*Math.sin(u*7+q*8)*side;
    const ypos=yy-r*(elev+.24*audio*side+.026*Math.sin(z*12+u*3+time)*side);
    c.lineTo(xx,ypos);
    previous[j]=ypos;
   }
   c.lineTo(w,h+r);c.closePath();
   const spread=Math.min(x,w-x,r*(.72+q*1.22));
   const tint=(opaque,clear)=>{
    const g=c.createLinearGradient(x-spread,0,x+spread,0);
    g.addColorStop(0,opaque);g.addColorStop(.39,clear);g.addColorStop(.61,clear);g.addColorStop(1,opaque);
    return g;
   };
   c.globalAlpha=.84;c.fillStyle=tint('#061521','#06152100');c.fill();
   c.beginPath();
   for(let j=0;j<=columns;j++)c.lineTo(j*w/columns,previous[j]);
   c.lineWidth=row<6?.7:1.04;
   c.globalAlpha=.44+.46*Math.sin(z*5+.32)**2;
   c.strokeStyle=tint(z<.25?'#54efde':z<.55?'#16bccc':'#118799','#00dac300');c.stroke();
  }
  c.restore();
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
