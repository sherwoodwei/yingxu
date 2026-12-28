// 先用手機裡存的，馬上打開；再到後面看有沒有新的
const C="yingxu-2",BF="bible-3e97a8a2d5.json",F=["./","today.txt",BF,"manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(async f=>{if(f===BF&&await c.match(f))return;const r=await fetch(new Request(f,{cache:"no-cache"}));if(!r.ok)throw 0;await c.put(f,r)}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);const c=await caches.open(C);for(const q of await c.keys())if(/bible-/.test(q.url)&&!q.url.endsWith(BF))await c.delete(q);await self.clients.claim()})()));
async function fresh(){
  const c=await caches.open(C),old=await c.match("./"),r=await fetch(new Request("./",{cache:"no-cache"}));
  if(!r.ok)return;const t=await r.clone().text();if(old&&await old.text()===t)return;
  await c.put("./",r);for(const w of await self.clients.matchAll())w.postMessage("new");
}
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  if(e.request.mode==="navigate"){
    e.respondWith(caches.open(C).then(c=>c.match("./")).then(r=>r||fetch(e.request)));e.waitUntil(fresh().catch(()=>{}));return}
  if(u.pathname.endsWith("/today.txt")&&u.search){
    e.respondWith(fetch(new Request("today.txt",{cache:"no-cache"})).then(async r=>{if(r.ok)await(await caches.open(C)).put("today.txt",r.clone());return r}));return}
  e.respondWith(caches.open(C).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
