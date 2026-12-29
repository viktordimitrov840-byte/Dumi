var CACHE='dumi-v2';
var FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){
      return fetch(new Request(f,{cache:'reload'})).then(function(r){if(r.ok)return c.put(f,r);});
    }));
  }));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }));
  self.clients.claim();
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  e.respondWith(fetch(req,{cache:'no-cache'}).then(function(res){
    if(res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy);});}
    return res;
  }).catch(function(){
    return caches.match(req).then(function(h){return h||caches.match('index.html');});
  }));
});
