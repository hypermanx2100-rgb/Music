/* global lamejs */
importScripts('./lame-1.2.1.min.js');
self.onmessage=({data:{pcm,rate}})=>{
  try{
    const samples=new Int16Array(pcm),encoder=new lamejs.Mp3Encoder(2,rate,192),parts=[];
    const frames=samples.length/2;
    for(let offset=0;offset<frames;offset+=1152){
      const count=Math.min(1152,frames-offset),left=new Int16Array(count),right=new Int16Array(count);
      for(let i=0;i<count;i++){
        left[i]=samples[(offset+i)*2];right[i]=samples[(offset+i)*2+1];
      }
      const bytes=encoder.encodeBuffer(left,right);
      if(bytes.length)parts.push(bytes);
    }
    parts.push(encoder.flush());
    self.postMessage({blob:new Blob(parts,{type:'audio/mpeg'})});
  }catch{self.postMessage({error:'MP3 encoding failed'})}
};
