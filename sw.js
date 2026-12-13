/* Sin conexión: guarda la app al instalarse; primero red y, si falla, la copia guardada. */
const C="alianza-v15";
const FILES=["./","index.html","styles.css","manifest.webmanifest","icon-192.png","icon-512.png","audio/tono-desbloqueo.mp3","assets/asistentes/adrien.webp","assets/asistentes/lila.webp","assets/asistentes/kagami.webp",
 "js/main.js","js/version.js","js/state.js","js/ui.js","js/theme.js","js/crop.js","js/tono.js","js/avatar.js","js/router.js","js/assistant.js","js/ring3d.js",
 "js/views/home.js","js/views/social.js","js/views/sensors.js","js/views/media.js","js/views/music.js","js/views/perfect.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r})
    .catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))));
});
