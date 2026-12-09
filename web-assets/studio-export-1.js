/* global lamejs */
// The render thread hands over two float channels. Quantization, interleaving
// and file encoding all happen here while the live audio scheduler keeps running.
self.onmessage=({data:{channels,rate,format}})=>{
  try{
    const [left,right]=channels.map(buffer=>new Float32Array(buffer));
    const frames=left.length;
    if(!frames||right.length!==frames)throw Error('Incomplete stereo render');
    const value=(channel,i)=>Math.max(-1,Math.min(1,channel[i]*Math.min(1,(frames-i)/(rate*.015))));
    if(format==='wav'){
      const bytes=new ArrayBuffer(44+frames*6),view=new DataView(bytes);
      const name=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i))};
      name(0,'RIFF');view.setUint32(4,bytes.byteLength-8,true);name(8,'WAVE');name(12,'fmt ');
      view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,2,true);
      view.setUint32(24,rate,true);view.setUint32(28,rate*6,true);view.setUint16(32,6,true);
      view.setUint16(34,24,true);name(36,'data');view.setUint32(40,frames*6,true);
      const out=new Uint8Array(bytes);let pos=44;
      function write24(sample){
        const v=Math.round(sample*8388607);
        out[pos++]=v;out[pos++]=v>>8;out[pos++]=v>>16;
      }
      for(let i=0;i<frames;i++){write24(value(left,i));write24(value(right,i))}
      self.postMessage({blob:new Blob([bytes],{type:'audio/wav'})});
    }else if(format==='pcm'){
      const out=new DataView(new ArrayBuffer(frames*4));
      for(let i=0;i<frames;i++){
        out.setInt16(i*4,Math.round(32767*value(left,i)),true);
        out.setInt16(i*4+2,Math.round(32767*value(right,i)),true);
      }
      self.postMessage({pcm:out.buffer},[out.buffer]);
    }else{
      importScripts('./lame-1.2.1.min.js');
      const encoder=new lamejs.Mp3Encoder(2,rate,192),parts=[];
      const l=new Int16Array(1152),r=new Int16Array(1152);
      for(let offset=0;offset<frames;offset+=l.length){
        const count=Math.min(l.length,frames-offset);
        for(let j=0;j<count;j++){
          l[j]=Math.round(32767*value(left,offset+j));r[j]=Math.round(32767*value(right,offset+j));
        }
        const packed=encoder.encodeBuffer(l.subarray(0,count),r.subarray(0,count));
        if(packed.length)parts.push(packed);
      }
      parts.push(encoder.flush());self.postMessage({blob:new Blob(parts,{type:'audio/mpeg'})});
    }
  }catch(err){self.postMessage({error:err.message||'Encoding failed'})}
};
