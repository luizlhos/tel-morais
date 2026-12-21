/* ---------- Idiomas (i18n) ----------
   O app é escrito em português (base). Para os outros idiomas, este módulo traduz os textos
   já desenhados na tela: cada texto (ou trecho separado por " · ") é procurado no dicionário
   do idioma; se não houver tradução, fica em português.
   - Em português nada é observado nem alterado.
   - Dicionários: js/i18n/<idioma>.js chamam I18N.add('<idioma>', {texto: tradução}, [[modelo, tradução]]).
     Modelos usam {n} para números, {l} para uma letra (A, B…) e {x} para qualquer trecho: ['{n} em andamento','{n} in progress'].
   - Texto escrito pelo coach/aluno não deve ser traduzido: marque o elemento com data-notr.
   - Catálogo dos textos em português: i18n/pt.json (gerado por node tools/i18n-extrair.mjs). */
(function(G){
  const NAMES={pt:'Português (Brasil)',en:'English',es:'Español',fr:'Français',it:'Italiano'};
  // idiomas com dicionário pronto (js/i18n/<idioma>.js); os demais ficam fora até serem traduzidos
  const AVAIL=['pt','en','es','fr','it'];
  const LANGS={};AVAIL.forEach(k=>LANGS[k]=NAMES[k]);
  const LOCALE={pt:'pt-BR',en:'en',es:'es',fr:'fr',it:'it'};
  const DATES={pt:'pt-BR',en:'en-GB',es:'es-ES',fr:'fr-FR',it:'it-IT'}; // datas sempre dia/mês/ano
  const KEY='tm_lang';
  const D={},P={}; // dicionários e modelos por idioma
  const I18N={LANGS,NAMES,LOCALE,lang:'pt',loaded:{}};

  function pref(){try{return localStorage.getItem(KEY)||'auto'}catch(e){return'auto'}}
  // idioma efetivo: escolha salva ou, no Automático, o primeiro idioma do aparelho que o app tem
  function resolve(p,navLangs){if(p&&p!=='auto'&&LANGS[p])return p;
    for(const l of navLangs||[]){const b=String(l||'').toLowerCase().split('-')[0];if(LANGS[b])return b}return'pt'}

  function esc(s){return s.replace(/[.*+?^$()|[\]\\]/g,'\\$&')}
  function compile(src){ // '{n} em andamento' -> regex + nomes
    const names=[];const re=src.split(/(\{[a-z]\w*\})/).map(p=>{const m=p.match(/^\{([a-z]\w*)\}$/);
      if(!m)return esc(p);names.push(m[1]);return m[1]==='n'||/^n\d$/.test(m[1])?'(-?\\d+(?:[.,]\\d+)?)':m[1]==='l'?'([A-Z])':'(.+?)'}).join('');
    return{re:new RegExp('^'+re+'$'),names}}
  function add(lang,dict,pats){D[lang]=Object.assign(D[lang]||{},dict||{});P[lang]=(P[lang]||[]).concat((pats||[]).map(([s,t])=>Object.assign(compile(s),{s,t})));I18N.loaded[lang]=true}

  // traduz um trecho exato (sem espaços nas pontas); devolve null se não souber
  function one(s,lang){const d=D[lang];if(!d)return null;if(Object.prototype.hasOwnProperty.call(d,s))return d[s];
    for(const p of P[lang]||[]){if(p.s===s)return p.t;const m=s.match(p.re);if(m){let o=p.t;p.names.forEach((n,i)=>{o=o.split('{'+n+'}').join(n==='n'||n==='l'||/^n\d$/.test(n)?m[i+1]:(one(m[i+1],lang)??m[i+1]))});return o}}
    const q=s.match(/^([\s\S]*?\p{L}[\s\S]*?)([.:?!…]+)$/u); // "Texto." / "Texto:" → traduz sem a pontuação
    if(q){const t=one(q[1],lang);if(t!=null)return t+q[2]}
    return null}
  // texto completo de um nó: preserva espaços das pontas e tenta trecho a trecho em " · "
  function tr(text,lang){lang=lang||I18N.lang;if(lang==='pt'||text==null)return text;
    const m=String(text).match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];if(!core||!/\p{L}/u.test(core))return text;
    let o=one(core,lang);
    if(o==null&&core.includes('·')){const parts=core.split(/(\s*·\s*)/);let hit=false;
      o=parts.map((x,i)=>{if(i%2||!x)return x;const t=one(x,lang);if(t!=null)hit=true;return t??x}).join('');if(!hit)o=null}
    return o==null?text:m[1]+o+m[3]}
  // uso direto no código: t('Salvar') ou t('{n} alunos',{n:3})
  function t(s,vars){let o=I18N.lang==='pt'?s:(one(s,I18N.lang)??s);if(vars)for(const k in vars)o=o.split('{'+k+'}').join(vars[k]);return o}

  /* ---- tela ---- */
  const ATTRS=['placeholder','aria-label','title'];
  const SKIP='script,style,textarea,[contenteditable],[data-notr]';
  const done=new WeakMap(); // nó -> último texto já traduzido (evita traduzir de novo)
  function doText(n){const v=n.nodeValue;if(done.get(n)===v)return;const p=n.parentElement;if(!p||p.closest(SKIP))return;
    const o=tr(v);done.set(n,o);if(o!==v)n.nodeValue=o}
  function doEl(el){if(el.closest(SKIP))return;for(const a of ATTRS){const v=el.getAttribute(a);if(v){const o=tr(v);if(o!==v)el.setAttribute(a,o)}}
    if(el.tagName==='INPUT'&&/^(button|submit)$/i.test(el.type)&&el.value){const o=tr(el.value);if(o!==el.value)el.value=o}}
  function walk(root){if(!root)return;if(root.nodeType===3)return doText(root);if(root.nodeType!==1&&root.nodeType!==11)return;
    if(root.nodeType===1)doEl(root);
    const w=document.createTreeWalker(root,5,null);let n;while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doEl(n)}}
  let obs=null;
  function start(){if(obs||I18N.lang==='pt'||typeof MutationObserver==='undefined')return;
    obs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')doText(m.target);
      else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)}});
    obs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    walk(document.body)}
  function stop(){if(obs){obs.disconnect();obs=null}}

  // carrega js/i18n/<idioma>.js (uma vez) e aplica
  function load(lang){if(lang==='pt'||I18N.loaded[lang])return Promise.resolve();
    return new Promise(res=>{const s=document.createElement('script');s.src='js/i18n/'+lang+'.js';s.onload=s.onerror=()=>res();document.head.appendChild(s)})}
  function apply(){const lang=resolve(pref(),G.navigator&&(navigator.languages||[navigator.language]));I18N.lang=lang;
    if(G.document)document.documentElement.lang=LOCALE[lang];
    if(lang==='pt'){stop();return Promise.resolve()}
    return load(lang).then(()=>{if(I18N.lang!==lang)return;if(G.document&&document.body)start()})}
  function set(p){try{if(!p||p==='auto')localStorage.removeItem(KEY);else localStorage.setItem(KEY,p)}catch(e){}stop();return apply()}

  Object.assign(I18N,{pref,resolve,add,tr,t,set,apply,walk,locale:()=>DATES[I18N.lang]});
  G.I18N=I18N;G.LOC=()=>DATES[I18N.lang]; // locale das datas
  if(G.document){if(document.body)apply();else document.addEventListener('DOMContentLoaded',apply)}
})(typeof window!=='undefined'?window:globalThis);
