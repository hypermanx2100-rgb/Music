import {cp, rm, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const dist = new URL('../dist/', import.meta.url);
const root = new URL('../', import.meta.url);
const file = name => new URL(name, root);
const output = name => new URL(name, dist);
await rm(dist, {recursive:true, force:true});
await mkdir(dist, {recursive:true});
await cp(file('web-assets'), dist, {recursive:true});
await cp(file('node_modules/lamejs/lame.min.js'), output('lame-1.2.1.min.js'));
await cp(file('node_modules/lamejs/LICENSE'), output('licenses/lamejs-LICENSE.txt'));
const shell = ['/', '/dm-sans-latin.woff2', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png',
  '/icons/apple-touch-icon.png','/vendor/msfa/bootstrap-1.js','/vendor/msfa/binary-1.js','/vendor/msfa/loader-1.js','/vendor/msfa/processor-1.js','/studio-export-1.js','/lame-1.2.1.min.js'];
let html = (await readFile(file('index.html'),'utf8')).replace('<html lang="en">','<html lang="en" data-hosted>');
for (const name of ['covers.js','wave-studio.js','voices.js','studio-parts.js','orchestration.js','performance.js','fm-engine.js','musical-form.js','app.js','playback.js','audio.js','export.js','style-catalog.js','arrangement.js','groove-voices.js','tone-design.js','studio-mix.js','genre-character.js','evolution.js','genre-takes.js','takes.js','visualizer.js','style.css']){
  const data=await readFile(file(name));
  const hash=createHash('sha256').update(data).digest('hex').slice(0,12);
  const versioned=name.replace('.', '.'+hash+'.');
  await writeFile(output(versioned),data);
  html=html.replace('"'+name+'"','"'+versioned+'"');
  if(name==='covers.js'){
    const comparison=output('listen/waves.html');
    await writeFile(comparison,(await readFile(comparison,'utf8')).replace('listen/wave-covers.js',versioned));
  }
  shell.push('/'+versioned);
}
await writeFile(output('index.html'),html);
const hash=createHash('sha256').update(html);
for(const path of shell.slice(1))hash.update(await readFile(output(path.slice(1))));
const sw=await readFile(file('tools/offline.js'),'utf8');
await writeFile(output('sw.js'),sw.replace('__CACHE_VERSION__',hash.update(sw).digest('hex').slice(0,16))
  .replace('__APP_SHELL__',JSON.stringify(shell)));
console.log('Built studio ('+(await readdir(output('voice'))).length+' acoustic instruments).');
