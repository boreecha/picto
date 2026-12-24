// 통신이 없어도 조사 화면이 열리도록 화면과 라이브러리를 휴대폰에 보관한다
const CACHE='survey-v1';
const LIBS=[
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/proj4js/2.9.2/proj4.js',
 'https://cdn.jsdelivr.net/npm/shpjs@4.0.4/dist/shp.min.js'
];
const PAGE=new URL('index.html',self.location).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(LIBS);
 await c.add(new Request(PAGE,{cache:'reload'}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.mode==='navigate'){
  // 통신이 되면 새 화면, 3초 안에 안 되면 보관한 화면
  e.respondWith((async()=>{
   const c=await caches.open(CACHE),saved=await c.match(PAGE);
   const net=fetch(PAGE,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;c.put(PAGE,r.clone());return r});
   if(!saved)return net;
   return Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>saved);
  })());
 }else if(LIBS.includes(req.url)){
  e.respondWith(caches.match(req.url).then(r=>r||fetch(req)));
 }
});
