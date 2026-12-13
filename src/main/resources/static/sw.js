/* Cache only an explicit list of public, account-free assets. Never cache APIs or private HTML. */
'use strict';
const CACHE='khetwallah-public-v20261213-1';
const ASSETS=['/offline.html','/theme.css','/enhancements.css','/app-shell.js','/i18n.js','/manifest.webmanifest','/icons/icon-192.png','/icons/icon-512.png'];
// The banner and optional tools should not prevent offline support installing on a slow link.
const CACHEABLE = new Set([...ASSETS, '/marketplace.css', '/images/harvest-market.webp',
 '/crop-catalog.css', '/crop-catalog-data.js', '/crop-catalog.js', '/listing-photos.js',
 '/listing-reports.js', '/saved-controls.js']);
async function navigate(request) {
 try {
  const response = await fetch(request);
  if (![502, 503, 504].includes(response.status)) return response;
  return await caches.match('/offline.html') || response;
 } catch {
  return await caches.match('/offline.html') || new Response('Unable to connect. Try again shortly.',
   {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
}
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('khetwallah-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname.startsWith('/api/')||url.pathname==='/login'||url.pathname==='/logout')return;
 if(request.mode==='navigate'){
  event.respondWith(navigate(request));return;
 }
 if(!CACHEABLE.has(url.pathname))return;
 const refreshed=caches.open(CACHE).then(cache=>fetch(request).then(async response=>{
  if(response.ok&&response.type==='basic'&&!response.redirected)await cache.put(url.pathname,response.clone());
  return response;
 }));
 event.waitUntil(refreshed.then(()=>{},()=>{}));
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.pathname)).then(cached=>cached||refreshed));
});
