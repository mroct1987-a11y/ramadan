const V = 'rk-v1.4';
const CORE = ["./", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png", "icons/maskable-512.png", "manifest-ahmed.webmanifest", "logos/ahmed.jpg", "manifest-mostaqbal.webmanifest", "logos/mostaqbal.png", "manifest-madina.webmanifest", "logos/madina.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin === location.origin){
    /* ملفات محلية: من الكاش فوراً وتتحدّث في الخلفية */
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(r, {ignoreSearch:true});
      const net = fetch(r).then(res => { if(res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
      if(hit){ e.waitUntil(net); return hit; }
      return (await net) || (r.mode === 'navigate' ? c.match('index.html') : Response.error());
    }));
  } else if(u.hostname === 'api.alquran.cloud'){
    /* القرآن: النت أولاً ثم الكاش */
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r)));
  }
  /* الراديو وأي شيء خارجي: بدون تدخل */
});
