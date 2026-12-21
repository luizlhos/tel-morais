const CACHE='telm-2.37.0';
const ASSETS=['./','./index.html','./manifest-escuro.webmanifest','./manifest-claro.webmanifest','./icons/icon-escuro-192.png','./icons/icon-claro-192.png','./icons/logo-tm.png','./icons/logo-main-2.png','./supabase.min.js','./css/app.css','./js/i18n.js','./js/catalogo.js','./js/midia.js','./js/taco.js','./js/dieta.js','./js/app.js','./js/rotina.js','./js/series.js','./js/importar.js','./avaliacao.js','./modelos.js','./exercicios.js','./guia-fotos/m-frente.jpg','./guia-fotos/m-costas.jpg','./guia-fotos/m-esq.jpg','./guia-fotos/m-dir.jpg','./guia-fotos/f-frente.jpg','./guia-fotos/f-costas.jpg','./guia-fotos/f-esq.jpg','./guia-fotos/f-dir.jpg','./fonts/anton.woff2','./fonts/barlow-400.woff2','./fonts/barlow-600.woff2','./fonts/barlow-700.woff2','./fonts/barlow-condensed-700i.woff2'];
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
