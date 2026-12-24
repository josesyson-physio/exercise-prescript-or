const version='ep-main-studio-13e';
const files=['./','index.html','studio/atlas.webp','studio/ep.png','studio/motionplus.png','manifest.webmanifest','ep-192.png','ep-512.png'];
const targets=new Set(files.map(s=>new URL(s,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==version&&/^(ep-main-|prescriptor-)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 url.search='';url.hash='';
 if(req.method!=='GET'||!targets.has(url.href))return;
 event.respondWith(fetch(req).catch(()=>caches.open(version).then(c=>c.match(url.href))));
});
