const C="lift-18",F=["./","index.html","style.css","manifest.webmanifest","icon.png","food.js","zxing.js","progress.js","extras.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||!(e.request.url.startsWith(self.registration.scope)||e.request.url.startsWith("https://cdn.jsdelivr.net/gh/yuhonas/")))return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok||r.type==="opaque"){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
