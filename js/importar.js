/* ===== Colar treino escrito (PR D) =====
   O coach cola (ou digita) a rotina escrita; o app separa treinos e exercícios, procura cada nome no catálogo
   e mostra uma tela de revisão. Nada é salvo antes de "Criar treinos".
   Funções puras (testadas em tests/importar.test.mjs): impParse, impMatch, impBuild. A parte de tela usa as globais do app.js. */

/* ---------- texto → treinos e linhas ---------- */
const IMP_STOP=new Set(['com','de','da','do','das','dos','na','no','nas','nos','em','e','a','o','as','os','para','p','c','pela','pelo']);
const IMP_SYN={halt:'halter',halteres:'halter',haltere:'halter',hbs:'halter',hb:'halter',maq:'maquina',maqu:'maquina',inclin:'inclinado',incl:'inclinado',inc:'inclinado',decl:'declinado',dec:'declinado',
  pron:'pronada',pronado:'pronada',sup:'supinada',supinado:'supinada',unil:'unilateral',uni:'unilateral',cabo:'polia',cross:'crossover',tri:'triceps',bi:'biceps',pux:'puxada',puxador:'puxada',
  rem:'remada',agach:'agachamento',agacha:'agachamento',agachament:'agachamento',abd:'abdominal',abdominais:'abdominal',pant:'panturrilha',panturilha:'panturrilha',elev:'elevacao',lat:'lateral',
  desenv:'desenvolvimento',desenvolv:'desenvolvimento',dev:'desenvolvimento',cad:'cadeira',ext:'extensora',extensor:'extensora',flexor:'flexora',voador:'peck',peckdeck:'peck',
  barrinha:'ez',w:'ez',corda:'corda',frances:'frances',testa:'testa',martelo:'martelo',scott:'scott',serrote:'serrote',leg:'leg',press:'press',stiff:'stiff',terra:'terra',smith:'smith',
  articulado:'articulada',polia:'polia',alto:'alta',alta:'alta',baixo:'baixa',baixa:'baixa',medio:'media',media:'media',reto:'reto',reta:'reto',fechado:'fechada',aberto:'aberta'};
function impNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[°º]/g,' ')}
function impTokens(s){return impNorm(s).replace(/[^a-z0-9]+/g,' ').split(' ').filter(Boolean).map(t=>{t=IMP_SYN[t]||t;if(t.length>4&&/s$/.test(t)&&!/ss$/.test(t))t=t.slice(0,-1);return IMP_SYN[t]||t}).filter(t=>!IMP_STOP.has(t))}
function impBigrams(s){const x=impNorm(s).replace(/[^a-z0-9]/g,'');const b=[];for(let i=0;i<x.length-1;i++)b.push(x.slice(i,i+2));return b}
function impDice(a,b){const A=impBigrams(a),B=impBigrams(b);if(!A.length||!B.length)return 0;const m=new Map();A.forEach(x=>m.set(x,(m.get(x)||0)+1));let n=0;B.forEach(x=>{const k=m.get(x);if(k){n++;m.set(x,k-1)}});return 2*n/(A.length+B.length)}
function impScore(q,c){const Q=impTokens(q),A=impTokens(c),C=impTokens(String(c).replace(/\([^)]*\)/g,' '));if(!Q.length||!A.length)return 0;if(Q.join(' ')===A.join(' ')||Q.join(' ')===C.join(' '))return 1;
  /* o que está entre parênteses no catálogo é apelido: conta para achar, mas não falta se o texto não citar */
  const hit=t=>u=>u===t||(t.length>=3&&u.startsWith(t))||(u.length>=3&&t.startsWith(u));const core=C.length?C:A;
  const mq=Q.filter(t=>A.some(hit(t))).length,mc=core.filter(u=>Q.some(t=>hit(t)(u))).length;
  const p=mq/Q.length,r=mc/core.length,f1=p+r?2*p*r/(p+r):0;return Math.round((0.75*f1+0.25*impDice(q,c))*1000)/1000}
/* procura o nome no catálogo: ok (achou), duv (confirmar entre parecidos), no (não achou)
   variações (inverso, inclinado, unilateral…) que o texto não citou contam contra; sem equipamento no texto, a barra vem primeiro */
