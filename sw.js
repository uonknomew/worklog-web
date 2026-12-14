const name='worklog-v2'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','index.html','shifts.js','icon.png','app.webmanifest'])))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
