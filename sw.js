/* XAUUSD Replay: funciona sin internet. La app se guarda en "xr-app-VERSION"; los datos importados en "xr-data" (no se borran al actualizar) */
const V="xr-app-53b5284c30",DATA="xr-data";
const APP=["./","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","fonts/IBMPlexMono-Regular.ttf","fonts/IBMPlexMono-Bold.ttf"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(APP.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("xr-app-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("lento")),ms))]);
self.addEventListener("fetch",e=>{const req=e.request;if(req.method!=="GET")return;const u=new URL(req.url);if(u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope).pathname,path=u.pathname.slice(scope.length);
  if(path.startsWith("d/")){e.respondWith(caches.open(DATA).then(c=>c.match(req,{ignoreSearch:true})).then(r=>r||new Response("sin datos",{status:404})));return;}
  if(req.mode==="navigate"||path===""||path==="index.html"){
    e.respondWith(timeout(fetch(req.url,{cache:"no-cache"}),4000).then(r=>{if(r.ok){const cp=r.clone();caches.open(V).then(c=>c.put("index.html",cp));}return r;})
      .catch(()=>caches.open(V).then(c=>c.match("index.html"))));return;}
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(x=>{if(x.ok&&/\.(png|ttf|webmanifest|js)$/.test(path)){const cp=x.clone();caches.open(V).then(c=>c.put(req,cp));}return x;})));});