const IMP_MODS=new Set(['inverso','inversa','declinado','inclinado','unilateral','alternada','alternado','concentrada','sumo','bulgaro','frontal','lateral','sissy','goblet','hack','pendulo','spider','bayesian','scott','martelo','punho','frances','coice','kickback','smith','articulada','cavalinho','pendlay','seal','invertida','dinamica','assistida','carga','supinada','neutra','ez','fechada','aberta','horizontal','overhead','21','sentado','sentada','em','pe','banco','toque','ombro']);
const IMP_EQ=new Set(['barra','halter','maquina','smith','polia','ez','kettlebell','corda','elastico','peso','corporal']);
/* exercícios da base aberta (c.ext) perdem um pouco de pontuação para que os nomes comuns continuem caindo no catálogo original */
const IMP_EXT=0.06;
function impMatch0(name,catalog){const Q=impTokens(name),hasEq=Q.some(t=>IMP_EQ.has(t));
  const L=catalog.map(c=>{let s=impScore(name,c.name);if(s<=0)return null;if(s<1){if(c.ext)s-=IMP_EXT;const C=impTokens(c.name);s-=0.06*C.filter(u=>IMP_MODS.has(u)&&!Q.some(t=>t===u||(t.length>=3&&u.startsWith(t)))).length;if(!hasEq&&c.eq==='Barra')s+=0.03}
    const full=Q.every(t=>impTokens(c.name).some(u=>u===t||(t.length>=3&&u.startsWith(t))||(u.length>=3&&t.startsWith(u))));return{c,s:Math.round(s*1000)/1000,full}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,3);
  const b=L[0],s2=L[1]?L[1].s:0;const st=!b||b.s<0.45?'no':(b.s>=0.95||(b.full&&b.s>=0.6&&b.s-s2>=0.08))?'ok':'duv';return{st,top:L.filter(x=>x.s>=0.45)}}
/* 1º procura no catálogo original (e nos exercícios do coach); se achar com certeza, fica com ele, como antes da base aberta.
   Em dúvida, as sugestões do original vêm primeiro. Sem resultado, procura no catálogo completo. Nome escrito igual ao de um exercício novo vence. */
function impMatch(name,catalog){const base=catalog.filter(c=>!c.ext);if(base.length===catalog.length)return impMatch0(name,catalog);
  const r=impMatch0(name,base),f=impMatch0(name,catalog),fb=f.top[0];if(fb&&fb.s>=1&&fb.c.ext)return f;if(r.st==='ok')return r;
  if(r.st==='duv'){const ids=new Set(r.top.map(x=>x.c.id));return{st:'duv',top:r.top.concat(f.top.filter(x=>!ids.has(x.c.id))).slice(0,3)}}return f}

const IMP_DIA=/^(segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo)(?:[\s-]*feira)?\b\s*[-–—:.)]?\s*(.*)$/i,IMP_HEAD=/^(?:treino|ficha|dia|rotina)\s*([a-g]|\d{1,2})\b\s*[-–—:.)]?\s*(.*)$/i,IMP_HEAD2=/^([a-g])\s*[-–—:.)]\s*(.*)$/i;
function impSpec(line){let s=' '+line+' ',sets=null,reps=null,restSec=null,kg=null,time=false;const take=re=>{const m=re.exec(s);if(m)s=s.replace(m[0],' ');return m};
  let m=take(/(?:desc(?:anso)?|int(?:ervalo)?|rest|pausa)\.?\s*:?\s*(\d+(?:[.,]\d+)?)\s*(min|m|'|s|seg|segundos|"|'')?/i);
  if(m){const v=parseFloat(m[1].replace(',','.'));restSec=/^(min|m|')$/i.test(m[2]||'')?Math.round(v*60):Math.round(v)}
  m=take(/(\d{1,3}(?:[.,]\d+)?)\s*kg\b/i);if(m)kg=parseFloat(m[1].replace(',','.'));
  m=take(/(\d{1,2})\s*s[eé]ries?\s*(?:de\s*)?(\d{1,3}(?:\s*(?:[-–—\/]|\sa\s)\s*\d{1,3})*)\s*(?:rep\w*)?/i)||take(/(\d{1,2})\s*[x×*]\s*(\d{1,3}(?:\s*(?:[-–—\/]|\sa\s)\s*\d{1,3})*)\s*(min|s|seg|"|'')?(?![a-z0-9])/i);
  if(m){sets=+m[1];reps=m[2].replace(/\s*(?:[-–—]|\sa\s)\s*/g,'–').replace(/\s*\/\s*/g,'/');if(m[3]){time=true;if(/^min$/i.test(m[3]))reps=reps.split(/[–\/]/).map(x=>String(+x*60)).join(reps.includes('/')?'/':'–')}}
  if(restSec==null){m=take(/(\d)\s*['’]\s*(\d{1,2})?\s*(?:"|''|’’)?(?=\s|$)/);if(m)restSec=(+m[1])*60+(+(m[2]||0));else{m=take(/(\d{2,3})\s*(?:s|seg|"|'')(?=\s|$)/i);if(m)restSec=+m[1]}}
  return{rest:s,sets,reps,restSec,kg,time}}
function impClean(n){return n.replace(/\((?:bi|tri)[-\s]?set\)|\b(?:bi|tri)[-\s]?set\b|\bconjugad[oa]s?\b|\bcircuito\b/ig,' ').replace(/[;,:|]+\s*$/,'').replace(/^\s*[-–—:;,]+|[-–—:;,]+\s*$/g,'').replace(/\s{2,}/g,' ').trim()}
function impParse(text){const sessions=[];let cur=null;const newS=(letra,nome)=>{cur={letra:letra||'',nome:(nome||'').trim(),items:[]};sessions.push(cur);return cur};
  String(text||'').split(/\r?\n/).forEach(raw=>{let line=raw.replace(/\t/g,' ').trim();if(!line)return;
    line=line.replace(/^(?:[-•*·▪︎►>]+|\d{1,2}\s*[.)º°-](?!\d))\s*/,'').trim();if(!line)return;
    let m=IMP_HEAD.exec(line)||(!/\d\s*[x×*]\s*\d/.test(line)&&IMP_HEAD2.exec(line));
    if(m&&!/\d\s*[x×*]\s*\d|s[eé]ries?/i.test(m[2]||'')){const l=/^\d+$/.test(m[1])?String.fromCharCode(64+Math.min(+m[1],7)):m[1].toUpperCase();newS(l,impClean(m[2]||''));return}
    {const w=IMP_DIA.exec(line);if(w&&!/\d\s*[x×*]\s*\d|s[eé]ries?/i.test(w[2]||'')){const nm=impClean(w[2]||'');newS('',nm||w[1].charAt(0).toUpperCase()+w[1].slice(1));return}}
    if(/:$/.test(line)&&!/\d/.test(line)&&line.length<50){newS('',line.replace(/:$/,''));return}
    const sp=impSpec(line),parts=sp.rest.split(/\+/).map(impClean).filter(x=>x&&/[a-zà-ú]{3}/i.test(x));
    if(!parts.length)return;
    if(!cur)newS('','');
    const linked=parts.length>1||/(?:bi|tri)[-\s]?set|conjugad|circuito/i.test(raw);
    parts.forEach((nm,i)=>{let note='';const pm=/\(([^)]*)\)\s*$/.exec(nm);if(pm&&!/^(?:barra|corda|halter|halteres|m[aá]quina|polia|smith|ez|w|tri[aâ]ngulo|serrote|peck deck|chin-up|overhead|kickback|unilateral|sentado|em p[eé])$/i.test(pm[1].trim())){note=pm[1].trim();nm=nm.slice(0,pm.index).trim()}
      cur.items.push({raw:raw.trim(),name:nm,sets:sp.sets,reps:sp.reps,restSec:sp.restSec,kg:sp.kg,time:sp.time,note,link:linked&&i<parts.length-1})});
    if(linked&&parts.length===1&&cur.items.length>1)cur.items[cur.items.length-2].link=true});
  const out=sessions.filter(s=>s.items.length);out.forEach((s,i)=>{if(!s.letra)s.letra=String.fromCharCode(65+i)});return out}
/* texto → treinos com a sugestão do catálogo para cada linha */
function impBuild(text,catalog){return impParse(text).map((s,si)=>Object.assign(s,{items:s.items.map((it,ii)=>{const m=impMatch(it.name,catalog);return Object.assign(it,{key:'s'+si+'i'+ii,st:m.st,top:m.top.map(x=>({id:x.c.id,name:x.c.name,s:x.s})),sel:m.st==='no'?null:m.top[0].c.id})})}))}

/* ---------- telas (só no navegador) ---------- */
if(typeof window!=='undefined'&&typeof VIEWS!=='undefined'){
let IMP=null;
const IMP_EX='Treino A - Peito e tríceps\nSupino reto 4x10\nSupino inclinado halter 3x12 desc 60s\nCrucifixo máquina 3x12\nTríceps corda 3x15\nTríceps testa + mergulho (bi-set) 3x10\n\nTreino B - Costas e bíceps\nPuxada frontal 4x8-12\nRemada baixa 3x10 40kg\nRosca direta 3x12';
function impItem(k){if(!IMP)return null;for(const s of IMP.res)for(const it of s.items)if(it.key===k)return it;return null}
function impPending(){return IMP?IMP.res.reduce((n,s)=>n+s.items.filter(it=>!it.sel).length,0):0}
function impSync(){if(!IMP)return;document.querySelectorAll('[data-imf]').forEach(el=>{const it=impItem(el.dataset.k);if(!it)return;const f=el.dataset.imf,v=el.value.trim();
  if(f==='sets')it.sets=v?Math.max(1,Math.min(12,parseInt(v,10)||1)):null;else if(f==='reps')it.reps=v||null;else if(f==='rest')it.restSec=v?Math.max(0,parseInt(v,10)||0):null;else if(f==='nome'){const s=IMP.res[+el.dataset.s];if(s)s.nome=v}});
  const t=document.getElementById('impTxt');if(t)IMP.txt=t.value}
VIEWS.colar=function({pid}){const p=planById(pid);if(!p)return hdr('Colar treino','',true)+'<div class="empty">Rotina não encontrada</div>';
  if(!IMP||IMP.pid!==pid)IMP={pid,txt:'',res:null};
  let h=hdr('Colar treino escrito',esc(p.name),true);
  h+=`<p class="mu sm" style="margin:0 2px 10px">Cole ou digite a rotina como está no papel. Dica: no celular, a câmera e a galeria têm “copiar texto” da foto. Depois você confere tudo antes de criar.</p>
  <label class="f" style="margin-top:0"><span>Texto do treino</span><textarea id="impTxt" rows="12" maxlength="6000" placeholder="${esc(IMP_EX)}" style="font-size:15px;line-height:1.4">${esc(IMP.txt)}</textarea></label>
  <details class="card"><summary><b>Como escrever</b> <span class="mu sm">o que o app entende</span></summary><ul class="mu sm" style="margin:8px 0 0;padding-left:18px">
    <li><b>Treino A</b>, <b>A -</b> ou <b>Dia 1</b> começa um treino novo (o nome vem depois).</li><li>Um exercício por linha: nome + séries × repetições, como <b>4x10</b>, <b>3x8-12</b>, <b>3x12/10/8</b>, <b>4 séries de 10</b> ou <b>3x30s</b>.</li>
    <li>Descanso: <b>desc 60s</b>, <b>90"</b> ou <b>1'30</b>. Carga: <b>40kg</b>.</li><li><b>A + B</b> ou <b>(bi-set)</b> combina exercícios.</li></ul>
    <button class="btn smb" data-act="impEx" style="margin-top:10px">Usar o exemplo</button></details>
  <div style="height:10px"></div><button class="btn pri block big" data-act="impRead" data-pid="${pid}" ${ua()}>Ler texto</button>`;
  return h};
VIEWS.colarrev=function({pid}){const p=planById(pid);if(!p||!IMP||!IMP.res)return hdr('Revisar leitura','',true)+'<div class="empty">Nada para revisar</div>';
  const all=IMP.res.flatMap(s=>s.items),nOk=all.filter(i=>i.st==='ok'&&i.sel).length,nDuv=all.filter(i=>i.st==='duv').length,nNo=all.filter(i=>!i.sel).length,cat=allCatalog();
  let h=hdr('Revisar leitura',`${IMP.res.length} treino${IMP.res.length===1?'':'s'} · ${all.length} exercício${all.length===1?'':'s'}`,true);
  h+=`<div class="chips" style="margin:0 0 6px"><span class="pill imp-ok">${nOk} encontrado${nOk===1?'':'s'}</span>${nDuv?`<span class="pill imp-duv">${nDuv} para confirmar</span>`:''}${nNo?`<span class="pill imp-no">${nNo} não achei</span>`:''}</div>
    <p class="mu xs" style="margin:0 2px 10px">Confira cada linha. Em “confirmar”, o primeiro já vem marcado. Ajuste séries, repetições e descanso se precisar.</p>`;
  IMP.res.forEach((s,si)=>{h+=`<div class="row" style="margin:16px 2px 6px;gap:8px"><span class="rf-l">${esc(LETRA(p.sessions.length+si))}</span><input data-imf="nome" data-s="${si}" value="${esc(s.nome)}" placeholder="Nome do treino (ex: Peito e tríceps)" aria-label="Nome do treino ${esc(LETRA(p.sessions.length+si))}" style="flex:1"></div><div class="card" style="padding:2px 12px">`;
    s.items.forEach(it=>{const c=it.sel&&it.sel!=='__raw'?cat.find(x=>x.id===it.sel):null,cls=!it.sel?'imp-no':it.st==='duv'?'imp-duv':'imp-ok',lab=!it.sel?'Não achei':it.st==='duv'?'Confirme':'Encontrado';
      h+=`<div class="imp-row"><div class="row" style="gap:8px"><span class="imp-raw sp">“${esc(it.raw)}”</span><span class="pill ${cls}">${lab}</span><button class="ib" data-act="impDel" data-k="${it.key}" aria-label="Tirar esta linha" style="width:32px;height:32px">✕</button></div>`;
      if(it.st==='duv'&&it.top.length>1)h+=`<div class="imp-opts">${it.top.map(o=>`<label class="imp-opt"><input type="radio" name="imp_${it.key}" data-act="impSel" data-k="${it.key}" data-id="${esc(o.id)}" ${it.sel===o.id?'checked':''}><span>${esc(o.name)}</span></label>`).join('')}<button class="lnk" data-act="impPick" data-k="${it.key}" data-pid="${pid}" ${ua()}>Outro do catálogo ›</button></div>`;
      else if(c)h+=`<div class="row" style="gap:8px;margin-top:4px"><b class="sp">${esc(c.name)}</b><button class="lnk" data-act="impPick" data-k="${it.key}" data-pid="${pid}" ${ua()} style="padding:0">Trocar ›</button></div>`;
      else if(it.sel==='__raw')h+=`<div class="row" style="gap:8px;margin-top:4px"><b class="sp">${esc(it.name)}</b><span class="mu xs">sem foto</span><button class="lnk" data-act="impPick" data-k="${it.key}" data-pid="${pid}" ${ua()} style="padding:0">Escolher ›</button></div>`;
      else h+=`<div class="grid2" style="margin-top:6px"><button class="btn smb" data-act="impPick" data-k="${it.key}" data-pid="${pid}" ${ua()}>Escolher no catálogo</button><button class="btn smb" data-act="impRaw" data-k="${it.key}">Usar “${esc(it.name.slice(0,22))}”</button></div>`;
      h+=`<div class="imp-num"><label><span>Séries</span><input data-imf="sets" data-k="${it.key}" inputmode="numeric" value="${it.sets??''}" placeholder="3"></label><label><span>${it.time?'Segundos':'Repetições'}</span><input data-imf="reps" data-k="${it.key}" value="${esc(it.reps??'')}" placeholder="${it.time?'30–45':'8–12'}"></label><label><span>Descanso (s)</span><input data-imf="rest" data-k="${it.key}" inputmode="numeric" value="${it.restSec??''}" placeholder="90"></label></div>`;
      if(it.kg!=null||it.note||it.link)h+=`<div class="mu xs" style="margin-top:4px">${[it.kg!=null?'carga inicial '+String(it.kg).replace('.',',')+' kg':'',it.note?'obs.: '+esc(it.note):'',it.link?'🔗 combinado com o próximo':''].filter(Boolean).join(' · ')}</div>`;
      h+='</div>'});h+='</div>'});
  const pend=impPending();
  h+=`<div style="height:76px"></div><div class="pkbar"><button class="btn pri block big" data-act="impCreate" data-pid="${pid}" ${ua()} ${pend?'disabled':''}>${pend?`Criar treinos · resolva ${pend} ite${pend===1?'m':'ns'}`:`Criar ${IMP.res.length===1?'o treino':IMP.res.length+' treinos'}`}</button></div>`;
  return h};
Object.assign(ACT,{
  impOpen:d=>{if(!IMP||IMP.pid!==d.pid)IMP=null;go('colar',{pid:d.pid,uid:U()})},
  impEx:()=>{const t=document.getElementById('impTxt');if(t){t.value=IMP_EX;if(IMP)IMP.txt=IMP_EX;t.focus()}},
  impRead:d=>{impSync();const txt=(IMP&&IMP.txt||'').trim();if(!txt){toast('Cole ou digite o treino');return}
    const res=impBuild(txt,allCatalog());if(!res.length){toast('Não achei exercícios no texto. Veja "Como escrever".');return}
    IMP.res=res;go('colarrev',{pid:d.pid,uid:U()})},
  impSel:d=>{impSync();const it=impItem(d.k);if(it)it.sel=d.id;render()},
  impRaw:d=>{impSync();const it=impItem(d.k);if(it){it.sel='__raw';render()}},
  impDel:d=>{impSync();IMP.res.forEach(s=>{const i=s.items.findIndex(x=>x.key===d.k);if(i>=0){if(i>0&&!s.items[i].link)s.items[i-1].link=false;s.items.splice(i,1)}});IMP.res=IMP.res.filter(s=>s.items.length);if(!IMP.res.length){V.stack.pop();render();return}render()},
  impPick:d=>{impSync();PK.q='';PK.cat='';PK.grp='';PK.eq='';PK.sel=[];go('picker',{pid:d.pid,eid:d.k,mode:'imp',uid:U()})},
  impCreate:d=>{impSync();const p=planById(d.pid);if(!p||!IMP||!IMP.res)return;if(impPending()){toast('Resolva os itens marcados “Não achei”');return}
    const cat=allCatalog(),g=gradeOf(p),days=(p.days&&p.days.length?p.days:[0,1,2,3,4,5,6]).filter(x=>!g[x]);let n=0;
    IMP.res.forEach(s=>{const sid=uid36('s'),letra=LETRA(p.sessions.length),ses={id:sid,name:s.nome||'Treino '+letra,groups:'',duration:'',notes:'',cardio:'',letra,exercises:[]};
      s.items.forEach(it=>{const c=it.sel==='__raw'?{id:'',name:it.name.charAt(0).toUpperCase()+it.name.slice(1),kind:it.time?'time':'load',grp:'',eq:''}:cat.find(x=>x.id===it.sel);if(!c)return;
        const e=makeItem(c,p);if(it.sets)e.sets=it.sets;if(it.reps)e.reps=it.reps;if(it.restSec!=null){e.restSec=it.restSec;e.rest=''}if(it.kg!=null&&usesLoad(e))e.base=it.kg;if(it.note)e.why=it.note;if(it.link)e.link=true;
        if(usesLoad(e))e.plan=e.base!=null?genPlan(e.base,e.inc,p):Array(weeksOf(p)).fill(null);ses.exercises.push(e);n++});
      if(ses.exercises.length){const last=ses.exercises[ses.exercises.length-1];delete last.link;p.sessions.push(ses);if(isSem(p)&&days.length){g[days.shift()]=sid;p.grade=g}}});
    psave();const k=IMP.res.length;IMP=null;V.stack=V.stack.filter(x=>x.view!=='colar'&&x.view!=='colarrev'&&x.view!=='novotreino');render();
    toast(`${k===1?'Treino criado':k+' treinos criados'} com ${n} exercício${n===1?'':'s'} ✔${isSem(p)?' Confira os dias na rotina.':''}`)}
});
/* escolha no catálogo para uma linha (picker em modo "imp") */
{const _pick=ACT.pick;ACT.pick=d=>{if(d.mode==='imp'){const it=impItem(d.eid);if(it){it.sel=d.cid;it.st='ok'}V.stack.pop();render();return}_pick(d)}}
}
if(typeof module!=='undefined'&&module.exports)module.exports={impParse,impMatch,impBuild,impScore,impTokens};
