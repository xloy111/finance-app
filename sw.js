const CACHE = 'finance-app-shell-20261216-1';
const base = new URL('./', self.location.href);
const assets = new Set(['icon.svg','icon-192.png','icon-512.png','manifest.json'].map(x=>new URL(x,base).href));
self.addEventListener('install', e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(/^finance-app-v[0-9]+$/.test(name) || (name.startsWith('finance-app-shell-') && name!==CACHE)) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(base.href)) return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r,{cache:'no-cache'}).catch(()=>new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>МОИ ФИНАНСЫ</title><body style="background:#131313;color:white;font:18px system-ui;padding:8vw"><h1>Нет подключения</h1><p>Проверьте интернет и обновите страницу для входа в МОИ ФИНАНСЫ.</p>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})));
    return;
  }
  if(!assets.has(r.url))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(r);
    if(saved)return saved;
    const res=await fetch(r);
    if(res.ok&&!res.redirected)await cache.put(r,res.clone()).catch(()=>{});
    return res;
  })());
});
