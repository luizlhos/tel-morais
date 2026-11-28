const CACHE='telm-2.8.2';
const ASSETS=['./','./index.html','./manifest-escuro.webmanifest','./manifest-claro.webmanifest','./manifest-chumbo.webmanifest','./icons/icon-escuro-192.png','./icons/icon-claro-192.png','./icons/icon-chumbo-192.png','./icons/logo-tm.png','./icons/logo-main.png','./supabase.min.js','./css/app.css','./js/catalogo.js','./js/midia.js','./js/taco.js','./js/dieta.js','./js/app.js','./avaliacao.js','./modelos.js','./exercicios.js','./fonts/anton.woff2','./fonts/barlow-400.woff2','./fonts/barlow-600.woff2','./fonts/barlow-700.woff2','./fonts/barlow-condensed-700i.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('telm-')||k.startsWith('telmv2-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate';
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true})||(nav?await c.match('./index.html'):null);
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(nav&&hit){ // rede primeiro (até 3 s) para pegar atualizações; senão usa o cache
      return Promise.race([net,new Promise((_,rej)=>setTimeout(rej,3000))]).catch(()=>hit);
    }
    return hit||net.catch(()=>hit);
  }));
});
