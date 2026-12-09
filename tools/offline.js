const cacheName='phaseform-__CACHE_VERSION__';
const shell=__APP_SHELL__;
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith('phaseform-') && name!==cacheName)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).catch(()=>caches.match('/')));
    return;
  }
  if(shell.includes(url.pathname)||url.pathname.startsWith('/voice/')||url.pathname.startsWith('/audio/kit-1-')){
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName),hit=await cache.match(request);
      if(hit)return hit;
      const res=await fetch(request);
      if(res.ok)await cache.put(request,res.clone());
      return res;
    })());
  }
});
