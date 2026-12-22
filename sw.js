// 先抓新的，3 秒連不上就用手機裡存的
const C="yingxu-1",F=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(C)).put(e.request,r.clone());return r});
  net.catch(()=>{});e.waitUntil(net.then(()=>{},()=>{}));
  e.respondWith((async()=>{
    const old=await caches.match(e.request,{ignoreSearch:true});
    if(!old)return net;
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))]);
  })());
});
