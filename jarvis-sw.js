/* J.A.R.V.I.S. — mode hors ligne.
   Ce fichier doit être placé à côté de la page Jarvis (même dossier, même site).
   Il garde une copie de la page : sans réseau, Jarvis s'ouvre quand même
   (avec les dernières données gardées en mémoire). Avec réseau, la page est toujours mise à jour. */
const CACHE='jarvis-offline-v1';
const PAGE_KEY='/__jarvis_page__';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE&&k.startsWith('jarvis-offline'))await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(r).then(res=>{
      if(res&&res.ok&&(res.headers.get('content-type')||'').includes('text/html'))cache.put(PAGE_KEY,res.clone());
      return res;
    });
    net.catch(()=>{});
    const cached=await cache.match(PAGE_KEY);
    if(!cached)return net;
    // réseau lent ou absent : on ouvre la copie au bout de 4 s (la page se met à jour en arrière-plan)
    const timeout=new Promise(ok=>setTimeout(()=>ok(cached),4000));
    try{return await Promise.race([net,timeout]);}catch(err){return cached;}
  })());
});
