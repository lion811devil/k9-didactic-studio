/* Il build sostituisce questi due segnaposto con hash e risorse effettive. */
const VERSION = '__K9_BUILD_HASH__';
const FILES = /*__K9_ASSETS__*/ [];
const PREFIX = 'k9-didactic-static:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const URLS = new Set(FILES.map(path => new URL(path,self.registration.scope).href));
const INDEX = new URL('index.html',self.registration.scope).href;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (!FILES.length) throw Error('Build PWA mancante');
    const cache = await caches.open(CACHE);
    try {
      const urls = [...URLS];
      for(let i=0;i<urls.length;i+=16) await cache.addAll(urls.slice(i,i+16).map(url=>new Request(url,{cache:'reload'})));
    } catch (error) {await caches.delete(CACHE);throw error;}
    // Nessun skipWaiting: non sostituire l’app mentre il docente lavora.
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method!=='GET') return;
  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  const home = new URL(self.registration.scope);
  const isHome = request.mode==='navigate' && (url.pathname===home.pathname || url.pathname===new URL(INDEX).pathname);
  if (!isHome && !URLS.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(isHome?INDEX:request)) || fetch(request);
  })());
});
