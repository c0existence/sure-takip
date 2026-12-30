/* İnternet yokken de açılsın diye sayfanın kendisini telefonda saklar. Şifreli kayıtlar ve şifreli ekran (veri.json, sayfa.json) burada saklanmaz, onları sayfa yönetir. */
const AD='takip-5',DOSYA=['./','manifest.json','simge-180.png','simge-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(DOSYA.map(d=>new Request(d,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==AD).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/veri.json')||u.pathname.endsWith('/sayfa.json')||u.pathname.endsWith('/sw.js'))return;
  /* Önce saklanan kopya verilir, yenisi arkadan indirilir ve bir sonraki açılışta kullanılır.
     Tarayıcının kendi önbelleği atlanır (cache), yoksa GitHub Pages'in 10 dakikalık önbelleği yüzünden eski sayfa yeniden saklanır */
  e.respondWith(caches.open(AD).then(async c=>{
    const k=await c.match(e.request,{ignoreSearch:true});
    const ag=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!k)return ag;
    e.waitUntil(ag.catch(()=>{}));return k;
  }));
});
