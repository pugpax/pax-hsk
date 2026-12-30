const F=['./','index.html','app.js','data.js','dialogs.js','strokes.js','hanzi-writer.min.js','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open('pax-v10').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{if(r.ok&&e.request.method=='GET'){const x=r.clone();caches.open('pax-v10').then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request))));
