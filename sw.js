const version = '008c548bc0a336b7';
const base = new URL('./',self.registration.scope);
const prefix = 'vista-stakeout-pages:'+base.pathname+':';
const cacheName = prefix+version;
const files = ['./index.html','./manifest.webmanifest','./icon.png']
  .map(file=>new URL(file,base).href);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  let key=url.href;
  if(key===base.href) key=files[0];
  if(!files.includes(key)) return;
  event.respondWith((async()=>{
    const cached=await (await caches.open(cacheName)).match(key);
    return cached||fetch(event.request);
  })());
});
