// Incremente a versão para cada alteração no pacote publicado.
const CACHE_NAME='dexco-iam-pwa-v4.2';
const assets=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const urls=new Set(assets.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key!==CACHE_NAME && /^dexco-iam-(pwa-)?v[0-9.]+$/.test(key)) await caches.delete(key);
 }
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data==='skipWaiting'||e.data?.action==='skipWaiting')e.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!urls.has(req.url))return;
 const cache=caches.open(CACHE_NAME);
 const fresh=fetch(req,{cache:'no-cache'}).then(async r=>{
  if(r.ok && !r.redirected) await (await cache).put(req,r.clone());
  return r;
 });
 e.waitUntil(fresh.catch(()=>{}));
 e.respondWith(cache.then(async c=>(await c.match(req))||fresh));
});
