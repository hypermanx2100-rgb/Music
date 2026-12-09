const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
let result;
const context=vm.createContext({self:{postMessage:value=>{result=value}},Blob});
vm.runInContext(fs.readFileSync(path.join(root,'web-assets/studio-export-1.js'),'utf8'),context);
const frames=2048,rate=44100;
const left=new Float32Array(frames).fill(.5),right=new Float32Array(frames).fill(-.5);
async function checkWorker(){
  context.self.onmessage({data:{channels:[left.buffer,right.buffer],rate,format:'wav'}});
  assert.equal(result.blob.type,'audio/wav');
  const file=Buffer.from(await result.blob.arrayBuffer());
  assert.equal(file.toString('ascii',0,4),'RIFF');
  assert.equal(file.readUInt32LE(4),file.length-8);
  assert.equal(file.readUInt16LE(22),2);assert.equal(file.readUInt32LE(24),rate);
  assert.equal(file.readUInt16LE(34),24);assert.equal(file.readUInt32LE(40),frames*6);
  assert.equal(file.readIntLE(44,3),4194304);assert.equal(file.readIntLE(47,3),-4194303);
  assert.ok(Math.abs(file.readIntLE(file.length-3,3))<10000);
  context.self.onmessage({data:{channels:[left.buffer,right.buffer],rate,format:'pcm'}});
  const pcm=Buffer.from(result.pcm);assert.equal(pcm.length,frames*4);
  assert.equal(pcm.readInt16LE(0),16384);assert.equal(pcm.readInt16LE(2),-16383);
  console.log('Verified stereo 24-bit WAV and local encoder PCM, including sample order and end fades.');
}
checkWorker().catch(error=>{console.error(error);process.exitCode=1});
