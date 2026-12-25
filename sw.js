const cacheName="weihnachtsquiz-v2-"+self.registration.scope
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','app.js','style.css','192.png','512.png','manifest.webmanifest'])))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))}
