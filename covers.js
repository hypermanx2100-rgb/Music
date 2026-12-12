// Original, locally drawn covers. Generate each cover once, as its family opens.
function artRandom(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function artGlow(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function styleCover(id){
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=254;canvas.ariaHidden=true;
 const c=canvas.getContext('2d'),rand=artRandom(257+Object.keys(styles).indexOf(id));
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const line=(x,y,a,b,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
 const disc=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const grad=(...colors)=>{
   const g=c.createLinearGradient(0,0,0,203);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 };
 const colors={
  synthwave:['#210d51','#9033bf','#ff4881','#260c54'],vaporwave:['#ae6dea','#ffc1df','#f992ac','#685fd3'],
  chillwave:['#0c6584','#26b7c0','#fce899','#00809d'],darksynth:['#210b20','#ac163e','#ff372b','#180d26'],
  chiptune:['#171767','#584dd4','#29c3ff','#2a2a91'],house:['#691b59','#fd5c43','#ffbd52','#852837'],
  deepHouse:['#071130','#2853ab','#77cbdb','#272c60'],acidHouse:['#12342e','#78912a','#e0fd63','#32786b'],
  techno:['#091637','#555794','#9f98ed','#181c3d'],dubTechno:['#00332d','#04756c','#95c177','#124e44'],
  trance:['#250c4b','#b541ca','#ff90ba','#185286'],liquid:['#021b59','#176cc1','#91ddef','#082762'],
  jungle:['#0b3e34','#478b4a','#ffe168','#044941'],garage:['#2e2056','#a74682','#efa565','#351644'],
  breakbeat:['#46152b','#e0433b','#f9ad44','#402f49'],futureBass:['#5a30c8','#ee56a1','#ffbd85','#262573'],
  lofi:['#263061','#a6528b','#f8a17b','#673948'],tripHop:['#061228','#3c365b','#e77962','#2b1630'],
  ambient:['#1a4268','#4d9b99','#edd9b9','#187983'],cafe:['#4b1e39','#c46051','#ffc771','#892e2c']
 }[id];
 rect(0,0,480,260,grad(...colors));
 for(let i=0;i<110;i++)disc(rand()*480,rand()*128,rand()*1.4,'#ffffff90');
 function planet(x,y,r,tint,split=false){
  artGlow(c,x,y,r*2.2,r*2.2,tint+'a3');
  const g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,'#fffcb7');g.addColorStop(.42,tint);g.addColorStop(1,split?'#ff3190':tint);
  disc(x,y,r,g);
  if(split)for(let i=0;i<7;i++)rect(x-r,y+i*r*.135,2*r,i*.54+1,colors[1]);
 }
 function hills(y,f,col){
  c.beginPath();c.moveTo(0,254);const phase=rand()*10;
  for(let x=0;x<=480;x+=3)c.lineTo(x,y-f*(.5+.19*Math.sin(x*.04+phase)+.12*Math.cos(x*.117+phase)+.11*Math.sin(x*.27+phase)+.08*rand()+.34*Math.sin(x*.011+phase)));
  c.lineTo(480,260);c.fillStyle=col;c.fill();
 }
 function road(y,color){
  rect(0,y,480,240-y,'#130d35');
  for(let i=-16;i<=16;i++)line(246+i*10,y,246+i*85,260,color,1.6);
  for(let i=0;i<13;i++)rect(0,y+Math.pow(i,2.27)*.49,480,1.6,color);
  artGlow(c,248,y,250,17,'#ff49d98c');
 }
 function city(y,depth,light,ink='#140f32'){
  for(let x=0;x<490;){
   const w=7+rand()*33,h=(.3+.65*rand())*depth*(Math.abs(x-252)/160+.19);
   rect(x,y-h,w,h,ink);if(rand()>.7)rect(x+w*.66,y-h-18,1,22,ink);
   rect(x,y-h,1.8,h,light);rect(x,y-h,w,1,light);
   for(let k=0;k<h-6;k+=6)for(let j=4;j<w-2;j+=5)if(rand()>.66)rect(x+j,y-h+k+4,2,2,light);
   x+=w-1;
  }
 }
 function palm(x,y,size,flip=1,ink='#131432'){
  c.save();c.translate(x,y);c.scale(size*flip,size);
  c.fillStyle=ink;c.beginPath();c.moveTo(-13,225);c.quadraticCurveTo(17,100,0,0);c.quadraticCurveTo(28,108,6,225);c.fill();
  for(let j=0;j<12;j++){
   c.save();c.scale(j%2?1:-1,1);c.rotate(j*.135-.87);
   const len=76+42*rand();
   for(let i=0;i<96;i++){
    const f=i/96,x=len*f,y=80*f*f-23*f,k=(1-f**2)*(.6+rand()*.5);
    line(x,y,x-9*k,y+28*k,ink,1.9*k);line(x,y,x+12*k,y-11*k,ink,1.5*k);
   }
   c.restore();
  }
  c.restore();
 }
 switch(id){
 case 'synthwave':
  planet(254,87,72,'#ff9746',true);city(142,91,'#ed47fb','#491461');city(156,113,'#7763ed');
  road(156,'#be35c6');break;
 case 'vaporwave':
  planet(219,85,56,'#fff0d8');road(169,'#7c82e4');
  for(let i=0;i<5;i++){
   const x=480-i*48,y=i*23-25;
   rect(x-36,y,30,222,'#fce3ff');rect(x-40,y,43,9,'#af87f7');rect(x-38,y+11,39,7,'#ffeaf4');
   for(let j=0;j<6;j++)rect(x-34+j*5,y+19,3,179,'#a75fc8');
  }
  palm(78,38,1.19,-1,'#472361');palm(151,93,.65,1,'#7d3b83');break;
 case 'darksynth':
  planet(268,114,79,'#ff3339');hills(147,78,'#880d37');hills(175,93,'#300e29');city(202,148,'#be1734','#14091a');
  c.shadowColor='#ff1818';c.shadowBlur=14;
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(243,14);c.lineTo(122,188);c.lineTo(363,188);c.closePath();c.strokeStyle=i?'#ff484c':'#ff1018';c.lineWidth=i?3:7;c.stroke();
  }break;
 case 'chiptune':
  for(let j=0;j<9;j++){
   const x=Math.round(rand()*60)*8,y=12+8*Math.floor(rand()*12);
   rect(x,y,76,12,'#79cdfd');rect(x+16,y-12,40,12,'#e9bffa');rect(x+30,y-20,14,8,'#fff');
  }
  for(let j=0;j<3;j++)for(let x=0;x<480;x+=8){
   const height=8*Math.round(9+4*Math.sin(x/48+j*3)+2*Math.cos(x/21+j*2)+rand()*2);
   rect(x,196-height+j*34,8,210,['#4543bc','#292178','#170d55'][j]);
   rect(x,196-height+j*34,8,6,['#a780ff','#2fc4ff','#696afa'][j]);
  }
  for(const [x,y] of [[111,44],[289,81],[390,27]]){rect(x-13,y,32,6,'#ffe480');rect(x,y-13,6,32,'#fff5bd')}break;
 case 'house':case 'acidHouse':case 'breakbeat':case 'techno':
  for(let j=0;j<15;j++)line(40*j-110,240,j*40+55,0,colors[2]+'88',6);
  c.save();c.translate(292,125);c.rotate(id==='breakbeat'?-.35:.44);c.scale(1,id==='techno'?.36:.85);
  for(let k=0;k<(id==='techno'?3:1);k++){
   disc(0,0,159,'#13172e');
   for(let r=55;r<159;r+=3){c.beginPath();c.arc(0,0,r,-.7,5.58);c.strokeStyle=colors[1]+'8a';c.lineWidth=1;c.stroke()}
   for(let i=0;i<16;i++)line(0,0,Math.sin(i*.05)*154,Math.cos(i*.05)*154,colors[2]+'50',3);
   disc(0,0,53,colors[2]);disc(0,0,12,'#1b1126');c.translate(-24,-136);
  }
  c.restore();break;
 case 'liquid':case 'trance':case 'futureBass':case 'dubTechno':
  for(let j=0;j<95;j++){
   c.beginPath();
   for(let i=0;i<481;i+=4)c.lineTo(i,75+55*Math.sin(i*.013+j*.044)+j*1.4+24*Math.sin(.03*i-.03*j));
   c.strokeStyle=j%17===0?'#ffffffa0':colors[j%3]+'ba';c.stroke();
  }
  planet(352,77,44,colors[2]);break;
 case 'cafe':case 'lofi':case 'tripHop':case 'deepHouse':case 'garage':
  planet(304,96,64,colors[2]);city(159,112,colors[1],colors[0]);city(230,144,colors[2]);
  if(id==='lofi'||id==='cafe'){
   rect(0,0,480,15,'#20162c');rect(0,154,480,10,'#20162c');
   for(let i=50;i<480;i+=128)rect(i,0,10,215,'#20162c');
   for(let i=0;i<32;i++)disc(rand()*480,rand()*160,rand()*5,'#fff5b477');
  }break;
 default:
  planet(244,95,50,'#ffe895');hills(136,55,'#2377889c');hills(166,61,'#174660');
  rect(0,136,480,135,grad('#558687','#44b4ac','#097693'));
  for(let i=0;i<300;i++)rect(rand()*480,136+rand()*86,rand()*55,1.7,'#bdf9f55b');
  for(let i=0;i<65;i++)rect(197+rand()*80,136+rand()*66,rand()*40,1.4,'#fff6b788');
  if(id!=='ambient'){palm(398,33,1.04,1);palm(56,76,.92,-1)}
  if(id==='jungle')for(let i=0;i<8;i++)palm(rand()*480,rand()*128,.8,1,'#12362c');
 }
 return canvas;
}
