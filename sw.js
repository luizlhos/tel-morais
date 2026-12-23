const CACHE='telm-2.38.1';
const ASSETS=['./','./index.html','./manifest-escuro.webmanifest','./manifest-claro.webmanifest','./icons/icon-escuro-192.png','./icons/icon-claro-192.png','./icons/logo-tm.png','./icons/logo-main-2.png','./supabase.min.js','./css/app.css','./js/i18n.js','./js/catalogo.js','./js/midia.js','./js/taco.js','./js/dieta.js','./js/app.js','./js/rotina.js','./js/series.js','./js/importar.js','./avaliacao.js','./modelos.js','./exercicios.js','./guia-fotos/m-frente.jpg','./guia-fotos/m-costas.jpg','./guia-fotos/m-esq.jpg','./guia-fotos/m-dir.jpg','./guia-fotos/f-frente.jpg','./guia-fotos/f-costas.jpg','./guia-fotos/f-esq.jpg','./guia-fotos/f-dir.jpg','./fonts/anton.woff2','./fonts/barlow-400.woff2','./fonts/barlow-600.woff2','./fonts/barlow-700.woff2','./fonts/barlow-condensed-700i.woff2'];
// cache:'reload' = baixa do servidor, sem usar cópia antiga guardada pelo navegador
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('telm-')||k.startsWith('telmv2-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate',code=nav||/\.(js|css|webmanifest)$/.test(new URL(e.request.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true})||(nav?await c.match('./index.html'):null);
    if(hit&&!code)return hit; // fotos, ícones e fontes: cache primeiro
    const net=fetch(e.request,code?{cache:'no-cache'}:{}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!hit)return net;
    // página, JS e CSS: rede primeiro (até 3 s); sem internet, lenta ou com erro, usa o cache
    return Promise.race([net.then(r=>r.ok?r:hit),new Promise((_,rej)=>setTimeout(rej,3000))]).catch(()=>hit);
  }));
});
