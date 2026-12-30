const APP_VERSION='2.48.0';
const EXDIR='exercicios/';
/* ---------- tema (preferência do aparelho) ---------- */
const THEME_KEY='telm.theme';const MQ_DARK=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function themePref(){try{const v=localStorage.getItem(THEME_KEY)||'dark';return v==='chumbo'?'dark':v}catch(e){return'dark'}}
function applyTheme(){const p=themePref(),t=p==='auto'?(MQ_DARK&&!MQ_DARK.matches?'light':'dark'):p;document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#eef1f5':'#0b0f18');
  const k=t==='light'?'claro':'escuro',L=(r,h)=>{const e=document.querySelector(`link[rel="${r}"]`);if(e&&e.getAttribute('href')!==h)e.setAttribute('href',h)};L('apple-touch-icon',`icons/icon-${k}-180.png`);L('icon',`icons/icon-${k}-192.png`);L('manifest',`manifest-${k}.webmanifest`)}
applyTheme();if(MQ_DARK&&MQ_DARK.addEventListener)MQ_DARK.addEventListener('change',()=>{if(themePref()==='auto')applyTheme()});
const SB_URL='https://lsetnzfovrdlrwzhnbgu.supabase.co',SB_KEY='sb_publishable_QvpsH8QBeuQga3ehRp2clQ_NjZy2Ogl',MASTER_HISTORY=true;
const $=s=>document.querySelector(s);
let S=null,KEY=null,ME=null,SB=null,MANAGE=null,USERS=null,CUSTOM_CAT=[],MEDIA={};
let CTX={lib:null,uid:''}; // biblioteca em edição (minha ou de outro usuário)

/* ---------- utils ---------- */
const clone=o=>JSON.parse(JSON.stringify(o));
const uid36=p=>(p||'')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function iso(d){const z=new Date(d.getTime()-d.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)}
function pISO(s){const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function num(v){if(v==null)return null;v=String(v).replace(',','.').trim();if(v==='')return null;const n=parseFloat(v);return isNaN(n)?null:n}
function fkg(v){return v==null||v===''||isNaN(v)?'—':(Math.round(v*100)/100).toLocaleString('pt-BR')}
function fnum(v,d){return v==null||isNaN(v)?'—':(+v).toLocaleString('pt-BR',{maximumFractionDigits:d??1})}
function r2(v){return Math.round(v*100)/100}
function rstep(v,st){st=st||2.5;return r2(Math.round(v/st)*st)}
function range(s){const m=String(s||'').match(/(\d+)\D+(\d+)/);if(m)return[+m[1],+m[2]];const n=parseInt(s)||0;return[n,n]}
function e1rm(kg,r){return kg&&r?kg*(1+r/30):0}
/* ---------- tipos de série (Tel Morais): A aquecimento · P preparatória · válida · BO back off ---------- */
const ST_INFO={a:{lb:'A',nm:'Aquecimento',rp:'8–15',f:.3},p:{lb:'P',nm:'Preparatória',rp:'6–8'},b:{lb:'BO',nm:'Back off',rp:'máx',f:.6},d:{lb:'D',nm:'Drop',rp:'falha'}};
const METODOS={
 drop:{nm:'Drop set',al:'Aniquilação',ex:'Execute até a falha → reduza a carga imediatamente → continue até nova falha (2–3 quedas).',ap:'Extensora, crucifixo, elevação lateral'},
 rp:{nm:'Rest-pause',al:'Tiro intermitente',ex:'Vá até a falha → descanse 10–20 s → continue com a mesma carga até falhar novamente.',ap:'Supino, puxada avançada'},
 bi:{nm:'Bi-set',al:'Ataque duplo',ex:'Dois exercícios seguidos sem descanso.',ap:'Bíceps + tríceps, peito + costas',link:1},
 tri:{nm:'Tri-set',al:'Bombardeio triplo',ex:'Três exercícios consecutivos sem pausa.',ap:'Ombro completo, abdômen',link:2},
 slow:{nm:'Super slow',al:'Câmera lenta',ex:'Execução extremamente controlada (3–5 s subida / 3–5 s descida).',ap:'Máquina, isoladores'},
 iso:{nm:'Isodinâmico',al:'Pressão constante',ex:'Segure em ponto crítico (2–5 s) + continue o movimento.',ap:'Cadeira extensora, rosca direta'},
 r15:{nm:'1.5 rep',al:'Meia + completa',ex:'1 repetição completa + meia repetição = 1 rep.',ap:'Agachamento, leg press'},
 cluster:{nm:'Cluster set',al:'Rajada controlada',ex:'Quebre a série em mini-blocos com pausas curtas (10–15 s).',ap:'Levantamento terra, supino pesado'},
 falha:{nm:'Falha total',al:'Sem retirada',ex:'Continue até não conseguir mais executar com técnica mínima.',ap:'Qualquer exercício finalizador'},
 pre:{nm:'Pré-exaustão',al:'Enfraquecer pra destruir',ex:'Isolador antes do composto.',ap:'Crucifixo → supino / extensora → agacho'}};
function metOn(lib){lib=lib||LIB();return!(lib&&lib.opts&&lib.opts.met===false)} // ligado por padrão; só desliga se o treinador desligar
function prepOn(lib){lib=lib||LIB();return!!(lib&&lib.opts&&lib.opts.prep)}
function isValid(st){return!st.t||st.t==='v'}
function rKg(x){if(x==null||!isFinite(x))return null;return x>=20?Math.round(x/2.5)*2.5:Math.round(x)}
function apOf(e,s){if(e.kind!=='load')return'';if(e.ap!=null)return e.ap;const first=s&&s.exercises.find(x=>x.kind==='load');return first&&first.id===e.id?'ap':''}
function typedSets(e,s,W){const ap=apOf(e,s),pre=[],post=[];const mk=(t,f,rp)=>({t,f,rp,kg:rKg(W!=null?W*f:null),auto:true,reps:null,rir:null,sec:null,done:false});
  if(ap.includes('a'))pre.push(mk('a',.3,ST_INFO.a.rp));
  if(ap.includes('p')){pre.push(mk('p',.55,ST_INFO.p.rp));pre.push(mk('p',.75,ST_INFO.p.rp))}
  if(e.bo)post.push(mk('b',.6,ST_INFO.b.rp));return{pre,post}}
function dropSets(W){return[.75,.55].map(f=>({t:'d',f,rp:'falha',kg:rKg(W!=null?W*f:null),auto:true,reps:null,rir:null,sec:null,done:false}))}
function setLbl(sets,j){const st=sets[j];if(isValid(st)){let n=0;for(let k=0;k<=j;k++)if(isValid(sets[k]))n++;return String(n)}
  if(st.t==='p'||st.t==='d'){let n=0;for(let k=0;k<=j;k++)if(sets[k].t===st.t)n++;return ST_INFO[st.t].lb+n}return ST_INFO[st.t].lb}
function setNm(sets,j){const st=sets[j];return isValid(st)?'série '+setLbl(sets,j):(ST_INFO[st.t].nm.toLowerCase()+(st.t==='p'||st.t==='d'?' '+setLbl(sets,j).slice(1):''))}
function dshort(s){return pISO(s).toLocaleDateString(LOC(),{day:'2-digit',month:'2-digit'})}
function dlong(s){return pISO(s).toLocaleDateString(LOC(),{weekday:'short',day:'2-digit',month:'short',year:'numeric'})}
function mmss(sec){sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')}
function parseTime(t){if(t==null||t==='')return null;t=String(t).trim();if(/^\d+([.,]\d+)?$/.test(t))return Math.round(num(t)*60);const p=t.split(':').map(Number);if(p.some(isNaN))return null;return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+(p[1]||0)}
function pace(min,km){return min&&km?mmss(min*60/km)+'/km':'—'}
function isoToBR(s){const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${m[3]}/${m[2]}/${m[1]}`:''}
function brToISO(s){const m=String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(!m)return null;const d=+m[1],mo=+m[2],y=+m[3];const t=new Date(y,mo-1,d);if(t.getFullYear()!==y||t.getMonth()!==mo-1||t.getDate()!==d)return null;return`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`}
function maskDate(v){const d=String(v).replace(/\D/g,'').slice(0,8);return d.length>4?d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4):d.length>2?d.slice(0,2)+'/'+d.slice(2):d}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}

/* ---------- periodização ---------- */
const PHASE_COLORS=[['acu','Azul'],['int','Laranja'],['pk','Vermelho'],['dl','Verde'],['vio','Roxo'],['yel','Amarelo']];
/* o app do Tel é azul: a antiga cor Turquesa ('tea') de planos já salvos aparece no azul da marca */
const pcc=c=>c==='tea'?'acu':(c||'acu');
const MODES={inc:'Subir carga (× incremento/semana)',pct:'Subir % por semana',hold:'Manter carga',deload:'Deload (% do pico)'};
const PERIOD_TEMPLATES={
  hip12:{name:'Hipertrofia em blocos · 12 semanas',repeat:false,phases:[
    {name:'Acumulação',weeks:4,rir:'3–4',mode:'inc',step:1,hold:2,vol:1,color:'acu',focus:'Volume alto, técnica e progressão dupla'},
    {name:'Intensificação',weeks:4,rir:'1–2',mode:'inc',step:2,hold:0,vol:1,color:'int',focus:'Carga sobe mais rápido — PRs de repetição'},
    {name:'Peaking',weeks:3,rir:'0–1',mode:'inc',step:2,hold:0,vol:0.85,color:'pk',focus:'Cargas máximas nos compostos'},
    {name:'Deload',weeks:1,rir:'4–5',mode:'deload',step:60,hold:0,vol:0.5,color:'dl',focus:'Recuperação — metade das séries'}]},
  lin8:{name:'Linear · 8 semanas',repeat:false,phases:[
    {name:'Base',weeks:3,rir:'2–3',mode:'inc',step:1,hold:1,vol:1,color:'acu',focus:'Ajustar cargas e técnica'},
    {name:'Progressão',weeks:4,rir:'1–2',mode:'inc',step:1,hold:0,vol:1,color:'int',focus:'Subir carga toda semana'},
    {name:'Deload',weeks:1,rir:'4',mode:'deload',step:60,hold:0,vol:0.5,color:'dl',focus:'Recuperação'}]},
  ini4:{name:'Iniciante · 4 semanas',repeat:false,phases:[
    {name:'Adaptação',weeks:4,rir:'3',mode:'inc',step:1,hold:1,vol:1,color:'acu',focus:'Aprender os movimentos, sem chegar perto da falha'}]},
  for6:{name:'Força · 6 semanas',repeat:false,phases:[
    {name:'Volume',weeks:3,rir:'2',mode:'inc',step:1,hold:0,vol:1,color:'acu',focus:'Mais séries, carga moderada'},
    {name:'Intensidade',weeks:2,rir:'1',mode:'inc',step:2,hold:0,vol:0.8,color:'pk',focus:'Menos séries, carga alta'},
    {name:'Deload',weeks:1,rir:'4',mode:'deload',step:60,hold:0,vol:0.5,color:'dl',focus:'Recuperação'}]},
  ond9:{name:'Ondulatória (ondas) · 9 semanas',repeat:false,phases:[
    {name:'Onda 1',weeks:2,rir:'2',mode:'inc',step:1,hold:0,vol:1,color:'acu',focus:''},
    {name:'Recuo',weeks:1,rir:'3',mode:'pct',step:-5,hold:0,vol:0.8,color:'acu',focus:'Alivia um pouco antes da próxima onda'},
    {name:'Onda 2',weeks:2,rir:'1–2',mode:'inc',step:1.5,hold:0,vol:1,color:'int',focus:''},
    {name:'Recuo',weeks:1,rir:'3',mode:'pct',step:-5,hold:0,vol:0.8,color:'acu',focus:''},
    {name:'Onda 3',weeks:2,rir:'0–1',mode:'inc',step:2,hold:0,vol:1,color:'pk',focus:''},
    {name:'Deload',weeks:1,rir:'4',mode:'deload',step:60,hold:0,vol:0.5,color:'dl',focus:'Recuperação'}]},
  man4:{name:'Manutenção contínua · 4 semanas (repete)',repeat:true,phases:[
    {name:'Manutenção',weeks:4,rir:'2–3',mode:'hold',step:0,hold:0,vol:1,color:'acu',focus:'Manter força e massa, sem pressa'}]},
};
function weeksOf(p){return(p&&p.phases||[]).reduce((a,ph)=>a+(+ph.weeks||0),0)||1}
function phaseAt(p,w){let c=0;for(const ph of(p.phases||[])){c+=+ph.weeks||0;if(w<=c)return ph}return(p.phases||[])[p.phases.length-1]||{name:'—',rir:'—',vol:1,color:'acu',focus:''}}
function weekFocus(p,w){return(p.weekNotes&&p.weekNotes[w-1])||phaseAt(p,w).focus||''}
function genPlan(base,inc,p){const N=weeksOf(p);if(base==null)return Array(N).fill(null);let v=base,peak=base,w=0;const out=[];inc=inc||2.5;
  for(const ph of p.phases){for(let k=0;k<ph.weeks;k++){w++;
    if(ph.mode==='deload'){out.push(rstep(peak*(+ph.step||60)/100,inc));continue}
    if(w>1&&k>=(+ph.hold||0)){if(ph.mode==='inc')v+=inc*(+ph.step||0);else if(ph.mode==='pct')v=rstep(v*(1+(+ph.step||0)/100),inc)}
    v=Math.max(0,r2(v));out.push(v);peak=Math.max(peak,v)}}
  return out}
function fitPlans(p){const N=weeksOf(p);p.sessions.forEach(s=>s.exercises.forEach(e=>{if(!usesLoad(e))return;e.plan=e.plan||[];if(e.plan.length>N)e.plan.length=N;while(e.plan.length<N)e.plan.push(e.plan.length?e.plan[e.plan.length-1]:e.base??null)}));
  if(p.weekNotes){if(p.weekNotes.length>N)p.weekNotes.length=N}}
function recalcDeload(e,p){let w=0,peak=null;const N=weeksOf(p);for(const ph of p.phases)for(let k=0;k<ph.weeks;k++){w++;const v=e.plan[w-1];if(ph.mode!=='deload'&&v!=null)peak=Math.max(peak??0,v)}
  w=0;for(const ph of p.phases)for(let k=0;k<ph.weeks;k++){w++;if(ph.mode==='deload'&&peak!=null)e.plan[w-1]=rstep(peak*(+ph.step||60)/100,e.inc||2.5)}}
/* conjugados (bi-set/tri-set): item.link=true = executa junto com o PRÓXIMO, sem descanso entre eles */
function chainAt(list,i){const L=j=>!!(list[j]&&list[j].link&&j<list.length-1);let a=i;while(a>0&&L(a-1))a--;let b=i;while(L(b))b++;return{start:a,end:b,len:b-a+1,pos:i-a+1}}
function chainName(n){return n===2?'Bi-set':n===3?'Tri-set':'Circuito'}
function planEmpty(e){return !e.plan||e.plan.every(v=>v==null||v==='')}
function fillPlanFromLog(p,L){const out=[];if(!p||phaseAt(p,L.week).mode==='deload')return out;
  for(const x of L.exercises){if(x.kind!=='load')continue;const f=exIn(p,x.exId);if(!f)continue;const e=f.e;if(e.kind!=='load'||!planEmpty(e))continue;const top=topKg(x);if(!top)continue;
    const g=genPlan(top,e.inc,p),off=top-(g[L.week-1]??top);e.plan=g.map(v=>v==null?null:Math.max(0,r2(v+off)));e.base=e.plan[0];recalcDeload(e,p);out.push(e.name)}
  return out}
function shiftFuture(e,p,from,delta){const N=weeksOf(p);for(let w=Math.max(1,from);w<=N;w++){if(phaseAt(p,w).mode==='deload')continue;const v=e.plan[w-1];if(v!=null)e.plan[w-1]=Math.max(0,r2(v+delta))}recalcDeload(e,p)}

/* ---------- planos ---------- */
function usesLoad(e){return(e.kind==='load'||e.kind==='bw')&&!e.mob}
function isMob(x){if(x.mob)return true;const c=x.cat&&CATALOG.find(k=>k.id===x.cat);return!!(c&&c.cat==='Mobilidade')}
/* Origem do plano: o aluno só exclui os planos que ele mesmo criou (p.by='aluno'). Sem marca = prescrito pelo treinador. */
function byAluno(){return typeof ME!=='undefined'&&!!ME&&ME.role!=='master'&&!(typeof CTX!=='undefined'&&CTX&&(CTX.uid||CTX.tpl))}
function isPresc(p){return!!ME&&ME.role!=='master'&&!!p&&p.by!=='aluno'}
function newPlan(name,tplKey){const t=PERIOD_TEMPLATES[tplKey||'hip12'];return{id:uid36('p'),name:name||'Novo plano',mode:'semana',...(byAluno()?{by:'aluno'}:{}),created:Date.now(),repeat:!!t.repeat,phases:clone(t.phases),weekNotes:[],sessions:[],tips:[],nutrition:[]}}
function emptyLib(){return{v:3,plans:[],activeId:null}}
function LIB(){return CTX.lib||(S&&S.lib)||emptyLib()}
function planById(id,lib){return(lib||LIB()).plans.find(p=>p.id===id)||null}
function myActive(){const L=S&&S.lib;if(!L||!L.plans.length)return null;return L.plans.find(p=>p.id===L.activeId)||null}
function progOf(p){if(!S.prog[p.id])S.prog[p.id]={week:1};return S.prog[p.id]}
function curWeek(){const p=myActive();return p?progOf(p).week:1}
function clampW(w,p){return Math.min(weeksOf(p),Math.max(1,w))}
function setsFor(e,p,w){const v=+phaseAt(p,w).vol||1;return Math.max(1,Math.round((+e.sets||1)*v))}
function planFor(e,w){if(!e.plan||w<1)return null;const v=e.plan[w-1];return v==null||v===''?null:+v}
function sessIn(p,id){return p&&p.sessions.find(s=>s.id===id)}
function exIn(p,id){if(!p)return null;for(const s of p.sessions)for(const e of s.exercises)if(e.id===id)return{s,e};return null}
function findExAny(id){const p=myActive();return exIn(p,id)}
function defaultsFor(kind){switch(kind){
  case'bw':return{sets:3,reps:'8–12',rir:'RIR 2',rest:'90 s',restSec:90,inc:2.5};
  case'time':return{sets:3,reps:'30–45',rir:'',rest:'60 s',restSec:60,inc:2.5};
  case'cardio':return{sets:1,reps:'',rir:'',rest:'',restSec:0,cardio:{min:30,km:null,zone:'Zona 2'}};
  case'wod':return{sets:1,reps:'',rir:'',rest:'',restSec:0,wod:{format:'AMRAP',cap:12,desc:''}};
  default:return{sets:3,reps:'8–12',rir:'RIR 2',rest:'90 s',restSec:90,inc:2.5}}}
function makeItem(c,p){const d=defaultsFor(c.kind);const it=Object.assign({id:uid36('e'),cat:c.id,name:c.name,kind:c.kind,grp:c.grp||'',why:'',base:null},d);
  if(c.cat==='Mobilidade')Object.assign(it,{mob:true,sets:2,reps:c.kind==='time'?'30':'8–10',rir:'',rest:'15 s',restSec:15});
  if(usesLoad(it))it.plan=Array(weeksOf(p)).fill(null);
  if(it.kind==='wod'){const n=c.name;if(/For Time|Fran|Grace|Helen|Murph|Karen|Diane|Annie|Isabel|Jackie|Chipper/i.test(n))it.wod.format='ForTime';if(/EMOM/.test(n))it.wod.format='EMOM';if(/RM|máxima/i.test(n))it.wod.format='MaxLoad';if(/Tabata/i.test(n)){it.wod.format='AMRAP';it.wod.cap=4}
    const m=n.match(/\((.*)\)/);if(m)it.wod.desc=m[1]}
  return it}

/* ---------- migração de formatos antigos (v1/v2 → v3) ---------- */
function isOldProgram(o){return o&&Array.isArray(o.sessions)&&Array.isArray(o.weeks)&&!o.plans}
function oldToPlan(o){const p={id:uid36('p'),name:o.name||'Meu programa',created:Date.now(),repeat:false,phases:[],weekNotes:(o.weeks||[]).map(w=>w.focus||''),sessions:[],tips:o.tips||[],nutrition:o.nutrition||[]};
  const names=(o.weeks||[]).map(w=>w.phase);const tpl=PERIOD_TEMPLATES.hip12;
  if(names.length===12&&names.join()==='Acumulação,Acumulação,Acumulação,Acumulação,Intensificação,Intensificação,Intensificação,Intensificação,Peaking,Peaking,Peaking,Deload')p.phases=clone(tpl.phases);
  else{let cur=null;(o.weeks||[]).forEach(w=>{if(!cur||cur.name!==w.phase){cur={name:w.phase||'Fase',weeks:0,rir:w.rir||'',mode:/deload/i.test(w.phase)?'deload':'inc',step:/deload/i.test(w.phase)?60:1,hold:0,vol:/deload/i.test(w.phase)?0.5:1,color:PHASE_COLORS[p.phases.length%PHASE_COLORS.length][0],focus:''};p.phases.push(cur)}cur.weeks++})}
  if(!p.phases.length)p.phases=clone(tpl.phases);
  p.sessions=(o.sessions||[]).map(s=>({id:s.id,name:s.name,groups:s.groups||'',duration:s.duration||'',notes:s.notes||'',cardio:s.cardio||'',exercises:(s.exercises||[]).map(e=>Object.assign({kind:'load',cat:null,grp:''},e))}));
  fitPlans(p);return p}
function libFrom(o){if(!o)return null;if(o.plans)return o;if(isOldProgram(o)){const p=oldToPlan(o);return{v:3,plans:[p],activeId:p.id}}return null}

/* ---------- estado local ---------- */
function freshSync(){return{progH:'',stateH:'',progEd:0,stateEd:0,progDirty:false,stateDirty:false,dirtyLogs:[],delLogs:[],lastPull:null,lastSync:null}}
function defaultState(){return{v:3,lib:emptyLib(),prog:{},settings:{sound:true,wake:true,warn5:true,autoPause:false,lastBackup:null,progEx:null},logs:[],active:null,_sync:freshSync()}}
function migrate(){const d=defaultState();
  if(S.program!==undefined||S.week!==undefined){ // estado v1/v2
    const lib=libFrom(S.program)||emptyLib();const p=lib.plans[0];S.lib=lib;S.prog={};if(p){S.prog[p.id]={week:S.week||1};(S.logs||[]).forEach(L=>{if(!L.planId){L.planId=p.id;L.planName=p.name}})}
    delete S.program;delete S.week;delete S.cycle;delete S.cycles}
  S.v=3;S.lib=S.lib||emptyLib();S.lib.plans=S.lib.plans||[];S.prog=S.prog||{};S.logs=S.logs||[];
  bodyOf(S);S.settings=Object.assign(d.settings,S.settings||{});S._sync=Object.assign(freshSync(),S._sync||{});
  if(S.lib.plans.length&&!planById(S.lib.activeId,S.lib))S.lib.activeId=S.lib.plans[0].id}
function activeKey(){return ME?'telm.active.'+ME.id:null}
function backupActive(){const k=activeKey();if(!k||!S)return;try{if(S.active)localStorage.setItem(k,JSON.stringify(S.active));else localStorage.removeItem(k)}catch(e){}}
function restoreActive(){const k=activeKey();if(!k||!S||S.active)return false;try{const b=JSON.parse(localStorage.getItem(k)||'null');if(b&&b.id&&!S.logs.some(L=>L.id===b.id)){S.active=b;return true}}catch(e){}return false}
function elapsedMs(A){return Math.max(0,(A.pausedAt||Date.now())-A.startedAt-(A.pausedMs||0))}
function load(){try{const r=localStorage.getItem(KEY);if(r){S=JSON.parse(r);migrate();if(restoreActive())dirty=true;return}}catch(e){console.warn(e)}S=defaultState();baseHashes();if(restoreActive())dirty=true}
let saveT,dirty=false;
function save(){dirty=true;backupActive();clearTimeout(saveT);saveT=setTimeout(saveNow,120)}
/* Salvamento: no aparelho é imediato e silencioso; a nuvem só é chamada quando há alteração de verdade
   (no treino, alguns segundos depois de marcar uma série; nas edições sem botão Salvar, logo após a última mudança). */
function saveNow(force){if(!KEY||!S||(!dirty&&!force))return;backupActive();try{detect();localStorage.setItem(KEY,JSON.stringify(S));dirty=false;if(pending())syncSoon(S.active?4000:2500)}catch(e){toast('Erro ao salvar: '+e.message)}}
function commit(){dirty=true;saveNow()}
function reloadFromStorage(){if(!KEY||!S||dirty||S.active)return;try{const r=localStorage.getItem(KEY);if(r){S=JSON.parse(r);migrate();render()}}catch(e){}}
window.addEventListener('pagehide',()=>saveNow());
window.addEventListener('storage',e=>{if(e.key===KEY)reloadFromStorage()});
document.addEventListener('visibilitychange',()=>{const A=S&&S.active;
  if(document.hidden){if(A&&S.settings.autoPause&&!A.pausedAt){A.pausedAt=Date.now();A.autoPaused=true;dirty=true}saveNow()}
  else{if(A&&A.autoPaused&&A.pausedAt){A.pausedMs=(A.pausedMs||0)+(Date.now()-A.pausedAt);A.pausedAt=null;A.autoPaused=false;save()}reloadFromStorage();audio();wake();if(S)render()}});
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent),STANDALONE=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;

/* ---------- registros ---------- */
function doneSets(x){return(x.sets||[]).filter(s=>isValid(s)&&s.done!==false&&(s.reps!=null||s.sec!=null||s.simples))}
function topKg(x){const d=doneSets(x).filter(s=>s.kg!=null);return d.length?Math.max(...d.map(s=>s.kg||0)):null}
function logVolume(L){let v=0;L.exercises.forEach(x=>doneSets(x).forEach(s=>v+=(s.kg||0)*(s.reps||0)));return v}
function wodScore(w){if(!w)return'—';const rx=w.rx===false?' (adaptado)':w.rx?' Rx':'';
  switch(w.format){case'AMRAP':return`${w.rounds??0} rounds + ${w.reps??0} reps${rx}`;case'ForTime':return(w.capped?`Cap — ${w.reps??'?'} reps`:(w.time!=null?mmss(w.time):'—'))+rx;case'EMOM':return`${w.rounds??'—'} rounds concluídos${rx}`;case'MaxLoad':return`${fkg(w.kg)} kg${rx}`}return'—'}
function exSummary(x){if(x.kind==='cardio'&&x.cardio){const c=x.cardio;return[c.min!=null?fnum(c.min,0)+' min':null,c.km!=null?fnum(c.km,2)+' km':null,c.min&&c.km?pace(c.min,c.km):null,c.zone||null,c.kcal?c.kcal+' kcal':null].filter(Boolean).join(' · ')||'—'}
  if(x.kind==='wod')return wodScore(x.wod);
  const ds=doneSets(x);
  if(ds.length&&ds.every(s=>s.reps==null&&s.sec==null))return simplesSummary(x,ds);
  if(x.kind==='time')return ds.map(s=>(s.kg?fkg(s.kg)+'kg ':'')+(s.sec??'?')+'s').join(' · ');
  return ds.map(s=>`${s.kg?fkg(s.kg):(x.kind==='bw'?'PC':'—')}×${s.reps??'?'}`).join(' · ')}
function rirTxt(r){return r==null||r===''?'':(+r>=4?'4+':String(r))}
function simplesSummary(x,ds){const kgs=[...new Set(ds.map(s=>s.kg==null?null:+s.kg))];
  const kt=kgs.length===1?(kgs[0]?fkg(kgs[0])+' kg':(x.kind==='bw'&&!isMob(x)?'PC':'')):ds.map(s=>s.kg!=null?fkg(s.kg):'—').join('/')+' kg';
  const r=x.rir!=null?x.rir:(ds.find(s=>s.rir!=null)||{}).rir;
  return[`${ds.length} série${ds.length===1?'':'s'}`,kt,r!=null?'RIR '+rirTxt(r):''].filter(Boolean).join(' · ')}
function exDone(x){return x.kind==='cardio'||x.kind==='wod'?!!x.done:(x.sets||[]).length>0&&x.sets.every(s=>s.done)}
function exHasData(x){return x.kind==='cardio'||x.kind==='wod'?!!x.done:doneSets(x).length>0}
function lastPerf(itemId,skipId){for(let i=S.logs.length-1;i>=0;i--){const L=S.logs[i];if(L.id===skipId)continue;const x=L.exercises.find(x=>x.exId===itemId);if(x&&exHasData(x))return{log:L,ex:x}}
  let f=null;if(S.lib)S.lib.plans.some(p=>p.sessions.some(s=>s.exercises.some(e=>e.id===itemId&&(f=e.from||null,true))));return f&&f!==itemId?lastPerf(f,skipId):null}
function doneThisWeek(p){const pr=progOf(p),w=pr.week,r=pr.round||1;return new Set(S.logs.filter(L=>L.planId===p.id&&L.week===w&&(L.round||1)===r).map(L=>L.sessionId))}
function nextSession(p){const d=doneThisWeek(p);return p.sessions.find(s=>!d.has(s.id))||null}
/* ---------- PLANO POR DIA DA SEMANA (v2) ----------
   p.mode='semana' (padrão dos planos novos) · p.grade[0..6] = id do treino de seg..dom (null = descanso)
   A semana do plano segue o calendário (pr.start = segunda da semana 1). Atrasado: pode fazer ou pular até domingo; depois, perdido. */
const DSEM=['seg','ter','qua','qui','sex','sáb','dom'],DSEML=['segunda','terça','quarta','quinta','sexta','sábado','domingo'];
const GRADE_AUTO={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
let SEMDAY=null;
function isSem(p){return!!p&&p.mode==='semana'}
function gradeOf(p){const ids=new Set(p.sessions.map(s=>s.id));let g=Array.isArray(p.grade)&&p.grade.length===7?p.grade.map(x=>ids.has(x)?x:null):null;
  if(!g||!g.some(Boolean)){g=Array(7).fill(null);if(p.days&&p.days.length){if(p.sessions.length)p.days.forEach((d,i)=>{if(i<p.sessions.length)g[d]=p.sessions[i].id})}else(GRADE_AUTO[Math.min(7,p.sessions.length)]||[]).forEach((d,i)=>g[d]=p.sessions[i].id)}return g}
/* por dia da semana, a letra (A, B, C…) segue o calendário: o treino do primeiro dia da semana é o A, o do próximo é o B…
   Treino sem dia vai para o fim. Nome automático ("Treino D") acompanha a letra; nome escrito pelo coach não muda. */
function semOrder(p){if(!isSem(p)||CTX.tpl)return;const g=gradeOf(p),pos=s=>{const i=g.indexOf(s.id);return i<0?9:i};
  p.grade=g;p.sessions=p.sessions.map((s,i)=>[s,i]).sort((a,b)=>pos(a[0])-pos(b[0])||a[1]-b[1]).map(x=>x[0]);
  p.sessions.forEach((s,i)=>{if(/^Treino [A-Z]$/.test(s.name))s.name='Treino '+LETRA(i);if(s.letra)s.letra=LETRA(i);
    if(s.from){const k=g.indexOf(s.id);if(k>=0&&g.lastIndexOf(s.id)===k)s.name=s.name.replace(/\((seg|ter|qua|qui|sex|sáb|dom)\)$/,'('+DSEM[k]+')')}})}
/* dias de um treino e cópia independente para outro dia (from = treino/exercício de origem: mantém o "feito" da semana e a última carga) */
function sessDays(p,sid){return gradeOf(p).map((x,k)=>x===sid?k:null).filter(x=>x!=null)}
function sessCopyFor(p,s0,d){const c=clone(s0);c.id=uid36('s');c.from=s0.id;c.name=s0.name.trim().replace(/ \((seg|ter|qua|qui|sex|sáb|dom)\)$/i,'')+' ('+DSEM[d]+')';c.exercises.forEach(e=>{e.from=e.id;e.id=uid36('e')});p.sessions.push(c);return c}
/* grava a semana e mantém os dias de treino da rotina de acordo (off = dias que deixaram de ter treino) */
function gradeSet(p,g,off){p.grade=g;if(p.days&&p.days.length)p.days=[0,1,2,3,4,5,6].filter(d=>g[d]||(p.days.includes(d)&&!(off||[]).includes(d)));semOrder(p)}
/* por ciclo → por dia da semana: se algum treino ficou fora da semana antiga, distribui todos na ordem */
function semFromCycle(p){const g=gradeOf(p);if(p.sessions.some(s=>!g.includes(s.id))){p.grade=null;p.days=(GRADE_AUTO[Math.min(7,p.sessions.length)]||[]).slice()}}
/* Editar treino: escolher o dia ali mesmo */
function sessDayHTML(p,s,pick){if(!isSem(p)||CTX.tpl)return'';const g=gradeOf(p),ds=sessDays(p,s.id),a=`data-sid="${s.id}" data-pid="${p.id}" ${ua()}`;
  if(ds.length>1)return`<div class="card" style="margin-top:12px"><b>Este treino está em ${ds.map(k=>DSEM[k]).join(' · ')}</b><p class="mu sm" style="margin:4px 0 10px">O que você mudar aqui vale para todos esses dias. Separe para cada dia ter o seu.</p><button class="btn pri block" data-act="sessSplit" ${a}>Separar os dias</button></div>`;
  if(!pick)return'';
  return`<div class="f"><span>Dia deste treino</span><div class="rf-days">${DSEM.map((d,k)=>{const o=g[k]&&g[k]!==s.id&&sessIn(p,g[k]);return`<button class="${g[k]===s.id?'on':''}" data-act="sessDay" ${a} data-d="${k}" aria-pressed="${g[k]===s.id}" aria-label="${DSEML[k]}${o?': '+esc(o.name):''}">${d}${o?`<small style="display:block;font-size:10px;font-weight:400">${LETRA(p.sessions.indexOf(o))}</small>`:''}</button>`}).join('')}</div><span class="mu xs">${ds.length?'Toque em outro dia para mudar. Se o dia já tem treino, os dois trocam.':'Este treino está sem dia: o aluno não vê. Toque no dia.'}</span><button class="btn block" data-act="sessCopy" ${a} style="margin-top:8px">⧉ Copiar para outro dia</button></div>`}
function dIdx(d){return(d.getDay()+6)%7}
function addDays(s,n){const d=pISO(s);d.setDate(d.getDate()+n);return iso(d)}
function mondayIso(d){d=new Date(d);d.setDate(d.getDate()-dIdx(d));return iso(d)}
function semSync(p){const pr=progOf(p),mon=mondayIso(new Date());
  if(!pr.start)pr.start=p.start?mondayIso(pISO(p.start)):addDays(mon,-7*(Math.max(1,pr.week||1)-1));
  const cw=Math.round((pISO(mon)-pISO(pr.start))/864e5/7)+1,N=weeksOf(p);let w=Math.max(1,cw),r=pr.round||1;
  if(w>N){if(p.repeat){r=Math.floor((w-1)/N)+1;w=(w-1)%N+1}else w=N+1}
  if(pr.week!==w||(pr.round||1)!==r){pr.week=w;pr.round=r;save()}return pr}
function semWeek(p,mon){const cur=mondayIso(new Date());mon=mon||cur;const pr=semSync(p),t=mon===cur?dIdx(new Date()):(mon<cur?7:-1),g=gradeOf(p),sk=pr.skip||[],end=addDays(mon,6);
  const logs=S.logs.filter(L=>L.planId===p.id&&L.date>=mon&&L.date<=end),used=new Set();
  const days=g.map((sid,d)=>({d,sid,s:sid?sessIn(p,sid):null,date:addDays(mon,d)}));
  days.forEach(o=>{if(!o.sid)return;const L=logs.find(L=>!used.has(L.id)&&L.day===o.d&&(L.sessionId===o.sid||(o.s&&o.s.from&&L.sessionId===o.s.from)));if(L){used.add(L.id);o.log=L}});
  days.forEach(o=>{if(!o.sid||o.log)return;const L=logs.find(L=>!used.has(L.id)&&L.day==null&&(L.sessionId===o.sid||(o.s&&o.s.from&&L.sessionId===o.s.from)));if(L){used.add(L.id);o.log=L}});
  days.forEach(o=>{o.st=!o.sid?'rest':o.log?'done':t===7?'lost':sk.includes(mon+':'+o.d)?'skip':o.d<t?'late':o.d===t?'today':'next'});
  return{days,t,mon,extra:logs.filter(L=>!used.has(L.id))}}
function semDayOf(p,sid){const W=semWeek(p);const o=W.days.find(o=>o.sid===sid&&o.st==='today')||W.days.find(o=>o.sid===sid&&o.st==='late')||W.days.find(o=>o.sid===sid&&o.st==='next')||W.days.find(o=>o.sid===sid&&o.st==='skip');return o?o.d:null}
{const _ns=nextSession;nextSession=function(p){if(!isSem(p))return _ns(p);const W=semWeek(p);const o=W.days.find(o=>o.st==='today')||W.days.find(o=>o.st==='late')||W.days.find(o=>o.st==='next');return o?o.s:null}}
function sortLogs(){S.logs.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.startedAt||0)-(b.startedAt||0))}

/* ---------- sugestão de carga ---------- */
function suggest(ax,p,w){
  const f=exIn(p,ax.exId);if(!f)return null;const e=f.e;if(!usesLoad(e)||!exDone(ax))return null;const d=doneSets(ax);if(!d.length)return null;
  if(phaseAt(p,w).mode==='deload')return{type:'ok',msg:'Semana de deload: carga leve, foco em recuperação.'};
  const[lo,hi]=range(e.reps);const used=Math.max(...d.map(s=>s.kg||0));const pl=planFor(e,w),pn=planFor(e,w+1);const inc=e.inc||2.5;const N=weeksOf(p);
  const dr=d.filter(s=>s.reps!=null);
  const up=why=>{if(pn==null||w>=N)return{type:'up',msg:`${why} Na próxima, tente <b>${fkg(used+inc)} kg</b>.`};
    if(pn>=used+inc)return{type:'up',msg:`${why} O plano já sobe para <b>${fkg(pn)} kg</b> na semana ${w+1}. 👍`};
    const delta=r2(used+inc-pn);return{type:'up',msg:`${why} Você está à frente do plano.`,act:{delta,from:w+1,label:`Subir plano: S${w+1} ${fkg(pn)} → ${fkg(pn+delta)} kg (e seguintes)`}}};
  const segue=`Siga o plano${pn!=null&&w<N?` (S${w+1}: <b>${fkg(pn)} kg</b>)`:''}`;
  if(!dr.length){ // modo Avançado: sem repetições, decide pelo RIR do exercício
    const r=ax.rir!=null?ax.rir:(d.find(s=>s.rir!=null)||{}).rir;if(r==null||r==='')return null;
    const why=`Sobrou esforço (RIR ${rirTxt(r)}).`;
    if(e.kind==='bw'&&!used&&pl==null)return r>=3?{type:'up',msg:`${why} Na próxima: mais reps, mais lento, ou adicione lastro.`}:null;
    if(r>=3&&(pl==null||used>=pl))return up(why);
    if(r<=0)return{type:'down',msg:`Foi até a falha com ${fkg(used)} kg. Mantenha a carga na próxima e tente sobrar 1 a 2 repetições.`};
    return{type:'ok',msg:`Esforço dentro do esperado (RIR ${rirTxt(r)}). ${segue}.`}}
  if(e.kind==='bw'&&!used&&pl==null){if(dr.every(s=>s.reps>=hi))return{type:'up',msg:`Topo da faixa (${hi} reps) em todas as séries. Na próxima: mais reps, mais lento, ou adicione lastro.`};return null}
  if(dr.every(s=>s.reps>=hi)&&(pl==null||used>=pl))return up(`Topo da faixa (${hi} reps) em todas as séries.`);
  if(dr.some(s=>s.reps<lo)){
    if(pn!=null&&w<N&&pn>used){const delta=r2(used-pn);return{type:'down',msg:`Abaixo da faixa (${lo} reps) em alguma série. Melhor consolidar antes de subir.`,act:{delta,from:w+1,label:`Manter ${fkg(used)} kg na S${w+1} (ajusta as seguintes)`}}}
    return{type:'down',msg:`Abaixo da faixa (${lo} reps) em alguma série. Mantenha ${fkg(used)} kg até completar ${lo}+ reps em todas.`}}
  return{type:'ok',msg:`Dentro da faixa ${lo}–${hi}. ${segue} e busque mais reps.`}}
function allCatalog(){return CATALOG.concat(CUSTOM_CAT)}

/* ---------- ui helpers ---------- */
function hdr(t,sub,back,right){return`<div class="hd">${back?'<button class="bk" data-act="back" aria-label="Voltar">‹</button>':''}<div class="sp" style="min-width:0"><h1>${esc(t)}</h1>${sub?`<div class="mu sm">${sub}</div>`:''}</div>${right||''}</div>`}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2800)}
function modal(title,body,btns){const m=$('#modal');m.innerHTML=`<div class="mbox"><h2>${title}</h2><div class="mbody">${body}</div><div class="mbtns">${btns.map((b,k)=>`<button class="btn ${b.cls||''}" data-mb="${k}">${b.label}</button>`).join('')}</div></div>`;m.hidden=false;
  m.onclick=ev=>{const k=ev.target.closest('[data-mb]');if(k){const b=btns[+k.dataset.mb];if(b.keep&&b.fn){b.fn();return}m.hidden=true;stopMedia(m);b.fn&&b.fn()}else if(ev.target===m){m.hidden=true;stopMedia(m)}}}
function stopMedia(el){el.querySelectorAll('iframe,video').forEach(x=>x.remove())} /* fechar a janela para o vídeo (o iframe escondido continuaria tocando) */
/* ---------- demonstração do exercício (imagens em exercicios/, dados em exercicios.js) ---------- */
const DEMO=()=>typeof EXDEMO!=='undefined'?EXDEMO:{};
/* Tel: as demonstrações revisadas (EXDEMO + fotos em exercicios/) entram no lugar das da v4 (MIDIA) */
(function(){if(typeof MIDIA==='undefined')return;const D=DEMO();for(const id in D){const x=D[id],b=MIDIA[id]||{};
  MIDIA[id]={f:'tel',n:2,tel:true,tm:x.m||'',c:x.p||[],e:[],p:[],s:[],aprox:!x.a,r:x.r,base:b}}
  const _f=fotoDe;fotoDe=function(id,i){const m=MIDIA[id];if(m&&m.tel)return EXDIR+String(id).slice(2).replace(/[^a-z0-9-]/g,'')+'/'+(i||0)+'.jpg';return _f(id,i)}})();
function demoBtn(ax){if(!['load','bw','time'].includes(ax.kind))return'';const x=ax.cat&&demoInfo(ax.cat);return`<button class="demob${x?'':' off'}" data-act="demo" data-c="${esc(ax.cat||'')}" data-n="${esc(ax.name)}" aria-label="Como fazer: ${esc(ax.name)}">▶</button>`}
/* Mídia unificada: 1º vídeo/texto do Tel (exercise_media) · 2º fotos revisadas do Tel (exercicios/) · 3º Free Exercise DB (js/midia.js) */
const MID=()=>typeof MIDIA!=='undefined'?MIDIA:{};
function demoInfo(c){if(!c)return null;const x=DEMO()[c],m=MEDIA[c],f=MID()[c];if(!x&&!m&&!f)return null;
  const s=String(c).slice(2).replace(/[^a-z0-9-]/g,'');let fotos=[],fonte='';
  if(x){fotos=[EXDIR+s+'/0.jpg',EXDIR+s+'/1.jpg'];fonte='tel'}
  else if(f&&f.f&&typeof fotoDe==='function'){fotos=[0,1].slice(0,Math.min(f.n||1,2)).map(i=>fotoDe(c,i));fonte='fedb'}
  const musc=x?x.m:(f?[...(f.p||[]),...(f.s||[])].join(', ').toLowerCase():'');
  const passos=m&&m.t?m.t.split(/\n+/).map(q=>q.trim()).filter(Boolean):(x?x.p:(f&&f.c)||[]);
  return{id:c,video:m&&m.v?m.v:'',fotos,fonte,musc,passos,evite:(!(m&&m.t)&&!x&&f&&f.e)||[],aprox:x?!x.a:!!(f&&f.aprox)}}
function demoVideo(u){u=String(u||'');if(!/^https:\/\//.test(u))return'';
  const y=u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if(y)return`<div class="dvid"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}?rel=0&playsinline=1&loop=1&playlist=${y[1]}" title="Vídeo do exercício" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  if(/\.(mp4|webm|mov)(\?|$)/i.test(u))return`<div class="dvid"><video src="${esc(u)}" autoplay muted loop playsinline controls></video></div>`;
  return`<p><a class="btn block" href="${esc(u)}" target="_blank" rel="noopener noreferrer">▶ Abrir vídeo do exercício</a></p>`}
function confirmBox(title,body,ok,fn,danger){modal(title,body,[{label:'Cancelar'},{label:ok,cls:danger?'danger':'pri',fn}])}
function phPill(p,w){const ph=phaseAt(p,w);return`<span class="pill ph pc-${esc(pcc(ph.color))}">${esc(ph.name)}</span>`}
function weekbar(p,w){let k=0,h='';for(const ph of p.phases)for(let i=0;i<ph.weeks;i++){k++;h+=`<i class="pc-${esc(pcc(ph.color))} ${w&&k<w?'past':''} ${k===w?'cur':''}"></i>`}return`<div class="weekbar">${h}</div>`}
function diffTable(rows,cols){return`<table><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`}
function sel(name,opts,cur,attrs){return`<select ${attrs||''}>${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(cur)?'selected':''}>${esc(l)}</option>`).join('')}</select>`}

/* ---------- router ---------- */
const V={tab:'hoje',stack:[],own:false};
function go(view,params){V.stack.push({view,params:params||{}});render();scrollTo(0,0)}
function topV(){return V.stack[V.stack.length-1]}
function setCtx(){const t=topV(),u=t&&t.params&&t.params.uid;if(u==='__tpl'&&ME&&ME.role==='master'){tplPlans();CTX={lib:TPL.lib,uid:u,tpl:true};return}CTX=(u&&MANAGE&&MANAGE.uid===u)?{lib:MANAGE.lib,uid:u}:{lib:null,uid:''}}
function render(){const pv=window.AV&&AV.takeover();if(pv){$('#app').innerHTML=pv;return}if(ME&&SB&&ME.active!==false){try{bodyFromAv()}catch(e){}try{cadHook()}catch(e){}try{finHook()}catch(e){}}document.body.classList.toggle('nologin',!ME||ME.active===false);if(!ME){$('#app').innerHTML=viewLogin();return}if(ME.active===false){$('#app').innerHTML=viewDisabled();return}
  if(bootWait()){document.body.classList.add('nologin');$('#app').innerHTML=viewLoading();return}
  {const M=ME.role==='master',coach=M&&!V.own;if(M){if(coach){if(['hoje','alim','progresso'].includes(V.tab))V.tab='painel'}else if(['painel','alunos','financeiro'].includes(V.tab))V.tab='hoje'}document.body.classList.toggle('coach',coach);document.body.classList.toggle('own',M&&!!V.own)}
  langSync();setCtx();const t=topV();let h;try{h=t?VIEWS[t.view](t.params):VIEWS[V.tab]()}catch(e){console.error(e);h=`<div class="card">Erro: ${esc(e.message)}</div>`}
  $('#app').innerHTML=h;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===V.tab));{const b=document.querySelector('nav button.st[data-t="perfil"]');if(b){let on=false;try{on=!!avPendQ()}catch(e){}b.classList.toggle('dot',on)}}}
const VIEWS={},ACT={};
if(window.AV)AV.install({VIEWS,ACT});


/* ---------- mídia dos exercícios (v4) ---------- */
function _wkRefocus(i){const A=S.active;if(A&&A.focus===i&&A.exercises[i]&&exDone(A.exercises[i])&&!needsRir(A.exercises[i])){A.focus=null;save();render()}}
function midiaItem(e){if(!e||typeof MIDIA==='undefined')return null;let m=e.cat&&MIDIA[e.cat];if(!m){const c=CATALOG.find(x=>x.name===e.name);m=c&&MIDIA[c.id]}return m||null}
function midiaKey(e){if(e.cat&&typeof MIDIA!=='undefined'&&MIDIA[e.cat])return e.cat;const c=CATALOG.find(x=>x.name===e.name);return c?c.id:null}
function thumbHTML(e,sz){const k=midiaKey(e),u=k&&fotoDe(k,0);return u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:${sz||48}px;height:${sz||48}px">`:''}
function midiaBlock(e){const m=midiaItem(e);if(!m)return'';const k=midiaKey(e);let h='';
  if(m.f){const n=Math.min(m.n||1,2);h+=`<div class="mfotos">${[0,1].slice(0,n).map(i=>`<figure><img src="${fotoDe(k,i)}" alt="${i?'Posição final':'Posição inicial'}" loading="lazy"><figcaption>${n<2?'Posição':i?'2 · Fim':'1 · Início'}</figcaption></figure>`).join('')}</div>`}
  if((m.p&&m.p.length)||(m.s&&m.s.length))h+=`<div class="mmus">${(m.p||[]).map(x=>`<span class="chip on">${esc(x)}</span>`).join('')}${(m.s||[]).map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>`;
  if(m.c&&m.c.length)h+=`<div class="card"><b>Como fazer</b><ol class="mpassos">${m.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${m.e&&m.e.length?`<b>Evite</b><ul class="mpassos">${m.e.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div>`;
  if(m.f)h+=`<p class="mu xs" style="margin:2px 2px 10px">${esc(creditoDe(m))}</p>`;
  return h}
/* ---------- HOJE ---------- */
function itemTarget(e,p,w){const k=e.kind;
  if(k==='cardio'){const c=e.cardio||{};return[[c.min?c.min+' min':null,c.km?fnum(c.km,2)+' km':null].filter(Boolean).join(' · ')||'cardio',esc(c.zone||'')]}
  if(k==='wod'){const x=e.wod||{};return[esc(x.format==='ForTime'?'For Time':x.format==='MaxLoad'?'Carga máx.':x.format)+(x.cap&&x.format!=='MaxLoad'?` · cap ${x.cap} min`:''),'WOD']}
  const sets=setsFor(e,p,w),pl=planFor(e,w);
  if(k==='time')return[`${sets}×${esc(e.reps)}s`,pl!=null?fkg(pl)+' kg':''];
  if(k==='bw')return[`${sets}×${esc(e.reps)}`,pl?'+'+fkg(pl)+' kg':'<span class="mu">PC</span>'];
  return[`${sets}×${esc(e.reps)}`,pl!=null?fkg(pl)+' kg':'<span class="mu">livre</span>']}
function semCard(p,o,eyb){const s=o.s,fotos=s.exercises.map(e=>{const k=midiaKey(e);return k&&fotoDe(k,0)}).filter(Boolean).slice(0,3);
  return`<div class="card today">${fotos.length?`<div class="tstrip" style="grid-template-columns:repeat(${fotos.length},minmax(0,1fr))">${fotos.map(u=>`<img src="${u}" alt="" loading="lazy">`).join('')}</div>`:''}<div class="tbody"><div class="eyb">${eyb}</div><div class="tname">${esc(s.name)}</div><div class="mu sm">${s.exercises.length} exercício${s.exercises.length===1?'':'s'}${s.duration?' · '+esc(s.duration):''}${s.groups?' · '+esc(s.groups):''}</div>
    <button class="btn pri block big" data-act="start" data-id="${s.id}" data-day="${o.d}" style="margin-top:10px">▶ Começar treino</button>${curtoOn(S.lib)?`<button class="btn block" data-act="startShort" data-id="${s.id}" data-day="${o.d}" style="margin-top:8px">⏱ Tenho pouco tempo</button>`:''}<button class="lnk" data-act="go" data-v="session" data-id="${s.id}" data-pid="${p.id}" style="align-self:center">Ver exercícios antes</button></div></div>`}
function hojeSemana(p){const W=semWeek(p),T=W.days[W.t],nx=W.days.find(o=>o.st==='next');let h='';
  W.days.filter(o=>o.st==='late').forEach(o=>{h+=`<div class="card late"><b>Treino de ${DSEML[o.d]} ficou para trás</b><div class="mu sm">${esc(o.s.name)} · dá para fazer ou pular até domingo. Depois fica como perdido.</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn pri smb sp" data-act="start" data-id="${o.sid}" data-day="${o.d}">Fazer o de ${DSEM[o.d]}</button><button class="btn smb sp" data-act="semSkip" data-day="${o.d}">Pular</button></div></div>`});
  if(T.st==='today'){h+=semCard(p,T,'TREINO DE HOJE · '+DSEML[T.d].toUpperCase());if(!S.logs.length)h+=`<div class="banner">👟 <b>Primeiro treino?</b> Toque em <b>Começar treino</b>. O app mostra cada exercício com foto; você anota a carga e marca o ✓ ao terminar.</div>`}
  else if(T.st==='done'||T.st==='skip')h+=`<div class="card hero"><h2>${T.st==='done'?'Treino de hoje feito ✓':'Treino de hoje pulado'}</h2><p class="mu sm">${esc(T.s.name)}${nx?` · próximo: <b>${DSEML[nx.d]}</b> (${esc(nx.s.name)})`:' · não há mais treinos nesta semana'}.</p>${T.st==='skip'?`<button class="btn block" data-act="start" data-id="${T.sid}" data-day="${T.d}">Fazer mesmo assim</button>`:''}</div>`;
  else h+=`<div class="card hero"><h2>Hoje é dia de descanso</h2><p class="mu sm">${nx?`Próximo treino: <b>${DSEML[nx.d]}</b> · ${esc(nx.s.name)}`:'Não há mais treinos nesta semana.'}</p>${nx?`<button class="btn block" data-act="start" data-id="${nx.sid}" data-day="${nx.d}">Adiantar o de ${DSEM[nx.d]}</button>`:''}</div>`;
  const sch=W.days.filter(o=>o.sid),nd=sch.filter(o=>o.st==='done').length,LB={rest:'descanso',done:'feito ✓',skip:'pulado',late:'atrasado',today:'hoje',next:''};
  h+=`<div class="card"><div class="row"><b class="sp">Esta semana</b><span class="mu sm">${nd} de ${sch.length} feito${nd===1?'':'s'}</span></div>
    <div class="wkt wk7">${W.days.map(o=>`<button class="${o.st==='today'?'now':o.st}" ${o.sid?`data-act="go" data-v="session" data-id="${o.sid}" data-pid="${p.id}"`:'disabled'} aria-label="${DSEML[o.d]}: ${o.s?esc(o.s.name):'descanso'}"><b>${DSEM[o.d]}</b><span>${o.st==='next'?LETRA(p.sessions.indexOf(o.s)):LB[o.st]}</span></button>`).join('')}</div>`;
  {const pv=addDays(W.mon,-7),pr=progOf(p);if(pr.start&&pv>=pr.start){const P=semWeek(p,pv),ps=P.days.filter(o=>o.sid),pd=ps.filter(o=>o.st==='done').length,pl=ps.length-pd;if(ps.length)h+=`<p class="mu xs" style="margin:10px 0 0">Semana passada: ${pd} de ${ps.length} feito${pd===1?'':'s'}${pl?` · <b style="color:var(--warn)">${pl} perdido${pl===1?'':'s'}</b>`:''}.</p>`}}
  h+=`</div>`;return h}
VIEWS.hoje=function(){
  if(S.active)return viewWorkout();
  const p=myActive();
  let h=hdr(ME&&ME.name?'Olá, '+ME.name.split(' ')[0]:'Hoje',esc((t=>t.charAt(0).toUpperCase()+t.slice(1))(new Date().toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'}))),false,`<div class="row" style="gap:6px">${syncBadge()}<button class="ib" data-act="go" data-v="ajuda" aria-label="Ajuda">?</button></div>`);
  h+=finBanner()+avRemind()+acBanner()+dietBanner();
  if(p&&ME.role!=='master'&&typeof rotPhase==='function'){const ph0=rotPhase(p);
    if(ph0==='antes')return h+`<div class="card hero"><div class="eyb">SUA ROTINA</div><h2>${esc(p.name)}</h2><p class="mu sm">Começa em <b>${esc(dbr(p.start))}</b> (${DSEML[dIdx(pISO(p.start))]}). Até lá, descanse ou faça o seu cardio.</p>${p.notes?`<div class="rf-notes"><b>Orientações do coach:</b> ${esc(p.notes)}</div>`:''}<button class="btn block" style="margin-top:10px" data-act="go" data-v="session" data-id="${p.sessions[0]?p.sessions[0].id:''}" data-pid="${p.id}" ${p.sessions[0]?'':'disabled'}>Ver os treinos</button></div>`;
    if(ph0==='depois'&&p.expire!==false)return h+`<div class="card hero"><h2>Sua rotina terminou</h2><p class="mu sm"><b>${esc(p.name)}</b> foi até ${esc(dbr(p.end))}. Seu coach já foi avisado e vai montar a próxima.</p>${S.req&&!S.req.done?'<div class="mu sm">📝 Pedido de rotina nova enviado.</div>':'<button class="btn pri block" data-act="reqPlan">📝 Pedir a próxima rotina</button>'}</div>`}
  if(!p)return h+firstSteps();
  if(!p.sessions.length)return h+`<div class="card hero"><h2>${p?'Seu plano ainda não tem treinos':'Nenhum plano ativo'}</h2><p class="mu sm">Crie um plano (ou adicione treinos a ele) na aba <b>Treinos</b>.${ME.role!=='master'?' O master também pode montar para você — aparece aqui automaticamente.':''}</p><button class="btn pri block" data-act="tab" data-t="treinos">Ir para Treinos</button><div style="height:8px"></div><button class="btn block" data-act="syncNow">Atualizar</button></div>`;
  if(isSem(p))semSync(p);
  const pr=progOf(p),w=pr.week,N=weeksOf(p);
  if(w>N)return h+`<div class="card hero"><h2>${esc(p.name)} concluído 🎉</h2><p class="mu sm">Você completou as ${N} semanas. O que vem agora?</p><button class="btn pri block" data-act="repeatPlan">Repetir com cargas atualizadas</button><div style="height:8px"></div><button class="btn block" data-act="go" data-v="planos">Escolher outro plano</button></div>`;
  const ph=phaseAt(p,w),done=doneThisWeek(p),nx=nextSession(p);
  if(isSem(p))h+=hojeSemana(p);else{
  if(nx){const fotos=nx.exercises.map(e=>{const k=midiaKey(e);return k&&fotoDe(k,0)}).filter(Boolean).slice(0,3);
    h+=`<div class="card today">${fotos.length?`<div class="tstrip" style="grid-template-columns:repeat(${fotos.length},minmax(0,1fr))">${fotos.map(u=>`<img src="${u}" alt="" loading="lazy">`).join('')}</div>`:''}<div class="tbody"><div class="eyb">${S.logs.some(L=>L.date===iso(new Date()))?'PRÓXIMO TREINO':'TREINO DE HOJE'}</div><div class="tname">${LETRA(p.sessions.indexOf(nx))} · ${esc(nx.name)}</div><div class="mu sm">${nx.exercises.length} exercício${nx.exercises.length===1?'':'s'}${nx.duration?' · '+esc(nx.duration):''}${nx.groups?' · '+esc(nx.groups):''}</div>
      <button class="btn pri block big" data-act="start" data-id="${nx.id}" style="margin-top:10px">▶ Começar treino</button>${curtoOn(S.lib)?`<button class="btn block" data-act="startShort" data-id="${nx.id}" style="margin-top:8px">⏱ Tenho pouco tempo</button>`:''}<button class="lnk" data-act="go" data-v="session" data-id="${nx.id}" data-pid="${p.id}" style="align-self:center">Ver exercícios antes</button></div></div>`;
    if(!S.logs.length)h+=`<div class="banner">👟 <b>Primeiro treino?</b> Toque em <b>Começar treino</b>. O app mostra cada exercício com foto; você anota a carga e marca o ✓ ao terminar.</div>`}
  else h+=`<div class="card hero"><h2>Semana ${w} completa 🎉</h2><p class="mu sm">Todos os treinos da semana foram feitos. A próxima semana começa no próximo treino.</p></div>`;
  h+=`<div class="card"><div class="row"><b class="sp">Esta semana</b><span class="mu sm">${done.size} de ${p.sessions.length} feito${done.size===1?'':'s'}</span></div>
    <div class="wkt" style="grid-template-columns:repeat(${Math.min(p.sessions.length,6)},minmax(0,1fr))">${p.sessions.map((x,i)=>{const st=done.has(x.id)?'done':(nx&&x.id===nx.id?'now':'');return`<button class="${st}" data-act="go" data-v="session" data-id="${x.id}" data-pid="${p.id}" aria-label="${esc(x.name)}"><b>${LETRA(i)}</b><span>${st==='done'?'feito ✓':st==='now'?'hoje':'depois'}</span></button>`}).join('')}</div>
    ${done.size&&nx?`<div style="text-align:right;margin-top:6px"><button class="btn ghost smb" data-act="advWeek" style="color:var(--mu)">Encerrar semana ${w} ›</button></div>`:''}</div>`;
  }
  {let k=0;const tot=weeksOf(p);h+=`<div class="card"><div class="row"><b class="sp">${esc(p.name)}</b><span class="mu sm">semana ${w} de ${tot}</span></div>
    <div class="phbar">${p.phases.map(f=>{const a=k;k+=f.weeks;const pct=w>k?100:w<=a?0:Math.round(100*(w-a-0.5)/f.weeks);return`<i class="pc-${esc(pcc(f.color))}" style="flex:${f.weeks}"><s style="width:${pct}%"></s></i>`}).join('')}</div>
    <p class="sm" style="margin:8px 0 0"><b class="phn pc-${esc(pcc(ph.color))}">Fase ${p.phases.indexOf(ph)+1} · ${esc(ph.name)}.</b> <span>${esc(weekFocus(p,w)||'')}</span> <span>${esc(sobraTxt(ph.rir))}</span></p></div>`}
  {const B=bodyOf(),wk=weightAt(B),st=weekStreak(S.logs);
   h+=`<div class="grid2"><div class="card tile"><span class="mu xs">Sequência</span><b>${st} semana${st===1?'':'s'}</b><span class="mu xs">treinando sem falhar</span></div><button class="card tile" data-act="addWeight"><span class="mu xs">Peso corporal</span><b>${wk?fnum(wk,1)+' kg':'—'}</b><span class="ac xs b">+ Registrar hoje</span></button></div>`}
  return h};

/* ---------- TREINO EM ANDAMENTO ---------- */
function wkFocus(A){const n=A.exercises.length;if(A.focus!=null&&A.focus>=0&&A.focus<n)return A.focus;const k=A.exercises.findIndex(x=>!exDone(x)||needsRir(x));return k<0?n-1:k}
function setsGrid(ax,e,i,k){const[lo,hi]=range(e.reps);const adv=true; /* Tel: coluna RIR sempre visível */const cols=adv?'40px 1fr 1fr 1fr 52px':'40px 1fr 1fr 52px';
  if(k==='time')return`<div class="sg4 hd2" style="grid-template-columns:40px 1fr 1fr 52px"><span>Série</span><span>kg (opc.)</span><span>Segundos</span><span>Feita</span></div>${ax.sets.map((x,j)=>`<div class="sg4 ${x.done?'done':''}" style="grid-template-columns:40px 1fr 1fr 52px"><span class="n">${j+1}</span><input aria-label="Carga da série ${j+1}" data-wf="kg" data-i="${i}" data-j="${j}" inputmode="decimal" value="${x.kg??''}" placeholder="—"><input aria-label="Segundos da série ${j+1}" data-wf="sec" data-i="${i}" data-j="${j}" inputmode="numeric" value="${x.sec??''}" placeholder="${esc(e.reps||'')}"><button class="chk" data-act="setDone" data-i="${i}" data-j="${j}" aria-label="Série ${j+1} feita">✓</button></div>`).join('')}`;
  return`<div class="sg4 hd2" style="grid-template-columns:${cols}"><span>Série</span><span>${k==='bw'?'Lastro':'kg'}</span><span>Repetições</span>${adv?'<span>RIR</span>':''}<span>Feita</span></div>${ax.sets.map((x,j)=>`<div class="sg4 ${x.done?'done':''} ${x.t&&x.t!=='v'?'st-'+x.t:''}" style="grid-template-columns:${cols}"><span class="n">${setLbl(ax.sets,j)}</span><input aria-label="Carga da série ${j+1}" data-wf="kg" data-i="${i}" data-j="${j}" inputmode="decimal" value="${x.kg??''}" placeholder="${x.t&&x.t!=='v'&&x.f?Math.round(x.f*100)+'%':(k==='bw'?'0':'kg')}"><input aria-label="Repetições da série ${j+1}" data-wf="reps" data-i="${i}" data-j="${j}" inputmode="numeric" value="${x.reps??''}" placeholder="${x.rp||(lo===hi?lo:lo+'–'+hi)}">${adv?`<input aria-label="RIR da série ${j+1}" data-wf="rir" data-i="${i}" data-j="${j}" inputmode="numeric" value="${x.rir??''}" placeholder="${x.t==='a'||x.t==='p'?'—':x.t==='b'||x.t==='d'?'0':esc(String(e.rir||'').replace(/RIR\s*/,''))}">`:''}<button class="chk" data-act="setDone" data-i="${i}" data-j="${j}" aria-label="Série ${j+1} feita">✓</button></div>`).join('')}`}
const WKD=new Set(); // demonstrações abertas no treino (índice do exercício)
function wkFotos(ax,k2){const I=ax.cat&&demoInfo(ax.cat);if(I&&I.fotos.length)return{f:I.fotos,aprox:I.aprox,video:I.video};
  const m=k2&&MIDIA[k2];if(m&&m.f)return{f:[0,1].slice(0,Math.min(m.n||1,2)).map(j=>fotoDe(k2,j)),aprox:!!m.aprox,video:I?I.video:''};return{f:[],aprox:false,video:I?I.video:''}}
function demoBig(ax,i,D){const two=D.f.length>=2;
  return`<div class="demobox"><button class="demobig ${two?'anim':''}" data-act="demoT" data-i="${i}" aria-label="Fechar demonstração"><span class="fr"><img src="${D.f[0]}" alt="Posição inicial">${two?`<img class="b" src="${D.f[1]}" alt="Posição final">`:''}</span></button>
    <div class="mu xs cap">${two?'Exemplo de execução: início e fim do movimento.':'Exemplo de execução.'} Toque na foto para fechar.${D.aprox?' A imagem mostra uma variação próxima deste exercício.':''}</div>
    ${D.video?`<button class="btn smb" data-act="demo" data-c="${esc(ax.cat||'')}" data-n="${esc(ax.name)}" style="margin-top:8px">▶ Vídeo do coach</button>`:''}</div>`}
function wkIsAdv(){return!!(S&&S.settings&&S.settings.wkMode==='avancado')}
function needsRir(x){return wkIsAdv()&&(x.kind==='load'||x.kind==='bw')&&!isMob(x)&&exDone(x)&&x.rir==null&&!x.rirSkip}
const RIR_OPTS=[[0,'Falha'],[1,'Muito difícil'],[2,'Difícil'],[3,'Moderado'],[4,'Fácil']];
function kgOfAx(ax){const o=ax.sets.find(s=>isValid(s)&&!s.done)||ax.sets.filter(isValid).slice(-1)[0]||ax.sets[0];return o?o.kg:null}
function wkAdvCard(ax,e,i,f,p,w,ch,inCh,fch){
  const k=ax.kind,all=exDone(ax),k2=midiaKey(e),D=wkFotos(ax,k2),foto=D.f[0]||null,dOpen=!!foto&&WKD.has(i);
  const pl=usesLoad(e)?planFor(e,w):null,lp=lastPerf(ax.exId,S.active.id);
  const rg=String(e.reps||'').replace(/\s*[–—-]\s*/g,'–').replace(/\s+a\s+/,'–').trim(),nS=ax.sets.filter(isValid).length;
  const rr=String(e.rir||'').replace(/RIR\s*/i,'').trim()||String((p&&phaseAt(p,w).rir)||'').trim();
  const sub=`${nS} séries de <b class="rps">${esc(rg.replace('–',' a '))}${k==='time'?' s':' reps'}</b>${restTxt(e)?' · descanso '+esc(restTxt(e)):''}${ax.sets.some(x=>!isValid(x))?' · com '+[...new Set(ax.sets.filter(x=>!isValid(x)).map(x=>ST_INFO[x.t].nm.toLowerCase()))].join(', '):''}`;
  const open=i>=fch.start&&i<=fch.end;
  if(!open){const doneTxt=`Feito · ${doneSets(ax).length} série${doneSets(ax).length===1?'':'s'}${topKg(ax)!=null?' · '+fkg(topKg(ax))+' kg':''}${ax.rir!=null?' · RIR '+rirTxt(ax.rir):''}`;
    return`<button class="card exc ${all?'exdone':''}" data-act="wkFocus" data-i="${i}">${foto?`<img class="thumb" src="${foto}" alt="" loading="lazy" style="width:52px;height:52px">`:`<span class="thumb ph" style="width:52px;height:52px">${KIND_ICON[k]||'🏋️'}</span>`}<span class="t"><b>${i+1}. ${esc(ax.name)}</b><span class="${all?'ok':'mu'} sm">${all?doneTxt:(inCh?'🔗 '+chainName(ch.len)+' · ':'')+sub}</span></span>${all?'<span class="ok b" aria-hidden="true">✓</span>':(i===fch.end+1?'<span class="mu xs">próximo</span>':'<span class="mu">›</span>')}</button>`}
  const link=f?`data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}"`:'';
  let h=`<div class="card ex exon ${all?'exdone':''} ${inCh?'bs'+(ch.pos<ch.len?' bsn':'')+(ch.pos>1?' bsp':''):''}" id="ex${i}">${inCh?`<div class="bst">🔗 ${chainName(ch.len)} ${ch.pos}/${ch.len}${ch.pos<ch.len?' · sem descanso, siga para o próximo':' · descanse depois desta série'}</div>`:''}
    <div class="exh2">${foto?`<button class="dthumb" data-act="demoT" data-i="${i}" aria-expanded="${dOpen}" aria-label="${dOpen?'Fechar':'Ver'} demonstração: ${esc(ax.name)}"><img src="${foto}" alt="" loading="lazy"><span class="ver" aria-hidden="true">${dOpen?'Fechar':'Ver'}</span></button>`:''}<div class="t"><b class="nm">${i+1}. ${esc(ax.name)}</b><span class="mu sm">${sub}</span>${f?`<button class="lnk" ${link}>Como fazer ›</button>`:''}</div></div>
    ${dOpen?demoBig(ax,i,D):''}
    ${lp?`<div class="last">Última vez (${dshort(lp.log.date)}): ${esc(exSummary(lp.ex))}</div>`:''}
    ${metOn(S.lib)&&e.met&&METODOS[e.met]?`<div class="met" data-act="go" data-v="metodos"><b>⚡ ${esc(METODOS[e.met].nm)}</b> <span class="mu xs">${esc(METODOS[e.met].al)}</span><div class="sm">${esc(METODOS[e.met].ex)}</div></div>`:''}${e.why?`<div class="why">${esc(e.why)}</div>`:''}`;
  const firstOpen=ax.sets.findIndex(x=>!x.done),n=ax.sets.length;const kgs=new Set(ax.sets.filter(x=>x.done&&isValid(x)).map(x=>x.kg));const showKg=kgs.size>1;
  const tr=rg?esc(rg)+(k==='time'?' s':' reps'):'';let vn=0;
  h+=`<div class="tiles" style="grid-template-columns:repeat(${Math.min(n,4)},minmax(0,1fr))">${ax.sets.map((x,j)=>{const v=isValid(x);if(v)vn++;const I=v?null:ST_INFO[x.t];
    const sm=v?'Série':({a:'Aquec.',p:'Prep.',b:'Back off',d:'Drop'}[x.t]||I.nm),big=x.done?'✓':(v?vn:I.lb),bot=x.done?((!v||showKg)&&x.kg!=null?`<i>${fkg(x.kg)} kg</i>`:''):(v?(tr?`<i class="tr">${tr}</i>`:''):`<i class="tr">${x.kg!=null?fkg(x.kg)+' kg':esc(I.rp)}</i>`);
    return`<button class="tile ${v?'':'tx'} ${x.done?'done':j===firstOpen?'cur':''}" data-act="setDone" data-s="1" data-i="${i}" data-j="${j}" aria-label="${v?'Série '+vn:I.nm}${x.done?' feita. Toque para desmarcar':''}"><small>${sm}</small><b>${big}</b>${bot}</button>`}).join('')}</div>`;
  if(!isMob(ax)){
  const kv=kgOfAx(ax),lb=k==='bw'?'Lastro':'Carga',hasRir=k==='load'||k==='bw',ask=hasRir&&all&&ax.rir==null;
  h+=`<div class="kgrir ${hasRir?'':'one'}"><label class="kc"><span class="lb">${lb}</span><span class="iw"><input data-wk="kg" data-i="${i}" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="${lb} em kg de ${esc(ax.name)}" value="${kv??''}" placeholder="${pl!=null?fkg(pl):(k==='bw'?'0':k==='time'?'opcional':'kg')}"><span class="u">kg</span></span>${pl!=null?`<span class="mu xs">plano ${fkg(pl)} kg</span>`:''}</label>`;
  if(hasRir)h+=`<label class="kc rc ${ask?'ask':''}" id="rir${i}"><span class="lb">RIR</span><span class="iw"><b class="rv">${ax.rir==null?'—':rirTxt(ax.rir)}</b>${ax.rir!=null?`<span class="rl">${RIR_OPTS[Math.min(4,ax.rir)][1]}</span>`:''}<select data-wk="rir" data-i="${i}" aria-label="RIR do exercício ${esc(ax.name)}"><option value=""${ax.rir==null?' selected':''}>—</option>${RIR_OPTS.map(([v,l])=>`<option value="${v}"${ax.rir===v?' selected':''}>${v===4?'4+':v} · ${l}</option>`).join('')}</select></span><span class="mu xs">${ask?'informe o RIR':rr?'meta '+esc(rr):'reps sobrando'}</span></label>`;
  h+=`</div>`;
  }
  if(k==='load'&&p&&f&&planEmpty(e))h+=`<div class="mu xs" style="margin:8px 0 2px">Sem carga no plano: a carga que você usar hoje vira a base do plano ao finalizar.</div>`;
  h+=`<div class="row" style="margin-top:8px"><button class="btn ghost smb sp" data-act="addSet" data-i="${i}">+ Série</button>${ax.sets.filter(isValid).length>1?`<button class="btn ghost smb sp" data-act="rmSet" data-i="${i}" style="color:var(--mu)">− Série</button>`:''}</div></div>`;
  return h}
function wkSimple(ax,e,i,f,p,w,ch,inCh){
  const k=ax.kind,all=exDone(ax),k2=midiaKey(e),D=wkFotos(ax,k2),foto=D.f[0]||null,lp=lastPerf(ax.exId,S.active.id),dOpen=!!foto&&WKD.has(i);
  const nS=ax.sets.filter(isValid).length,j0=ax.sets.findIndex(isValid),kg=j0>=0?ax.sets[j0].kg:null;
  const rr=isMob(ax)?'':String(e.rir||'').replace(/RIR\s*/i,'').trim()||String((p&&phaseAt(p,w).rir)||'').trim();
  const rg=String(e.reps||'').replace(/\s*[–—]\s*/g,'-').replace(/\s+a\s+/,'-').trim();
  const serTxt=`${nS}${rg?' x '+esc(rg)+(k==='time'?' s':''):''}`;
  const info=[rr?'RIR '+esc(rr):'',restTxt(e)?'descanso '+esc(restTxt(e)):''].filter(Boolean).join(' · ');
  const link=f?`data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}"`:'';
  return`<div class="card ex xc ${all?'exdone':''} ${inCh?'bs'+(ch.pos<ch.len?' bsn':'')+(ch.pos>1?' bsp':''):''}" id="ex${i}">${inCh?`<div class="bst">🔗 ${chainName(ch.len)} ${ch.pos}/${ch.len}${ch.pos<ch.len?' · sem descanso, siga para o próximo':' · descanse depois deste'}</div>`:''}
    <div class="xrow"><button class="xchk ${all?'on':''}" data-act="exCheck" data-i="${i}" aria-pressed="${all}" aria-label="${all?'Desmarcar':'Concluir'} ${esc(ax.name)}">${all?'✓':''}</button>
    <div class="t"><b class="nm">${i+1}. ${esc(ax.name)}</b>
      <div class="xk xs"><span>Séries</span><b class="xv">${serTxt}</b></div>
      ${isMob(ax)?'':`<label class="xk"><span>${k==='bw'?'Lastro (kg)':k==='time'?'Carga (kg, opcional)':'Carga (kg)'}</span><input data-xkg="1" data-i="${i}" inputmode="decimal" value="${kg??''}" placeholder="kg" aria-label="Carga usada em ${esc(ax.name)}"></label>`}
      ${info?`<span class="mu sm" style="margin-top:8px">${info}</span>`:''}
      ${f?`<button class="lnk" ${link}>Como fazer ›</button>`:''}</div>
    ${foto?`<button class="dthumb" data-act="demoT" data-i="${i}" aria-expanded="${dOpen}" aria-label="${dOpen?'Fechar':'Ver'} demonstração: ${esc(ax.name)}"><img src="${foto}" alt="" loading="lazy"><span class="ver" aria-hidden="true">${dOpen?'Fechar':'Ver'}</span></button>`:''}</div>
    ${dOpen?demoBig(ax,i,D):''}
    ${lp?`<div class="last">Última vez (${dshort(lp.log.date)}): ${esc(exSummary(lp.ex))}</div>`:''}
    ${metOn(S.lib)&&e.met&&METODOS[e.met]?`<div class="met" data-act="go" data-v="metodos"><b>⚡ ${esc(METODOS[e.met].nm)}</b> <span class="mu xs">${esc(METODOS[e.met].al)}</span><div class="sm">${esc(METODOS[e.met].ex)}</div></div>`:''}${e.why?`<div class="why">${esc(e.why)}</div>`:''}${k==='load'&&p&&f&&planEmpty(e)?`<div class="mu xs" style="margin:4px 0 2px">Sem carga no plano: a carga que você usar hoje vira a base do plano ao finalizar.</div>`:''}</div>`}
function restTxt(e){if(e.rest)return e.rest;const s=+e.restSec||0;if(!s)return'';const m=Math.floor(s/60),r=s%60;return m?(m+'min'+(r?String(r).padStart(2,'0'):'')):r+'s'}
function viewWorkout(){
  const A=S.active,p=planById(A.planId,S.lib)||myActive(),w=A.week,ph=p?phaseAt(p,w):{name:'',rir:''},N=p?weeksOf(p):w,adv=wkIsAdv();
  const fi=wkFocus(A),fch=chainAt(A.exercises,fi),nDone=A.exercises.filter(exDone).length;
  let h=`<div class="wk-h"><div class="row"><div class="sp" style="min-width:0"><h1 style="font-size:22px">${esc(A.name)}</h1><div class="mu sm">Semana ${w} de ${N} · <span id="elapsed" ${p&&p.showTime===false?'hidden':''}>${mmss(elapsedMs(A)/1000)}</span>${p&&p.showTime===false?'':' · '}${nDone} de ${A.exercises.length} exercícios${bmrOf(bodyOf(),A.date)?` · 🔥 <span id="kcal">${kcalTxt(workoutKcal(A,null,true))||'~0 kcal'}</span>`:''}${ADV()&&ph.rir?' · RIR '+esc(ph.rir):''}${A.short?` · <b class="ac">⏱ curto ${A.short.min} min</b>`:''}${A.pausedAt?' <b style="color:var(--warn)">pausado</b>':''}</div></div><button class="ib" data-act="pauseW" aria-label="${A.pausedAt?'Retomar':'Pausar'} cronômetro" style="width:44px;height:44px;font-size:18px;${A.pausedAt?'background:var(--warn);color:#201500':''}">${A.pausedAt?'▶':'⏸'}</button><button class="btn pri smb" data-act="finish">Finalizar</button></div><div class="seg wkmode" role="group" aria-label="Modo do treino">${[['simples','Simples'],['avancado','Avançado']].map(([m,l])=>`<button class="${(m==='avancado')===adv?'on':''}" data-act="wkMode" data-m="${m}" aria-pressed="${(m==='avancado')===adv}">${l}</button>`).join('')}</div></div>`;
  {const ss=p&&sessIn(p,A.sessionId),on=[p&&p.rot&&p.notes,ss&&ss.notes].filter(Boolean);if(on.length&&!nDone)h+=`<div class="rf-notes" style="margin:0 0 10px"><b>Orientações${ME.role==='master'&&!V.own?'':' do coach'}:</b> ${on.map(esc).join('<br>')}</div>`}
  A.exercises.forEach((ax,i)=>{const f=p&&exIn(p,ax.exId),e=f?f.e:Object.assign({name:ax.name,cat:ax.cat,kind:ax.kind,reps:'',rir:'',rest:'',why:''},defaultsFor(ax.kind));
    const all=exDone(ax),k=ax.kind,pl=usesLoad(e)?planFor(e,w):null,ch=chainAt(A.exercises,i),inCh=ch.len>1;
    if(k==='load'||k==='bw'||k==='time'){h+=adv?wkAdvCard(ax,e,i,f,p,w,ch,inCh,fch):wkSimple(ax,e,i,f,p,w,ch,inCh);return}
    const open=true;
    const sub=k==='cardio'?itemTarget(e,p,w).filter(Boolean).join(' · '):k==='wod'?itemTarget(e,p,w)[0]:`${ax.sets.filter(isValid).length} séries de ${esc(String(e.reps||'').replace('-',' a ').replace('–',' a '))}${k==='time'?' s':''}${restTxt(e)?' · descanso '+esc(restTxt(e)):''}${ax.sets.some(x=>!isValid(x))?' · '+ax.sets.filter(x=>!isValid(x)).map(x=>ST_INFO[x.t].lb).join('/').replace(/P\/P/,'P×2'):''}`;
    if(!open){const doneTxt=k==='cardio'||k==='wod'?'Feito':`Feito · ${doneSets(ax).length} série${doneSets(ax).length===1?'':'s'}${topKg(ax)!=null?' · '+fkg(topKg(ax))+' kg':''}`;
      h+=`<button class="card exc ${all?'exdone':''}" data-act="wkFocus" data-i="${i}">${thumbHTML(e,52)||`<span class="thumb ph" style="width:52px;height:52px">${KIND_ICON[k]||'🏋️'}</span>`}<span class="t"><b>${i+1}. ${esc(ax.name)}</b><span class="${all?'ok':'mu'} sm">${all?doneTxt:(inCh?'🔗 '+chainName(ch.len)+' · ':'')+sub}</span></span>${all?'<span class="ok b" aria-hidden="true">✓</span>':(i===fch.end+1?'<span class="mu xs">próximo</span>':'<span class="mu">›</span>')}</button>`;return}
    const lp=lastPerf(ax.exId,A.id);const k2=midiaKey(e),foto=k2&&fotoDe(k2,0);
    const right=k==='cardio'||k==='wod'||(k==='time'&&pl==null)?'':`<div class="kg">${k==='bw'?'Lastro':'Carga'}<b>${pl!=null?fkg(pl)+' kg':(k==='bw'?'corpo':'—')}</b></div>`;
    const link=f?`data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}"`:'';
    h+=`<div class="card ex exon ${all?'exdone':''} ${inCh?'bs'+(ch.pos<ch.len?' bsn':'')+(ch.pos>1?' bsp':''):''}" id="ex${i}">${inCh?`<div class="bst">🔗 ${chainName(ch.len)} ${ch.pos}/${ch.len}${ch.pos<ch.len?' · sem descanso, siga para o próximo':' · descanse depois desta série'}</div>`:''}
      <div class="exh2">${foto?`<button class="dthumb" data-act="exPrev" data-k="${esc(k2)}" data-nm="${esc(ax.name)}" aria-label="Ver como fazer: ${esc(ax.name)}"><img src="${foto}" alt="" loading="lazy"><span class="play" aria-hidden="true">▶</span></button>`:''}<div class="t"><b class="nm">${i+1}. ${esc(ax.name)}</b><span class="mu sm">${sub}</span>${f?`<button class="lnk" ${link}>Como fazer ›</button>`:''}</div>${right}</div>
      ${lp?`<div class="last">Última vez (${dshort(lp.log.date)}): ${esc(exSummary(lp.ex))}</div>`:''}
      ${metOn(S.lib)&&e.met&&METODOS[e.met]?`<div class="met" data-act="go" data-v="metodos"><b>⚡ ${esc(METODOS[e.met].nm)}</b> <span class="mu xs">${esc(METODOS[e.met].al)}</span><div class="sm">${esc(METODOS[e.met].ex)}</div></div>`:''}${e.why?`<div class="why">${esc(e.why)}</div>`:''}${k==='load'&&p&&f&&planEmpty(e)?`<div class="mu xs" style="margin:4px 0 2px">Sem carga no plano: a carga que você usar hoje vira a base do plano ao finalizar.</div>`:''}`;
    const sg=p&&suggest(ax,p,w);
    if(sg)h+=`<div class="sug ${sg.type}">${sg.msg}${sg.act?(ax.applied?`<div class="ok b" style="margin-top:6px">✓ Plano ajustado</div>`:`<button class="btn smb block" data-act="applySug" data-i="${i}">${esc(sg.act.label)}</button>`):''}</div>`;
    if(k==='load'||k==='bw'||k==='time')h+=setsGrid(ax,e,i,k);
    else if(k==='cardio'){const c=ax.cardio,t=e.cardio||{};
      h+=`<div class="cf"><label>Minutos<input data-wc="min" data-i="${i}" inputmode="decimal" value="${c.min??''}" placeholder="${t.min??''}"></label><label>Distância (km)<input data-wc="km" data-i="${i}" inputmode="decimal" value="${c.km??''}" placeholder="${t.km??''}"></label>
        <label>Zona / FC média<input data-wc="zone" data-i="${i}" value="${esc(c.zone??'')}" placeholder="${esc(t.zone||'ex: Zona 2 / 135 bpm')}"></label><label>Calorias<input data-wc="kcal" data-i="${i}" inputmode="numeric" value="${c.kcal??''}" placeholder="opcional"></label></div>
        <div class="row sm" style="margin-top:8px"><span class="mu sp">Ritmo: <b id="pace${i}">${pace(c.min,c.km)}</b></span><button class="btn smb ${ax.done?'':'pri'}" data-act="xDone" data-i="${i}">${ax.done?'✓ Concluído':'Concluir'}</button></div>`}
    else if(k==='wod'){const x=ax.wod,t=e.wod||{};const F=t.format||'AMRAP';
      h+=`${t.desc?`<div class="wod">${esc(t.desc)}</div>`:''}<div class="cf">${
        F==='AMRAP'?`<label>Rounds<input data-ww="rounds" data-i="${i}" inputmode="numeric" value="${x.rounds??''}"></label><label>+ Reps<input data-ww="reps" data-i="${i}" inputmode="numeric" value="${x.reps??''}"></label>`:
        F==='ForTime'?`<label>Tempo (mm:ss)<input data-ww="time" data-i="${i}" value="${x.time!=null?mmss(x.time):''}" placeholder="ex: 6:42"></label><label>Estourou o cap?<select data-ww="capped" data-i="${i}"><option value="0" ${x.capped?'':'selected'}>Não</option><option value="1" ${x.capped?'selected':''}>Sim</option></select></label>${x.capped?`<label>Reps feitas<input data-ww="reps" data-i="${i}" inputmode="numeric" value="${x.reps??''}"></label>`:''}`:
        F==='EMOM'?`<label>Rounds concluídos<input data-ww="rounds" data-i="${i}" inputmode="numeric" value="${x.rounds??''}" placeholder="${t.cap||''}"></label>`:
        `<label>Carga (kg)<input data-ww="kg" data-i="${i}" inputmode="decimal" value="${x.kg??''}"></label>`}
        <label>Versão<select data-ww="rx" data-i="${i}"><option value="1" ${x.rx!==false?'selected':''}>Rx</option><option value="0" ${x.rx===false?'selected':''}>Adaptado</option></select></label></div>
        <div class="row" style="margin-top:8px">${t.cap&&F!=='MaxLoad'?`<button class="btn smb" data-act="wodTimer" data-i="${i}">▶ Cronômetro ${t.cap} min</button>`:''}<span class="sp"></span><button class="btn smb ${ax.done?'':'pri'}" data-act="xDone" data-i="${i}">${ax.done?'✓ Concluído':'Concluir'}</button></div>`}
    if(k==='load'&&ax.sets.some(x=>!isValid(x)))h+=`<div class="mu xs" style="margin-top:6px">${[...new Set(ax.sets.filter(x=>!isValid(x)).map(x=>x.t))].map(t=>`<b>${ST_INFO[t].lb}</b> ${ST_INFO[t].nm.toLowerCase()}`).join(' · ')} · só as séries numeradas contam para volume e 1RM.</div>`;
    if(k!=='cardio'&&k!=='wod')h+=`<div class="row" style="margin-top:8px"><button class="btn ghost smb sp" data-act="addSet" data-i="${i}">+ Série</button>${ax.sets.filter(isValid).length>1?`<button class="btn ghost smb sp" data-act="rmSet" data-i="${i}" style="color:var(--mu)">− Série</button>`:''}</div>`;
    h+=`</div>`});
  h+=`<label class="f"><span>Observações do treino</span><textarea id="wnote" rows="2" data-wnote="1">${esc(A.note||'')}</textarea></label>
    <button class="btn pri block" data-act="finish">Finalizar treino</button><div style="height:10px"></div><button class="btn block" data-act="discard" style="color:var(--bad)">Descartar treino</button>`;
  return h}
function startWorkout(id,opt){const A=buildActive(id);if(!A)return;{const p=myActive();if(isSem(p)){A.day=SEMDAY!=null?SEMDAY:semDayOf(p,id)}SEMDAY=null}if(opt&&opt.min)shortenActive(A,opt.min,opt.mode);WKD.clear();S.active=A;
  save();V.tab='hoje';V.stack=[];render();scrollTo(0,0);wake()}
function buildActive(id){const p=myActive();const s=sessIn(p,id);if(!s)return null;const w=clampW(progOf(p).week,p);
  return{id:'L'+Date.now(),planId:p.id,planName:p.name,round:progOf(p).round||1,sessionId:id,name:s.name,date:iso(new Date()),week:w,startedAt:Date.now(),note:'',
    exercises:s.exercises.map((e,ei)=>{const lp=lastPerf(e.id);const ax={exId:e.id,cat:e.cat||null,name:e.name,kind:e.kind||'load',sets:[],open:false,done:false,link:!!e.link&&ei<s.exercises.length-1};
      if(ax.kind==='cardio')ax.cardio={min:null,km:null,zone:null,kcal:null};
      else if(ax.kind==='wod')ax.wod={format:(e.wod||{}).format||'AMRAP',rounds:null,reps:null,time:null,capped:false,kg:null,rx:true};
      else{const pl=planFor(e,w);const kg=pl??(lp?topKg(lp.ex):null);ax.sets=Array.from({length:setsFor(e,p,w)},()=>({kg:ax.kind==='bw'?(pl??null):kg,reps:null,rir:null,sec:null,done:false}));
        if(ax.kind==='load'&&(prepOn(S.lib)||metOn(S.lib))){const ts=prepOn(S.lib)?typedSets(e,s,kg):{pre:[],post:[]};const dr=metOn(S.lib)&&e.met==='drop'?dropSets(kg):[];ax.sets=ts.pre.concat(ax.sets,dr,ts.post)}}
      return ax})}}
/* ---------- TREINO CURTO (Tel Morais): versão enxuta só desta sessão ---------- */
function curtoOn(lib){lib=lib||LIB();return!!(lib&&lib.opts&&lib.opts.curto)}
const SH_REST=.7;
const SH_MULTI=/supino|agacha|leg press|terra|remada|puxada|barra fixa|desenvolvimento|afundo|avan[çc]o|stiff|hack|b[úu]lgaro|paralela|mergulho|levantamento|hip thrust|eleva[çc][ãa]o p[ée]lvica|flex[ãa]o|press|thruster|clean|snatch/i;
function exPrio(ax){if(ax.kind==='cardio'||ax.kind==='wod')return 0;const n=ax.name||'';let v=SH_MULTI.test(n)?3:1;if(/m[áa]quina|smith|cabo|polia|crossover|cadeira|mesa|pec deck|graviton/i.test(n))v+=.5;if(ax.cat==='Core')v=.5;return v}
function axRest(A,ax){const f=exIn(myActive(),ax.exId);return f&&f.e.restSec?f.e.restSec:90}
function estAx(A,ax,rf){const f=exIn(myActive(),ax.exId),e=f?f.e:{};if(ax.kind==='cardio')return((ax.cardio&&ax.cardio.min)||(e.cardio&&e.cardio.min)||15)*60;if(ax.kind==='wod')return((e.wod&&e.wod.cap)||12)*60+120;
  const r=axRest(A,ax)*rf;let t=60;ax.sets.forEach(x=>{t+=x.t==='a'||x.t==='p'?40+Math.min(60,r):x.t==='d'?35:45+r});return t}
function estA(A,rf){return Math.round(A.exercises.reduce((a,ax)=>a+estAx(A,ax,rf==null?1:rf),0)/60)}
function shortenActive(A,min,mode){const lim=min*60;A.short={min,mode,orig:A.exercises.length,rf:SH_REST};
  if(estA(A,1)<=min){A.short.rf=1;A.short.est=estA(A,1);A.short.fits=true;return A}
  // aproximação enxuta: sem aquecimento separado, só a preparatória mais pesada
  A.exercises.forEach(ax=>{if(!ax.sets.length)return;const ps=ax.sets.filter(x=>x.t==='p');ax.sets=ax.sets.filter(x=>x.t!=='a'&&(x.t!=='p'||x===ps[ps.length-1]))});
  const tot=()=>A.exercises.reduce((a,ax)=>a+estAx(A,ax,SH_REST),0);
  if(mode==='ex'){A.short.removed=[];
    while(tot()>lim&&A.exercises.length>2){let k=-1,b=1e9;A.exercises.forEach((ax,i)=>{const v=exPrio(ax)*100-i;if(v<b){b=v;k=i}});const [rm]=A.exercises.splice(k,1);A.short.removed.push(rm.name);if(k>0&&A.exercises[k-1].link&&(!A.exercises[k]||k>=A.exercises.length))A.exercises[k-1].link=false;else if(k>0&&rm.link===false)A.exercises[k-1].link=false}
  }else{let guard=200;
    while(tot()>lim&&guard--){let k=-1,b=-1e9;A.exercises.forEach((ax,i)=>{const nv=ax.sets.filter(isValid).length;if(ax.kind==='cardio'||ax.kind==='wod'||nv<=1)return;const v=nv*10-exPrio(ax)*3+i*.01;if(v>b){b=v;k=i}});
      if(k<0){const c=A.exercises.find(ax=>ax.kind==='cardio'&&ax.cardio&&!ax._cut);if(c){c._cut=1;c.cardio.min=Math.max(10,Math.round(((estAx(A,c,1)/60))/2));continue}break}
      const ax=A.exercises[k];let li=-1;ax.sets.forEach((x,j)=>{if(isValid(x))li=j});ax.sets.splice(li,1)}}
  A.exercises.forEach(ax=>{if(ax.kind==='cardio'&&ax.cardio&&ax._cut&&!ax.cardio.min)ax.cardio.min=10;delete ax._cut});
  A.short.est=estA(A,SH_REST);A.name=A.name;return A}
function restFor(sec){const sh=S.active&&S.active.short,rf=sh?(sh.rf||SH_REST):1;return rf<1?Math.max(30,Math.round(sec*rf/5)*5):sec}
let SH=null;
function shPreview(){if(!SH)return'';const A0=buildActive(SH.id);if(!A0)return'';const full=estA(A0,1);const A=shortenActive(buildActive(SH.id),SH.min,SH.mode);
  const rm=(A.short.removed||[]);
  return`<div class="sm" style="margin:8px 0">Normal: <b>~${full} min</b> → curto: <b class="ac">~${A.short.est} min</b>${A.short.est>SH.min?` <span class="mu xs">(mínimo possível)</span>`:''}</div>${A.short.fits?'<div class="ok sm">O treino completo já cabe nesse tempo — nada muda.</div>':''}
  <ul class="exl" style="margin:0">${A.exercises.map(ax=>`<li><span>${esc(ax.name)}</span><span class="mu sm">${ax.kind==='cardio'?(ax.cardio.min||'')+' min':ax.kind==='wod'?'WOD':ax.sets.filter(isValid).length+' séries'}</span></li>`).join('')}${rm.map(n=>`<li style="opacity:.5;text-decoration:line-through"><span>${esc(n)}</span><span class="mu sm">sai</span></li>`).join('')}</ul>
  ${A.short.fits?'':'<div class="mu xs" style="margin-top:8px">Descanso reduzido para ~70%. Sem aquecimento separado: fica só a preparatória mais pesada. O plano não muda.</div>'}`}
function shRefresh(){const m=$('#modal');SH.min=+(m.querySelector('[name=shMin]:checked')||{}).value||SH.min;SH.mode=(m.querySelector('[name=shMode]:checked')||{}).value||SH.mode;$('#shPrev').innerHTML=shPreview()}
function openShort(id){SH={id,min:45,mode:'series'};const opt=(n,v,l,c)=>`<label class="av-opt ${c?'on':''}" style="display:inline-flex;gap:6px;align-items:center;padding:8px 12px;border-radius:10px;background:var(--s2);margin:0 6px 6px 0"><input type="radio" name="${n}" value="${v}" ${c?'checked':''}>${l}</label>`;
  modal('⏱ Tenho pouco tempo',`<div class="mu sm">Quanto tempo você tem?</div><div style="margin-top:6px">${[30,45,60].map(v=>opt('shMin',v,v+' min',v===45)).join('')}</div>
   <div class="mu sm" style="margin-top:8px">Como encurtar?</div><div style="margin-top:6px">${opt('shMode','series','Menos séries (todos os exercícios)',1)}${opt('shMode','ex','Menos exercícios (séries normais)',0)}</div><div id="shPrev">${shPreview()}</div>`,
   [{label:'Cancelar'},{label:'Iniciar treino curto',cls:'pri',fn:()=>{const o={min:SH.min,mode:SH.mode},id=SH.id;SH=null;if(S.active){confirmBox('Treino em andamento',`Você tem <b>${esc(S.active.name)}</b> em andamento. Descartar e iniciar outro?`,'Descartar e iniciar',()=>{S.active=null;startWorkout(id,o)},true);return}startWorkout(id,o)}}]);
  $('#modal').onchange=()=>{if(SH&&$('#shPrev'))shRefresh()}}
function onWorkoutInput(t,commitKg){const A=S.active;if(!A)return;const d=t.dataset,i=+d.i,ax=A.exercises[i];if(!ax)return;
  if(d.xkg!==undefined){const v=num(t.value);ax.sets.forEach(x=>{if(isValid(x))x.kg=v});save();return}
  if(d.wf){const j=+d.j,s=ax.sets[j];s[d.wf]=num(t.value);
    if(d.wf==='kg'&&!isValid(s))s.auto=false;
    if(commitKg&&d.wf==='kg'&&isValid(s)){const first=ax.sets.findIndex(isValid)===j;
      ax.sets.forEach((x,k)=>{if(x.done)return;let v;if(k>j&&isValid(x))v=s.kg;else if(first&&!isValid(x)&&x.auto&&x.f)v=rKg(s.kg!=null?s.kg*x.f:null);else return;x.kg=v;const el=document.querySelector(`[data-wf="kg"][data-i="${i}"][data-j="${k}"]`);if(el)el.value=v??''})}}
  else if(d.wc){ax.cardio[d.wc]=d.wc==='zone'?(t.value||null):num(t.value);const el=$('#pace'+i);if(el)el.textContent=pace(ax.cardio.min,ax.cardio.km)}
  else if(d.ww){const x=ax.wod;if(d.ww==='time')x.time=parseTime(t.value);else if(d.ww==='rx')x.rx=t.value==='1';else if(d.ww==='capped'){x.capped=t.value==='1';save();render();return}else x[d.ww]=num(t.value)}
  save()}
let AC=null,OUT=null;
function audio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();
  if(!OUT){const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=0;c.ratio.value=4;c.attack.value=0.002;c.release.value=0.1;const g=AC.createGain();g.gain.value=1.6;c.connect(g);g.connect(AC.destination);OUT=c}}catch(e){}}
function tone(f,at,dur,vol){const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;o.connect(g);g.connect(OUT);
  g.gain.setValueAtTime(0.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+0.012);g.gain.setValueAtTime(vol,at+dur-0.04);g.gain.exponentialRampToValueAtTime(0.0001,at+dur);o.start(at);o.stop(at+dur+0.03)}
function beep(kind){if(!S||!S.settings.sound)return;audio();if(!AC||!OUT)return;try{const t=AC.currentTime+0.02;
  if(kind==='warn'){tone(1046,t,0.16,0.9);tone(1046,t+0.24,0.16,0.9)}            // aviso: faltam 5 s
  else{[0,0.22,0.44].forEach(d=>tone(1568,t+d,0.16,1));tone(2093,t+0.72,0.6,1)}  // fim do descanso
  }catch(e){}}
let T=null;
function persistTimer(){if(S&&S.active){S.active.timer=T?{end:T.end,total:T.total,label:T.label,sub:T.sub,mode:T.mode,fired:T.fired,warned:T.warned}:null;save()}}
function restoreTimer(){const t=S&&S.active&&S.active.timer;if(!t||T)return;const left=(t.end-Date.now())/1000;if(left<-90)return;T=Object.assign({},t);if(left<=0)T.fired=true;if(left<=5)T.warned=true}
function startTimer(sec,label,sub,mode){T={end:Date.now()+sec*1000,total:sec,label,sub,fired:false,warned:sec<=5,mode:mode||'rest'};persistTimer();tick()}
let kT=0;function tick(){const A=S&&S.active;const el=$('#elapsed');if(el&&A){el.textContent=mmss(elapsedMs(A)/1000);const kc=$('#kcal');if(kc&&Date.now()-kT>3000){kT=Date.now();kc.textContent=kcalTxt(workoutKcal(A,null,true))||'~0 kcal'}}
  const box=$('#timer');if(!T){box.hidden=true;return}box.hidden=false;const left=(T.end-Date.now())/1000;
  if(left<=5&&left>0&&!T.warned){T.warned=true;if(S.settings.warn5!==false)beep('warn');persistTimer()}
  if(left<=0&&!T.fired){T.fired=true;beep('end');if(navigator.vibrate)navigator.vibrate([300,120,300]);persistTimer()}
  box.classList.toggle('end',left<=0);box.classList.toggle('warn5',left>0&&left<=5);$('#tt').textContent=left>0?mmss(Math.ceil(left)):'+'+mmss(-left);
  $('#tlab').textContent=T.mode==='wod'?(left>0?'WOD em andamento':'Tempo!'):(left>0?(left<=5?'Prepare-se!':'Descanso'):'Bora! Próxima série');$('#tsub').textContent=T.sub||'';
  $('#tbar').style.width=Math.max(0,Math.min(100,100*left/T.total))+'%';if(left<-90){T=null;persistTimer()}}
setInterval(tick,250);
let WL=null;async function wake(){try{if(S&&S.settings.wake&&S.active&&'wakeLock'in navigator&&!document.hidden&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}if(WL&&(!S||!S.active||!S.settings.wake)){WL.release();WL=null}}catch(e){}}
function finishWorkout(){const A=S.active;
  const ex=A.exercises.filter(exHasData).map(x=>{const o={exId:x.exId,cat:x.cat,name:x.name,kind:x.kind};
    if(x.kind==='cardio'){o.cardio=x.cardio;o.done=true;o.sets=[]}else if(x.kind==='wod'){o.wod=x.wod;o.done=true;o.sets=[]}
    else{o.sets=x.sets.filter(s=>s.done).map(s=>{const o2={kg:s.kg,reps:s.reps,rir:s.rir,sec:s.sec};if(s.t&&s.t!=='v')o2.t=s.t;if(s.simples&&s.reps==null&&s.sec==null)o2.simples=true;return o2});if(x.rir!=null)o.rir=x.rir}return o});
  const L={id:A.id,planId:A.planId,planName:A.planName,round:A.round||1,sessionId:A.sessionId,name:A.name,date:A.date,week:A.week,startedAt:A.startedAt,finishedAt:Date.now(),durationSec:Math.round(elapsedMs(A)/1000),note:A.note||'',exercises:ex};if(A.day!=null)L.day=A.day;if(A.short)L.short={min:A.short.min,mode:A.short.mode};{const fb=readFb();if(fb)L.fb=fb}
  S.logs.push(L);markLog(L.id);sortLogs();S.active=null;T=null;let msg='Treino salvo 💪';
  const p=planById(L.planId,S.lib);
  const filled=fillPlanFromLog(p,L);
  if(p&&p.id===S.lib.activeId){const pr=progOf(p),N=weeksOf(p);
    if(isSem(p)){const W=semWeek(p);if(W.days.some(o=>o.sid)&&W.days.every(o=>o.st==='rest'||o.st==='done'))msg='Semana completa! 🎉 Todos os treinos da semana feitos'}
    else if(pr.week<=N&&p.sessions.every(s=>doneThisWeek(p).has(s.id))){pr.week++;
      if(pr.week>N){if(p.repeat){pr.week=1;pr.round=(pr.round||1)+1;msg=`Bloco concluído! 🎉 ${p.name} recomeça na semana 1`}else msg=`Semana ${N} concluída — plano completo! 🎉`}
      else msg=`Semana ${pr.week-1} concluída! 🎉 Agora: semana ${pr.week} · ${phaseAt(p,pr.week).name}`}}
  const kc=workoutKcal(L);if(kc&&kc.total)msg+=' · '+kcalTxt(kc);
  if(filled.length)msg+=` · Carga do plano definida para ${filled.length} exercício${filled.length>1?'s':''}`;
  commit();wake();V.stack=[];render();scrollTo(0,0);toast(msg)}

/* ---------- PLANOS ---------- */
function U(){return CTX.uid||''}
function ua(){return`data-uid="${U()}"`}
function whoName(){return CTX.tpl?'Modelos':CTX.uid&&MANAGE?MANAGE.name:''}
VIEWS.metodos=function(){let h=hdr('Métodos de treino','Como executar e onde aplicar',true);
  h+=Object.values(METODOS).map(m=>`<div class="card"><div class="met-h"><b>${esc(m.nm)}</b> <span class="mu xs">(${esc(m.al)})</span></div><div class="sm" style="margin-top:4px">${esc(m.ex)}</div><div class="mu xs" style="margin-top:6px">Onde aplicar: ${esc(m.ap)}</div></div>`).join('');
  return h};
VIEWS.planos=function(){const lib=LIB(),u=U(),own=!u;
  let h=u?hdr('Planos de '+esc(whoName()),'Alterações são salvas na conta dele automaticamente',true):hdr('Planos de treino','Em andamento, próximos e finalizados',!!topV(),syncBadge());
  if(u)h+=`<div class="banner">✏️ Você está editando os planos de <b>${esc(whoName())}</b>.</div>`;
  if(ME&&ME.role==='master'&&!CTX.tpl&&!lib.plans.some(p=>p.rot))h+=`<div class="card"><div class="sw"><span>Séries preparatórias e back off<div class="mu xs">${u?'Para este aluno':'Para você'}: o treino passa a incluir aquecimento (30%), preparatórias (55% e 75%) e, se marcado no exercício, back off (60%). Por padrão entram no 1º exercício com carga de cada treino; ajuste em cada exercício.</div></span><input type="checkbox" data-libopt="prep" ${prepOn(lib)?'checked':''}></div><div class="sw" style="margin-top:10px"><span>Métodos de treino<div class="mu xs">Libera drop set, rest-pause, cluster, super slow e os demais métodos para escolher em cada exercício. <span data-act="go" data-v="metodos" class="ac b" style="cursor:pointer">Ver métodos ›</span></div></span><input type="checkbox" data-libopt="met" ${metOn(lib)?'checked':''}></div><div class="sw" style="margin-top:10px"><span>Modo treino curto<div class="mu xs">Mostra "Tenho pouco tempo" na tela Hoje: o aluno escolhe 30, 45 ou 60 min e se prefere menos séries ou menos exercícios. Vale só para aquela sessão.</div></span><input type="checkbox" data-libopt="curto" ${curtoOn(lib)?'checked':''}></div></div>`;
  const act=planById(lib.activeId,lib);
  h+=`<h3>Em andamento</h3>`;
  if(act){const N=weeksOf(act);const w=own?progOf(act).week:0;
    h+=`<div class="card hero tap" data-act="go" data-v="${ME&&ME.role==='master'?'rotina':'plan'}" data-id="${act.id}" ${ua()}><div class="row"><div class="sp"><h2>${esc(act.name)}</h2><div class="mu sm">${N} semanas · ${act.sessions.length} treinos/semana${act.repeat?' · repete':''}${own?` · semana ${Math.min(w,N)}${w>N?' (concluído)':''}`:''}</div></div>${own&&w<=N?phPill(act,w):''}</div>${weekbar(act,own?w:0)}</div>`}
  else h+=`<div class="card mu sm">Nenhum plano em andamento.</div>`;
  const others=lib.plans.filter(p=>p!==act),isDone=p=>own&&S.prog[p.id]&&S.prog[p.id].week>weeksOf(p);
  const row=p=>{const pr=own&&S.prog[p.id];return`<div class="li tap" data-act="go" data-v="${ME&&ME.role==='master'?'rotina':'plan'}" data-id="${p.id}" ${ua()}><span class="kd">📋</span><div class="t"><b>${esc(p.name)}</b><span class="mu sm">${weeksOf(p)} semanas · ${p.sessions.length} treinos${pr&&pr.week>weeksOf(p)?' · concluído':pr&&pr.week>1?' · parado na semana '+pr.week:''}</span></div><span class="mu">›</span></div>`};
  const nxt=others.filter(p=>!isDone(p)),fin=others.filter(isDone);
  h+=`<h3>Próximos</h3>${nxt.length?`<div class="card" style="padding:4px 14px">${nxt.map(row).join('')}</div>`:'<div class="card mu sm">Nenhum plano aguardando. Crie um novo para deixar na fila.</div>'}`;
  if(fin.length)h+=`<h3>Finalizados</h3><div class="card" style="padding:4px 14px">${fin.map(row).join('')}</div>`;
  h+=ME&&ME.role==='master'?`<div style="height:12px"></div><button class="btn pri block" data-act="rotNova" data-id="${U()}">+ Nova rotina</button>`:`<div style="height:12px"></div><button class="btn pri block" data-act="go" data-v="montar" ${ua()}>Montar em 3 perguntas</button>`;
  if(own&&ME&&ME.role!=='master')h+=S.req&&!S.req.done?`<div class="card" style="margin-top:12px"><div class="sm">📝 <b>Pedido de plano novo enviado</b> em ${new Date(S.req.at).toLocaleDateString(LOC())}.${S.req.msg?`<div class="mu xs" style="margin-top:4px">"${esc(S.req.msg)}"</div>`:''}</div><div class="row" style="gap:8px;margin-top:10px">${reqWa()?`<button class="btn smb sp" data-act="openWa" data-u="${esc(reqWa(S.req.msg))}">💬 Lembrar no WhatsApp</button>`:''}<button class="btn smb sp" data-act="reqCancel">Cancelar pedido</button></div></div>`:`<div style="height:8px"></div><button class="btn block" data-act="reqPlan">📝 Pedir plano novo ao coach</button>`;
  return h};
function modeHTML(p){const sem=isSem(p);let h=`<h3>Como o treino se organiza</h3><div class="seg">${[['semana','Por dia da semana'],['ciclo','Por ciclo (A, B, C…)']].map(([k,l])=>`<button class="${(sem?'semana':'ciclo')===k?'on':''}" data-act="planMode" data-m="${k}" data-pid="${p.id}" ${ua()}>${l}</button>`).join('')}</div>
  <p class="mu xs" style="margin:6px 2px 0">${sem?'Cada dia da semana tem seu treino. A semana do plano segue o calendário.':'Para alunos avançados: os treinos seguem em sequência e a semana avança quando todos forem feitos, em qualquer dia.'}</p>`;
  if(!sem)return h;const g=gradeOf(p);
  h+=`<h3>Semana do aluno</h3><p class="mu sm" style="margin:-4px 0 0">A mesma grade vale para todas as semanas. A letra (A, B, C…) segue a ordem dos dias. Treino atrasado pode ser feito ou pulado até domingo; depois fica como perdido.</p><div class="card" style="padding:4px 14px">${g.map((sid,d)=>{const s=sid&&sessIn(p,sid);
    return`<div class="li"><span class="pill" style="min-width:44px;text-align:center">${DSEM[d]}</span><div class="t">${sel('',[['','Descanso']].concat(p.sessions.map((x,i)=>[x.id,LETRA(i)+' · '+x.name])).concat([['+new','＋ Novo treino'],['+copy','⧉ Copiar de outro dia']]),sid||'',`data-grd="${d}" data-pid="${p.id}" ${ua()} aria-label="Treino de ${DSEML[d]}"`)}</div>${s?`<button class="ib" data-act="go" data-v="session" data-id="${s.id}" data-pid="${p.id}" ${ua()} aria-label="Ver treino de ${DSEML[d]}">›</button>`:''}</div>`}).join('')}</div>`;
  const sem0=p.sessions.filter(x=>!g.includes(x.id));if(sem0.length)h+=`<p class="mu xs" style="margin:-4px 2px 8px">Sem dia na semana: ${sem0.map(x=>esc(x.name)).join(', ')}.</p>`;
  return h}
function grdCopy(p,d){const g=gradeOf(p),src=g.map((sid,k)=>[k,sid]).filter(([k,sid])=>sid&&k!==d);if(!src.length){toast('Nenhum outro dia tem treino ainda');render();return}
  modal('Copiar para '+DSEML[d],`<p class="sm mu" style="margin-top:0">Cria uma cópia separada: dá para mudar a de ${DSEML[d]} sem alterar a original.</p><div class="card" style="padding:4px 14px">${src.map(([k,sid])=>`<div class="li tap" data-act="grdCopyGo" data-from="${k}" data-to="${d}" data-pid="${p.id}" ${ua()}><span class="pill" style="min-width:44px;text-align:center">${DSEM[k]}</span><div class="t"><b>${esc(sessIn(p,sid).name)}</b></div><span class="mu">›</span></div>`).join('')}</div>`,[{label:'Cancelar',fn:render}])}
VIEWS.plan=function({id}){const p=planById(id);if(!p)return hdr('Plano','',true)+'<div class="empty">Não encontrado</div>';
  const lib=LIB(),own=!U(),isAct=lib.activeId===p.id,N=weeksOf(p),w=own?progOf(p).week:0;
  let h=hdr(p.name,p.tpl?`Modelo · ${tplLabel(p)}`:`${N} semanas · ${p.sessions.length} treinos/semana${isAct?' · <b class="ok">ativo</b>':''}`,true,saveBtn());
  const isTpl=!!CTX.tpl;if(isTpl)h+=`<div class="banner">🧩 <b>Modelo pronto.</b> As mudanças valem para os próximos planos criados a partir dele; planos já criados não mudam.${p.tpl&&p.tpl.custom?' <button class="btn ghost smb" data-act="tplReset" data-pid="'+p.id+'">Restaurar original</button>':''}</div>`;
  if(!isTpl)h+=`<div class="row wrap" style="margin-bottom:6px">${isAct?'':`<button class="btn pri smb" data-act="activatePlan" data-pid="${p.id}" ${ua()}>Tornar ativo</button>`}<button class="btn smb" data-act="dupPlan" data-pid="${p.id}" ${ua()}>Duplicar</button>${isPresc(p)?'<span class="pill" title="Só o seu treinador pode excluir">Prescrito pelo coach</span>':`<button class="btn smb" data-act="delPlan" data-pid="${p.id}" ${ua()} style="color:var(--bad)">Excluir</button>`}</div>`;
  h+=`<div class="card"><label class="f" style="margin-top:0"><span>Nome do plano</span><input data-plf="name" data-pid="${p.id}" value="${esc(p.name)}"></label>
    ${p.tpl?'':`<div class="sw"><span>Repetir automaticamente ao terminar<div class="mu xs">Bom para planos de manutenção contínua</div></span><input type="checkbox" data-plf="repeat" data-pid="${p.id}" ${p.repeat?'checked':''}></div>`}</div>`;
  if(!isTpl)h+=modeHTML(p);
  h+=isSem(p)&&!isTpl?`<h3>Treinos do plano</h3><p class="mu sm" style="margin:-4px 0 0">Os treinos que entram na semana acima. Toque para ver ou editar.</p>`:`<h3>Treinos da semana (sequência)</h3><p class="mu sm" style="margin:-4px 0 0">A semana avança quando todos forem feitos. Para treinar 3×/semana, deixe 3 treinos.</p>`;
  h+=`<div class="card" style="padding:4px 14px">${p.sessions.length?'':'<div class="li mu sm">Nenhum treino ainda.</div>'}${p.sessions.map((s,i,a)=>`<div class="li"><span class="pill" style="min-width:30px;text-align:center">${i+1}</span><div class="t tap" data-act="go" data-v="session" data-id="${s.id}" data-pid="${p.id}" ${ua()}><b>${esc(s.name)}</b><span class="mu sm">${esc(s.groups||'')}${s.groups?' · ':''}${s.exercises.length} exerc.</span></div>${isSem(p)&&!CTX.tpl?'':`<button class="ib" data-act="moveSess" data-pid="${p.id}" data-i="${i}" data-d="-1" ${i?'':'disabled style="opacity:.3"'}>↑</button><button class="ib" data-act="moveSess" data-pid="${p.id}" data-i="${i}" data-d="1" ${i<a.length-1?'':'disabled style="opacity:.3"'}>↓</button>`}</div>`).join('')}</div>
    <button class="btn block" data-act="addSess" data-pid="${p.id}" ${ua()}>+ Adicionar treino</button>`;
  if(isTpl)return h;if(!ADV())h+=`<details style="margin-top:14px"><summary>⚙️ Opções avançadas: fases e progressão de cargas</summary>`;let k=0;h+=`<h3>Periodização — ${N} semanas</h3><div class="card" style="padding:8px 10px"><table><tr><th>Sem</th><th>Fase</th><th>RIR</th><th>Séries</th></tr>${p.phases.map(ph=>Array.from({length:ph.weeks},()=>{k++;return`<tr class="pc-${esc(ph.color)} ${k===w?'cur':''}"><td><b>${k}</b></td><td><span class="ph-dot"></span>${esc(ph.name)}${weekFocus(p,k)?`<div class="mu xs">${esc(weekFocus(p,k))}</div>`:''}</td><td>${esc(ph.rir||'—')}</td><td>${Math.round((+ph.vol||1)*100)}%</td></tr>`}).join('')).join('')}</table>
    <div style="height:8px"></div><button class="btn block" data-act="go" data-v="phases" data-id="${p.id}" ${ua()}>Editar periodização</button></div>`;
  h+=`<h3>Progressão de cargas</h3><div class="card"><p class="sm mu" style="margin-top:0">O gerador recalcula as cargas de todas as semanas a partir da <b>carga-base</b> de cada exercício, seguindo as regras de cada fase.</p><button class="btn block" data-act="genAll" data-pid="${p.id}" ${ua()}>Regerar progressão de todos</button>
    ${own&&isAct?`<div style="height:8px"></div><button class="btn block" data-act="repeatPlan">Novo ciclo com cargas atualizadas</button>`:''}</div>`;
  if(!ADV())h+=`</details>`;if(p.tips&&p.tips.length)h+=`<details><summary>⚠️ Erros a evitar</summary>${p.tips.map(t=>`<p><b>${esc(t[0])}</b><br>${esc(t[1])}</p>`).join('')}</details>`;
  if(p.nutrition&&p.nutrition.length)h+=`<details><summary>🍽️ Nutrição & suplementação</summary>${p.nutrition.map(t=>`<p><b>${esc(t[0])}</b><br>${esc(t[1])}</p>`).join('')}</details>`;
  return h};
VIEWS.phases=function({id}){const p=planById(id);if(!p)return hdr('Periodização','',true);const N=weeksOf(p);
  let h=hdr('Periodização',`${esc(p.name)} · <b>${N} semanas</b>`,true,saveBtn());
  h+=`<div class="card"><div class="row"><select id="tplSel" class="sp">${Object.entries(PERIOD_TEMPLATES).map(([k,t])=>`<option value="${k}">${esc(t.name)}</option>`).join('')}</select><button class="btn smb" data-act="applyTpl" data-pid="${p.id}" ${ua()}>Aplicar</button></div><p class="mu xs" style="margin:6px 0 0">Aplicar um modelo substitui as fases abaixo (os treinos e exercícios continuam).</p></div>`;
  p.phases.forEach((ph,i)=>{const a=`data-pid="${p.id}" data-k="${i}"`;
    h+=`<div class="card phase pc-${esc(ph.color)}"><div class="row"><b class="sp">Fase ${i+1}</b><button class="ib" data-act="movePh" ${a} data-d="-1" ${i?'':'disabled style="opacity:.3"'}>↑</button><button class="ib" data-act="movePh" ${a} data-d="1" ${i<p.phases.length-1?'':'disabled style="opacity:.3"'}>↓</button><button class="ib" data-act="delPh" ${a} style="color:var(--bad)">✕</button></div>
      <div class="grid2"><label class="f"><span>Nome</span><input data-phf="name" ${a} value="${esc(ph.name)}"></label><label class="f"><span>Semanas</span><input data-phf="weeks" ${a} inputmode="numeric" value="${ph.weeks}"></label></div>
      <label class="f"><span>Carga</span>${sel('',Object.entries(MODES),ph.mode,`data-phf="mode" ${a}`)}</label>
      <div class="grid3">${ph.mode==='hold'?'':`<label class="f"><span>${ph.mode==='inc'?'Incrementos/sem':ph.mode==='pct'?'% por semana':'% do pico'}</span><input data-phf="step" ${a} inputmode="decimal" value="${ph.step}"></label>`}${ph.mode==='inc'||ph.mode==='pct'?`<label class="f"><span>Sem. sem subir</span><input data-phf="hold" ${a} inputmode="numeric" value="${ph.hold||0}"></label>`:''}<label class="f"><span>Volume</span>${sel('',[[1,'100%'],[0.9,'90%'],[0.85,'85%'],[0.8,'80%'],[0.75,'75%'],[0.6,'60%'],[0.5,'50%'],[1.25,'125%']],ph.vol,`data-phf="vol" ${a}`)}</label></div>
      <div class="grid2"><label class="f"><span>RIR alvo</span><input data-phf="rir" ${a} value="${esc(ph.rir||'')}"></label><label class="f"><span>Cor</span>${sel('',PHASE_COLORS,pcc(ph.color),`data-phf="color" ${a}`)}</label></div>
      <label class="f"><span>Foco / objetivo</span><input data-phf="focus" ${a} value="${esc(ph.focus||'')}"></label></div>`});
  h+=`<button class="btn block" data-act="addPh" data-pid="${p.id}" ${ua()}>+ Adicionar fase</button><div style="height:8px"></div><button class="btn pri block" data-act="genAll" data-pid="${p.id}" ${ua()}>Regerar cargas com esta periodização</button>`;
  return h};
const LETRA=i=>String.fromCharCode(65+i);
function chainLabel(n){return n===2?'Em dupla, sem descanso entre os dois':n===3?'Em trio, sem descanso entre eles':`Em sequência de ${n}, sem descanso entre eles`}
function exTargetTxt(e,p,w){const[x,y]=itemTarget(e,p,w);const yy=String(y||'').replace(/<[^>]+>/g,'').trim();return String(x||'').replace(/(\d)\s*×\s*/,'$1 × ').replace(/(\d)\s*[-–]\s*(\d)/g,'$1 a $2')+(yy&&yy!=='livre'?' · '+(yy==='PC'?'peso do corpo':yy):'')}
VIEWS.session=function({id,pid}){const p=planById(pid),s=sessIn(p,id);if(!s)return hdr('Treino','',true)+'<div class="empty">Não encontrado</div>';
  const own=!U(),lib=LIB(),isAct=own&&lib.activeId===p.id,w=own?clampW(progOf(p).week,p):1,N=weeksOf(p),idx=p.sessions.indexOf(s);
  const nx=isAct&&nextSession(p),isNext=nx&&nx.id===s.id,done=isAct&&doneThisWeek(p).has(s.id);
  let h=hdr(s.name,`Treino ${LETRA(idx)}${isNext?' · <b class="ac">próximo</b>':done?' · <span class="ok">feito esta semana ✓</span>':''}`,true,`<button class="btn smb" data-act="go" data-v="sessedit" data-id="${s.id}" data-pid="${p.id}" ${ua()}>Editar</button>`);
  h+=`<div class="stat3"><div><span>Exercícios</span><b>${s.exercises.length}</b></div><div><span>Duração</span><b>${esc(s.duration||'—')}</b></div><div><span>Semana</span><b>${own?Math.min(w,N)+' de '+N:N}</b></div></div>`;
  if(!isPresc(p)||U())h+=sessDayHTML(p,s);
  if(isAct&&s.exercises.length)h+=`<button class="btn pri block big" data-act="start" data-id="${s.id}" style="margin-top:12px">▶ ${S.active&&S.active.sessionId===s.id?'Continuar treino':'Começar treino'}</button>`;
  if(!s.exercises.length)h+=`<div class="card hero" style="margin-top:12px"><h2>Treino vazio</h2><p class="mu sm">Toque em Editar para adicionar exercícios.</p><button class="btn pri block" data-act="go" data-v="sessedit" data-id="${s.id}" data-pid="${p.id}" ${ua()}>Editar treino</button></div>`;
  else{h+=`<div class="card list">`;let i=0;const X=s.exercises;
    while(i<X.length){const ch=chainAt(X,i);
      const row=(e,small)=>{const k=midiaKey(e),u=k&&fotoDe(k,0);return`<button class="li2" data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}" ${ua()}>${u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:${small?44:52}px;height:${small?44:52}px">`:`<span class="thumb ph" style="width:${small?44:52}px;height:${small?44:52}px">${KIND_ICON[e.kind]||'🏋️'}</span>`}<span class="t"><b>${esc(e.name)}</b><span class="mu sm">${exTargetTxt(e,p,w)}</span></span><span class="mu">›</span></button>`};
      if(ch.len>1){h+=`<div class="grp"><div class="gl">${chainLabel(ch.len)}</div>${X.slice(ch.start,ch.end+1).map(e=>row(e,true)).join('')}</div>`;i=ch.end+1}
      else{h+=row(X[i]);i++}}
    h+=`</div>`}
  if(s.cardio)h+=`<p class="mu sm">Cardio do dia: ${esc(s.cardio)}</p>`;
  if(s.notes)h+=`<p class="mu sm">Notas: ${esc(s.notes)}</p>`;
  return h};
const SE={open:''};
const REST_OPTS=[[30,'30 s'],[45,'45 s'],[60,'1min'],[75,'1min15'],[90,'1min30'],[120,'2min'],[150,'2min30'],[180,'3min'],[240,'4min']];
VIEWS.sessedit=function({id,pid}){const p=planById(pid),s=sessIn(p,id);if(!s)return hdr('Treino','',true)+'<div class="empty">Não encontrado</div>';
  const a=`data-sid="${s.id}" data-pid="${p.id}"`,w=U()?1:clampW(progOf(p).week,p),X=s.exercises;
  let h=hdr('Editar '+(s.name||'treino'),'Salva automaticamente',true,`<span class="row" style="gap:6px">${saveBtn()}<button class="btn pri smb" data-act="back">Concluir</button></span>`);
  h+=`<label class="f" style="margin-top:0"><span>Nome do treino</span><input data-pf="name" ${a} value="${esc(s.name)}"></label>`;
  h+=sessDayHTML(p,s,true);
  if(X.length)h+=`<p class="mu sm" style="margin:10px 2px 4px">Segure o ☰ e arraste para mudar a ordem. Toque na foto para ver o exercício e no nome para ajustar.</p>`;
  h+=`<div class="card list" id="selist" ${a}>${X.length?'':'<div class="li mu sm">Nenhum exercício ainda.</div>'}`;
  X.forEach((e,i)=>{const ch=chainAt(X,i),open=SE.open===e.id,k=midiaKey(e),u=k&&fotoDe(k,0),ea=`data-eid="${e.id}" data-pid="${p.id}"`;
    if(i){const lk=X[i-1].link;h+=lk?`<div class="lk on">${chainLabel(chainAt(X,i-1).len).split(',')[0]} · <button class="lnkm" data-act="linkEx" ${a} data-i="${i-1}">separar</button></div>`:`<div class="lk"><button class="lnkm" data-act="linkEx" ${a} data-i="${i-1}">+ combinar exercício</button></div>`}
    h+=`<div class="eitem ${open?'open':''} ${ch.len>1?'inch':''}" data-i="${i}"><div class="erow"><span class="drag" data-drag="${i}" role="button" aria-label="Arrastar ${esc(e.name)} para mudar a ordem" title="Arraste para mudar a ordem">☰</span>${pvBtn(k,e.name,u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:44px;height:44px">`:`<span class="thumb ph" style="width:44px;height:44px">${KIND_ICON[e.kind]||'🏋️'}</span>`)}<button class="li2" data-act="seOpen" data-eid="${e.id}" data-pid="${p.id}"><span class="t"><b>${esc(e.name)}</b><span class="mu sm">${exTargetTxt(e,p,w)}</span></span><span class="mu">${open?'▴':'▾'}</span></button></div>`;
    if(open){
      if(e.kind==='load'||e.kind==='bw'||e.kind==='time'){const rs=+e.restSec||90;const opts=REST_OPTS.some(o=>o[0]===rs)?REST_OPTS:REST_OPTS.concat([[rs,restTxt({restSec:rs})]]);
        h+=`<div class="grid3"><div class="f"><span>Séries</span><div class="step"><button class="ib" data-act="seSets" ${ea} data-d="-1" aria-label="Menos séries">−</button><b>${e.sets||1}</b><button class="ib" data-act="seSets" ${ea} data-d="1" aria-label="Mais séries">+</button></div></div><label class="f"><span>${e.kind==='time'?'Segundos':'Repetições'}</span><input data-ef="reps" ${ea} value="${esc(e.reps||'')}" placeholder="ex: 8-12"></label><label class="f"><span>Descanso</span>${sel('',opts,rs,`data-ef="restSec" ${ea}`)}</label></div>`;
        if(usesLoad(e))h+=`<label class="f"><span>Carga inicial (kg${e.kind==='bw'?' de lastro':''})</span><input data-pl="-1" ${ea} inputmode="decimal" value="${e.base??''}" placeholder="opcional"></label>`}
      else h+=`<p class="mu sm">${e.kind==='cardio'?'Cardio':'WOD'}: ajuste os detalhes em Opções avançadas.</p>`;
      h+=`<div class="row wrap" style="margin-top:8px"><button class="btn smb sp" data-act="go" data-v="picker" data-pid="${p.id}" data-sid="${s.id}" data-eid="${e.id}" data-mode="swap" ${ua()}>Trocar exercício</button><button class="btn smb sp" data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}" ${ua()}>Ver como fazer</button></div>
        <div class="row wrap" style="margin-top:6px"><button class="btn smb sp" data-act="go" data-v="exedit" data-id="${e.id}" data-pid="${p.id}" ${ua()}>Opções avançadas</button><button class="btn smb sp" data-act="delEx" ${ea} style="color:var(--bad)">Remover</button></div>`}
    h+=`</div>`});
  h+=`</div><button class="btn block addx" data-act="go" data-v="picker" data-pid="${p.id}" data-sid="${s.id}" ${ua()}>+ Adicionar exercício</button>`;
  h+=`<details class="card"><summary><b>Mais detalhes do treino</b> <span class="mu sm">grupos, duração, notas, cardio</span></summary><div class="grid2"><label class="f"><span>Grupos musculares</span><input data-pf="groups" ${a} value="${esc(s.groups||'')}"></label><label class="f"><span>Duração</span><input data-pf="duration" ${a} value="${esc(s.duration||'')}" placeholder="ex: 60 min"></label></div><label class="f"><span>Notas</span><input data-pf="notes" ${a} value="${esc(s.notes||'')}"></label><label class="f"><span>Cardio do dia (lembrete)</span><input data-pf="cardio" ${a} value="${esc(s.cardio||'')}"></label></details>`;
  h+=`<div class="row"><button class="btn sp" data-act="dupSess" ${a} ${ua()}>Duplicar treino</button><button class="btn sp" data-act="delSess" ${a} style="color:var(--bad)">Excluir treino</button></div>`;
  return h};
const MT={t:'video'};ACT.mTab=d=>{MT.t=d.t;render()};
function midiaDetail(k,m){if(!m)return'';let h='';const vu=videoOf(k);
  if(vu){h+=`<div class="seg mtabs" role="tablist"><button class="${MT.t!=='fotos'||!m.f?'on':''}" data-act="mTab" data-t="video">Vídeo</button>${m.f?`<button class="${MT.t==='fotos'?'on':''}" data-act="mTab" data-t="fotos">Fotos</button>`:''}</div>`;if(MT.t!=='fotos'||!m.f)h+=videoHTML(vu)}
  if(m.f&&(!vu||MT.t==='fotos')){const n=Math.min(m.n||1,2);h+=`<div class="mfotos">${[0,1].slice(0,n).map(i=>`<figure><img src="${fotoDe(k,i)}" alt="${i?'Posição final':'Posição inicial'}" loading="lazy"><figcaption>${n<2?'Posição':i?'2 · Fim':'1 · Início'}</figcaption></figure>`).join('')}</div>`}
  if(m.aprox&&(!vu||MT.t==='fotos'))h+='<p class="mu xs" style="margin:-4px 2px 10px">A imagem mostra uma variação próxima deste exercício.</p>';
  return h+midiaInfo(k,m)}
function midiaInfo(k,m){let h='';
  if(m.tm)h+=`<div class="card mus"><b>Músculos</b><div class="row sm"><i class="dot on"></i><span>${esc(m.tm.charAt(0).toUpperCase()+m.tm.slice(1))}</span></div></div>`;
  if((m.p&&m.p.length)||(m.s&&m.s.length))h+=`<div class="card mus"><b>Músculos</b>${m.p&&m.p.length?`<div class="row sm"><i class="dot on"></i><span><b>Principal:</b> ${m.p.map(esc).join(', ')}</span></div>`:''}${m.s&&m.s.length?`<div class="row sm"><i class="dot"></i><span><b>Ajudam:</b> ${m.s.map(esc).join(', ')}</span></div>`:''}</div>`;
  const mt=MEDIA[k]&&MEDIA[k].t?MEDIA[k].t.split(/\n+/).map(q=>q.trim()).filter(Boolean):null;const cc=mt||m.c;
  if(cc&&cc.length)h+=`<div class="card"><b>Como fazer</b>${mt?'<span class="mu xs"> · do seu treinador</span>':''}<ol class="mpassos">${cc.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
  if(!mt&&m.e&&m.e.length)h+=`<div class="card"><b>Evite</b><ul class="mpassos">${m.e.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
  return h}
/* prévia do exercício: abre por cima ao tocar na foto, sem sair da tela (lista de adicionar, editar treino, janela do exercício, execução) */
function pvBtn(k,nm,inner,extra){return`<button class="thb" data-act="exPrev" data-k="${esc(k||'')}" data-nm="${esc(nm)}" ${extra||''} aria-label="Ver o exercício: ${esc(nm)}">${inner}${k&&videoOf(k)?'<span class="vb" aria-hidden="true">▶</span>':''}</button>`}
function exPrevHTML(k,meta){const m=k&&MIDIA[k],vu=k&&videoOf(k);let h=meta?`<div class="mu sm" style="margin:-6px 0 10px">${esc(meta)}</div>`:'';
  if(m&&m.f){const n=Math.min(m.n||1,2);h+=`<div class="mfotos">${[0,1].slice(0,n).map(i=>`<figure><img src="${fotoDe(k,i)}" alt="${i?'Posição final':'Posição inicial'}" loading="lazy"><figcaption>${n<2?'Posição':i?'2 · Fim':'1 · Início'}</figcaption></figure>`).join('')}</div>`;
    if(m.aprox)h+='<p class="mu xs" style="margin:-4px 2px 10px">A imagem mostra uma variação próxima deste exercício.</p>'}
  if(vu)h+=`<div style="margin:2px 0 10px"><b class="sm">Vídeo do coach</b>${videoHTML(vu)}</div>`;
  if(m)h+=midiaInfo(k,m);
  if(!m&&!vu)h+='<div class="empty" style="padding:18px 0">Este exercício ainda não tem fotos nem vídeo.</div>';
  if(m&&m.f&&!m.tel)h+=`<p class="mu xs" style="margin:2px 2px 0">${esc(creditoDe(m))}</p>`;
  return h}
ACT.exPrev=d=>{const k=d.k||'',c=k&&allCatalog().find(x=>x.id===k),meta=c?[c.grp,c.eq].filter(x=>x&&x!=='—').join(' · '):'';
  const back=d.back==='se'?()=>seSheet(d.pid,d.eid):null;let btns,body=exPrevHTML(k,meta);
  if(d.cid&&d.pk==='sel'){const on=PK.sel.includes(d.cid);if(on)body='<div class="ok sm b" style="margin:-6px 0 10px">✓ Selecionado para adicionar</div>'+body;
    btns=[{label:'Fechar'},{label:on?'Desmarcar':'Selecionar',cls:on?'':'pri',fn:()=>ACT.pkTog({cid:d.cid})}]}
  else if(d.cid&&d.pk==='fix')btns=[{label:'Fechar'},{label:d.mode==='insert'?'Inserir este':d.mode==='imp'?'Escolher este':'Trocar por este',cls:'pri',fn:()=>ACT.pick(d)}];
  else btns=[{label:'Fechar',cls:'pri',fn:back}];
  modal(esc(d.nm||'Exercício'),body,btns)};
VIEWS.catex=function({cid}){const c=allCatalog().find(x=>x.id===cid);if(!c)return hdr('Exercício','',true)+'<div class="empty">Não encontrado</div>';const m=MIDIA[cid];
  let h=hdr(c.name,esc([c.cat,c.grp,c.eq].filter(Boolean).join(' · ')),true);
  h+=m?midiaDetail(cid,m):'<div class="empty">Sem fotos ou instruções para este exercício.</div>';
  if(m&&m.f&&!m.tel)h+=`<p class="mu xs" style="margin:2px 2px 10px">${esc(creditoDe(m))}</p>`;
  return h};
function afterAdd(it,p){const t=topV();if(t&&t.view==='sessedit'){SE.open=it.id;render();toast('Adicionado: '+it.name)}else{go('exedit',{id:it.id,pid:p.id,uid:U()});toast('Adicionado — ajuste séries e cargas')}}
function sparkSVG(vals){const v=vals.filter(x=>x!=null);if(v.length<2)return'';const mn=Math.min(...v),mx=Math.max(...v),W=320,H=64,r=mx-mn||1;const pts=v.map((x,i)=>`${Math.round(i*(W-8)/(v.length-1))+4},${Math.round(H-6-(x-mn)*(H-14)/r)}`);return`<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução da carga: de ${fkg(v[0])} a ${fkg(v[v.length-1])} kg"><path d="M${pts.join(' L')}" fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${pts[pts.length-1].split(',')[0]}" cy="${pts[pts.length-1].split(',')[1]}" r="4" fill="var(--ac)"/></svg>`}
function sobraTxt(rir){const m=String(rir||'').match(/(\d+)\s*[–-]?\s*(\d+)?/);if(!m)return'';return`Pare cada série com cerca de ${m[2]?m[1]+' a '+m[2]:m[1]} repetiç${(m[2]||m[1])==='1'?'ão':'ões'} sobrando.`}
VIEWS.exercise=function({id,pid}){const p=planById(pid),f=exIn(p,id);if(!f)return hdr('Exercício','',true)+'<div class="empty">Não encontrado</div>';const e=f.e,own=!U(),w=own?clampW(progOf(p).week,p):1;
  const k=midiaKey(e),m=midiaItem(e),c=k&&CATALOG.find(x=>x.id===k);
  let h=hdr(e.name,esc([c&&c.cat,c&&c.eq].filter(Boolean).join(' · ')||KIND_LABEL[e.kind]),true,`<button class="btn smb" data-act="go" data-v="exedit" data-id="${e.id}" data-pid="${p.id}" ${ua()}>Editar</button>`);
  h+=midiaDetail(k,m);
  if(e.why)h+=`<div class="card"><b>Dica do plano</b><p class="sm" style="margin:6px 0 0">${esc(e.why)}</p></div>`;
  if(own){const ent=[];S.logs.forEach(L=>{const x=L.exercises.find(x=>x.exId===e.id);if(x&&exHasData(x))ent.push({L,x})});
    if(usesLoad(e)){let best=null;ent.forEach(({x})=>doneSets(x).forEach(st=>{if(st.kg!=null&&(!best||st.kg>best.kg||(st.kg===best.kg&&(st.reps||0)>(best.reps||0))))best=st}));
      const last=ent[ent.length-1],pl=planFor(e,w);
      h+=`<div class="card"><b>Seu histórico</b><div class="stat3"><div><span>Última vez</span><b>${last&&topKg(last.x)!=null?fkg(topKg(last.x))+' kg':'—'}</b><span>${last?dshort(last.L.date):''}</span></div><div><span>Recorde</span><b>${best?fkg(best.kg)+' kg':'—'}</b><span>${best&&best.reps?'× '+best.reps:''}</span></div><div><span>Hoje</span><b class="ac">${pl!=null?fkg(pl)+' kg':'—'}</b><span>plano</span></div></div>${sparkSVG(ent.slice(-8).map(({x})=>topKg(x)))}<button class="lnk" data-act="go" data-v="evo" data-id="${e.id}">Ver evolução completa ›</button></div>`}
    else if(ent.length){const last=ent[ent.length-1];h+=`<div class="card"><b>Seu histórico</b><p class="sm" style="margin:6px 0 4px">Última vez (${dshort(last.L.date)}): ${esc(exSummary(last.x))}</p><p class="mu xs" style="margin:0">${ent.length} registro${ent.length===1?'':'s'}</p><button class="lnk" data-act="go" data-v="evo" data-id="${e.id}">Ver evolução completa ›</button></div>`}}
  const tg=itemTarget(e,p,w);
  h+=`<div class="card"><div class="row"><b class="sp">Neste treino</b><button class="btn smb" data-act="go" data-v="exedit" data-id="${e.id}" data-pid="${p.id}" ${ua()}>Editar</button></div>`;
  if(e.kind==='load'||e.kind==='bw'||e.kind==='time')h+=`<div class="stat3"><div><span>Séries</span><b>${setsFor(e,p,w)}</b></div><div><span>${e.kind==='time'?'Segundos':'Repetições'}</span><b>${esc(String(e.reps||'—').replace('-',' a ').replace('–',' a '))}</b></div><div><span>Descanso</span><b>${esc(restTxt(e)||'—')}</b></div></div>${sobraTxt(e.rir)?`<p class="mu sm" style="margin:8px 0 0">${sobraTxt(e.rir)}${usesLoad(e)?' Ao completar o topo da faixa em todas as séries, a carga sobe na próxima vez.':''}</p>`:''}`;
  else h+=`<p class="sm" style="margin:6px 0 0">${tg.filter(Boolean).join(' · ')}</p>`;
  h+=`</div>`;
  if(m&&m.f&&!m.tel)h+=`<p class="mu xs" style="margin:2px 2px 10px">${esc(creditoDe(m))}</p>`;
  return h};
VIEWS.exedit=function({id,pid}){const p=planById(pid),f=exIn(p,id);if(!f)return hdr('Exercício','',true)+'<div class="empty">Não encontrado</div>';const e=f.e,w=U()?0:progOf(p).week,N=weeksOf(p);
  const a=`data-eid="${e.id}" data-pid="${p.id}"`;
  let h=hdr('Editar: '+e.name,`${esc(f.s.name)} · ${KIND_ICON[e.kind]} ${esc(KIND_LABEL[e.kind])}`,true,saveBtn());
  h+=`<div class="card"><label class="f" style="margin-top:0"><span>Nome</span><input data-ef="name" ${a} value="${esc(e.name)}"></label>
    <label class="f"><span>Tipo de registro</span>${sel('',Object.entries(KIND_LABEL),e.kind,`data-ef="kind" ${a}`)}</label>`;
  if(e.kind==='load'||e.kind==='bw'||e.kind==='time')h+=`<div class="grid3"><label class="f"><span>Séries</span><input data-ef="sets" ${a} inputmode="numeric" value="${e.sets}"></label><label class="f"><span>${e.kind==='time'?'Alvo (seg)':'Reps'}</span><input data-ef="reps" ${a} value="${esc(e.reps)}"></label><label class="f"><span>RIR</span><input data-ef="rir" ${a} value="${esc(e.rir||'')}"></label></div>
    <div class="grid3"><label class="f"><span>Descanso (texto)</span><input data-ef="rest" ${a} value="${esc(e.rest||'')}"></label><label class="f"><span>Timer (seg)</span><input data-ef="restSec" ${a} inputmode="numeric" value="${e.restSec||90}"></label>${usesLoad(e)?`<label class="f"><span>Incremento kg</span><input data-ef="inc" ${a} inputmode="decimal" value="${e.inc||2.5}"></label>`:''}</div>`;
  if(e.kind==='cardio'){const c=e.cardio||{};h+=`<div class="grid3"><label class="f"><span>Minutos</span><input data-ec="min" ${a} inputmode="decimal" value="${c.min??''}"></label><label class="f"><span>Km (opc.)</span><input data-ec="km" ${a} inputmode="decimal" value="${c.km??''}"></label><label class="f"><span>Zona</span><input data-ec="zone" ${a} value="${esc(c.zone||'')}"></label></div>`}
  if(e.kind==='wod'){const x=e.wod||{};h+=`<div class="grid2"><label class="f"><span>Formato</span>${sel('',[['AMRAP','AMRAP (rounds + reps)'],['ForTime','For Time (tempo)'],['EMOM','EMOM'],['MaxLoad','Carga máxima']],x.format,`data-ew="format" ${a}`)}</label><label class="f"><span>Time cap (min)</span><input data-ew="cap" ${a} inputmode="numeric" value="${x.cap??''}"></label></div>
    <label class="f"><span>Descrição do WOD</span><textarea data-ew="desc" ${a} rows="5" placeholder="ex: 21-15-9&#10;Thruster 43 kg&#10;Barra fixa">${esc(x.desc||'')}</textarea></label><button class="btn smb" data-act="go" data-v="picker" data-pid="${p.id}" data-sid="${f.s.id}" data-eid="${e.id}" data-mode="insert" ${ua()}>+ Inserir movimento do banco</button>`}
  if(metOn()&&(e.kind==='load'||e.kind==='bw'||e.kind==='time'))h+=`<label class="f"><span>Método de treino</span>${sel('',[['','Nenhum']].concat(Object.entries(METODOS).map(([k,m])=>[k,m.nm+' · '+m.al])),e.met||'',`data-ef="met" ${a}`)}</label>${e.met&&METODOS[e.met]&&METODOS[e.met].link?`<div class="mu xs">Para ${esc(METODOS[e.met].nm)}, junte os exercícios na lista do treino (＋ combinar exercício).</div>`:''}${e.met==='drop'&&e.kind==='load'?'<div class="mu xs">O app acrescenta 2 quedas (75% e 55% da carga) depois da última série.</div>':''}`;
  if(e.kind==='load'&&prepOn()){h+=`<div class="grid2"><label class="f"><span>Séries de aproximação</span>${sel('',[['','Nenhuma'],['a','Só aquecimento (30%)'],['p','Só preparatórias (55% e 75%)'],['ap','Aquecimento + preparatórias']],apOf(e,f.s),`data-ef="ap" ${a}`)}</label><label class="f"><span>Back off no final</span>${sel('',[['0','Não'],['1','Sim (60%, máx. reps)']],e.bo?'1':'0',`data-ef="bo" ${a}`)}</label></div>`}
  h+=`<label class="f"><span>Dicas / execução</span><textarea data-ef="why" ${a} rows="2">${esc(e.why||'')}</textarea></label></div>`;
  if(ME&&ME.role==='master'&&e.cat&&['load','bw','time'].includes(e.kind)){const m=MEDIA[e.cat]||{},c=`data-c="${esc(e.cat)}" data-n="${esc(e.name)}"`;
    h+=`<h3>Demonstração (vale para todos os alunos)</h3><div class="card"><p class="mu xs" style="margin-top:0">${m.v||m.t?'Personalizada pelo treinador.':DEMO()[e.cat]?'Usando a demonstração padrão (imagens revisadas).':MID()[e.cat]&&MID()[e.cat].f?'Usando a demonstração padrão (fotos do catálogo aberto).':MID()[e.cat]?'Usando a demonstração padrão (só texto, sem imagem).':'Sem demonstração ainda.'} Link do YouTube ou de um arquivo .mp4. Nas instruções, um passo por linha.</p>
      <label class="f"><span>Link do vídeo</span><input id="dmUrl" inputmode="url" placeholder="https://youtu.be/..." value="${esc(m.v||'')}"></label>
      <label class="f"><span>Instruções (substituem os passos padrão)</span><textarea id="dmTxt" rows="4" maxlength="2000">${esc(m.t||'')}</textarea></label>
      <div class="row" style="gap:8px"><button class="btn smb" data-act="demo" ${c}>▶ Ver</button><span class="sp"></span>${m.v||m.t?`<button class="btn smb" data-act="demoReset" ${c} style="color:var(--bad)">Voltar ao padrão</button>`:''}<button class="btn smb pri" data-act="demoSave" ${c}>Salvar</button></div></div>`}
  if(usesLoad(e)){e.plan=e.plan||Array(N).fill(null);let k=0;
    h+=`<h3>Cargas planejadas (kg${e.kind==='bw'?' de lastro':''})</h3><div class="card"><label class="f" style="margin-top:0"><span>Carga-base (atual)</span><input data-pl="-1" ${a} inputmode="decimal" value="${e.base??''}"></label>
      <div class="grid3 plan">${p.phases.map(ph=>Array.from({length:ph.weeks},()=>{k++;return`<label class="pc-${esc(ph.color)}">S${k}${k===w?' • atual':''}<input data-pl="${k-1}" ${a} inputmode="decimal" value="${e.plan[k-1]??''}" ${k===w?'style="outline:2px solid var(--ac)"':''}></label>`}).join('')).join('')}</div>
      <div style="height:10px"></div><button class="btn block" data-act="genEx" ${a} ${ua()}>Gerar progressão a partir da base</button></div>`}
  if(!U())h+=`<button class="btn block" data-act="go" data-v="evo" data-id="${e.id}">Ver evolução deste exercício</button><div style="height:8px"></div>`;
  h+=`<button class="btn block" data-act="delEx" ${a} style="color:var(--bad)">Excluir exercício</button>`;
  return h};

/* ---------- banco de exercícios (picker) ---------- */
const PK={q:'',cat:'',grp:'',eq:'',sel:[]};
function pkBase(){return allCatalog().filter(c=>!PK.cat||(PK.cat==='Meus'?c.custom:c.cat===PK.cat))}
function pkResults(){const q=norm(PK.q).split(/\s+/).filter(Boolean);return pkBase().filter(c=>(!PK.grp||c.grp===PK.grp)&&(!PK.eq||c.eq===PK.eq)&&q.every(t=>norm(c.name+' '+c.grp+' '+c.eq).includes(t)))}
function lastUsed(cid){for(let i=S.logs.length-1;i>=0;i--){const L=S.logs[i];if(L.exercises.some(x=>x.cat===cid))return L.date}return null}
function agoTxt(d){if(!d)return'';const n=Math.round((Date.now()-pISO(d).getTime())/864e5);return n<=0?'usado hoje':n===1?'usado ontem':n<30?`usado há ${n} dias`:`usado em ${dshort(d)}`}
function pkList(prm){const r=pkResults();const a=`data-pid="${prm.pid}" data-sid="${prm.sid}" data-eid="${prm.eid||''}" data-mode="${prm.mode||''}" ${ua()}`;
  const p=planById(prm.pid),s=p&&sessIn(p,prm.sid),inS=new Set(s?s.exercises.map(e=>e.cat).filter(Boolean):[]);
  const fixed=prm.mode==='swap'||prm.mode==='insert'||prm.mode==='imp';
  let sel;const row=c=>{const u=fotoDe(c.id,0),has=!fixed&&inS.has(c.id),lu=lastUsed(c.id);
    return`<div class="li3">${pvBtn(c.id,c.name,u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:52px;height:52px">`:`<span class="thumb ph" style="width:52px;height:52px">${KIND_ICON[c.kind]}</span>`,`data-cid="${esc(c.id)}" data-pk="${has?'':fixed?'fix':'sel'}" ${a}`)}<span class="t"><b>${esc(c.name)}</b><span class="mu sm">${esc([c.grp,c.eq].filter(Boolean).join(' · '))}${lu?' · '+agoTxt(lu):''}${c.custom?' · ★ personalizado':''}</span></span>${has?`<span class="addb ok" aria-label="Já está no treino">✓</span>`:fixed?`<button class="addb" data-act="pick" data-cid="${esc(c.id)}" ${a} aria-label="${prm.mode==='swap'?'Trocar por':'Adicionar'} ${esc(c.name)}">${prm.mode==='swap'?'⇄':'+'}</button>`:(sel=PK.sel.includes(c.id),`<button class="addb${sel?' ok':''}" data-act="pkTog" data-cid="${esc(c.id)}" aria-pressed="${sel}" aria-label="${sel?'Desmarcar':'Selecionar'} ${esc(c.name)}">${sel?'✓':'+'}</button>`)}</div>`};
  return`<div class="mu sm b" style="margin:2px 2px 6px">${r.length} resultado${r.length===1?'':'s'}${r.length?'<span style="font-weight:400"> · toque na foto para ver o exercício</span>':''}</div>`+(r.length?'':'<div class="empty">Nada encontrado.</div>')+(r.length?`<div class="card list">${r.slice(0,120).map(row).join('')}</div>`:'')+(r.length>120?`<div class="mu sm">+${r.length-120} resultados — refine a busca</div>`:'')+(fixed?'':`<div style="height:72px"></div><div class="pkbar"><button class="btn pri block big" data-act="pkAdd" data-pid="${prm.pid}" data-sid="${prm.sid}" ${ua()} ${PK.sel.length?'':'disabled'}>Adicionar${PK.sel.length?' ('+PK.sel.length+')':''}</button></div>`)}
VIEWS.picker=function(prm){const cats=['','Musculação','Cardio','Core','Crossfit','Mobilidade'].concat(CUSTOM_CAT.length?['Meus']:[]);const base=pkBase();
  const grps=[...new Set(base.map(c=>c.grp).filter(Boolean))].sort((x,y)=>x.localeCompare(y,'pt'));
  const eqs=[...new Set(base.filter(c=>!PK.grp||c.grp===PK.grp).map(c=>c.eq).filter(Boolean))].sort((x,y)=>x.localeCompare(y,'pt'));
  const p=planById(prm.pid),s=p&&sessIn(p,prm.sid),sw=prm.mode==='swap'&&p&&exIn(p,prm.eid);
  const title=prm.mode==='insert'?'Inserir movimento':prm.mode==='imp'?'Escolher exercício':sw?'Trocar exercício':'Adicionar exercício';
  const sub=sw?'no lugar de '+esc(sw.e.name):s?'ao '+esc(s.name)+' · '+allCatalog().length+' exercícios':allCatalog().length+' exercícios';
  const chip=(act,k,v,l)=>`<button class="chip ${PK[k]===v?'on':''}" data-act="${act}" data-k="${k}" data-c="${esc(v)}">${esc(l)}</button>`;
  let h=hdr(title,sub,true);
  h+=`<label class="srch"><span class="sr">Buscar exercício</span><input id="pkQ" placeholder="Buscar: supino, remo, prancha…" value="${esc(PK.q)}" autocomplete="off"></label>
    <div class="fl">Tipo</div><div class="chips">${cats.map(c=>chip('pkCat','cat',c,c||'Todos')).join('')}</div>
    ${grps.length>1?`<div class="fl">Músculo / grupo</div><div class="chips">${chip('pkSet','grp','','Todos')}${grps.map(g=>chip('pkSet','grp',g,g)).join('')}</div>`:''}
    ${eqs.length>1?`<div class="fl">Equipamento</div><div class="chips">${chip('pkSet','eq','','Todos')}${eqs.map(g=>chip('pkSet','eq',g,g)).join('')}</div>`:''}
    <div id="pkList" data-prm='${esc(JSON.stringify(prm))}'>${pkList(prm)}</div>
    ${prm.mode==='insert'||sw?'':`<button class="btn block" data-act="customEx" data-pid="${prm.pid}" data-sid="${prm.sid}" ${ua()} style="border-style:dashed">+ Criar exercício que não está na lista</button>`}`;
  return h};
function refreshPicker(){const el=$('#pkList');if(el)el.innerHTML=pkList(JSON.parse(el.dataset.prm))}

/* ---------- salvar (minha conta ou de outro usuário) ---------- */
function psave(){if(CTX.tpl){tplSave();return}if(CTX.lib&&MANAGE&&CTX.lib===MANAGE.lib){MANAGE.dirty=true;clearTimeout(mT);mT=setTimeout(saveManaged,700)}else save()}
let mT=null;
function saveBtn(){return`<button class="btn smb" data-act="saveBtn">Salvar</button>`}
function planOf(d){return planById(d.pid)}
function bestInRange(itemId,planId,e,p){const[lo]=range(e.reps);let best=null;S.logs.filter(L=>L.planId===planId).forEach(L=>{if(phaseAt(p,L.week).mode==='deload')return;const x=L.exercises.find(x=>x.exId===itemId);if(x)doneSets(x).forEach(s=>{if(s.reps>=lo&&s.kg!=null&&(best==null||s.kg>best))best=s.kg})});return best}

Object.assign(ACT,{
  newPlan:()=>{const lib=LIB();const G=(window.MODELOS&&MODELOS.GOALS)||{};const T=tplVis();
    const src=[['blank','Em branco (eu monto)']].concat(T.map(t=>['m:'+t.tpl.id,'Modelo: '+tplLabel(t)+' — '+t.name])).concat(lib.plans.map(p=>[p.id,'Copiar treinos de: '+p.name])).concat(U()&&myActive()?[['mine','Copiar treinos do MEU plano ativo']]:[]);
    modal('Novo plano',`<label class="f"><span>Nome</span><input id="npName" placeholder="ex: Hipertrofia 2027 — Bloco 1"></label><label class="f"><span>Objetivo</span>${sel('',Object.entries(G).map(([k,g])=>[k,g.name]),'massa','id="npGoal"')}</label><label class="f"><span>Organização</span>${sel('',[['semana','Por dia da semana (padrão)'],['ciclo','Por ciclo A, B, C… (avançado)']],'semana','id="npMode"')}</label><label class="f"><span>Treinos</span>${sel('',src,'blank','id="npSrc"')}</label><label class="f"><span>Periodização</span><select id="npTpl"><option value="auto">Automática pelo objetivo</option>${Object.entries(PERIOD_TEMPLATES).map(([k,t])=>`<option value="${k}">${esc(t.name)}</option>`).join('')}</select></label><p class="mu xs">O objetivo ajusta séries, repetições e descanso dos modelos. Depois você pode trocar exercícios, cargas e repetições à vontade.</p>`,
    [{label:'Cancelar'},{label:'Criar',cls:'pri',fn:()=>{const gk=$('#npGoal').value,pv=$('#npTpl').value,per=pv==='auto'?((G[gk]||{}).period||'hip12'):pv,sv=$('#npSrc').value,nm=$('#npName').value.trim();let p;
      if(sv.startsWith('m:')){const tp=T.find(t=>t.tpl.id===sv.slice(2));p=planFromTpl(tp,nm||(tp.name.split(' · ')[0]+' · '+((G[gk]||{}).name||'')),gk,per)}
      else{p=newPlan(nm||'Novo plano',per);const q=sv==='mine'?myActive():sv!=='blank'?planById(sv,lib):null;
        if(q){p.sessions=clone(q.sessions);if(sv!=='mine'){p.tips=clone(q.tips||[]);p.nutrition=clone(q.nutrition||[])}p.sessions.forEach(s=>s.exercises.forEach(e=>{if(usesLoad(e))e.plan=e.base!=null?genPlan(e.base,e.inc,p):Array(weeksOf(p)).fill(null)}))}}
      if($('#npMode').value==='ciclo')delete p.mode;else p.mode='semana';
      lib.plans.push(p);if(!planById(lib.activeId,lib))lib.activeId=p.id;psave();go('plan',{id:p.id,uid:U()});toast('Plano criado')}}])},
  activatePlan:d=>{const lib=LIB(),p=planOf(d);const done=()=>{lib.activeId=p.id;psave();render();toast(p.name+' agora é o plano ativo')};
    if(!U()&&S.prog[p.id]&&S.prog[p.id].week>1)modal('Tornar ativo',`Você já tinha avançado até a semana ${S.prog[p.id].week} neste plano.`,[{label:'Recomeçar na S1',fn:()=>{S.prog[p.id]={week:1,round:(S.prog[p.id].round||1)+1};done()}},{label:'Continuar',cls:'pri',fn:done}]);
    else if(S.active&&!U())toast('Finalize o treino em andamento antes');else done()},
  dupPlan:d=>{const lib=LIB(),p=planOf(d);const c=clone(p);c.id=uid36('p');c.name=p.name+' (cópia)';c.created=Date.now();if(byAluno())c.by='aluno';else delete c.by;lib.plans.push(c);psave();V.stack.pop();go('plan',{id:c.id,uid:U()});toast('Plano duplicado')},
  delPlan:d=>{const lib=LIB(),p=planOf(d);if(isPresc(p)){modal('Plano prescrito pelo coach',`<p class="sm" style="margin-top:0"><b>${esc(p.name)}</b> foi montado pelo seu treinador e só ele pode excluir.</p><p class="sm mu">Quer um plano diferente? Crie o seu em <b>Montar em 3 perguntas</b> ou peça um plano novo ao seu coach.</p>`,[{label:'Pedir plano novo',cls:'pri',fn:()=>ACT.reqPlan({})},{label:'Fechar'}]);return}const nLogs=U()?0:S.logs.filter(L=>L.planId===p.id).length;
    confirmBox('Excluir plano',`Excluir <b>${esc(p.name)}</b>?${nLogs?` Os ${nLogs} treinos já registrados continuam no histórico.`:''}`,'Excluir',()=>{lib.plans=lib.plans.filter(x=>x!==p);if(lib.activeId===p.id)lib.activeId=lib.plans[0]?lib.plans[0].id:null;psave();V.stack.pop();render()},true)},
  addSess:d=>{const p=planOf(d);const id=uid36('s');p.sessions.push({id,name:'Treino '+String.fromCharCode(65+p.sessions.length),groups:'',duration:'',notes:'',cardio:'',exercises:[]});psave();go('sessedit',{id,pid:p.id,uid:U()})},
  dupSess:d=>{const p=planOf(d),s=sessIn(p,d.sid);const c=clone(s);c.id=uid36('s');c.name=s.name.replace(/\s([A-Z])$/,(m,l)=>' '+String.fromCharCode(l.charCodeAt(0)+1));if(c.name===s.name)c.name+=' (2)';c.exercises.forEach(e=>e.id=uid36('e'));
    p.sessions.splice(p.sessions.indexOf(s)+1,0,c);semOrder(p);psave();V.stack.pop();go('session',{id:c.id,pid:p.id,uid:U()});toast('Treino duplicado — renomeie se quiser')},
  sessSplit:d=>{const p=planOf(d),s=sessIn(p,d.sid);if(!s)return;const g=gradeOf(p),ds=sessDays(p,s.id);if(ds.length<2)return;ds.slice(1).forEach(k=>{g[k]=sessCopyFor(p,s,k).id});gradeSet(p,g);psave();render();toast('Separado: cada dia tem o seu treino')},
  sessDay:d=>{const p=planOf(d),s=sessIn(p,d.sid),k=+d.d;if(!s)return;const g=gradeOf(p),de=sessDays(p,s.id)[0],o=g[k];if(o===s.id){toast('Este treino já é de '+DSEML[k]);return}
    g[k]=s.id;let sw=false;if(de!=null){sw=!!o&&!g.includes(o);g[de]=sw?o:null}gradeSet(p,g,de!=null&&!g[de]?[de]:[]);psave();render();
    toast(sw?`Dias trocados: ${DSEML[k]} e ${DSEML[de]}`:'Treino de '+DSEML[k])},
  sessCopy:d=>{const p=planOf(d),s=sessIn(p,d.sid);if(!s)return;const g=gradeOf(p),ds=sessDays(p,s.id),L=[0,1,2,3,4,5,6].filter(k=>!ds.includes(k)).sort((a,b)=>(g[a]?1:0)-(g[b]?1:0)||a-b);
    modal('Copiar para outro dia',`<p class="sm mu" style="margin-top:0">Cria um treino separado: mudar um não altera o outro.</p><div class="card" style="padding:4px 14px">${L.map(k=>{const o=g[k]&&sessIn(p,g[k]);return`<div class="li tap" data-act="sessCopyGo" data-sid="${s.id}" data-pid="${p.id}" ${ua()} data-d="${k}"><span class="pill" style="min-width:44px;text-align:center">${DSEM[k]}</span><div class="t">${o?`<b>${esc(o.name)}</b><span class="mu sm">Fica sem dia se você escolher este</span>`:'<b>Livre</b>'}</div><span class="mu">›</span></div>`}).join('')}</div>`,[{label:'Cancelar'}])},
  sessCopyGo:d=>{const p=planOf(d),s=sessIn(p,d.sid);if(!s)return;const g=gradeOf(p),c=sessCopyFor(p,s,+d.d);g[+d.d]=c.id;gradeSet(p,g);$('#modal').hidden=true;psave();V.stack=V.stack.filter(x=>x.view!=='sessedit');go('sessedit',{id:c.id,pid:p.id,uid:U()});toast('Copiado para '+DSEML[+d.d]+'. Você está editando a cópia')},
  delSess:d=>{const p=planOf(d),s=sessIn(p,d.sid),ds=isSem(p)?sessDays(p,s.id):[];confirmBox('Excluir treino',`Remover <b>${esc(s.name)}</b> e seus ${s.exercises.length} exercício(s)?${ds.length>1?` Ele está em ${ds.map(k=>DSEM[k]).join(' · ')} e sai de todos esses dias.`:''} Os registros antigos continuam no histórico.`,'Excluir',()=>{p.sessions=p.sessions.filter(x=>x!==s);psave();while(topV()&&['session','sessedit'].includes(topV().view)&&topV().params.id===s.id)V.stack.pop();render()},true)},
  moveSess:d=>{const a=planOf(d).sessions,i=+d.i,k=i+(+d.d);if(k<0||k>=a.length)return;[a[i],a[k]]=[a[k],a[i]];psave();render()},
  moveEx:d=>{const s=sessIn(planOf(d),d.sid),i=+d.i,k=i+(+d.d);if(k<0||k>=s.exercises.length)return;const X=s.exercises,lo=Math.min(i,k);[lo-1,lo,lo+1].forEach(q=>{if(X[q])delete X[q].link});[X[i],X[k]]=[X[k],X[i]];psave();render()},
  linkEx:d=>{const X=sessIn(planOf(d),d.sid).exercises,e=X[+d.i];if(!e||+d.i>=X.length-1)return;if(e.link)delete e.link;else{e.link=true;toast(chainName(chainAt(X,+d.i).len)+': '+e.name+' + '+X[+d.i+1].name)}psave();render()},
  delEx:d=>{const f=exIn(planOf(d),d.eid);confirmBox('Excluir exercício',`Remover <b>${esc(f.e.name)}</b> de ${esc(f.s.name)}? Os registros antigos continuam no histórico.`,'Excluir',()=>{f.s.exercises=f.s.exercises.filter(e=>e!==f.e);psave();while(topV()&&['exercise','exedit'].includes(topV().view)&&topV().params.id===d.eid)V.stack.pop();if(SE.open===d.eid)SE.open='';render()},true)},
  genEx:d=>{const p=planOf(d),e=exIn(p,d.eid).e;if(e.base==null){toast('Preencha a carga-base primeiro');return}const np=genPlan(e.base,e.inc||2.5,p);
    confirmBox('Gerar progressão',`<p>${esc(e.name)} · base ${fkg(e.base)} kg · incremento ${fkg(e.inc||2.5)} kg</p>${diffTable(np.map((v,k)=>[`S${k+1}`,fkg(e.plan[k]),v!==e.plan[k]?`<b>${fkg(v)}</b>`:fkg(v)]),['Sem','Atual','Novo'])}`,'Substituir plano',()=>{e.plan=np;psave();render();toast('Progressão gerada')})},
  genAll:d=>{const p=planOf(d);const ch=[],rows=[];const N=weeksOf(p);p.sessions.forEach(s=>s.exercises.forEach(e=>{if(!usesLoad(e)||e.base==null)return;const np=genPlan(e.base,e.inc||2.5,p);const n=np.filter((v,k)=>v!==(e.plan||[])[k]).length;if(n){ch.push([e,np]);rows.push([esc(e.name),fkg((e.plan||[])[N-2]),`<b>${fkg(np[N-2])}</b>`,n])}}));
    if(!ch.length){toast('Nada a alterar — os planos já seguem as regras (exercícios sem carga-base ficam como estão)');return}
    confirmBox('Regerar cargas',`<p>${ch.length} exercício(s) terão as cargas substituídas. Sem carga-base ficam como estão.</p>${diffTable(rows,['Exercício',`S${N-1} atual`,`S${N-1} novo`,'Semanas'])}`,'Substituir',()=>{ch.forEach(([e,np])=>e.plan=np);psave();render();toast('Cargas regeradas')},true)},
  applyTpl:d=>{const p=planOf(d),k=$('#tplSel').value,t=PERIOD_TEMPLATES[k];confirmBox('Aplicar modelo',`As fases de <b>${esc(p.name)}</b> serão trocadas por <b>${esc(t.name)}</b> (${t.phases.reduce((a,x)=>a+x.weeks,0)} semanas). Depois, use "Regerar cargas".`,'Aplicar',()=>{p.phases=clone(t.phases);p.repeat=!!t.repeat;p.weekNotes=[];fitPlans(p);psave();render()})},
  addPh:d=>{const p=planOf(d);p.phases.push({name:'Nova fase',weeks:2,rir:'2',mode:'inc',step:1,hold:0,vol:1,color:PHASE_COLORS[p.phases.length%PHASE_COLORS.length][0],focus:''});fitPlans(p);psave();render()},
  delPh:d=>{const p=planOf(d);if(p.phases.length<2){toast('O plano precisa de pelo menos uma fase');return}const ph=p.phases[+d.k];confirmBox('Excluir fase',`Remover a fase <b>${esc(ph.name)}</b> (${ph.weeks} semanas)?`,'Excluir',()=>{p.phases.splice(+d.k,1);p.weekNotes=[];fitPlans(p);psave();render()},true)},
  movePh:d=>{const a=planOf(d).phases,i=+d.k,k=i+(+d.d);if(k<0||k>=a.length)return;[a[i],a[k]]=[a[k],a[i]];planOf(d).weekNotes=[];psave();render()},
  saveBtn:()=>{if(CTX.tpl){tplSave();return}
    if(CTX.lib&&MANAGE&&CTX.lib===MANAGE.lib){MANAGE.dirty=true;clearTimeout(mT);saveManaged();return}
    saveNow(true);if(navigator.onLine){sync();toast('Salvo ✓')}else toast('Salvo no aparelho — sobe quando houver internet')},
  pkTog:d=>{const i=PK.sel.indexOf(d.cid);if(i<0)PK.sel.push(d.cid);else PK.sel.splice(i,1);refreshPicker()},
  pkAdd:d=>{const p=planOf(d),s=p&&sessIn(p,d.sid);if(!s||!PK.sel.length)return;const items=PK.sel.map(id=>allCatalog().find(x=>x.id===id)).filter(Boolean).map(c=>makeItem(c,p));items.forEach(it=>s.exercises.push(it));PK.sel=[];psave();V.stack.pop();render();toast(items.length===1?'Adicionado: '+items[0].name:items.length+' exercícios adicionados — ajuste séries e cargas')},
  pkCat:d=>{PK.cat=d.c;PK.grp='';PK.eq='';render()},
  pkSet:d=>{PK[d.k]=d.c;if(d.k==='grp')PK.eq='';render()},
  pick:d=>{const c=allCatalog().find(x=>x.id===d.cid);const p=planOf(d);if(!c||!p)return;
    if(d.mode==='insert'){const e=exIn(p,d.eid).e;e.wod.desc=(e.wod.desc?e.wod.desc.replace(/\s*$/,'')+'\n':'')+c.name;psave();V.stack.pop();render();toast('Movimento inserido');return}
    if(d.mode==='swap'){const f=exIn(p,d.eid);if(!f)return;const e=f.e;const old=e.name;e.name=c.name;e.cat=c.id;if(e.kind!==c.kind){const df=defaultsFor(c.kind);e.kind=c.kind;if(c.kind==='cardio')e.cardio=df.cardio;if(c.kind==='wod')e.wod=df.wod;if(!e.sets)e.sets=df.sets;if(usesLoad(e)&&!e.plan)e.plan=Array(weeksOf(p)).fill(null)}psave();V.stack.pop();render();toast(old+' → '+c.name);return}
    const s=sessIn(p,d.sid);const it=makeItem(c,p);s.exercises.push(it);psave();V.stack.pop();afterAdd(it,p)},
  customEx:d=>{const isM=ME.role==='master';modal('Novo exercício',`<label class="f"><span>Nome</span><input id="cxName"></label><div class="grid2"><label class="f"><span>Categoria</span>${sel('',['Musculação','Cardio','Core','Crossfit'].map(x=>[x,x]),'Musculação','id="cxCat"')}</label><label class="f"><span>Tipo de registro</span>${sel('',Object.entries(KIND_LABEL),'load','id="cxKind"')}</label></div><div class="grid2"><label class="f"><span>Grupo</span><input id="cxGrp" placeholder="ex: Peito"></label><label class="f"><span>Equipamento</span><input id="cxEq" placeholder="ex: Máquina"></label></div><p class="mu xs">${isM?'Como master, ele entra no banco de exercícios para todos os usuários.':'Ele será adicionado a este treino.'}</p>`,
    [{label:'Cancelar'},{label:'Criar',cls:'pri',keep:true,fn:busy(async()=>{const c={name:$('#cxName').value.trim(),cat:$('#cxCat').value,kind:$('#cxKind').value,grp:$('#cxGrp').value.trim()||'Outros',eq:$('#cxEq').value.trim()||'—',custom:true};if(!c.name)throw new Error('Informe o nome');
      if(isM&&SB&&navigator.onLine){const{data,error}=await SB.from('exercise_catalog').insert({name:c.name,category:c.cat,grp:c.grp,equipment:c.eq,kind:c.kind,created_by:ME.id}).select().single();if(error)throw new Error('Não salvou no banco: '+friendlyErr(error));c.id='u_'+data.id;CUSTOM_CAT.push(c);try{localStorage.setItem('telm.cat',JSON.stringify(CUSTOM_CAT))}catch(e){}}
      else c.id='x_'+uid36();
      $('#modal').hidden=true;ACT.pick({cid:c.id,pid:d.pid,sid:d.sid,uid:d.uid,_c:c})})}])},
  repeatPlan:()=>{const p=myActive();if(!p)return;const rows=[],ch=[];p.sessions.forEach(s=>s.exercises.forEach(e=>{if(!usesLoad(e))return;const b=bestInRange(e.id,p.id,e,p);const nb=b!=null?rstep(b*0.9,e.inc||2.5):e.base;if(nb==null)return;ch.push([e.id,nb]);rows.push([esc(e.name),fkg(e.base),`<b>${fkg(nb)}</b>`,b!=null?'90% do melhor ('+fkg(b)+')':'base atual'])}));
    confirmBox('Novo ciclo com cargas atualizadas',`<p>Cria uma cópia de <b>${esc(p.name)}</b>, começando na semana 1. Nova carga-base = <b>90% da maior carga</b> que você fez dentro da faixa de reps (fora do deload). O plano atual fica guardado.</p>${diffTable(rows,['Exercício','Base atual','Nova base','Origem'])}`,'Criar novo ciclo',()=>{
      const c=clone(p);c.id=uid36('p');const m=p.name.match(/· ciclo (\d+)$/);c.name=m?p.name.replace(/\d+$/,+m[1]+1):p.name+' · ciclo 2';c.created=Date.now();
      ch.forEach(([id,nb])=>{const e=exIn(c,id).e;e.base=nb;e.plan=genPlan(nb,e.inc||2.5,c)});S.lib.plans.push(c);S.lib.activeId=c.id;S.prog[c.id]={week:1};save();V.tab='hoje';V.stack=[];render();toast('Novo ciclo criado')})},
});
// pick com exercício recém-criado (não está no catálogo)
const _pick=ACT.pick;ACT.pick=d=>{if(d._c&&!allCatalog().some(x=>x.id===d._c.id)){const p=planOf(d),s=sessIn(p,d.sid);const it=makeItem(d._c,p);s.exercises.push(it);psave();V.stack.pop();afterAdd(it,p);return}_pick(d)};

/* ---------- PERFIL CORPORAL e GASTO CALÓRICO ESTIMADO ----------
   Metabolismo basal: Mifflin-St Jeor. Gasto: MET corrigido pelo metabolismo (1 MET = TMB/24 por hora).
   Cardio com FC média: fórmula de Keytel (2005). Valores são estimativas (±20–30%). */
/* nome de exibição: um só lugar (profiles.name), usado no perfil, na avaliação e na lista de usuários */
async function setProfileName(uid,name){name=String(name||'').replace(/\s+/g,' ').trim().slice(0,80);if(name.length<2)throw new Error('Informe o nome (mínimo 2 letras)');
  const{data,error}=await SB.from('profiles').update({name}).eq('id',uid).select('id');if(error)throw new Error(friendlyErr(error));if(!data||!data.length)throw new Error('sem permissão para alterar este nome');
  if(ME&&uid===ME.id){ME.name=name;localStorage.setItem('telm.me',JSON.stringify(ME))}
  if(typeof USERS!=='undefined'&&USERS&&USERS.list){const u=USERS.list.find(x=>x.id===uid);if(u)u.name=name}return name}
window.setProfileName=setProfileName;
/* perfil corporal ← avaliações: preenche só o que está vazio e acrescenta o peso de cada avaliação nova */
function bodyFromAv(){if(!ME||!window.AV||!AV.mine)return;const m=AV.mine();if(!m||!m.list||!m.list.length)return;const B=bodyOf();if(B.avSync===m.list[0].id)return;
  let ch=false;const L=m.list[0],a=L.answers||{};
  if(!B.sex&&(a.sex==='M'||a.sex==='F')){B.sex=a.sex;ch=true}
  if(!B.birth&&/^\d{4}-\d{2}-\d{2}$/.test(a.birth||'')){B.birth=a.birth;ch=true}
  if(!B.height&&+L.height_cm){B.height=Math.round(+L.height_cm);ch=true}
  B.weights=B.weights||[];
  for(const x of m.list){if(x.id===B.avSync)break;const kg=+x.weight_kg,d=iso(new Date(x.created_at));if(kg&&!B.weights.some(w=>w.date===d)){B.weights.push({date:d,kg:r2(kg)});ch=true}}
  B.avSync=L.id;save();if(ch)setTimeout(render,0)}
window.bodyFromAvPrefill=()=>{const B=bodyOf(),w=weightAt(B);return{name:ME&&ME.name||'',sex:B.sex||'',birth:B.birth?isoToBR(B.birth):'',height:B.height?String(B.height):'',weight:w?String(w).replace('.',','):''}};
function bodyOf(st){st=st||S;if(!st.body)st.body={sex:'',birth:'',height:null,weights:[]};return st.body}
function ageAt(birth,dateISO){if(!birth)return null;const d=dateISO?pISO(dateISO):new Date(),b=pISO(birth);let a=d.getFullYear()-b.getFullYear();if(d.getMonth()<b.getMonth()||(d.getMonth()===b.getMonth()&&d.getDate()<b.getDate()))a--;return a}
function weightsSorted(B){return(B.weights||[]).filter(w=>w&&w.kg).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)}
function weightAt(B,dateISO){const w=weightsSorted(B);let v=null;for(const x of w)if(!dateISO||x.date<=dateISO)v=x.kg;return v??(w[0]?w[0].kg:null)}
function bmrOf(B,dateISO){const w=weightAt(B,dateISO),h=+B.height,a=ageAt(B.birth,dateISO);if(!w||!h||a==null||!B.sex)return null;return 10*w+6.25*h-5*a+(B.sex==='F'?-161:5)}
function hrFrom(z){const m=String(z||'').match(/(\d{2,3})/);const v=m?+m[1]:null;return v&&v>=60&&v<=220?v:null}
function firstNum(s){const m=String(s||'').match(/\d+([.,]\d+)?/);return m?num(m[0]):null}
const CARDIO_MET=[[/air bike|assault/i,10],[/corda/i,11],[/spinning|bike indoor/i,8.5],[/bicicleta|ergom|ciclismo/i,6.8],[/el[íi]ptico|transport/i,5],[/escada|stair|step/i,9],[/remo/i,7],[/ski/i,7],[/hidro/i,4],[/nata[çc][ãa]o/i,7],[/tabata|hiit|tiro|intervalado/i,8.5],[/polichinelo/i,8],[/dan[çc]a|zumba/i,6.5],[/boxe|muay/i,7.8],[/futebol|coletivo/i,7],[/t[êe]nis/i,6],[/trilha|hiking/i,6],[/zona 2/i,5.5],[/inclinada/i,6],[/caminhada/i,3.5],[/corrida|run/i,9]];
function cardioMet(name,c){const n=String(name||'');
  if(c.km&&c.min){const v=c.km/(c.min/60);
    if(/bicicleta|bike|ciclismo|spinning|ergom/i.test(n))return v<16?4:v<19?6:v<22?8:v<25?10:12;
    if(/corrida|caminhada|esteira|run|trilha|zona 2/i.test(n)){const mm=v*1000/60;return(v<8?0.1*mm+3.5+(/inclinada/i.test(n)?7:0):0.2*mm+3.5)/3.5}}
  for(const[r,m]of CARDIO_MET)if(r.test(n))return m;return 6}
function strengthMet(rir){return rir==null?5:rir<=1?6:rir<=3?5:3.5}
/* W = treino registrado (log) ou em andamento (active). Retorna {total, active, min, hr} ou null sem perfil. */
function workoutKcal(W,B,live){B=B||bodyOf();const r=bmrOf(B,W.date);if(!r)return null;const kph=r/24;const p=planById(W.planId,S.lib);
  const item=x=>p&&exIn(p,x.exId)?exIn(p,x.exId).e:null;
  let dur=live?elapsedMs(W)/60000:(W.durationSec!=null?W.durationSec/60:((W.finishedAt||0)-(W.startedAt||0))/60000);const durOk=dur>=3&&dur<=300;
  let used=0,total=0,hrUsed=false,nSets=0,rirSum=0,rirN=0,restGuess=0;
  for(const x of W.exercises){const k=x.kind||'load';
    if(k==='cardio'){if(live&&!x.done)continue;const c=x.cardio||{};const m=+c.min||0;if(!m)continue;const hr=hrFrom(c.zone),w=weightAt(B,W.date),a=ageAt(B.birth,W.date);
      if(hr&&w&&a!=null){const kpm=B.sex==='F'?(-20.4022+0.4472*hr-0.1263*w+0.074*a)/4.184:(-55.0969+0.6309*hr+0.1988*w+0.2017*a)/4.184;total+=Math.max(kpm,kph/60)*m;hrUsed=true}
      else total+=cardioMet(x.name,c)*kph*m/60;used+=m}
    else if(k==='wod'){if(live&&!x.done)continue;const w=x.wod||{},e=item(x);const cap=(e&&e.wod&&+e.wod.cap)||12;
      const m=w.format==='ForTime'&&w.time?w.time/60:w.format==='MaxLoad'?10:cap;total+=(w.format==='MaxLoad'?6:9)*kph*m/60;used+=m}
    else if(k==='time'){const d=doneSets(x);if(!d.length)continue;const e=item(x);const rest=((e&&+e.restSec)||60)/60;const m=d.reduce((a,s)=>a+(+s.sec||30),0)/60+rest*Math.max(0,d.length-1);total+=3.8*kph*m/60;used+=m}
    else{const d=doneSets(x);if(!d.length)continue;const e=item(x);nSets+=d.length;restGuess+=d.length*(0.75+((e&&+e.restSec)||90)/60);d.forEach(s=>{if(s.rir!=null){rirSum+=+s.rir;rirN++}})}}
  let smin=0;if(nSets){smin=durOk||live?Math.max(dur-used,0):0;if(!live&&(!durOk||smin<nSets*0.75))smin=Math.max(smin,restGuess);
    let rir=rirN?rirSum/rirN:null;if(rir==null&&p)rir=firstNum(phaseAt(p,W.week).rir);total+=strengthMet(rir)*kph*smin/60}
  const mins=used+smin;if(!mins)return{total:0,active:0,min:0,hr:false};
  return{total:Math.round(total),active:Math.max(0,Math.round(total-kph*mins/60)),min:Math.round(mins),hr:hrUsed}}
function kcalTxt(k){return k?`~${k.total.toLocaleString('pt-BR')} kcal`:''}
function weekKcal(p){const B=bodyOf();const w=progOf(p).week,r=progOf(p).round||1;let s=0,any=false;S.logs.filter(L=>L.planId===p.id&&L.week===w&&(L.round||1)===r).forEach(L=>{const k=workoutKcal(L,B);if(k){s+=k.total;any=true}});return any?s:null}

/* ---------- gráfico de peso ---------- */
function weightChart(B){const w=weightsSorted(B).slice(-40);if(w.length<2)return w.length?`<div class="mu sm">Registre mais pesagens para ver o gráfico.</div>`:'';
  const W=340,H=160,pl=36,pr=10,pt=12,pb=24;const t0=pISO(w[0].date).getTime(),t1=pISO(w[w.length-1].date).getTime()||t0+1;
  let mn=Math.min(...w.map(x=>x.kg)),mx=Math.max(...w.map(x=>x.kg));if(mx-mn<2){mn-=1;mx+=1}
  const X=d=>pl+(W-pl-pr)*((pISO(d).getTime()-t0)/Math.max(1,t1-t0)),Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));
  let g='';for(let k=0;k<=2;k++){const v=mn+(mx-mn)*k/2;g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#22304d"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="#8e9ab3">${fnum(v,1)}</text>`}
  const d=w.map((x,i)=>(i?'L':'M')+X(x.date).toFixed(1)+' '+Y(x.kg).toFixed(1)).join('');
  return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peso corporal">${g}<text x="${pl}" y="${H-4}" font-size="10" fill="#8e9ab3">${dshort(w[0].date)}</text><text x="${W-pr}" y="${H-4}" text-anchor="end" font-size="10" fill="#8e9ab3">${dshort(w[w.length-1].date)}</text><path d="${d}" fill="none" stroke="#3fd1c8" stroke-width="2.5"/>${w.map(x=>`<circle cx="${X(x.date)}" cy="${Y(x.kg)}" r="3.5" fill="#3fd1c8"/>`).join('')}</svg>`}
function bodySummary(B,editable){const w=weightsSorted(B),last=w[w.length-1],a=ageAt(B.birth),r=bmrOf(B);
  const first=w[0];const diff=last&&first&&last!==first?r2(last.kg-first.kg):null;
  return`<div class="stat"><div><b>${last?fnum(last.kg,1):'—'}</b><span>peso (kg)${last?' · '+dshort(last.date):''}</span></div><div><b>${diff!=null?(diff>0?'+':'')+fnum(diff,1):'—'}</b><span>variação desde ${first?dshort(first.date):'—'}</span></div><div><b>${r?Math.round(r).toLocaleString('pt-BR'):'—'}</b><span>metabolismo basal (kcal/dia)</span></div></div>
    ${a!=null||B.height?`<div class="mu sm" style="margin-top:6px">${B.sex==='F'?'Feminino':B.sex==='M'?'Masculino':''}${a!=null?' · '+a+' anos':''}${B.height?' · '+B.height+' cm':''}</div>`:''}`}

/* ---------- ANAMNESE E AVALIAÇÃO FÍSICA ----------
   Guardada no documento de planos (lib.anam) para que o usuário e o master possam editar.
   IMC (OMS) · RCQ (OMS) · Relação cintura/estatura · %G por dobras (Jackson & Pollock 3/7 + Siri)
   ou fita métrica (Marinha dos EUA) · FC máx (Tanaka) · zonas por FC de reserva (Karvonen). */
const PARQ=['Algum médico já disse que você tem problema no coração ou pressão alta?',
 'Você sente dor no peito em repouso, nas atividades do dia a dia ou durante atividade física?',
 'Você perde o equilíbrio por tontura ou perdeu a consciência nos últimos 12 meses?',
 'Você já foi diagnosticado com outra doença crônica (além de coração ou pressão alta)?',
 'Você toma atualmente remédios receitados para alguma doença crônica?',
 'Você tem (ou teve nos últimos 12 meses) problema em ossos, articulações ou tecidos moles que possa piorar com atividade física?',
 'Algum médico já disse que você só deve fazer atividade física com supervisão médica?'];
const CIRC=[['neck','Pescoço'],['chest','Peitoral'],['waist','Cintura'],['abdomen','Abdômen (umbigo)'],['hip','Quadril'],['arm','Braço contraído'],['forearm','Antebraço'],['thigh','Coxa'],['calf','Panturrilha']];
const FOLDS=[['chest','Peitoral'],['midax','Axilar média'],['triceps','Tríceps'],['subscap','Subescapular'],['abd','Abdominal'],['suprail','Suprailíaca'],['thigh','Coxa']];
const JP3={M:['chest','abd','thigh'],F:['triceps','suprail','thigh']};
const ANM={};let ANM_TAB='res';
function anamOf(lib){lib=lib||S.lib;if(!lib.anam)lib.anam={health:{parq:[],obj:'',cond:'',inj:'',meds:'',surg:'',smoke:'',act:'',notes:''},evals:[],sex:'',birth:''};lib.anam.evals=lib.anam.evals||[];lib.anam.health=lib.anam.health||{parq:[]};return lib.anam}
/* contexto: próprio usuário ou usuário gerenciado pelo master */
function anamCtx(uid){if(!uid||uid===ME.id)return{self:true,lib:S.lib,body:bodyOf(),name:ME.name};const m=ANM[uid];return m&&m.lib?{self:false,uid,lib:m.lib,body:m.body||{},name:m.name}:null}
function anamBasics(c,a){const B=c.body||{};return{sex:B.sex||a.sex||'',birth:B.birth||a.birth||'',height:+B.height||null}}
function anamSave(c){if(c.self){commit();return}const m=ANM[c.uid];m.dirty=true;saveAnamRemote(c.uid)}
async function saveAnamRemote(uid){const m=ANM[uid];if(!m||!m.dirty)return;if(!navigator.onLine){toast('Sem internet — anamnese de '+m.name+' NÃO foi salva');return}
  const{data,error}=await SB.from('user_docs').select('program').eq('user_id',uid).maybeSingle();if(error){toast(friendlyErr(error));return}
  const lib=libFrom(data&&data.program)||emptyLib();lib.anam=m.lib.anam;if(m.lib.diet!==undefined)lib.diet=m.lib.diet;
  const{error:e2}=await SB.from('user_docs').update({program:lib,program_edited:Date.now()}).eq('user_id',uid);if(e2){toast('Erro ao salvar: '+friendlyErr(e2));return}
  m.dirty=false;m.lib=lib;toast('Salvo para '+m.name)}
async function loadAnam(u){if(!navigator.onLine){toast('Precisa de internet');return false}
  const{data,error}=await SB.from('user_docs').select('program,state').eq('user_id',u.id).maybeSingle();if(error){toast(friendlyErr(error));return false}
  ANM[u.id]={name:u.name,lib:libFrom(data&&data.program)||emptyLib(),body:(data&&data.state&&data.state.body)||{},dreq:(data&&data.state&&data.state.dreq)||null,dirty:false};return true}
async function openAnamFor(u){if(await loadAnam(u)){ANM_TAB='res';go('anam',{uid:u.id})}}

/* ---------- cálculos ---------- */
function r1(v){return Math.round(v*10)/10}
function imcOf(kg,cm){if(!kg||!cm)return null;const v=kg/Math.pow(cm/100,2);
  const c=v<18.5?['Abaixo do peso','warn']:v<25?['Peso normal','ok']:v<30?['Sobrepeso','warn']:v<35?['Obesidade grau I','bad']:v<40?['Obesidade grau II','bad']:['Obesidade grau III','bad'];return{v:r1(v),txt:c[0],c:c[1]}}
function rcqOf(w,h,sex){if(!w||!h||!sex)return null;const v=w/h,lim=sex==='F'?0.85:0.90;return{v:Math.round(v*100)/100,txt:v>=lim?'Risco aumentado':'Adequado',c:v>=lim?'bad':'ok',lim}}
function rceOf(w,cm){if(!w||!cm)return null;const v=w/cm;return{v:Math.round(v*100)/100,txt:v>=0.6?'Risco alto':v>=0.5?'Risco aumentado':'Adequado',c:v>=0.6?'bad':v>=0.5?'warn':'ok'}}
function bfFolds(E,sex,age){const f=E.folds||{},P=E.protocol||'jp3';if(!sex||age==null)return null;const keys=P==='jp7'?FOLDS.map(x=>x[0]):JP3[sex];
  const vals=keys.map(k=>+f[k]);if(vals.some(v=>!v))return null;const s=vals.reduce((a,b)=>a+b,0);let D;
  if(P==='jp7')D=sex==='M'?1.112-0.00043499*s+0.00000055*s*s-0.00028826*age:1.097-0.00046971*s+0.00000056*s*s-0.00012828*age;
  else D=sex==='M'?1.10938-0.0008267*s+0.0000016*s*s-0.0002574*age:1.0994921-0.0009929*s+0.0000023*s*s-0.0001392*age;
  return{v:r1(495/D-450),sum:r1(s),method:P==='jp7'?'Dobras · Jackson & Pollock 7':'Dobras · Jackson & Pollock 3'}}
function bfTape(E,sex,cm){const c=E.circ||{},n=+c.neck,w=+(sex==='M'?(c.abdomen||c.waist):c.waist),hp=+c.hip;if(!sex||!cm||!n||!w)return null;let v;
  if(sex==='M'){if(w<=n)return null;v=495/(1.0324-0.19077*Math.log10(w-n)+0.15456*Math.log10(cm))-450}
  else{if(!hp||w+hp<=n)return null;v=495/(1.29579-0.35004*Math.log10(w+hp-n)+0.221*Math.log10(cm))-450}
  return v>0&&v<70?{v:r1(v),method:'Fita métrica · Marinha dos EUA'}:null}
function bfClass(v,sex){const t=sex==='F'?[[14,'Essencial','warn'],[21,'Atleta','ok'],[25,'Bom','ok'],[32,'Médio','warn'],[999,'Acima do ideal','bad']]:[[6,'Essencial','warn'],[14,'Atleta','ok'],[18,'Bom','ok'],[25,'Médio','warn'],[999,'Acima do ideal','bad']];for(const[l,n,c]of t)if(v<l)return{txt:n,c}}
function evalCalc(E,k){const sex=k.sex,age=ageAt(k.birth,E.date),cm=+E.height||k.height,kg=+E.weight||null,c=E.circ||{};
  const bf=bfFolds(E,sex,age)||bfTape(E,sex,cm);const out={age,cm,kg,imc:imcOf(kg,cm),rcq:rcqOf(+c.waist,+c.hip,sex),rce:rceOf(+c.waist,cm),bf};
  if(bf&&kg){out.fat=r1(kg*bf.v/100);out.lean=r1(kg-out.fat);out.bfc=bfClass(bf.v,sex)}
  if(age!=null){const fcm=Math.round(208-0.7*age),rhr=+E.rhr||null;out.fcmax=fcm;out.rhr=rhr;
    out.zones=[[50,60,'Z1 · Recuperação'],[60,70,'Z2 · Base aeróbica'],[70,80,'Z3 · Aeróbico moderado'],[80,90,'Z4 · Limiar'],[90,100,'Z5 · Máximo']].map(([a,b,n])=>[n,rhr?Math.round(rhr+(fcm-rhr)*a/100):Math.round(fcm*a/100),rhr?Math.round(rhr+(fcm-rhr)*b/100):Math.round(fcm*b/100)])}
  return out}
function parqAlert(H){return(H.parq||[]).some(x=>x===true)}

/* ---------- telas ---------- */
const clr=c=>c==='ok'?'var(--ok)':c==='bad'?'var(--bad)':'var(--warn)';
function kv(l,v,s,c){return`<div class="row" style="padding:7px 0;border-top:1px solid var(--s3)"><span class="sp">${l}</span><span style="text-align:right"><b>${v}</b>${s?`<div class="xs" style="color:${clr(c)}">${s}</div>`:''}</span></div>`}
function dl(a,b,inv){if(a==null||b==null)return'';const d=r1(a-b);if(!d)return'<span class="mu xs"> =</span>';const good=inv?d<0:d>0;return` <span class="xs" style="color:${good?'var(--ok)':'var(--warn)'}">${d>0?'+':''}${String(d).replace('.',',')}</span>`}
const fz=v=>v==null?'—':String(v).replace('.',',');
VIEWS.anam=function({uid}){const c=anamCtx(uid);if(!c)return hdr('Anamnese','',true)+'<div class="empty">Carregando…</div>';const a=anamOf(c.lib),k=anamBasics(c,a);
  if(ME.role!=='master')ANM_TAB='res';let h=hdr('Avaliação física',c.self?'Medidas e composição corporal':'de '+esc(c.name),true);
  h+=ME.role!=='master'?'':`<div class="seg">${[['res','Resultados'],['aval','Nova medição'],['saude','Saúde']].map(([t,l])=>`<button class="${ANM_TAB===t?'on':''}" data-act="anTab" data-t="${t}" data-uid="${uid||''}">${l}</button>`).join('')}</div>`;
  const AQ=anamQ(c);if(parqAlert(a.health)||(AQ&&(AQ.answers&&AQ.answers.parq||[]).some(x=>x===true)))h+=`<div class="sug down" style="margin:10px 0 0">⚠️ Há resposta <b>"Sim"</b> no questionário de saúde. Recomenda-se avaliação médica antes de aumentar a intensidade dos treinos.</div>`;
  const hasH=k.height||a.evals.some(x=>x.height);const miss=[!k.sex&&'sexo',!k.birth&&'data de nascimento',!hasH&&'altura'].filter(Boolean);
  if(ANM_TAB==='saude')return h+anamSaude(a,k,uid,c);
  if(ANM_TAB==='aval')return h+anamEvalForm(a,k,uid,c);
  const ev=a.evals.slice().sort((x,y)=>x.date<y.date?1:-1);
  if(miss.length)h+=`<div class="card sm mu">Para todos os cálculos falta: <b>${miss.join(', ')}</b>. Preencha na aba <b>Saúde</b>${!hasH?' (a altura vai na avaliação)':''}.</div>`;
  if(!ev.length)return h+(ME.role==='master'?`<div class="empty">Nenhuma medição ainda.<div style="height:10px"></div><button class="btn pri" data-act="anTab" data-t="aval" data-uid="${uid||''}">+ Nova medição</button></div>`:`<div class="empty">Nenhuma avaliação física ainda. Seu treinador registra aqui suas medidas.</div>`);
  const E=ev[0],R=evalCalc(E,k),PE=ev[1],P=PE?evalCalc(PE,k):null,isM=ME.role==='master';
  const t=(l,v,d,sub)=>avTile(l,v,d||sub||'');
  h+=`<div class="card" style="margin-top:10px"><div class="row" style="margin-bottom:8px"><b class="sp" style="font-size:16px">${isoToBR(E.date)}</b>${PE?`<span class="mu xs">comparando com ${isoToBR(PE.date).slice(0,5)}</span>`:''}</div>
    <div class="avt av3">${t('Peso',R.kg?fz(R.kg):'—',P?avDelta(R.kg,P.kg,true,' kg'):'','kg')}${t('% gordura',R.bf?fz(R.bf.v):'—',P&&P.bf&&R.bf?avDelta(R.bf.v,P.bf.v,true):'',R.bfc?R.bfc.txt:'')}${t('IMC',R.imc?fz(R.imc.v):'—','',R.imc?`<span style="color:${clr(R.imc.c)}">${R.imc.txt}</span>`:'')}${t('M. gorda',R.fat!=null?fz(R.fat):'—',P&&P.fat!=null&&R.fat!=null?avDelta(R.fat,P.fat,true,' kg'):'','kg')}${t('M. magra',R.lean!=null?fz(R.lean):'—',P&&P.lean!=null&&R.lean!=null?avDelta(R.lean,P.lean,false,' kg'):'','kg')}${t(R.rcq?'Cint./quadril':'Cint./altura',R.rcq?fz(R.rcq.v):R.rce?fz(R.rce.v):'—','',R.rcq?`<span style="color:${clr(R.rcq.c)}">${R.rcq.txt}</span>`:R.rce?`<span style="color:${clr(R.rce.c)}">${R.rce.txt}</span>`:'')}</div>
    <div class="mu xs" style="margin-top:8px">${R.bf?'% de gordura: '+R.bf.method:`% de gordura: informe as dobras (adipômetro) ou pescoço + ${k.sex==='F'?'cintura + quadril':'abdômen'} (fita).`}</div></div>`;
  const sec=(t,sm,body)=>`<details class="av-sum"><summary><span><b>${t}</b><small>${sm}</small></span><i aria-hidden="true">›</i></summary>${body}</details>`;
  let acc='';
  const cm=CIRC.filter(([x])=>E.circ&&E.circ[x]);
  if(cm.length){const dw=E.circ.waist&&PE&&PE.circ&&PE.circ.waist?r1(+E.circ.waist-+PE.circ.waist):null;
    acc+=sec('Circunferências',`${cm.length} medida${cm.length===1?'':'s'}${dw!=null?` · cintura ${dw>0?'+':dw<0?'−':''}${fz(Math.abs(dw))} cm`:''}`,cm.map(([x,l])=>kv(l,fz(E.circ[x])+' cm'+(PE&&PE.circ&&PE.circ[x]?dl(+E.circ[x],+PE.circ[x],x==='waist'||x==='abdomen'||x==='hip'):''))).join(''))}
  const fo=FOLDS.filter(([x])=>E.folds&&E.folds[x]);
  if(fo.length)acc+=sec('Dobras cutâneas',`${fo.length} dobra${fo.length===1?'':'s'}${R.bf&&R.bf.sum?' · soma '+fz(R.bf.sum)+' mm':''}`,fo.map(([x,l])=>kv(l,fz(E.folds[x])+' mm')).join(''));
  if(R.zones)acc+=sec('Frequência cardíaca',`Máx. ${R.fcmax}${R.rhr?' · repouso '+R.rhr:''} · zonas de treino`,`${kv('FC máxima estimada',R.fcmax+' bpm','Fórmula de Tanaka (208 − 0,7 × idade)','ok')}${kv('FC de repouso',R.rhr?R.rhr+' bpm':'—',R.rhr?'Zonas pela FC de reserva (Karvonen)':'Informe a FC de repouso para zonas mais precisas','ok')}${R.zones.map(([n,a,b])=>kv(n,`${a}–${b} bpm`)).join('')}<div class="mu xs" style="padding:8px 0">Use no campo "Zona / FC média" do cardio. Z2 é a zona de base aeróbica.</div>`);
  acc+=sec('Histórico',`${ev.length} medição${ev.length===1?'':'ões'}${ev.length>1?' desde '+isoToBR(ev[ev.length-1].date).slice(0,5):''}`,ev.map(x=>{const r=evalCalc(x,k);return`<div class="row" style="padding:8px 0;border-top:1px solid var(--s3)"><span class="sp"><b>${isoToBR(x.date)}</b><div class="mu xs">${[r.kg&&fz(r.kg)+' kg',r.imc&&'IMC '+fz(r.imc.v),r.bf&&fz(r.bf.v)+'% G'].filter(Boolean).join(' · ')||'—'}${x.by==='master'?' · pelo administrador':''}</div></span>${isM?`<button class="btn ghost smb" data-act="anEdit" data-id="${x.id}" data-uid="${uid||''}">editar</button>`:''}</div>`}).join(''));
  h+=`<div class="card" style="padding:0 14px">${acc}</div>`;
  if(isM){const u=!c.self&&USERS&&USERS.list&&USERS.list.find(x=>x.id===c.uid),ph=u&&u.info&&u.info.phone;
    h+=`<div class="grid2"><button class="btn pri" data-act="anTab" data-t="aval" data-uid="${uid||''}">+ Nova medição</button>${ph?`<button class="btn" data-act="openWa" data-u="${esc(waURL(ph,msgEvalSum(c.name,E,R,P)))}">Enviar resumo</button>`:'<span></span>'}</div>${ph?'<p class="mu xs" style="margin:6px 2px 0">"Enviar resumo" abre o WhatsApp do aluno com os principais números.</p>':''}`}
  h+=`<p class="mu xs">Valores estimados por fórmulas de campo; servem para acompanhar a evolução e não substituem avaliação profissional.</p>`;
  return h};
function inp(id,l,v,ph,mode){return`<label class="f"><span>${l}</span><input id="${id}" inputmode="${mode||'decimal'}" value="${v??''}" placeholder="${ph||''}"></label>`}
function anamQ(c){if(!window.AV)return null;const m=c.self?(AV.mine&&AV.mine()):(AV.byUser&&AV.byUser(c.uid));return m&&m.list&&m.list[0]||null}
function msgEvalSum(name,E,R,P){const d=(a,b,u)=>a!=null&&b!=null&&r1(a-b)?` (${r1(a-b)>0?'+':'−'}${fz(Math.abs(r1(a-b)))}${u})`:'';const L=[];
  if(R.kg)L.push(`Peso: ${fz(R.kg)} kg${P?d(R.kg,P.kg,' kg'):''}`);if(R.bf)L.push(`Gordura: ${fz(R.bf.v)} %${P&&P.bf?d(R.bf.v,P.bf.v,''):''}`);if(R.lean!=null)L.push(`Massa magra: ${fz(R.lean)} kg${P&&P.lean!=null?d(R.lean,P.lean,' kg'):''}`);if(E.circ&&E.circ.waist)L.push(`Cintura: ${fz(E.circ.waist)} cm`);
  return`Olá, ${firstName(name)}! Resumo da sua avaliação física de ${isoToBR(E.date)}:\n${L.map(x=>'• '+x).join('\n')}\n\nO detalhe completo está no app, na aba Avaliação.`}
function anamSaude(a,k,uid,c){const Q=anamQ(c),A=Q&&Q.answers||{},H=a.health||{};
  let h=`<h3>Dados básicos</h3><div class="card"><div class="grid2"><label class="f" style="margin-top:0"><span>Sexo</span>${sel('',[['','—'],['M','Masculino'],['F','Feminino']],k.sex||A.sex||'','id="anSex"')}</label><label class="f" style="margin-top:0"><span>Nascimento</span><input id="anBirth" data-mask="date" inputmode="numeric" placeholder="DD/MM/AAAA" value="${isoToBR(k.birth||A.birth||'')}"></label></div><button class="btn block" data-act="anSaveBasic" data-uid="${uid||''}" style="margin-top:10px">Salvar dados básicos</button><div class="mu xs" style="margin-top:6px">Usados nos cálculos.${!k.sex&&A.sex||!k.birth&&A.birth?' Preenchidos com o questionário; toque em salvar para usar.':''}</div></div>`;
  const u=!c.self&&USERS&&USERS.list&&USERS.list.find(x=>x.id===c.uid),ph=u&&u.info&&u.info.phone;
  const ask=ph?`<button class="btn" data-act="openWa" data-u="${esc(waURL(ph,msgAnam(c.name)))}">Pedir atualização</button>`:'';
  if(Q){const AVQ=(window.AV&&AV.QS)||[],lb=key=>{const q=AVQ.find(x=>x.k===key);return q?q.l.replace(/\s*\(opcional\)/,''):key},ol=(key,v)=>{const q=AVQ.find(x=>x.k===key);const o=q&&q.opts&&q.opts.find(x=>String(x[0])===String(v));return o?o[1]:v};
    h+=`<h3>Saúde</h3><p class="mu sm" style="margin:-4px 0 6px">Respostas do questionário de <b>${new Date(Q.created_at).toLocaleDateString(LOC())}</b>. Não é preciso preencher de novo.</p>`;
    const yes=(A.parq||[]).map((x,i)=>x===true?i:-1).filter(i=>i>=0);
    if(yes.length)h+=`<div class="sug down" style="margin:0 0 10px"><b>PAR-Q: ${yes.length} resposta${yes.length===1?'':'s'} "Sim"</b>${yes.map(i=>`<div class="xs" style="margin-top:4px">${i+1}. ${esc(PARQ[i])}</div>`).join('')}</div>`;
    else if(Array.isArray(A.parq))h+=`<div class="mu sm" style="margin:0 0 10px">PAR-Q: todas as respostas "Não".</div>`;
    h+=`<div class="card" style="padding:4px 14px">${['injuries','conditions','meds','allergies','goal','train_days'].filter(x=>A[x]!=null&&A[x]!=='').map((x,i)=>`<div style="padding:10px 0;${i?'border-top:1px solid var(--s3)':''}"><div class="mu xs">${esc(lb(x))}</div><div class="sm">${esc(String(ol(x,A[x])))}</div></div>`).join('')||'<div class="mu sm" style="padding:10px 0">Sem respostas de saúde.</div>'}</div>
      <div class="grid2"><button class="btn" data-act="avOpenDet" data-id="${Q.id}" data-uid="${Q.user_id}">Ver questionário</button>${ask||'<span></span>'}</div>`}
  else{h+=`<h3>Saúde</h3><div class="card"><p class="sm" style="margin-top:0">${c.self?'Você ainda não respondeu o questionário.':'O aluno ainda não respondeu o questionário.'} As informações de saúde (PAR-Q, lesões, doenças e remédios) vêm de lá.</p>${c.self?'<button class="btn pri block" data-act="avNew">Responder questionário</button>':ask||'<p class="mu xs">Cadastre o WhatsApp do aluno para pedir pelo app.</p>'}</div>`;
    const old=[['obj','Objetivo'],['act','Atividade física'],['cond','Doenças / condições'],['inj','Lesões'],['surg','Cirurgias'],['meds','Medicamentos'],['smoke','Tabagismo / álcool'],['notes','Observações']].filter(([f])=>H[f]);
    if(old.length||(H.parq||[]).some(x=>x!=null))h+=`<h3>Anotações anteriores</h3><div class="card" style="padding:4px 14px">${(H.parq||[]).some(x=>x===true)?'<div class="sm" style="padding:10px 0;color:var(--warn)">PAR-Q com resposta "Sim"</div>':''}${old.map(([f,l],i)=>`<div style="padding:10px 0;border-top:1px solid var(--s3)"><div class="mu xs">${l}</div><div class="sm">${esc(H[f])}</div></div>`).join('')}</div><p class="mu xs">Registradas na versão anterior do app.</p>`}
  return h}
function anamHealthForm(a,k,uid){const H=a.health;
  let h=`<h3>Dados básicos</h3><div class="card"><div class="grid2"><label class="f" style="margin-top:0"><span>Sexo</span>${sel('',[['','—'],['M','Masculino'],['F','Feminino']],k.sex,'id="anSex"')}</label><label class="f" style="margin-top:0"><span>Nascimento</span><input id="anBirth" data-mask="date" inputmode="numeric" placeholder="DD/MM/AAAA" value="${isoToBR(k.birth)}"></label></div><div class="mu xs" style="margin-top:6px">Usados nos cálculos. Se já estiverem no Perfil corporal (Perfil), prevalecem os de lá.</div></div>`;
  h+=`<h3>Prontidão para atividade física (PAR-Q)</h3><div class="card" style="padding:4px 14px">${PARQ.map((q,i)=>`<div style="padding:9px 0;border-top:${i?'1px solid var(--s3)':'0'}"><div class="sm">${i+1}. ${q}</div><div class="row" style="gap:8px;margin-top:6px">${[['1','Sim'],['0','Não']].map(([v,l])=>`<label class="chip" style="display:inline-flex;gap:6px;align-items:center"><input type="radio" name="pq${i}" value="${v}" ${H.parq[i]===(v==='1')?'checked':''}> ${l}</label>`).join('')}</div></div>`).join('')}</div>`;
  h+=`<h3>Histórico</h3><div class="card">${[['anObj','Objetivo','obj','ex: hipertrofia, emagrecimento, condicionamento'],['anAct','Atividade física atual','act','ex: musculação 5×/sem há 2 anos'],['anCond','Doenças / condições de saúde','cond','ex: nenhuma'],['anInj','Lesões, dores ou limitações','inj','ex: dor no ombro direito em supino'],['anSurg','Cirurgias','surg',''],['anMeds','Medicamentos em uso','meds',''],['anSmoke','Tabagismo / álcool','smoke',''],['anNotes','Observações','notes','sono, alimentação, estresse…']].map(([id,l,f,ph])=>`<label class="f"><span>${l}</span><textarea id="${id}" rows="2" placeholder="${ph}">${esc(H[f]||'')}</textarea></label>`).join('')}
    <button class="btn pri block" data-act="anSaveHealth" data-uid="${uid||''}" style="margin-top:10px">Salvar</button></div>`;
  return h}
function anamEvalForm(a,k,uid,c){const E=ANM_EDIT?a.evals.find(x=>x.id===ANM_EDIT):null;const last=a.evals.slice().sort((x,y)=>x.date<y.date?1:-1)[0];
  const e=E||{date:iso(new Date()),weight:c.self?weightAt(bodyOf()):(weightsSorted(c.body||{}).slice(-1)[0]||{}).kg,height:k.height,circ:{},folds:{},protocol:(last&&last.protocol)||'jp3',rhr:last&&last.rhr};
  let h=`<h3>${E?'Editar avaliação':'Nova avaliação'}</h3><div class="card"><div class="grid2"><label class="f" style="margin-top:0"><span>Data</span><input id="evDate" data-mask="date" inputmode="numeric" value="${isoToBR(e.date)}"></label>${inp('evRhr','FC de repouso (bpm)',e.rhr,'ex: 62','numeric').replace('class="f"','class="f" style="margin-top:0"')}</div>
    <div class="grid2">${inp('evW','Peso (kg)',e.weight,'ex: 82,5')}${inp('evH','Altura (cm)',e.height,'ex: 175','numeric')}</div></div>`;
  h+=`<h3>Circunferências (cm)</h3><div class="card"><div class="grid2">${CIRC.map(([x,l])=>inp('ec_'+x,l,e.circ[x],'')).join('')}</div><div class="mu xs" style="margin-top:6px">Para o % de gordura pela fita: pescoço + ${k.sex==='F'?'cintura + quadril':'abdômen'}. Cintura + quadril também calculam a relação cintura/quadril.</div></div>`;
  h+=`<h3>Dobras cutâneas (mm) — opcional</h3><div class="card"><label class="f" style="margin-top:0"><span>Protocolo</span>${sel('',[['jp3','Jackson & Pollock 3 dobras'],['jp7','Jackson & Pollock 7 dobras']],e.protocol,'id="evProt"')}</label>
    <div class="grid2">${FOLDS.map(([x,l])=>inp('ef_'+x,l+((JP3[k.sex||'M']||[]).includes(x)?' •':''),e.folds[x],'')).join('')}</div><div class="mu xs" style="margin-top:6px">• = as 3 dobras do protocolo de 3${k.sex?'':' (masculino; marque o sexo na aba Saúde)'}. O de 7 usa todas. Com as dobras preenchidas, elas têm prioridade sobre a fita.</div></div>
    <button class="btn pri block" data-act="anSaveEval" data-uid="${uid||''}">${E?'Salvar alterações':'Salvar avaliação'}</button>${E?`<div style="height:8px"></div><button class="btn block" data-act="anDelEval" data-id="${E.id}" data-uid="${uid||''}" style="color:var(--bad)">Excluir avaliação</button>`:''}`;
  return h}
let ANM_EDIT=null;
Object.assign(ACT,{
  anOpen:d=>{ANM_TAB='res';ANM_EDIT=null;go('anam',{})},
  dietOpenUser:async d=>{const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.id);if(!u)return;DLIST=null;if(await loadAnam(u))go('dieta',{uid:u.id})},
  anOpenUser:d=>{const u=USERS.list.find(x=>x.id===d.id);ANM_EDIT=null;openAnamFor(u)},
  anTab:d=>{ANM_TAB=d.t;ANM_EDIT=null;render();scrollTo(0,0)},
  anEdit:d=>{ANM_TAB='aval';ANM_EDIT=d.id;render();scrollTo(0,0)},
  anSaveBasic:d=>{const c=anamCtx(d.uid);const a=anamOf(c.lib);const b=$('#anBirth').value.trim(),bi=b?brToISO(b):'';if(b&&!bi){toast('Data de nascimento inválida (DD/MM/AAAA)');return}a.sex=$('#anSex').value;a.birth=bi||'';anamSave(c);if(c.self)toast('Salvo');render()},
  anSaveHealth:d=>{const c=anamCtx(d.uid);const a=anamOf(c.lib),H=a.health;
    const b=$('#anBirth').value.trim(),bi=b?brToISO(b):'';if(b&&!bi){toast('Data de nascimento inválida (DD/MM/AAAA)');return}
    a.sex=$('#anSex').value;a.birth=bi||'';H.parq=PARQ.map((_,i)=>{const r=document.querySelector(`input[name="pq${i}"]:checked`);return r?r.value==='1':null});
    [['anObj','obj'],['anAct','act'],['anCond','cond'],['anInj','inj'],['anSurg','surg'],['anMeds','meds'],['anSmoke','smoke'],['anNotes','notes']].forEach(([id,f])=>H[f]=$('#'+id).value.trim());
    H.updated=Date.now();H.by=c.self?'self':'master';anamSave(c);if(c.self)toast('Anamnese salva');ANM_TAB='res';render();scrollTo(0,0)},
  anSaveEval:d=>{const c=anamCtx(d.uid);const a=anamOf(c.lib);const dt=brToISO($('#evDate').value);if(!dt){toast('Data inválida (DD/MM/AAAA)');return}
    const g=id=>{const v=num($('#'+id).value);return v&&v>0?v:null};
    const E=(ANM_EDIT&&a.evals.find(x=>x.id===ANM_EDIT))||{id:uid36('av')};
    Object.assign(E,{date:dt,weight:g('evW'),height:g('evH'),rhr:g('evRhr'),protocol:$('#evProt').value,circ:{},folds:{},by:c.self?'self':'master',at:Date.now()});
    CIRC.forEach(([x])=>{const v=g('ec_'+x);if(v)E.circ[x]=v});FOLDS.forEach(([x])=>{const v=g('ef_'+x);if(v)E.folds[x]=v});
    if(!a.evals.includes(E))a.evals.push(E);
    if(c.self){const B=bodyOf();if(E.weight&&!(B.weights||[]).some(w=>w.date===dt)){B.weights=B.weights||[];B.weights.push({date:dt,kg:E.weight})}if(E.height&&!B.height)B.height=E.height}
    anamSave(c);if(c.self)toast('Avaliação salva');ANM_EDIT=null;ANM_TAB='res';render();scrollTo(0,0)},
  anDelEval:d=>{const c=anamCtx(d.uid);const a=anamOf(c.lib);confirmBox('Excluir avaliação','<p>Esta avaliação será apagada.</p>','Excluir',()=>{a.evals=a.evals.filter(x=>x.id!==d.id);anamSave(c);ANM_EDIT=null;ANM_TAB='res';render()},true)}
});

/* ---------- EVOLUÇÃO ---------- */
function exOptions(p,selId){return p.sessions.map(s=>`<optgroup label="${esc(s.name)}">${s.exercises.map(e=>`<option value="${e.id}" ${e.id===selId?'selected':''}>${KIND_ICON[e.kind]||''} ${esc(e.name)}</option>`).join('')}</optgroup>`).join('')}
function chart(e,p){const N=weeksOf(p),W=340,H=190,pl=36,pr=10,pt=12,pb=26;const plan=Array.from({length:N},(_,i)=>planFor(e,i+1));
  const act=Array(N).fill(null);S.logs.filter(L=>L.planId===p.id).forEach(L=>{const x=L.exercises.find(x=>x.exId===e.id);if(x&&L.week>=1&&L.week<=N){const t=topKg(x);if(t!=null)act[L.week-1]=Math.max(act[L.week-1]??0,t)}});
  const vals=[...plan,...act].filter(v=>v!=null);if(!vals.length)return'<div class="empty">Sem dados para o gráfico ainda.</div>';
  let mn=Math.min(...vals),mx=Math.max(...vals);if(mn===mx){mn-=5;mx+=5}const pad=(mx-mn)*.1;mn=Math.max(0,mn-pad);mx+=pad;
  const X=i=>pl+(W-pl-pr)*(N>1?i/(N-1):.5),Y=v=>pt+(H-pt-pb)*(1-(v-mn)/(mx-mn));
  const line=arr=>{let d='',pen=false;arr.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1);pen=true});return d};
  let g='';for(let k=0;k<=3;k++){const v=mn+(mx-mn)*k/3;g+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#22304d"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="#8e9ab3">${Math.round(v)}</text>`}
  const step=Math.ceil(N/12);const xl=Array.from({length:N},(_,i)=>i%step?'':`<text x="${X(i)}" y="${H-4}" text-anchor="middle" font-size="10" fill="#8e9ab3">S${i+1}</text>`).join('');
  const bw=(W-pl-pr)/Math.max(N,1);const ph=Array.from({length:N},(_,i)=>`<rect x="${X(i)-bw/2+1}" y="${H-pb+6}" width="${bw-2}" height="3" rx="1.5" class="pc-${esc(phaseAt(p,i+1).color)}" style="fill:var(--pc)"/>`).join('');
  const dots=act.map((v,i)=>v==null?'':`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="#1f6bff" stroke="#05070d" stroke-width="2"/>`).join('');
  return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Planejado vs executado">${g}${ph}${xl}<path d="${line(plan)}" fill="none" stroke="#8e9ab3" stroke-width="2" stroke-dasharray="4 4"/><path d="${line(act)}" fill="none" stroke="#1f6bff" stroke-width="2.5"/>${dots}</svg>
   <div class="row sm mu" style="justify-content:center;gap:16px;margin-top:4px"><span><span style="display:inline-block;width:16px;border-top:2px dashed #8e9ab3;vertical-align:middle"></span> Planejado</span><span><span style="display:inline-block;width:16px;border-top:3px solid #1f6bff;vertical-align:middle"></span> Executado</span></div>`}
function evoBody(itemId){const p=myActive();const f=p&&exIn(p,itemId);
  const entries=[];S.logs.forEach(L=>{const x=L.exercises.find(x=>x.exId===itemId);if(x&&exHasData(x))entries.push({L,x})});
  const kind=f?f.e.kind:(entries[0]&&entries[0].x.kind)||'load';if(!f&&!entries.length)return'<div class="empty">Selecione um exercício.</div>';
  let h='';const rec=entries.slice().reverse();
  if(kind==='cardio'){const km=entries.reduce((a,{x})=>a+(x.cardio.km||0),0),mn=entries.reduce((a,{x})=>a+(x.cardio.min||0),0);let best=null;entries.forEach(({x})=>{const c=x.cardio;if(c.min&&c.km){const pc=c.min/c.km;if(best==null||pc<best)best=pc}});
    h+=`<div class="stat"><div><b>${fnum(km,1)}</b><span>km no total</span></div><div><b>${fnum(mn/60,1)} h</b><span>tempo total</span></div><div><b>${best?mmss(best*60):'—'}</b><span>melhor ritmo /km</span></div></div>`;
    if(rec.length)h+=`<h3>Registros</h3><div class="card" style="padding:6px 10px"><table><tr><th>Data</th><th>Min</th><th>Km</th><th>Ritmo</th><th>Zona</th></tr>${rec.map(({L,x})=>`<tr class="tap" data-act="openLog" data-id="${L.id}"><td>${dshort(L.date)}</td><td>${fnum(x.cardio.min,0)}</td><td>${fnum(x.cardio.km,2)}</td><td>${pace(x.cardio.min,x.cardio.km)}</td><td>${esc(x.cardio.zone||'')}</td></tr>`).join('')}</table></div>`;return h}
  if(kind==='wod'){h+=`<div class="stat"><div><b>${entries.length}</b><span>vezes feito</span></div><div><b style="font-size:15px">${rec[0]?esc(wodScore(rec[0].x.wod)):'—'}</b><span>último resultado</span></div><div><b style="font-size:15px">${f?esc(f.e.wod.format):''}</b><span>formato</span></div></div>`;
    if(f&&f.e.wod.desc)h+=`<div class="wod">${esc(f.e.wod.desc)}</div>`;
    if(rec.length)h+=`<h3>Resultados</h3><div class="card" style="padding:6px 10px"><table><tr><th>Data</th><th>Resultado</th></tr>${rec.map(({L,x})=>`<tr class="tap" data-act="openLog" data-id="${L.id}"><td>${dshort(L.date)}</td><td>${esc(wodScore(x.wod))}</td></tr>`).join('')}</table></div>`;return h}
  if(kind==='time'){let best=0;entries.forEach(({x})=>doneSets(x).forEach(s=>{if((s.sec||0)>best)best=s.sec}));
    h+=`<div class="stat"><div><b>${best?best+'s':'—'}</b><span>melhor tempo</span></div><div><b>${entries.length}</b><span>sessões</span></div><div><b>${rec[0]?esc(exSummary(rec[0].x)):'—'}</b><span>última</span></div></div>`;
    if(rec.length)h+=`<h3>Registros</h3><div class="card" style="padding:6px 10px"><table><tr><th>Data</th><th>Séries</th></tr>${rec.map(({L,x})=>`<tr class="tap" data-act="openLog" data-id="${L.id}"><td>${dshort(L.date)}</td><td>${esc(exSummary(x))}</td></tr>`).join('')}</table></div>`;return h}
  let best=0,bestE=0,bestEtxt='',bestR=0;entries.forEach(({x})=>doneSets(x).forEach(s=>{if((s.kg||0)>best)best=s.kg;if((s.reps||0)>bestR)bestR=s.reps;const r=e1rm(s.kg,s.reps);if(r>bestE){bestE=r;bestEtxt=`${fkg(s.kg)}×${s.reps}`}}));
  h+=kind==='bw'&&!best?`<div class="stat"><div><b>${bestR||'—'}</b><span>mais reps numa série</span></div><div><b>${entries.length}</b><span>sessões</span></div><div><b>${rec[0]?esc(exSummary(rec[0].x)):'—'}</b><span>última</span></div></div>`
    :`<div class="stat"><div><b>${best?fkg(best):'—'}</b><span>maior carga (kg)</span></div><div><b>${bestE?fkg(Math.round(bestE*10)/10):'—'}</b><span>1RM est. ${bestEtxt?'('+bestEtxt+')':''}</span></div><div><b>${entries.length}</b><span>sessões</span></div></div>`;
  if(f&&p)h+=`<div class="card">${chart(f.e,p)}</div>`;
  if(rec.length)h+=`<h3>Registros</h3><div class="card" style="padding:6px 10px"><table><tr><th>Data</th><th>Sem</th><th>Séries</th><th>1RM</th></tr>${rec.map(({L,x})=>{const r=Math.max(0,...doneSets(x).map(s=>e1rm(s.kg,s.reps)));return`<tr class="tap" data-act="openLog" data-id="${L.id}"><td>${dshort(L.date)}</td><td>${L.week}${L.planId!==(p&&p.id)?'<span class="mu xs"> *</span>':''}</td><td>${esc(exSummary(x))}</td><td>${r?fkg(Math.round(r*10)/10):'—'}</td></tr>`}).join('')}</table>${rec.some(({L})=>L.planId!==(p&&p.id))?'<div class="mu xs" style="padding:6px 4px">* feito em outro plano</div>':''}</div>`;
  return h}
function prEvents(){const best={},ev=[];S.logs.forEach(L=>L.exercises.forEach(x=>{if(x.kind!=='load'&&x.kind!=='bw')return;const d=doneSets(x).filter(t=>t.kg!=null);if(!d.length)return;
  const top=d.reduce((a,t)=>t.kg>a.kg||(t.kg===a.kg&&(t.reps||0)>(a.reps||0))?t:a);const k=x.cat||norm(x.name);const b=best[k];
  if(b!=null&&top.kg>b)ev.push({L,x,kg:top.kg,reps:top.reps});if(b==null||top.kg>b)best[k]=top.kg}));return ev}
VIEWS.evolucao=function(){const p=myActive();let h=hdr('Progresso',p?esc(p.name):'',false,syncBadge())+progSeg('evo');
  const ym=ymOf(new Date()),mLogs=S.logs.filter(L=>L.date.startsWith(ym)),prs=prEvents(),mPR=prs.filter(e=>e.L.date.startsWith(ym)).length;
  const vol=mLogs.reduce((a,L)=>a+logVolume(L),0);
  h+=`<div class="stat3"><div><span>Treinos no mês</span><b>${mLogs.length}</b></div><div><span>Recordes</span><b>${mPR}</b></div><div><span>Peso movido</span><b>${vol>=1000?(vol/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' t':Math.round(vol)+' kg'}</b></div></div>`;
  h+=calendarHTML(S.logs,'me',true,true);
  if(prs.length){h+=`<div class="card"><b>Recordes recentes</b>${prs.slice(-3).reverse().map(e=>{const k=e.x.cat&&MIDIA[e.x.cat]?e.x.cat:null,u=k&&fotoDe(k,0),nw=(Date.now()-pISO(e.L.date).getTime())<8*864e5;return`<div class="li2 nob">${u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:40px;height:40px">`:`<span class="thumb ph" style="width:40px;height:40px">🏆</span>`}<span class="t"><b>${esc(e.x.name)}</b><span class="mu sm">${fkg(e.kg)} kg${e.reps?' × '+e.reps:''} · ${dshort(e.L.date)}</span></span>${nw?'<span class="newb">NOVO</span>':''}</div>`}).join('')}</div>`}
  if(p&&p.sessions.some(s=>s.exercises.length)){let sel=S.settings.progEx;if(!sel||!exIn(p,sel)){const L=S.logs[S.logs.length-1];const c=L&&L.exercises.find(x=>exIn(p,x.exId));sel=c?c.exId:(p.sessions.find(s=>s.exercises.length)||{exercises:[{}]}).exercises[0].id}
    const f=exIn(p,sel),e=f&&f.e;
    if(e){const ent=[];S.logs.forEach(L=>{const x=L.exercises.find(x=>x.exId===e.id);if(x&&exHasData(x))ent.push({L,x})});const k=midiaKey(e),u=k&&fotoDe(k,0);
      h+=`<div class="card"><div class="row" style="gap:10px">${u?`<img class="thumb" src="${u}" alt="" style="width:44px;height:44px">`:''}<div class="sp" style="min-width:0"><span class="mu xs">Exercício</span><div class="b">${esc(e.name)}</div></div><label class="trocar"><span class="sr">Trocar exercício do gráfico</span><select id="exSel">${exOptions(p,sel)}</select><span class="btn smb" aria-hidden="true">Trocar</span></label></div>`;
      if(usesLoad(e)){const tops=ent.map(({x})=>topKg(x)).filter(v=>v!=null),last=tops[tops.length-1],firstI=Math.max(0,tops.length-8),d=tops.length>1?r2(last-tops[firstI]):null;
        let best=null,bestL=null;ent.forEach(({L,x})=>doneSets(x).forEach(t=>{if(t.kg!=null&&(!best||t.kg>best.kg||(t.kg===best.kg&&(t.reps||0)>(best.reps||0)))){best=t;bestL=L}}));
        h+=`<div class="row" style="gap:8px;margin-top:10px;align-items:baseline"><span class="bignum">${last!=null?fkg(last)+' kg':'—'}</span>${d?`<span class="${d>0?'ok':'mu'} sm b">${d>0?'+':''}${fkg(d)} kg em ${tops.length-firstI} treinos</span>`:''}</div>${sparkSVG(tops.slice(-8))||'<p class="mu sm">Faça mais treinos para ver o gráfico.</p>'}${best?`<p class="mu sm" style="margin:6px 0 0">Melhor série: ${fkg(best.kg)} kg${best.reps?' × '+best.reps:''} em ${dshort(bestL.date)}</p>`:''}`}
      else h+=ent.length?`<p class="sm" style="margin:10px 0 0">Última vez (${dshort(ent[ent.length-1].L.date)}): ${esc(exSummary(ent[ent.length-1].x))}</p>`:'<p class="mu sm">Ainda sem registros.</p>';
      h+=`<button class="lnk" data-act="go" data-v="evo" data-id="${e.id}">Ver detalhes ›</button></div>`}}
  {const B=bodyOf(),ws=weightsSorted(B),wk=weightAt(B);const m0=ws.filter(x=>x.date<ym+'-01').pop(),dm=wk&&m0?r2(wk-m0.kg):null;const kw=p&&weekKcal(p);
   h+=`<div class="card"><div class="row" style="gap:10px"><div class="sp"><span class="mu xs">Peso corporal</span><div><span class="bignum" style="font-size:22px">${wk?fnum(wk,1)+' kg':'—'}</span> ${dm!=null?`<span class="mu sm">${dm>0?'+':''}${fnum(dm,1)} kg no mês</span>`:''}</div></div>${ws.length>1?`<div style="width:110px">${sparkSVG(ws.slice(-8).map(x=>x.kg)).replace('stroke="var(--ac)"','stroke="var(--acu)"').replace('fill="var(--ac)"','fill="var(--acu)"')}</div>`:''}</div>
     <div class="row" style="margin-top:8px"><button class="btn pri smb sp" data-act="addWeight">+ Registrar peso</button>${ws.length?'<button class="btn smb sp" data-act="go" data-v="weights">Ver registros</button>':''}</div>${kw!=null?`<p class="mu xs" style="margin:8px 0 0">Gasto estimado na semana: ~${kw.toLocaleString('pt-BR')} kcal</p>`:''}</div>`}
  return h};
VIEWS.evo=function({id}){const f=findExAny(id);return hdr(f?f.e.name:'Evolução',f?esc(f.s.name):'',true)+evoBody(id)};

/* ---------- HISTÓRICO ---------- */
VIEWS.historico=function(){let h=hdr('Progresso',`${S.logs.length} treino${S.logs.length===1?'':'s'} registrado${S.logs.length===1?'':'s'}`,false,syncBadge())+progSeg('hist');
  if(!S.logs.length)return h+'<div class="empty">Nenhum treino ainda.<br>Comece pela aba <b>Hoje</b>.</div>';
  h+=calendarHTML(S.logs,'me',true);
  let curM='';S.logs.slice().reverse().forEach(L=>{const m=pISO(L.date).toLocaleDateString(LOC(),{month:'long',year:'numeric'});if(m!==curM){if(curM)h+='</div>';h+=`<h3>${esc(m)}</h3><div class="card" style="padding:4px 14px">`;curM=m}
    const dur=L.durationSec!=null?Math.round(L.durationSec/60):L.finishedAt&&L.startedAt?Math.round((L.finishedAt-L.startedAt)/60000):null;const ns=L.exercises.reduce((a,x)=>a+(x.kind==='cardio'||x.kind==='wod'?1:doneSets(x).length),0);const vol=logVolume(L);
    h+=`<div class="li tap" data-act="openLog" data-id="${L.id}"><span class="pill" style="min-width:52px;text-align:center">${dshort(L.date)}</span><div class="t"><b>${esc(L.name)}</b><span class="mu sm">${esc(L.planName||'')} · S${L.week} · ${ns} séries/blocos${vol?' · '+(vol/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' t':''}${dur?` · ${dur} min`:''}${(k=>k&&k.total?' · 🔥 '+kcalTxt(k):'')(workoutKcal(L))}</span></div><span class="mu">›</span></div>`});
  return h+'</div>'};
VIEWS.log=function({id}){const L=S.logs.find(l=>l.id===id);if(!L)return hdr('Registro','',true)+'<div class="empty">Não encontrado</div>';
  const dur=L.durationSec!=null?Math.round(L.durationSec/60):L.finishedAt&&L.startedAt?Math.round((L.finishedAt-L.startedAt)/60000):null;
  let h=hdr(L.name,`${dlong(L.date)} · ${esc(L.planName||'')} · S${L.week}${dur?` · ${dur} min`:''}`,true);
  {const k=workoutKcal(L);h+=k?`<div class="card"><div class="row"><span class="kd">🔥</span><div class="sp"><b>${kcalTxt(k)}</b> <span class="mu sm">gasto estimado</span><div class="mu sm">~${k.active} kcal ativas · ${k.min} min${k.hr?' · cardio pela FC':''}</div></div></div><div class="mu xs" style="margin-top:6px">Estimativa pelo seu metabolismo basal e pela intensidade de cada bloco (±20–30%). "Ativas" é comparável às calorias ativas do relógio; o total inclui o metabolismo de repouso.</div></div>`:`<div class="card sm mu">🔥 Preencha seu <b>perfil corporal</b> em Perfil para ver o gasto calórico estimado.</div>`}
  h+=`<p class="mu sm">Toque nos valores para corrigir.</p>`;
  L.exercises.forEach((x,i)=>{h+=`<div class="card ex"><b>${KIND_ICON[x.kind]||''} ${esc(x.name)}</b>`;
    if(x.kind==='cardio'||x.kind==='wod')h+=`<div class="sm" style="margin-top:6px">${esc(exSummary(x))}</div>`;
    else{const cols=x.kind==='time'?['kg','sec']:['kg','reps','rir'];const gt=`grid-template-columns:26px ${cols.map(()=>'1fr').join(' ')}`;
      h+=`<div class="sg hd2" style="${gt}"><span>#</span>${cols.map(c=>`<span>${c==='sec'?'seg':c}</span>`).join('')}</div>${x.sets.map((s,j)=>`<div class="sg ${s.t?'st-'+s.t:''}" style="${gt}"><span>${setLbl(x.sets,j)}</span>${cols.map(c=>`<input data-lf="${c}" data-lid="${L.id}" data-i="${i}" data-j="${j}" inputmode="decimal" value="${s[c]??''}">`).join('')}</div>`).join('')}`}
    h+=`</div>`});
  if(L.note)h+=`<div class="card sm">📝 ${esc(L.note)}</div>`;
  h+=`<button class="btn block" data-act="delLog" data-id="${L.id}" style="color:var(--bad)">Excluir registro</button>`;return h};

/* ---------- AJUSTES ---------- */
function aitem(act,t,d,x){return`<button class="aitem" data-act="${act}" ${x||''}><span class="t"><b>${t}</b>${d?`<span class="mu sm">${d}</span>`:''}</span><span class="mu" aria-hidden="true">›</span></button>`}
function initials(n){return String(n||'?').trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase()||'?'}
VIEWS.ajustes=function(){const st=S.settings,p=myActive(),isM=ME.role==='master';
  let h=`<div class="hd prof"><span class="av">${esc(initials(ME.name))}</span><div class="sp" style="min-width:0"><h1>${esc(ME.name||'Ajustes')}</h1><div class="mu sm">${isM?'Master · ':''}versão ${APP_VERSION}</div></div><span class="row" style="gap:6px">${saveBtn()}${syncBadge()}</span></div>`;
  const coach=isM&&!V.own;
  if(coach)h+=`<div class="sec">Meu treino</div><div class="card"><b>Usar o app como aluno</b><p class="mu sm" style="margin:6px 0 10px">Abre Hoje, Treinos e Progresso do seu próprio treino. Para voltar, use "Voltar ao modo treinador" em Ajustes.</p><button class="btn pri block" data-act="ownOn">Abrir meu treino</button></div>`;
  if(isM&&V.own)h+=`<div class="card" style="border-left:4px solid var(--ac)"><div class="sm"><b>Você está no modo aluno.</b> Aqui aparece o seu próprio treino.</div><button class="btn block" data-act="ownOff" style="margin-top:8px">Voltar ao modo treinador</button></div>`;
  const lib=S.lib,act=planById(lib.activeId,lib),others=lib.plans.filter(x=>x!==act),fin=others.filter(x=>S.prog[x.id]&&S.prog[x.id].week>weeksOf(x)).length;
  {const av=window.AV&&AV.mine?AV.mine():null,q=av&&av.list&&av.list[0],ev=(anamOf(S.lib).evals||[]).slice().sort((x,y)=>(y.date||'').localeCompare(x.date||''))[0];
    h+=`<div class="sec">Avaliação</div><div class="card alist">${aitem('go',isM?'Avaliações':'Minha avaliação',isM?'Suas medidas e as avaliações dos alunos':[ev?'Medição em '+isoToBR(ev.date):'Sem medição',q?'questionário respondido':'questionário pendente'].join(' · '),'data-v="avaliacao"')}${isM?aitem('avLink','Link para novas avaliações','Copie ou envie para novos alunos'):''}</div>`}
  if(!coach)h+=`<div class="sec">Meu treino</div><div class="card alist">${aitem('go','Planos de treino',`${act?'1 em andamento':'nenhum em andamento'} · ${others.length-fin} próximo${others.length-fin===1?'':'s'} · ${fin} finalizado${fin===1?'':'s'}`,'data-v="planos"')}${p?aitem('go','Ajustar semana do plano',`${esc(p.name)} · semana ${Math.min(progOf(p).week,weeksOf(p))} de ${weeksOf(p)}`,'data-v="ajsemana"'):''}${aitem('go','Perfil corporal','Sexo, nascimento, altura e peso · usados nas calorias','data-v="meusdados"')}${metOn(S&&S.lib)||isM?aitem('go','Métodos de treino','Drop set, rest-pause, cluster e outros','data-v="metodos"'):''}</div>`;
  if(!isM)h+=myFinCard()+myInfoCard();
  {const tp=themePref();h+=`<div class="sec">Aparência e uso</div><div class="card"><b>Tema</b><div class="seg" style="margin-top:8px">${[['light','Claro'],['dark','Escuro'],['auto','Auto']].map(([k,l])=>`<button class="${tp===k?'on':''}" data-act="setTheme" data-t="${k}">${l}</button>`).join('')}</div><p class="mu xs" style="margin:6px 2px 0">Auto segue o modo claro/escuro do celular. Vale só para este aparelho. O ícone do app acompanha o tema escolhido quando o app é adicionado à tela de início.</p>
    <div class="sw" style="border-top:1px solid var(--s3);margin-top:12px;padding-top:12px"><span>Mostrar opções avançadas<div class="mu xs">Fases, repetições de sobra (RIR) e progressão de carga sempre abertas.</div></span><input type="checkbox" data-sf="adv" ${st.adv?'checked':''}></div></div>
    <div class="card alist">${aitem('go','Idioma',langLabel(),'data-v="idioma"')}</div>
    ${coach?'':`<div class="card alist">${aitem('go','Durante o treino','Som do descanso, aviso de 5 s, tela ligada e pausa automática','data-v="treinoopts"')}</div>`}`}
  if(coach)h+=`<div class="sec">Treinador</div><div class="card alist">${aitem('openManual','Manual do treinador','PDF com todas as funcionalidades do app')}${aitem('go','Privacidade (LGPD)','Responsável pelos dados e encarregado','data-v="lgpdcfg"')}</div>`;
  if(!isM)h+=`<div class="sec">Privacidade</div><div class="card alist">${aitem('preqNew','Pedir exclusão dos meus dados',S.preq?'Pedido enviado em '+new Date(S.preq.at).toLocaleDateString(LOC()):'Avaliações, fotos e dados pessoais (LGPD)')}</div>`;
  h+=`<div class="sec">Dados e ajuda</div><div class="card alist">${isM?aitem('go','Backup: exportar ou importar',st.lastBackup?'Último: '+new Date(st.lastBackup).toLocaleDateString(LOC()):'Cópia extra dos seus dados','data-v="backup"'):''}${aitem('go','Ajuda e significado dos termos','','data-v="ajuda"')}${aitem('go','Créditos das fotos e textos','','data-v="creditos"')}</div>`;
  h+=`<div class="card"><div class="mu sm">${esc(ME.email||'')}</div><div class="sm" style="margin:6px 0 10px">${syncText()}</div><button class="btn block" data-act="syncNow">Sincronizar agora</button><div style="height:8px"></div><button class="btn block" data-act="logout" style="color:var(--bad)">Sair da conta</button></div>`;
  return h};
/* Idioma: escolha salva no aparelho (I18N) e na conta (S.settings.lang), para valer ao trocar de celular */
function langLabel(){const p=window.I18N?I18N.pref():'auto',N=window.I18N?I18N.NAMES:{pt:'Português (Brasil)'};return p==='auto'?'Automático · '+N[I18N.lang||'pt']:N[p]||N.pt}
function langSync(){if(!window.I18N||!S||!S.settings)return;const a=S.settings.lang;if(a&&a!==I18N.pref())I18N.set(a)}
VIEWS.idioma=function(){const p=I18N.pref(),N=I18N.NAMES;let h=hdr('Idioma','Vale para este aparelho e para sua conta',true);
  const it=(k,a,b)=>`<button class="aitem" data-act="setLang" data-l="${k}" aria-pressed="${p===k}"><span class="t"><b ${k==='auto'?'':'data-notr lang="'+I18N.LOCALE[k]+'"'}>${a}</b>${b?`<span class="mu sm">${b}</span>`:''}</span><span class="lck${p===k?' on':''}" aria-hidden="true"></span></button>`;
  h+=`<div class="card alist">${it('auto','Automático','Segue o idioma do celular')}${Object.keys(I18N.LANGS).map(k=>it(k,N[k])).join('')}</div>`;
  h+=`<p class="mu xs" style="margin:8px 4px">Textos que o coach escreve (treinos, notas, cardápio) aparecem como foram escritos.</p>`;
  return h};
Object.assign(ACT,{setLang:async d=>{const k=d.l;await I18N.set(k);if(S&&S.settings){S.settings.lang=k;save()}render();toast('Idioma alterado')}});
/* Privacidade (LGPD): responsável pelos dados e encarregado. Ficam em app_settings e aparecem no termo do questionário. */
VIEWS.lgpdcfg=function(){let h=hdr('Privacidade (LGPD)','Aparece no termo de consentimento do questionário',true);
  if(!window.AV||!AV.loadLgpd)return h+'<div class="card">Módulo de avaliação não carregou. Atualize o app.</div>';
  const L=AV.loadLgpd();if(!L||L.loading){if(AV.lgpdP)AV.lgpdP.then(()=>{const t=topV();if(t&&t.view==='lgpdcfg')render()});return h+'<div class="empty">Carregando…</div>'}
  if(L.err)return h+`<div class="card" style="color:var(--bad)">Não foi possível carregar: ${esc(L.err)}</div><button class="btn block" data-act="lgpdReload">Tentar de novo</button>`;
  return h+`<div class="card"><label class="f" style="margin-top:0"><span>Responsável pelos dados (nome ou empresa)</span><input id="lgCtrl" maxlength="120" value="${esc(L.controller_name||'')}" placeholder="ex: Maria Souza Consultoria"></label>
    <label class="f"><span>Nome do encarregado de dados</span><input id="lgDpo" maxlength="120" value="${esc(L.dpo_name||'')}" placeholder="ex: Maria Souza"></label>
    <label class="f"><span>E-mail do encarregado</span><input id="lgMail" type="email" maxlength="160" autocapitalize="off" value="${esc(L.dpo_email||'')}" placeholder="ex: privacidade@exemplo.com"></label>
    <button class="btn pri block" data-act="lgpdSave" style="margin-top:12px">Salvar</button>
    <p class="mu xs" style="margin:8px 0 0">O aluno vê esses dados no termo do questionário e usa o e-mail para pedidos de privacidade (acesso, correção, exclusão). Pode ser você ou outra pessoa.</p></div>`};
Object.assign(ACT,{
  lgpdReload:()=>{AV.loadLgpd(true);render()},
  lgpdSave:busy(async()=>{const ctrl=$('#lgCtrl').value.trim(),dpo=$('#lgDpo').value.trim(),mail=$('#lgMail').value.trim().toLowerCase();
    if(!ctrl)throw new Error('Informe o responsável pelos dados');if(mail&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))throw new Error('E-mail do encarregado inválido');
    const o={controller_name:ctrl,dpo_name:dpo||null,dpo_email:mail||null,updated_by:ME.id,updated_at:new Date().toISOString()};
    const{error}=await SB.from('app_settings').update(o).eq('id',1);if(error)throw new Error(friendlyErr(error));
    AV.lgpd=Object.assign({},o);AV.applyLgpd(o);render();toast('Dados de privacidade salvos')})
});
VIEWS.meusdados=function(){let h=hdr('Perfil corporal','Usado nas calorias e na avaliação',true);
  {const B=bodyOf(),r=bmrOf(B);h+=`<div class="card"><label class="f" style="margin-top:0"><span>Nome de exibição</span><input id="bfName" maxlength="80" autocomplete="name" value="${esc(ME.name||'')}" placeholder="Seu nome"></label><div class="grid2"><label class="f" style="margin-top:0"><span>Sexo</span>${sel('',[['','—'],['M','Masculino'],['F','Feminino']],B.sex,'id="bfSex"')}</label><label class="f" style="margin-top:0"><span>Nascimento (DD/MM/AAAA)</span><input id="bfBirth" data-mask="date" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value="${esc(isoToBR(B.birth))}" autocomplete="bday"></label></div>
    <div class="grid2"><label class="f"><span>Altura (cm)</span><input id="bfHeight" inputmode="numeric" maxlength="3" value="${B.height??''}" placeholder="ex: 175"></label><label class="f"><span>Peso atual (kg)</span><button class="btn block" data-act="addWeight" style="padding:10px">${weightAt(B)?fnum(weightAt(B),1)+' kg · atualizar':'Registrar'}</button></label></div>
    <button class="btn pri block" data-act="saveBody" style="margin-top:4px">Salvar meus dados</button><div class="mu xs" style="margin-top:6px">Sexo, nascimento, altura e peso vêm do seu cadastro ou da sua avaliação quando estiverem vazios.</div>
    <div class="sm" style="margin-top:10px">${r?`Metabolismo basal estimado: <b>${Math.round(r).toLocaleString('pt-BR')} kcal/dia</b>`:'<span class="mu">Preencha sexo, nascimento, altura e peso para calcular o metabolismo e o gasto dos treinos.</span>'}</div>
    <div class="mu xs" style="margin-top:6px">${ME.role==='master'?'Usado para estimar o gasto calórico dos treinos.':'Usado para estimar o gasto calórico dos treinos. Visível para você e para o administrador do app.'} O peso é salvo ao tocar em "Salvar" na janela de registro.</div></div>`}
  return h};
VIEWS.treinoopts=function(){const st=S.settings;let h=hdr('Durante o treino','Salvo automaticamente ao tocar',true,saveBtn());
  h+=`<div class="card" style="padding:4px 14px"><div class="sw"><span>Som ao fim do descanso</span><input type="checkbox" data-sf="sound" ${st.sound?'checked':''}></div><div class="sw"><span>Aviso faltando 5 segundos</span><input type="checkbox" data-sf="warn5" ${st.warn5!==false?'checked':''}></div><div class="sw"><span>Manter tela ligada</span><input type="checkbox" data-sf="wake" ${st.wake?'checked':''}></div>
    <div class="sw"><span>Pausar o cronômetro do treino ao sair da tela<div class="mu xs">Pausa ao bloquear o celular <b>e</b> ao trocar de app (o iPhone não diferencia os dois). Você também pode pausar manualmente no ⏸.</div></span><input type="checkbox" data-sf="autoPause" ${st.autoPause?'checked':''}></div>
    <div style="padding:10px 0"><button class="btn block" data-act="testSound">🔊 Testar alertas sonoros</button><div class="mu xs" style="margin-top:6px">Se não ouvir: aumente o volume e confira se o iPhone não está no modo silencioso.</div></div></div>`;
  return h};
VIEWS.ajsemana=function(){const p=myActive();let h=hdr('Ajustar semana','Só para corrigir',true,saveBtn());if(!p)return h+'<div class="empty">Sem plano ativo.</div>';
  if(p){const w=progOf(p).week,N=weeksOf(p);h+=`<div class="card"><div class="b">${esc(p.name)}</div><p class="sm mu">A semana avança sozinha quando você completa todos os treinos. Use os botões só para corrigir.</p>
    <div class="row"><button class="btn smb" data-act="shiftWeek" data-d="-1">◀ Voltar</button><div class="sp" style="text-align:center"><b>Semana ${Math.min(w,N+1)}</b><div class="mu xs">${w<=N?esc(phaseAt(p,w).name):'concluído'}</div></div><button class="btn smb" data-act="shiftWeek" data-d="1">Avançar ▶</button></div></div>`}
  return h};
VIEWS.backup=function(){const st=S.settings;let h=hdr('Backup','Cópia extra dos seus dados',true);
  h+=`<div class="card"><p class="sm mu" style="margin-top:0">Seus dados ficam na nuvem e neste aparelho. O arquivo é uma cópia extra.${st.lastBackup?` Último: ${new Date(st.lastBackup).toLocaleDateString(LOC())}.`:''}</p>
    <button class="btn block" data-act="exportJSON">Exportar backup (.json)</button><div style="height:8px"></div><button class="btn block" data-act="importJSON">Importar backup</button><div style="height:8px"></div><button class="btn block" data-act="exportCSV">Exportar histórico (.csv / Excel)</button></div>`;
  return h};
VIEWS.creditos=function(){return hdr('Créditos','Fotos e textos dos exercícios',true)+`<div class="card"><p class="sm" style="margin-top:0"><b>Fotos dos exercícios:</b> Free Exercise DB (github.com/yuhonas/free-exercise-db), domínio público (licença Unlicense).</p><p class="sm"><b>Ilustrações:</b> <a href="https://repdb.co" target="_blank" rel="noopener nofollow" style="color:var(--ac2)" data-notr>Exercise data by RepDB (repdb.co)</a> · <a href="https://github.com/hitmanrepo/open-exercise-illustrations" target="_blank" rel="noopener nofollow" style="color:var(--ac2)" data-notr>Open Exercise Illustrations</a> (CC0)</p><p class="sm"><b>Rosca Bayesian:</b> <a href="https://github.com/AlexMollard/Open-Exercise-Art" target="_blank" rel="noopener nofollow" style="color:var(--ac2)" data-notr>Open Exercise Art, Alex Mollard</a> · <a href="https://github.com/InlitX/GymMane" target="_blank" rel="noopener nofollow" style="color:var(--ac2)" data-notr>GymMane</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener nofollow" style="color:var(--ac2)" data-notr>CC BY-SA 4.0</a> · <span>cores e enquadramento alterados</span></p><p class="sm"><b>Passo a passo, “evite” e textos do app:</b> escritos para o app Treino.</p><p class="sm" style="margin-bottom:0"><b>Vídeos:</b> links adicionados pelo master; o conteúdo pertence aos respectivos autores e é exibido pelo player do YouTube.</p></div>`};

function share(name,text,type){const blob=new Blob([text],{type});let file=null;try{file=new File([blob],name,{type})}catch(e){}
  if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:name}).catch(()=>{});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function onImport(inp){const file=inp.files[0];inp.value='';if(!file)return;const rd=new FileReader();rd.onload=()=>{let D;try{D=JSON.parse(rd.result)}catch(e){toast('Arquivo inválido');return}
  if(!D||!Array.isArray(D.logs)){toast('Este arquivo não é um backup do app');return}
  confirmBox('Importar backup',`<p>Os dados atuais da sua conta serão <b>substituídos</b>:</p>${diffTable([['Treinos registrados',S.logs.length,`<b>${D.logs.length}</b>`],['Planos',S.lib.plans.length,`<b>${D.lib?D.lib.plans.length:(D.program?1:0)}</b>`]],['','Atual','Backup'])}`,'Substituir dados',()=>{const keep=S._sync;S=D;migrate();S._sync=Object.assign(freshSync(),{lastPull:keep.lastPull,dirtyLogs:S.logs.map(L=>L.id)});commit();V.tab='hoje';V.stack=[];render();toast('Backup importado')},true)};rd.readAsText(file)}

/* ---------- MODELOS PRONTOS (modelos.js + edições do master no Supabase) ---------- */
const TPL={lib:{v:3,plans:[],activeId:null},rows:{},loaded:false,snap:{},rebuild:true};
function tplMeta(){const L=((window.MODELOS&&MODELOS.list)||[]).slice();[['d5-acad','split5',5],['d7-acad','hip7',7]].forEach(([id,k,d])=>{const t=WORKOUT_TEMPLATES[k];if(t)L.push({id,name:t.name,days:d,place:'academia',level:'normal',sessions:t.sessions})});
  return L.sort((a,b)=>a.place.localeCompare(b.place)||a.days-b.days||(a.level===b.level?0:a.level==='iniciante'?1:-1))}
function tplPlans(){if(TPL.rebuild){TPL.lib.plans=tplMeta().map(m=>{const meta={id:m.id,days:m.days,place:m.place,level:m.level};if(m.coach)meta.coach=true;if(m.wd)meta.wd=m.wd.slice();const r=TPL.rows[m.id];let p;
    if(r&&r.data&&Array.isArray(r.data.sessions)){p=clone(r.data);meta.custom=true}else{p=newPlan(m.name,'hip12');try{p.sessions=sessionsFromRaw(m,p)}catch(e){console.error(e);p.sessions=[]}}
    p.id='tpl_'+m.id;p.tpl=meta;return p});TPL.rebuild=false;TPL.lib.plans.forEach(p=>TPL.snap[p.id]=p.name+JSON.stringify(p.sessions))}return TPL.lib.plans}
async function loadTpl(){if(!SB||TPL.loading)return;TPL.loading=true;try{const{data,error}=await SB.from('workout_templates').select('id,data,updated_at');if(error){TPL.err=error.message;return}TPL.rows={};(data||[]).forEach(x=>TPL.rows[x.id]=x);TPL.rebuild=true;TPL.loaded=true}finally{TPL.loading=false}}
let tplT=null;
function tplSave(){clearTimeout(tplT);tplT=setTimeout(async()=>{for(const p of TPL.lib.plans){const k=p.name+JSON.stringify(p.sessions);if(TPL.snap[p.id]===k)continue;const data=clone(p);delete data.tpl;
    const{error}=await SB.from('workout_templates').upsert({id:p.tpl.id,data,updated_by:ME.id,updated_at:new Date().toISOString()});
    if(error){toast('Não salvou o modelo: '+friendlyErr(error));return}TPL.snap[p.id]=k;p.tpl.custom=true;TPL.rows[p.tpl.id]={id:p.tpl.id,data}}
  toast('Modelo salvo para todos');render()},900)}
function tplVis(){const m=!!(ME&&ME.role==='master');return tplPlans().filter(t=>!t.tpl.coach||m)} // modelos só do treinador ficam fora para o aluno
function tplLabel(p){const t=p.tpl||{};return`${t.days} dia${t.days===1?'':'s'} · ${t.place==='casa'?'casa':'academia'}${t.level==='iniciante'?' · iniciante':''}`}
function applyGoal(p,gk){const g=(window.MODELOS&&MODELOS.GOALS[gk])||null;if(!g)return p;
  p.sessions.forEach(s=>{if(g.cardio&&!s.cardio)s.cardio=g.cardio;s.exercises.forEach(e=>{if(e.kind==='cardio'||e.kind==='wod')return;
    if(g.setsMax&&e.sets>g.setsMax)e.sets=g.setsMax;
    if(g.reps&&e.kind!=='time')e.reps=g.reps;
    if(e.restSec){if(g.restMax&&e.restSec>g.restMax)e.restSec=g.restMax;if(g.restMin&&e.restSec<g.restMin)e.restSec=g.restMin;e.rest=e.restSec>=120?(e.restSec/60)+' min':e.restSec+' s'}
    if(g.rir&&e.rir)e.rir=g.rir})});p.goal=gk;return p}
function planFromTpl(tp,name,gk,period){const g=(window.MODELOS&&MODELOS.GOALS[gk])||{};const p=newPlan(name||tp.name,period||g.period||'hip12');
  p.sessions=clone(tp.sessions).map(s=>Object.assign(s,{id:uid36('s'),exercises:s.exercises.map(e=>Object.assign(e,{id:uid36('e')}))}));
  applyGoal(p,gk);p.sessions.forEach(s=>s.exercises.forEach(e=>{if(usesLoad(e))e.plan=e.base!=null?genPlan(e.base,e.inc,p):Array(weeksOf(p)).fill(null)}));p.from=tp.tpl&&tp.tpl.id;return p}
VIEWS.modelos=function(){if(ME.role!=='master')return hdr('Modelos de treino','',true)+'<div class="empty">Apenas o master edita modelos.</div>';
  if(!TPL.loaded&&!TPL.err)loadTpl().then(render);const L=tplPlans();
  let h=hdr('Modelos de treino','Base dos planos criados no app',true);
  h+=`<p class="mu sm" style="margin-top:0">Toque em um modelo para trocar exercícios, séries, repetições ou descanso. Vale para os próximos planos criados a partir dele.</p>`;
  if(TPL.err)h+=`<div class="banner">⚠️ Não consegui ler os modelos salvos (${esc(TPL.err)}). Falta aplicar o SQL da etapa 2? Por enquanto aparecem os modelos originais e as edições não serão salvas.</div>`;
  for(const pl of [['academia','🏋️ Academia'],['casa','🏠 Casa']]){const g=L.filter(p=>p.tpl.place===pl[0]);if(!g.length)continue;
    h+=`<h3>${pl[1]}</h3><div class="card" style="padding:4px 14px">${g.map(p=>`<div class="li tap" data-act="go" data-v="plan" data-id="${p.id}" data-uid="__tpl"><span class="pill" style="min-width:34px;text-align:center">${p.tpl.days}d</span><div class="t"><b>${esc(p.name)}</b><span class="mu sm">${p.sessions.length} treinos${p.tpl.level==='iniciante'?' · iniciante':''}${p.tpl.custom?' · <span class="ac">editado</span>':''}</span></div><span class="mu">›</span></div>`).join('')}</div>`}
  return h};
/* ---------- MONTAR TREINO EM 3 PERGUNTAS ---------- */
let WZ=null;
const WZ_GOAL_FROM={hipertrofia:'massa',recomposicao:'massa',emagrecimento:'gordura',condicionamento:'saude',saude:'saude',outro:'massa'};
function wzPrefill(a){const w={step:1,goal:'massa',days:3,time:'60',place:'academia'};if(!a)return w;
  if(WZ_GOAL_FROM[a.goal])w.goal=WZ_GOAL_FROM[a.goal];const d=+a.train_days;if(d>=2)w.days=Math.min(6,d);if(a.train_place==='casa')w.place='casa';if(d===0&&a.goal!=='hipertrofia')w.goal='iniciante';return w}
function wzModelId(w){if(w.days===7)return w.place==='casa'?'d6-casa':'d7-acad';if(w.days===5)return w.place==='casa'?'d4-casa':'d5-acad';const ini=w.goal==='iniciante'&&w.days<=4;return`d${w.days}-${w.place==='casa'?'casa':'acad'}${ini?'-ini':''}`}
function wzBuild(w){const T=tplPlans().filter(t=>!t.tpl.coach),tp=T.find(t=>t.tpl.id===wzModelId(w))||T.find(t=>t.tpl.id==='d3-acad');const G=MODELOS.GOALS[w.goal]||{};
  const p=planFromTpl(tp,`${({massa:'Hipertrofia',gordura:'Emagrecimento',saude:'Condicionamento',iniciante:'Iniciante'})[w.goal]||'Treino'} · ${w.days}×/semana · ${w.place==='casa'?'casa':'academia'}`,w.goal);
  if(w.time==='45')p.sessions.forEach(x=>{if(x.exercises.length>5)x.exercises=x.exercises.slice(0,5)});
  if(w.time==='90'||w.time==='120'){const c=w.time==='120'?'30–40 min':'15–20 min';p.sessions.forEach(x=>{x.cardio=(x.cardio?x.cardio+' · ':'')+`Tempo extra: ${c} de cardio leve ou mobilidade no final`})}
  return p}
VIEWS.montar=function(prm){const uid=prm.uid||'';if(!WZ||WZ.uid!==uid||WZ.aid!==(prm.aid||'')){let a=null;if(prm.aid&&window.AV&&AV.cache.det[prm.aid])a=AV.cache.det[prm.aid].answers;else if(!uid&&window.AV&&AV.cache.mine&&AV.cache.mine.list&&AV.cache.mine.list[0])a=AV.cache.mine.list[0].answers;WZ=Object.assign(wzPrefill(a),{uid,aid:prm.aid||'',pref:!!a})}
  const w=WZ,G=(window.MODELOS&&MODELOS.GOALS)||{},who=uid?whoName():'';
  const bar=`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 14px">${[1,2,3].map(i=>`<div style="height:6px;border-radius:3px;background:${i<=w.step?'var(--ac)':'var(--s3)'}"></div>`).join('')}</div>`;
  let h=hdr(w.step===3?'Treino montado':'Montar treino',(who?'para '+esc(who)+' · ':'')+'passo '+w.step+' de 3',true)+bar;
  if(w.pref&&w.step===1)h+=`<div class="banner">📋 Respostas pré-preenchidas com a avaliação${who?' do cliente':''}. Confira e ajuste.</div>`;
  const opt=(k,v,t,d,ic)=>`<button class="wz-o ${w[k]===v?'on':''}" data-act="wzSet" data-k="${k}" data-v="${v}" aria-pressed="${w[k]===v}"><span class="wz-ic">${ic}</span><span class="t"><b>${t}</b>${d?`<span class="mu sm">${d}</span>`:''}</span><span class="wz-ck">${w[k]===v?'✓':''}</span></button>`;
  const chip=(k,v,t)=>`<button class="chip ${String(w[k])===String(v)?'on':''}" data-act="wzSet" data-k="${k}" data-v="${v}" aria-pressed="${String(w[k])===String(v)}">${t}</button>`;
  if(w.step===1){h+=`<h2 style="margin:0 0 4px">Qual é o objetivo${who?' do cliente':''}?</h2><p class="mu sm" style="margin-top:0">Escolha o que mais importa agora. Dá para mudar depois.</p>
    ${opt('goal','massa',G.massa.name,'Mais carga e volume ao longo das semanas.','💪')}${opt('goal','gordura',G.gordura.name,'Treino mais intenso, descanso curto e cardio leve no fim.','🔥')}${opt('goal','saude',G.saude.name,'Corpo todo, ritmo moderado, sem exagero.','❤️')}${opt('goal','iniciante',G.iniciante.name,'Máquinas e exercícios simples para aprender a técnica.','🌱')}
    <div style="height:12px"></div><button class="btn pri block" data-act="wzNext">Continuar</button>`}
  else if(w.step===2){h+=`<h2 style="margin:0 0 10px">Como é a rotina${who?' do cliente':''}?</h2>
    <div class="b">Quantos dias por semana?</div><div class="chips wz-days">${[2,3,4,5,6,7].map(d=>chip('days',d,d)).join('')}</div>
    ${w.goal==='iniciante'&&w.days>=5?'<div class="sug down" style="margin-top:8px">Para quem está começando, 3 dias costumam render mais: dá tempo de recuperar. Você pode manter, se quiser.</div>':''}
    ${w.days===5&&w.place==='casa'?'<div class="mu sm" style="margin-top:6px">Para 5 dias em casa, o app usa o modelo de 4 treinos; no 5º dia, recomece pelo primeiro.</div>':''}${(w.time==='90'||w.time==='120')?'<div class="mu sm" style="margin-top:6px">Os treinos levam cerca de 1 hora; o tempo a mais vira cardio leve ou mobilidade no final de cada treino.</div>':''}${w.days===7?'<div class="mu sm" style="margin-top:6px">'+(w.place==='casa'?'Para 7 dias em casa, o app usa o modelo de 6 treinos; no 7º dia, recomece pelo primeiro. ':'')+'Treinar todos os dias exige atenção ao descanso: se sentir cansaço acumulado, tire um dia de folga.</div>':''}
    <div class="b" style="margin-top:16px">Quanto tempo por treino?</div><div class="chips">${chip('time','45','45 min')}${chip('time','60','1 hora')}${chip('time','90','1h30')}${chip('time','120','2 horas')}</div>
    <div class="b" style="margin-top:16px">Onde treina?</div>${opt('place','academia','Academia','Máquinas, halteres e barras.','🏋️')}${opt('place','casa','Em casa','Peso do corpo, halteres e banco.','🏠')}
    <div style="height:12px"></div><button class="btn pri block" data-act="wzNext">Ver o treino</button>`}
  else{if(!w.preview)w.preview=wzBuild(w);const p=w.preview,lib=LIB(),cur=planById(lib.activeId,lib);
    h+=`<div class="chips" style="margin-bottom:10px"><span class="pill">${esc((G[w.goal]||{}).name||'')}</span><span class="pill">${w.days}×/semana</span><span class="pill">${({'45':'45 min','90':'1h30','120':'2 horas'})[w.time]||'1 hora'}</span><span class="pill">${w.place==='casa'?'Casa':'Academia'}</span></div>
    <div class="card" style="padding:4px 14px">${p.sessions.map((x,i)=>`<div class="li"><span class="pill" style="min-width:30px;text-align:center">${String.fromCharCode(65+i)}</span><div class="t"><b>${esc(x.name)}</b><span class="mu sm">${x.exercises.length} exercícios · ${esc(x.duration||'')}</span><span class="mu xs">${x.exercises.map(e=>esc(e.name)).join(' · ')}</span></div></div>`).join('')}</div>
    <div class="banner">ℹ️ Faça os treinos na ordem${p.sessions.length>1?' ('+p.sessions.map((x,i)=>String.fromCharCode(65+i)).join(', ')+')':''} e repita. Na primeira vez use uma carga confortável: o app anota e avisa quando aumentar.</div>
    ${cur?`<p class="mu sm">O plano atual <b>${esc(cur.name)}</b> vai para <b>Próximos</b> e fica guardado.</p>`:''}
    <button class="btn pri block" data-act="wzCreate" data-then="hoje">${uid?'Salvar e ativar para o cliente':'Começar a usar'}</button><div style="height:8px"></div><button class="btn block" data-act="wzCreate" data-then="edit">${uid?'Salvar e ajustar exercícios':'Trocar algum exercício'}</button>`}
  return h};
/* lembrete da avaliação (aluno): rascunho não enviado ou fotos faltando depois do envio */
function avPendQ(){if(!ME||ME.role==='master'||!window.AV||!AV.mine)return null;const m=AV.mine(),Q=m&&m.list&&m.list[0];if(!Q)return null;
  return Q.status==='rascunho'||((Q.photos_n||0)<4&&!Q.photos_skip)?Q:null}
function avRemind(){const Q=avPendQ();if(!Q)return'';const n=Q.photos_n||0,np=AV.pendN?AV.pendN(Q.id):0,ras=Q.status==='rascunho';
  const t=ras?'Sua avaliação ainda não foi enviada':`Falta${4-n>1?'m':''} ${4-n} foto${4-n>1?'s':''}`;
  const sub=ras?(Q.photos_skip&&!np?'Questionário respondido. Falta só enviar ao coach; não precisa de mais fotos.':`Questionário respondido · fotos ${n} de 4${np?` · ${np} não salva${np>1?'s':''}`:''}. Envie ao coach quando quiser, mesmo sem todas as fotos.`):`Sua avaliação de ${new Date(Q.created_at).toLocaleDateString(LOC())} já foi enviada ao coach. Mande as que faltam quando puder.`;
  return`<div class="card avrem"><div class="xs b" style="color:var(--warn);letter-spacing:.06em">PENDÊNCIA NA SUA AVALIAÇÃO</div><b style="font-size:17px">${t}</b><div class="mu sm" style="margin-top:2px">${sub}</div><button class="btn pri block" data-act="avOpenDet" data-id="${Q.id}" data-uid="${Q.user_id}" style="margin-top:10px">${ras?'Continuar':'📷 Enviar as fotos'}</button></div>`}
function firstSteps(){const m=window.AV&&AV.mine?AV.mine():null,d1=!!(m&&m.list&&m.list.length);
  const it=(n,t,d,st,btn)=>`<div class="fs-i ${st}"><span class="fs-n">${st==='done'?'✓':n}</span><div class="sp"><b>${t}</b><div class="mu sm">${d}</div>${btn||''}</div></div>`;
  return`<div class="card"><div class="row"><b class="sp">Seus primeiros passos</b><span class="ac sm b">${d1?1:0} de 3</span></div>
    ${it(1,'Responder a avaliação',d1?'Pronto! O resultado fica em Ajustes › Avaliação.':'Saúde, hábitos e objetivo. Leva uns 5 minutos.',d1?'done':'now',d1?'':'<button class="btn block" data-act="avNew" style="margin-top:8px">Responder agora</button>')}
    ${it(2,'Montar meu treino','3 perguntas rápidas: objetivo, dias por semana e onde você treina.',d1?'now':'next','<button class="btn pri block" data-act="go" data-v="montar" style="margin-top:8px">Montar meu treino</button>')}
    ${it(3,'Fazer o primeiro treino','O app mostra cada exercício e as séries; você anota a carga e marca o ✓.','next')}</div>
    ${ME.role!=='master'?'<div class="banner">ℹ️ Prefere que seu treinador monte? Ele monta pela conta dele e o treino aparece aqui sozinho.</div>':''}`}
async function loadManage(uid,name){const{data,error}=await SB.from('user_docs').select('program').eq('user_id',uid).maybeSingle();if(error)throw new Error(friendlyErr(error));MANAGE={uid,name,lib:libFrom(data&&data.program)||emptyLib(),dirty:false}}
function ADV(){return!!(S&&S.settings&&S.settings.adv)}
let PROG='evo';
function progSeg(t){return`<div class="seg" style="margin-bottom:10px">${[['evo','📈 Evolução'],['hist','🕒 Histórico']].map(([k,l])=>`<button class="${t===k?'on':''}" data-act="progTab" data-t="${k}">${l}</button>`).join('')}</div>`}
VIEWS.progresso=function(){return PROG==='hist'?VIEWS.historico():VIEWS.evolucao()};
VIEWS.perfil=function(){return VIEWS.ajustes()};
VIEWS.alunos=function(){return VIEWS.users({tab:true})};
VIEWS.financeiro=function(){return VIEWS.fin({tab:true})};
VIEWS.treinos=function(){if(ME&&ME.role==='master'&&!V.own&&!topV())return treinosMaster();return VIEWS.meutreino()};
VIEWS.meutreino=function(){const p=myActive();
  let h=hdr(topV()?'Meu treino':'Treinos','Toque em um treino para ver ou trocar exercícios',!!topV(),syncBadge());
  if(p&&ME.role!=='master'&&typeof rotGone==='function'&&rotGone(p))return h+`<div class="card hero"><h2>Sua rotina terminou</h2><p class="mu sm"><b>${esc(p.name)}</b> foi até ${esc(dbr(p.end))}. Seu coach vai montar a próxima.</p>${S.req&&!S.req.done?'<div class="mu sm">📝 Pedido de rotina nova enviado.</div>':'<button class="btn pri block" data-act="reqPlan">📝 Pedir a próxima rotina</button>'}</div>`;
  if(!p)return h+`<div class="card hero"><h2>Você ainda não tem um treino</h2><p class="mu sm">${ME.role==='master'?'Crie sua rotina com datas, dias de treino e, se quiser, um modelo pronto.':'Responda 3 perguntas e o app monta o seu treino.'}${ME.role!=='master'?' Seu treinador também pode montar para você.':''}</p>${ME.role==='master'?'<button class="btn pri block" data-act="rotNova" data-id="">+ Nova rotina</button>':'<button class="btn pri block" data-act="go" data-v="montar">Montar meu treino</button>'}<div style="height:8px"></div><button class="btn ghost block" data-act="go" data-v="planos">Ver meus planos</button></div>`;
  const w=progOf(p).week,N=weeksOf(p),done=doneThisWeek(p),nx=nextSession(p);
  h+=`<div class="card"><div class="row"><div class="sp"><div class="mu xs b">MEU TREINO ATUAL</div><div class="b" style="font-size:18px">${esc(p.name)}</div><div class="mu sm">${w>N?'Concluído':'Semana '+w+' de '+N} · ${p.sessions.length} treino${p.sessions.length===1?'':'s'} por semana</div></div>${w<=N?phPill(p,w):''}</div>${weekbar(p,w)}
    <div style="margin-top:6px">${p.sessions.map((x,i)=>`<div class="li tap" data-act="go" data-v="session" data-id="${x.id}" data-pid="${p.id}"><span class="pill" style="min-width:30px;text-align:center">${String.fromCharCode(65+i)}</span><div class="t"><b>${esc(x.name)}</b><span class="mu sm">${isSem(p)?(d=>d.length?'<b>'+d.join(', ')+'</b> · ':'sem dia · ')(gradeOf(p).map((g,k)=>g===x.id?DSEM[k]:null).filter(Boolean)):''}${x.exercises.length} exercício${x.exercises.length===1?'':'s'}${x.groups?' · '+esc(x.groups):''}</span></div>${done.has(x.id)?'<span class="ok sm b">feito ✓</span>':nx&&nx.id===x.id?'<span class="pill" style="background:var(--ac);color:#fff">próximo</span>':''}<span class="mu">›</span></div>`).join('')||'<div class="li mu sm">Nenhum treino ainda.</div>'}</div></div>
    <div class="grid2"><button class="btn" data-act="addSess" data-pid="${p.id}">+ Adicionar treino</button><button class="btn" data-act="go" data-v="planos">Planos de treino</button></div>
    <div style="height:8px"></div><button class="btn block" data-act="go" data-v="plan" data-id="${p.id}">⚙️ Configurar plano${ADV()?' (fases e cargas)':''}</button>`;
  return h};
function avTile(l,v,s){return`<div><span>${l}</span><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`}
function avDelta(a,b,inv,u){if(a==null||b==null)return'';const d=r1(a-b);if(!d)return'<span class="mu">igual</span>';const good=inv?d<0:d>0;return`<b style="font-size:12px;color:${good?'var(--ok)':'var(--warn)'}">${d>0?'+':'−'}${fz(Math.abs(d))}${u||''}</b>`}
const IC_Q='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',IC_F='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>';
VIEWS.avaliacao=function(){const isM=ME.role==='master';
  let h=hdr('Avaliação',isM&&AVT==='rec'?'Avaliações de todos os alunos':'Medidas, composição corporal e questionário',!!topV(),syncBadge());
  if(isM)h+=`<div class="seg" style="margin-bottom:10px">${[['mine','Minhas'],['rec','Alunos']].map(([k,l])=>`<button class="${AVT===k?'on':''}" data-act="avTab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if(isM&&AVT==='rec')return h+(window.AV&&VIEWS.avall?VIEWS.avall({embed:true}):'');
  const c=anamCtx(),a=anamOf(S.lib),k=anamBasics(c,a),ev=(a.evals||[]).slice().sort((x,y)=>(y.date||'').localeCompare(x.date||'')),L=ev[0],P=ev[1];
  const m=window.AV&&AV.mine?AV.mine():null,Q=m&&m.list&&m.list[0];
  if(!L&&!Q&&m&&!m.loading)h+=`<div class="card hero"><h2>Comece pela sua avaliação</h2><p class="mu sm">Medidas, objetivo, saúde e hábitos. São 5 etapas e leva uns 8 minutos. O resultado aparece aqui.</p><button class="btn pri block big" data-act="avNew">Fazer minha avaliação</button></div>`;
  if(L){const R=evalCalc(L,k),RP=P?evalCalc(P,k):null,W=L.circ&&+L.circ.waist||null,WP=P&&P.circ&&+P.circ.waist||null;
    h+=`<div class="card"><div class="row" style="align-items:flex-end;margin-bottom:8px"><div class="sp"><div class="av-eyb" style="margin:0">Última avaliação física</div><b style="font-size:17px">${pISO(L.date).toLocaleDateString(LOC(),{day:'numeric',month:'long'})}</b></div>${P?`<span class="mu xs">vs ${isoToBR(P.date).slice(0,5)}</span>`:''}</div>
      <div class="avt">${avTile('Peso',R.kg?fz(R.kg)+' kg':'—',RP?avDelta(R.kg,RP.kg,true,' kg'):'')}${avTile('% de gordura',R.bf?fz(R.bf.v)+' %':'—',RP&&RP.bf&&R.bf?avDelta(R.bf.v,RP.bf.v,true):'')}${avTile('Massa magra',R.lean!=null?fz(R.lean)+' kg':'—',RP&&RP.lean!=null&&R.lean!=null?avDelta(R.lean,RP.lean,false,' kg'):'')}${avTile('Cintura',W?fz(W)+' cm':'—',W&&WP?avDelta(W,WP,true,' cm'):'')}</div>
      <button class="lnk" data-act="anOpen">Ver avaliação completa ›</button></div>`}
  else if(Q||isM)h+=`<div class="card"><div class="av-eyb" style="margin:0 0 4px">Avaliação física</div><p class="mu sm" style="margin:0">${isM?'Nenhuma medição ainda.':'Seu treinador registra aqui as medidas, dobras cutâneas e bioimpedância.'}</p>${isM?'<button class="btn block" data-act="anOpen" style="margin-top:10px">+ Registrar medição</button>':''}</div>`;
  if(m&&!m.loading){if(Q){const np=AV.pendN?AV.pendN(Q.id):0;
      h+=`<button class="card avq" data-act="avOpenDet" data-id="${Q.id}" data-uid="${Q.user_id}"><div class="row" style="gap:8px">${IC_Q}<b class="sp">Avaliação de ${new Date(Q.created_at).toLocaleDateString(LOC())}</b>${AV.stChip?AV.stChip(Q.status):''}</div><span class="mu sm">Questionário respondido · ${AV.phTxt(Q)}${np?` · <b style="color:var(--warn)">${np} não salva${np>1?'s':''}</b>`:''}</span><span class="lnk">${Q.status==='rascunho'?(Q.photos_skip?'Continuar: envio ao coach ›':'Continuar: fotos e envio ao coach ›'):'Abrir minha avaliação ›'}</span></button>
      <button class="btn block" data-act="avHist" data-uid="${ME.id}">Histórico e comparar</button>`}
    else h+=`<button class="card avq" data-act="avNew"><div class="row" style="gap:8px">${IC_Q}<b class="sp">Questionário e fotos</b></div><span class="mu sm">Ainda não respondido</span><span class="lnk">Começar ›</span></button>`}
  else if(m&&m.loading)h+='<div class="empty">Carregando…</div>';
  if(L||Q){const base=L?L.date:Q.created_at.slice(0,10),nx=addDays(base,56);
    h+=`<div class="card"><div class="row"><div class="sp"><b>Próxima avaliação</b><div class="mu sm">${nx<iso(new Date())?'<span style="color:var(--warn)">Já passou do prazo</span> · ':'Sugerida para '+isoToBR(nx).slice(0,5)+' · '}a cada 8 semanas</div></div><button class="btn smb" data-act="avNew">Atualizar dados</button></div></div>`}
  if(ev.length)h+=`<h3>Histórico</h3><div class="card" style="padding:4px 14px">${ev.slice(0,3).map(x=>{const r=evalCalc(x,k);return`<div class="row tap" data-act="anOpen" style="padding:9px 0;border-top:1px solid var(--s3)"><span class="sp">${isoToBR(x.date)}</span><span class="mu sm">${[r.kg?fz(r.kg)+' kg':null,r.bf?fz(r.bf.v)+' %':null].filter(Boolean).join(' · ')||'—'}</span></div>`}).join('')}</div>`;
  return h};
let AVT='mine';
VIEWS.weights=function(){const B=bodyOf(),w=weightsSorted(B).reverse();let h=hdr('Peso corporal',w.length+' registro(s)',true);
  h+=`<div class="card">${weightChart(B)}</div><div class="card" style="padding:4px 14px">${w.map((x,i)=>{const prev=w[i+1];const d=prev?r2(x.kg-prev.kg):null;return`<div class="li"><span class="pill" style="min-width:52px;text-align:center">${dshort(x.date)}</span><div class="t"><b>${fnum(x.kg,1)} kg</b><span class="mu sm">${d!=null?(d>0?'+':'')+fnum(d,1)+' kg':'primeiro registro'}</span></div><button class="ib" data-act="delWeight" data-date="${x.date}" style="color:var(--bad)">✕</button></div>`}).join('')}</div>
  <button class="btn pri block" data-act="addWeight">+ Registrar peso</button>`;return h};

/* ---------- CALENDÁRIO DE TREINOS (Histórico) ---------- */
const CAL={};
function ymOf(d){return iso(d).slice(0,7)}
function weekStartISO(s){const d=pISO(s),k=(d.getDay()+6)%7;d.setDate(d.getDate()-k);return iso(d)}
function weekStreak(logs){const wk=new Set(logs.map(L=>weekStartISO(L.date)));let d=pISO(weekStartISO(iso(new Date())));let n=0;
  if(!wk.has(iso(d)))d.setDate(d.getDate()-7); // semana atual ainda pode estar em andamento
  while(wk.has(iso(d))){n++;d.setDate(d.getDate()-7)}return n}
function calendarHTML(logs,key,tap,nost){const today=iso(new Date()),cur=ymOf(new Date());const ym=CAL[key]||cur;const[y,m]=ym.split('-').map(Number);
  const by={};logs.forEach(L=>{(by[L.date]=by[L.date]||[]).push(L)});
  const first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=(first.getDay()+6)%7;
  const mLogs=logs.filter(L=>L.date.startsWith(ym)),nDays=Object.keys(by).filter(d=>d.startsWith(ym)).length;
  const elapsed=ym===cur?new Date().getDate():days,weeks=Math.max(1,elapsed/7);
  const minYm=logs.length?logs.reduce((a,L)=>L.date<a?L.date:a,logs[0].date).slice(0,7):cur;
  let h=`<div class="card cal"><div class="row" style="margin-bottom:8px"><button class="ib" data-act="calNav" data-k="${key}" data-d="-1" ${ym<=minYm?'disabled style="opacity:.3"':''}>‹</button><b class="sp" style="text-align:center">${(t=>t.charAt(0).toUpperCase()+t.slice(1))(first.toLocaleDateString(LOC(),{month:'long',year:'numeric'}))}</b><button class="ib" data-act="calNav" data-k="${key}" data-d="1" ${ym>=cur?'disabled style="opacity:.3"':''}>›</button></div>
    <div class="calg">${['S','T','Q','Q','S','S','D'].map(d=>`<span class="cw">${d}</span>`).join('')}${'<span></span>'.repeat(lead)}`;
  for(let d=1;d<=days;d++){const ds=`${ym}-${String(d).padStart(2,'0')}`,L=by[ds],fut=ds>today;
    h+=`<span class="cd${L?' on':''}${ds===today?' td':''}${fut?' fu':''}" ${L&&tap?`data-act="openLog" data-id="${L[0].id}"`:''} ${L?`title="${esc(L.map(x=>x.name).join(', '))}"`:''}>${d}${L&&L.length>1?`<i>${L.length}</i>`:''}</span>`}
  if(nost)return h+`</div><p class="mu xs" style="margin:10px 0 0">${nDays?'Toque num dia para ver o treino feito.':'Nenhum treino neste mês ainda.'}</p></div>`;
  h+=`</div><div class="stat" style="margin-top:12px"><div><b>${mLogs.length}</b><span>treinos no mês</span></div><div><b>${(mLogs.length/weeks).toLocaleString('pt-BR',{maximumFractionDigits:1})}</b><span>por semana</span></div><div><b>${weekStreak(logs)}</b><span>semana${weekStreak(logs)===1?'':'s'} seguida${weekStreak(logs)===1?'':'s'}</span></div></div>
    <div class="mu xs" style="margin-top:8px">${nDays} dia${nDays===1?'':'s'} com treino${ym===cur?' até hoje':''} · "semanas seguidas" conta as semanas (seg–dom) com ao menos 1 treino.</div></div>`;
  return h}
ACT.calNav=d=>{const cur=CAL[d.k]||ymOf(new Date());const[y,m]=cur.split('-').map(Number);CAL[d.k]=ymOf(new Date(y,m-1+(+d.d),1));render()};

/* ---------- AJUDA ---------- */
function helpRow(icon,title,desc){return`<div class="hl"><div class="hi">${icon}</div><div><b>${title}</b><div class="sm mu">${desc}</div></div></div>`}
function helpDot(c,t){return`<span style="display:inline-flex;align-items:center;gap:6px;background:var(--s2);color:var(--mu);font-size:12px;border-radius:999px;padding:6px 10px"><i style="width:8px;height:8px;border-radius:50%;display:inline-block;background:${c}"></i>${t}</span>`}
VIEWS.ajuda=function(){
  const sec=(t,body,open)=>`<details ${open?'open':''}><summary>${t}</summary><div style="margin-top:8px">${body}</div></details>`;
  let h=hdr('Ajuda','Legendas, termos e o que cada botão faz',true);
  if(ME&&ME.role==='master'){manualPrefetch();h+=`<button class="btn block" data-act="openManual">📘 Abrir o Manual do treinador (PDF)</button><button class="btn ghost block" data-act="manualUpload" style="margin:6px 0 12px">⬆️ Enviar nova versão do manual (PDF)</button><input type="file" id="manualFile" accept="application/pdf,.pdf" hidden>`}
  h+=sec('📖 Termos do treino',
    helpRow('<b>RIR</b>','RIR (Repetições em Reserva)','Quantas repetições você ainda conseguiria fazer ao terminar a série. RIR 2 = parou com 2 de sobra. RIR 0 = falha. O <b>RIR alvo</b> da semana vem da fase da periodização.')+
    helpRow('<b>4×8–12</b>','Séries × repetições','4 séries de 8 a 12 repetições. Ao atingir o topo da faixa (12) em todas as séries, é hora de subir a carga.')+
    helpRow('<b>90 s</b>','Descanso','Tempo de descanso recomendado entre as séries. Você controla o tempo.')+
    helpRow('<b>Sem 1/4</b>','Semana do plano','Semana atual e total de semanas do plano. Avança sozinha quando todos os treinos da semana são concluídos.')+
    helpRow('🔥','Gasto calórico estimado','Estimativa baseada no seu metabolismo (Perfil → Perfil corporal) e no tempo de treino. É uma média, para comparar com o relógio.')+
    helpRow('1RM','1RM estimado','Carga máxima estimada para 1 repetição, calculada a partir das séries registradas (aparece em Evolução).'),true);
  h+=sec('🏷️ Tipos de exercício',
    helpRow(KIND_ICON.load,'Carga × reps','Exercício com peso. Registre kg, repetições e RIR de cada série.')+
    helpRow(KIND_ICON.bw,'Peso corporal','Barra fixa, mergulho etc. O campo kg é o <b>lastro</b> (peso extra). Deixe em branco se usar só o corpo; "PC" = peso corporal.')+
    helpRow(KIND_ICON.time,'Tempo','Prancha e similares. Registre os segundos de cada série (kg é opcional).')+
    helpRow(KIND_ICON.cardio,'Cardio','Registre minutos, distância, zona/FC média e calorias. O ritmo (min/km) é calculado sozinho. Com FC média, o gasto calórico fica mais preciso.')+
    helpRow(KIND_ICON.wod,'WOD (Crossfit)','AMRAP (rounds + reps), For Time (tempo), EMOM (rounds) ou carga máxima. "Rx" = como prescrito; "Adaptado" = versão ajustada.'));
  h+=sec('🎨 Cores e indicadores',
    `<div class="sm mu" style="margin-bottom:6px"><b style="color:var(--tx)">Status da nuvem</b> (canto superior direito — toque para sincronizar):</div>
     <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${helpDot('var(--ok)','na nuvem')}${helpDot('var(--warn)','pendente')}${helpDot('var(--acu)','sincronizando')}${helpDot('var(--mu)','offline')}${helpDot('var(--bad)','erro')}</div>
     <div class="sm mu" style="margin-bottom:10px"><b style="color:var(--ok)">na nuvem</b>: tudo salvo. <b style="color:var(--warn)">pendente</b>: há alterações só neste aparelho, que sobem quando houver internet. <b>offline</b>: sem internet — o app funciona normalmente e sincroniza depois. <b style="color:var(--bad)">erro</b>: toque para tentar de novo.</div>`+
    helpRow('<span class="pill">Fase</span>','Etiqueta da fase','Nome da fase atual da periodização (ex.: Acumulação, Manutenção, Deload), na cor da fase.')+
    helpRow('▬▬▬','Barra de semanas','Cada traço é uma semana do plano, na cor da sua fase. O traço com contorno é a semana atual.')+
    helpRow('<span style="color:var(--ok)">✓</span>','Treino feito','Nos quadrinhos da semana: verde com ✓ = feito; contorno laranja = <b>próximo</b> treino.')+
    helpRow('<div class="kg" style="padding:2px 6px">Plano<b> 60 kg</b></div>','Carga do plano','Carga prevista para esta semana. "—" = ainda sem carga: a que você usar no treino vira a base do plano ao finalizar.')+
    helpRow('<span style="color:var(--ok)">▍</span>','Sugestão verde','Você atingiu o topo da faixa: pode subir a carga. Pode trazer um botão para ajustar o plano.')+
    helpRow('<span style="color:var(--warn)">▍</span>','Sugestão amarela','Abaixo da faixa em alguma série: mantenha a carga até completar as repetições.')+
    helpRow('<span style="color:var(--acu)">▍</span>','Sugestão azul','Dentro da faixa: siga o plano e busque mais repetições.')+
    helpRow('<span class="mu">Última</span>','Último desempenho','O que você fez neste exercício no treino anterior, para servir de referência.'));
  h+=sec('▶️ Botões do treino',
    helpRow('<span class="btn pri smb" style="pointer-events:none">Iniciar</span>','Iniciar treino','Abre o treino com as séries prontas. Você também pode tocar em qualquer quadrinho da semana para fazer outro treino.')+
    helpRow('<span class="chk" style="display:inline-grid;place-items:center;width:34px;height:30px;pointer-events:none">✓</span>','Concluir exercício','Marca o exercício como feito com a carga digitada. A carga pode ser corrigida depois de marcar.')+
    helpRow('<span style="color:var(--ac)">🔗 Bi-set 1/2</span>','Exercícios conjugados','Faça os exercícios do grupo em sequência, sem descanso entre eles. Descanse depois do último exercício do grupo.')+
    helpRow('<b>Como fazer ›</b>','Como fazer','Mostra as fotos e a explicação do exercício (também abre ao tocar na foto).')+
    helpRow('⏸','Pausar','Pausa e retoma o tempo total do treino.')+
    helpRow('<span class="btn pri smb" style="pointer-events:none">Finalizar</span>','Finalizar treino','Salva o treino no histórico, atualiza a semana e preenche cargas vazias do plano.')+
    helpRow('<span style="color:var(--bad)">Descartar</span>','Descartar treino','Apaga o treino em andamento sem salvar.')+
    helpRow('<b>Encerrar semana ›</b>','Encerrar semana','Avança para a próxima semana mesmo sem fazer todos os treinos.')+
    helpRow('💾','Salvamento automático','Tudo o que você digita é salvo na hora. Se fechar o app no meio, o treino continua de onde parou.'));
  h+=sec('📅 Planos',
    helpRow('<b>Montar treino</b>','Montar em 3 perguntas','Escolha objetivo, dias por semana, tempo e local: o app monta os treinos a partir dos modelos prontos. Depois você troca exercícios, séries e cargas à vontade. O master também monta para o cliente direto da avaliação dele.')+
    helpRow('<b>+ Novo plano</b>','Novo plano (avançado)','Escolha nome, objetivo, periodização e os treinos: em branco, um modelo pronto ou cópia de outro plano.')+
    helpRow('<b>Tornar ativo</b>','Tornar ativo','Define qual plano aparece em Hoje. Só um plano fica ativo por vez.')+
    helpRow('<b>Editar periodização</b>','Periodização','Fases, semanas, RIR alvo e como a carga evolui: <b>subir carga</b> (kg por semana), <b>subir %</b>, <b>manter</b> ou <b>deload</b> (% do pico, para recuperar).')+
    helpRow('<b>Gerar progressão</b>','Gerar progressão','Recalcula as cargas de todas as semanas a partir da carga base, seguindo a periodização. "Regerar de todos" faz isso em todos os exercícios.')+
    helpRow('<b>Novo ciclo</b>','Novo ciclo','Recomeça o plano usando as cargas que você realmente alcançou.')+
    helpRow('<b style="color:var(--ac)">🔗</b>','Bi-set / Tri-set','No treino do plano, toque em <b>＋ combinar exercício</b> entre dois exercícios para executá-los em sequência, sem descanso. Combinando 3 vira tri-set; 4 ou mais, circuito. O descanso vale após o último exercício do grupo. Toque de novo para separar.')+
    helpRow('<b>↑ ↓</b>','Reordenar','Muda a ordem de treinos, exercícios e fases. Na rotina por dia da semana, os treinos seguem a ordem dos dias.')+
    helpRow('<b>Duplicar / Excluir</b>','Duplicar ou excluir','Copia ou apaga o plano, o treino ou o exercício.')+
    helpRow('<b>Banco</b>','Banco de exercícios','Cerca de 300 exercícios (musculação, aeróbico, core e crossfit), com busca e filtro por grupo.'));
  h+=sec('📈 Progresso, Avaliação e Perfil',
    helpRow('📈','Progresso','Aba Progresso. <b>Evolução</b>: resumo da semana, peso corporal e o histórico de cargas e 1RM de cada exercício. <b>Histórico</b>: calendário com os dias treinados e a lista de treinos.')+
    helpRow('📅','Treinos','Aba Treinos: o plano atual e seus treinos (A, B, C…). Toque em um treino para ver, trocar, adicionar ou remover exercícios. Todos os planos (em andamento, próximos e finalizados) ficam em Perfil → Planos de treino.')+
    helpRow('🩺','Avaliação','Ajustes › Avaliação. <b>Questionário</b>: saúde, dieta e rotina, respondido por você (com análise de IMC, gasto calórico, % de gordura e água). <b>Avaliação física</b>: medidas, dobras e bioimpedância, registradas pelo seu treinador.')+
    helpRow('⚡','Opções avançadas','Em Perfil. Ligue <b>Sempre mostrar opções avançadas</b> para ver fases, RIR e progressão de cargas abertas nos planos.')+
    helpRow('👤','Perfil','Planos de treino, '+(ME&&ME.role==='master'?'alunos, acompanhamento, financeiro, modelos, ':'minhas faturas, meu cadastro, ')+'métodos, ajuda, aparência, perfil corporal (para as calorias), sons e alertas, conta'+(ME&&ME.role==='master'?' e backup':'')+'.')+
    helpRow('🌓','Aparência','Em Perfil: tema Escuro, Claro ou Automático (segue o iPhone). A escolha vale para o aparelho em que foi feita.')+
    helpRow('⬇️','Backup','"Exportar" gera uma cópia extra dos seus dados; "Importar" restaura essa cópia.'));
  h+=sec('▶️ Demonstração e feedback do treino',
    helpRow('▶','Como fazer','Ao lado de cada exercício: imagens e passo a passo da execução.'+(ME&&ME.role==='master'?' O master pode trocar por um vídeo (YouTube ou .mp4) e instruções próprias, que valem para todos os alunos.':''))+
    helpRow('💪','Como foi o treino?','Ao finalizar, informe o esforço (1 a 10) e se sentiu dor ou desconforto, e onde. É opcional e o treinador acompanha essas respostas.'));
  if(!ME||ME.role!=='master')h+=sec('💳 Mensalidade',
    helpRow('🧾','Escolher plano','No período gratuito (ou quando ele acabar) o app mostra Mensal, Trimestral, Semestral e Anual. Toque em Escolher, pague pelo Pix e envie o comprovante ao Tel; ele confirma e o seu plano começa.')+
    helpRow('🔔','Avisos de vencimento','Na tela Hoje aparece um aviso alguns dias antes, no dia e depois do vencimento, com a chave Pix e o botão Copiar.')+
    helpRow('💳','Minhas faturas','Em Perfil → Minhas faturas: faturas em aberto, pagas e a chave Pix. A baixa é feita pelo treinador depois que você envia o comprovante.')+
    helpRow('🔒','Acesso bloqueado','Se a mensalidade passar do prazo combinado, o app mostra só a fatura e o Pix. O acesso volta sozinho quando o pagamento é confirmado — toque em "Já paguei — verificar".')+
    helpRow('🪪','Meu cadastro','Em Perfil: dados cadastrados pelo treinador (WhatsApp, nascimento, grupo, modalidade). Para corrigir ou excluir, fale com ele.'));
  if(ME&&ME.role==='master'){
    h+=sec('👥 Alunos (master)',
      helpRow('➕','Novo aluno','Nome, e-mail (login), senha inicial e, se quiser, WhatsApp, nascimento, gênero, modalidade, grupo e início. Depois: Enviar acesso e Pedir avaliação pelo WhatsApp.')+
      helpRow('🔎','Busca e filtros','Em Perfil → Alunos: busque pelo nome e filtre por situação e grupo. 💬 abre o WhatsApp do aluno.')+
      helpRow('<span style="color:var(--ok)">●</span><span style="color:var(--warn)">●</span><span class="mu">●</span>','Situação','<b>Ativo</b>: acesso, cobrança e alertas. <b>Pausado</b>: mantém o acesso, sem cobrança nem alertas (férias, lesão). <b>Encerrado</b>: acesso desativado, histórico mantido.')+
      helpRow('✏️','Ficha do aluno','Dados, acompanhamento, financeiro, anotações, planos, questionário, avaliação física, histórico, nome, senha e acesso.')+
      helpRow('🔒','Anotações do treinador','Notas datadas na ficha do aluno. Só os masters veem; o aluno nunca tem acesso.')+
      helpRow('📋','Pedir avaliação','Na ficha: abre o WhatsApp com o link que já leva o aluno à aba Avaliação.'));
    h+=sec('👀 Acompanhamento (master)',
      helpRow('👀','Painel','Perfil → Acompanhamento: alunos ativos, treinos em 7 dias e frequência média. Pausados ficam fora.')+
      helpRow('⚠️','Alertas','💤 7+ dias sem treinar · 📋 sem plano ou plano no fim · 📏 avaliação com mais de 8 semanas · 🩹 dor relatada nos últimos 7 dias · 💰 mensalidade vencida.')+
      helpRow('<b style="color:var(--ok)">80%</b>','Frequência','Treinos feitos ÷ previstos no plano ativo, nas últimas 4 semanas. Verde ≥ 80%, amarelo 50–79%, vermelho abaixo de 50%.')+
      helpRow('🔔','Tela Hoje','Mostra quantos alunos precisam de atenção. Toque para abrir o painel.'));
    h+=sec('💰 Financeiro (master)',
      helpRow('⚙️','Configurações','Perfil → Financeiro → Configurações: chave Pix, nome de quem recebe, dias de aviso antes do vencimento, aviso no dia e dias de atraso para bloquear (vazio = desligado).')+
      helpRow('🧾','Plano escolhido pelo aluno','Quando o aluno escolhe um plano, aparece no Painel, no Acompanhamento e na ficha → Financeiro. Confirme o Pix e toque em Definir este plano: a escolha some e o acesso volta sozinho.')+
      helpRow('🏷️','Planos de cobrança','Nome, valor e período (mensal, trimestral, semestral, anual). Inativos não aparecem para novas assinaturas.')+
      helpRow('📝','Assinatura do aluno','Na ficha → Financeiro: plano, valor para o aluno, dia do vencimento (1–28) e início. As faturas são geradas sozinhas todo dia.')+
      helpRow('✓','Dar baixa','Toque na fatura: data, valor, forma de pagamento. Se o aluno estava bloqueado, o acesso volta na hora.')+
      helpRow('💬','Cobrar','Abre o WhatsApp com valor, vencimento e a chave Pix.')+
      helpRow('📅','Mudar vencimento','Prorroga o prazo combinado com o aluno; também libera um bloqueio se o novo prazo permitir.')+
      helpRow('🔔','Alerta na tela Hoje','"Fique atento aos vencimentos!" com quantos alunos estão perto de vencer ou já vencidos.')+
      helpRow('➕','Cobrança avulsa','Fatura única, como uma avaliação presencial.'));
    h+=sec('🗓️ Rotina sugerida (master)',
      helpRow('☀️','Todo dia','Toque nos alertas da tela Hoje: cobre vencidos, dê baixa no que entrou e responda quem relatou dor.')+
      helpRow('📆','Toda semana','Acompanhamento: mensagem para quem está sem treinar e novo plano para quem está na última semana.')+
      helpRow('📏','A cada 8 semanas','Peça a reavaliação e registre a avaliação física.')+
      helpRow('🆕','Aluno novo','Novo aluno → Enviar acesso → Pedir avaliação → Montar treino pela avaliação → Definir plano de cobrança.'))}
  return h};

/* ================= NUVEM: login, sincronização e painel master ================= */
function hsh(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return h.toString(36)+':'+str.length}
function stateDoc(){return{v:3,prog:S.prog,settings:S.settings,active:S.active||null,body:S.body||null,req:S.req||null,dreq:S.dreq||null,preq:S.preq||null,reqDone:S.reqDone||null}}
function baseHashes(){const y=S._sync;y.progH=hsh(JSON.stringify(S.lib));y.stateH=hsh(JSON.stringify(stateDoc()))}
function detect(){const y=S._sync;const ph=hsh(JSON.stringify(S.lib));if(ph!==y.progH){y.progH=ph;y.progEd=Date.now();y.progDirty=true}
  const sh=hsh(JSON.stringify(stateDoc()));if(sh!==y.stateH){y.stateH=sh;y.stateEd=Date.now();y.stateDirty=true}}
function markLog(id){const a=S._sync.dirtyLogs;if(!a.includes(id))a.push(id)}
function pending(){if(!S||!S._sync)return 0;const y=S._sync;return(y.progDirty?1:0)+(y.stateDirty?1:0)+y.dirtyLogs.length+y.delLogs.length}
/* declarados aqui (antes do boot) porque a tela Hoje usa no 1º render: alimentação e cardápio inicial */
const DIET_IC={cafe:'☕',lanche1:'🍎',almoco:'🍽',lanche2:'🥪',jantar:'🍲',ceia:'🥛'};
let PULLED=false,DAUTO=0,SYNCING=false,SYNC_ERR=null,syncT=null;
function syncSoon(ms){clearTimeout(syncT);syncT=setTimeout(()=>sync(),ms||2500)}
function syncBadge(){const p=pending();let c,t;if(!navigator.onLine){c='var(--mu)';t='offline'}else if(SYNCING){c='var(--acu)';t='sincronizando'}else if(SYNC_ERR){c='var(--bad)';t='erro'}else if(p){c='var(--warn)';t='pendente'}else{c='var(--ok)';t='na nuvem'}
  return`<button class="sync" data-act="syncNow" title="Sincronizar"><i style="background:${c}"></i>${t}</button>`}
function syncText(){const y=S&&S._sync;const p=pending();
  return`${y&&y.lastSync?'Última sincronização: '+new Date(y.lastSync).toLocaleString(LOC(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Ainda não sincronizado'}${p?` · <b style="color:var(--warn)">${p} alteração(ões) aguardando envio</b>`:''}${SYNC_ERR?`<br><span style="color:var(--bad)">${esc(SYNC_ERR)}</span>`:''}`}
let RESUMED=false;
function refreshBadges(){document.querySelectorAll('.sync').forEach(b=>b.outerHTML=syncBadge())}

function sbInit(){if(!SB&&window.supabase&&/^https?:/.test(SB_URL))SB=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'telm.auth',detectSessionInUrl:false}});return SB}
function userKey(id){return'telm.u.'+id}
function loadUser(){KEY=userKey(ME.id);load();}

async function sync(manual){
  if(!ME||!SB||!S||SYNCING)return;
  if(!TPL.loaded&&!TPL.loading)loadTpl();
  if(!navigator.onLine){if(manual)toast('Sem internet — os dados ficam guardados e sobem depois');refreshBadges();return}
  SYNCING=true;refreshBadges();let changed=false;const first=!PULLED;
  try{
    if(dirty)saveNow();
    const y=S._sync,uid=ME.id;
    // perfil (ativo? papel?)
    const{data:pr,error:pe}=await SB.from('profiles').select('id,name,email,role,active').eq('id',uid).maybeSingle();
    if(pe)throw pe;
    if(!pr||!pr.active){ME.active=false;localStorage.setItem('telm.me',JSON.stringify(ME));render();return}
    if(ME.active===false){ME.active=true;localStorage.setItem('telm.me',JSON.stringify(ME));changed=true;setTimeout(render,0)}
    if(pr.name!==ME.name||pr.role!==ME.role){Object.assign(ME,pr);localStorage.setItem('telm.me',JSON.stringify(ME));changed=true}
    // envia programa/estado (só se o local for mais recente que o da nuvem)
    if(y.progDirty){const ed=y.progEd;const{error}=await SB.from('user_docs').update({program:S.lib,program_edited:ed}).eq('user_id',uid).lt('program_edited',ed);if(error)throw error;if(y.progEd===ed)y.progDirty=false}
    if(y.stateDirty){const ed=y.stateEd;const{error}=await SB.from('user_docs').update({state:stateDoc(),state_edited:ed}).eq('user_id',uid).lt('state_edited',ed);if(error)throw error;if(y.stateEd===ed)y.stateDirty=false}
    // envia treinos
    if(y.dirtyLogs.length){const ids=y.dirtyLogs.slice();const rows=ids.map(id=>S.logs.find(L=>L.id===id)).filter(Boolean).map(L=>({id:L.id,user_id:uid,date:L.date,data:L,deleted:false}));
      if(rows.length){const{error}=await SB.from('workout_logs').upsert(rows);if(error)throw error}y.dirtyLogs=y.dirtyLogs.filter(id=>!ids.includes(id))}
    if(y.delLogs.length){const del=y.delLogs.slice();const{error}=await SB.from('workout_logs').upsert(del.map(d=>({id:d.id,user_id:uid,date:d.date,data:{},deleted:true})));if(error)throw error;y.delLogs=y.delLogs.filter(d=>!del.includes(d))}
    // baixa programa/estado
    const{data:doc,error:de}=await SB.from('user_docs').select('program,program_edited,state,state_edited').eq('user_id',uid).maybeSingle();if(de)throw de;
    if(doc){
      if(+doc.program_edited>y.progEd&&!y.progDirty){const lib=libFrom(doc.program);if(lib){S.lib=lib;migrate();y.progEd=+doc.program_edited;y.progH=hsh(JSON.stringify(S.lib));changed=true}}
      if(+doc.state_edited>y.stateEd&&!y.stateDirty&&doc.state&&doc.state.prog){const st=doc.state;S.prog=st.prog||S.prog;if(st.body)S.body=st.body;if('req' in st)S.req=st.req;if('dreq' in st)S.dreq=st.dreq;if('preq' in st)S.preq=st.preq;if(st.reqDone)S.reqDone=st.reqDone;S.settings=Object.assign(S.settings,st.settings||{});const ra=st.active;if(ra&&ra.id&&!S.logs.some(L=>L.id===ra.id)&&(!S.active||S.active.id===ra.id)){const was=!!S.active;S.active=ra;restoreTimer();if(!was)RESUMED=true}migrate();y.stateEd=+doc.state_edited;y.stateH=hsh(JSON.stringify(stateDoc()));changed=true}
    }
    PULLED=true;
    // baixa treinos novos/alterados
    const since=y.lastPull?new Date(Date.parse(y.lastPull)-5*60e3).toISOString():'1970-01-01T00:00:00Z';let from=0,maxU=y.lastPull;
    for(;;){const{data:rows,error}=await SB.from('workout_logs').select('id,data,deleted,updated_at').eq('user_id',uid).gt('updated_at',since).order('updated_at').range(from,from+499);if(error)throw error;
      for(const r of rows){const i=S.logs.findIndex(L=>L.id===r.id);
        if(r.deleted){if(i>=0){S.logs.splice(i,1);changed=true}}
        else if(!y.dirtyLogs.includes(r.id)){if(i<0){S.logs.push(r.data);changed=true}else if(JSON.stringify(S.logs[i])!==JSON.stringify(r.data)){S.logs[i]=r.data;changed=true}}
        if(!maxU||r.updated_at>maxU)maxU=r.updated_at}
      if(rows.length<500)break;from+=500}
    y.lastPull=maxU;
    try{const{data:cat,error:ce}=await SB.from('exercise_catalog').select('id,name,category,grp,equipment,kind').eq('deleted',false);if(!ce&&cat){CUSTOM_CAT=cat.map(c=>({id:'u_'+c.id,name:c.name,cat:c.category,grp:c.grp||'Outros',eq:c.equipment||'—',kind:c.kind||'load',custom:true}));localStorage.setItem('telm.cat',JSON.stringify(CUSTOM_CAT))}}catch(e){}
    try{const{data:md,error:me}=await SB.from('exercise_media').select('cat_id,video_url,instrucoes');if(!me&&md){MEDIA={};md.forEach(r=>MEDIA[r.cat_id]={v:r.video_url||'',t:r.instrucoes||''});VID.loaded=false;localStorage.setItem('telm.media',JSON.stringify(MEDIA))}}catch(e){}
    if(changed)S.logs.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:a.startedAt-b.startedAt);
    if(!y.lastSeen||Date.now()-y.lastSeen>10*60e3){SB.from('profiles').update({last_seen_at:new Date().toISOString()}).eq('id',uid).then(()=>{});y.lastSeen=Date.now()}
    y.lastSync=Date.now();SYNC_ERR=null;try{localStorage.setItem(KEY,JSON.stringify(S));dirty=false}catch(e){} // grava no aparelho sem disparar outra sincronização
  }catch(e){console.warn('sync',e);SYNC_ERR=friendlyErr(e);if(manual)toast('Não sincronizou: '+SYNC_ERR)}
  finally{SYNCING=false;if(ME&&ME.active!==false&&S&&pending()&&navigator.onLine)syncSoon(SYNC_ERR?30000:2500); // algo mudou durante o envio, ou falhou: tenta de novo
    if(S&&S.active&&S.logs.some(L=>L.id===S.active.id)){S.active=null;T=null;changed=true}if((changed||first)&&!document.querySelector('input:focus'))render();else refreshBadges();if(RESUMED){RESUMED=false;backupActive();V.tab='hoje';V.stack=[];render();toast('Treino em andamento retomado 💪')}if(manual&&!SYNC_ERR)toast('Sincronizado ✓')}
}
function friendlyErr(e){const m=String(e&&(e.message||e.error_description||e)||'');
  if(/JWT|token|401|session/i.test(m))return'sessão expirada — saia e entre novamente';if(/Failed to fetch|NetworkError|network/i.test(m))return'sem conexão com o servidor';return m.slice(0,140)}
window.addEventListener('online',()=>sync());window.addEventListener('offline',refreshBadges);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();avFresh()}});
// busca novidades da nuvem a cada 5 min com o app aberto (fora do treino); também ao abrir/voltar ao app e ao tocar no indicador
setInterval(()=>{if(!document.hidden&&!(S&&S.active)){sync();avFresh()}},300e3);
// o que o coach mudou na avaliação (análise, fotos dispensadas) chega ao aluno sem precisar fechar o app
function avFresh(){if(window.AV&&AV.refreshMine)AV.refreshMine()}

/* ---------- abertura: aparelho sem dados ainda (1º acesso, outro aparelho ou cache limpo) ---------- */
let BOOT_TO=false;
function bootWait(){return!!(ME&&SB&&!PULLED&&!SYNC_ERR&&!BOOT_TO&&navigator.onLine&&!(S&&S.active)&&!(S&&S._sync&&S._sync.lastSync))}
function viewLoading(){return`<div class="ldscr" role="status" aria-live="polite"><div><img class="tm-main" src="icons/logo-main-2.png" alt="Tel Morais · Consultoria On-line &amp; Personal Trainer" width="336" height="321"><div class="ldtx"><p class="b" style="margin:18px 0 4px">Carregando seus dados…</p><p class="mu sm" style="margin:0">Só alguns segundos</p></div></div></div>`}
/* ---------- login ---------- */
function viewLogin(){const last=localStorage.getItem('telm.lastEmail')||'';
  return`<div class="login"><img class="tm-main" src="icons/logo-main-2.png" alt="Tel Morais · Consultoria On-line &amp; Personal Trainer" width="336" height="321"><h1 class="sr">Tel Morais</h1><p class="mu">Entre com o usuário criado pelo administrador.</p>
   <label class="f"><span>E-mail</span><input id="lgEmail" type="email" autocomplete="username" autocapitalize="off" value="${esc(last)}"></label>
   <label class="f"><span>Senha</span><input id="lgPass" type="password" autocomplete="current-password"></label>
   <div id="lgMsg" class="sm" style="color:var(--bad);min-height:20px"></div>
   <button class="btn pri block" data-act="login" id="lgBtn">Entrar</button>
   <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--s3)"><p class="mu sm">Ainda não tem acesso?</p><button class="btn block" data-act="avOpen">📋 Fazer minha avaliação gratuita</button><button class="btn ghost block" data-act="avOpenResend">Criar ou redefinir minha senha</button></div>
   ${/^https?:/.test(SB_URL)?'':'<p class="sm" style="color:var(--bad)">Servidor não configurado.</p>'}</div>`}
function viewDisabled(){const vb=viewBlocked();if(vb)return vb;return`<div class="login"><h1>Conta desativada</h1><p class="mu">Seu acesso foi desativado pelo administrador. Fale com ele para reativar.</p><button class="btn block" data-act="recheck">Verificar novamente</button><div style="height:8px"></div><button class="btn block" data-act="logout">Sair</button></div>`}
async function doLogin(){const em=($('#lgEmail').value||'').trim().toLowerCase(),pw=$('#lgPass').value||'',msg=$('#lgMsg'),btn=$('#lgBtn');
  if(!em||!pw){msg.textContent='Informe e-mail e senha.';return}
  if(!sbInit()){msg.textContent='Servidor não configurado.';return}
  if(!navigator.onLine){msg.textContent='Sem internet. O primeiro login precisa de conexão.';return}
  btn.disabled=true;btn.textContent='Entrando…';msg.textContent='';
  try{
    const{data,error}=await SB.auth.signInWithPassword({email:em,password:pw});
    if(error){msg.textContent=/banned/i.test(error.message)?'Usuário desativado.':/invalid/i.test(error.message)?'E-mail ou senha incorretos.':error.message;return}
    const{data:p,error:pe}=await SB.from('profiles').select('id,name,email,role,active').eq('id',data.user.id).single();
    if(pe||!p){msg.textContent='Perfil não encontrado.';await SB.auth.signOut({scope:'local'});return}
    if(!p.active){msg.textContent='Usuário desativado.';await SB.auth.signOut({scope:'local'});return}
    ME=p;localStorage.setItem('telm.me',JSON.stringify(ME));localStorage.setItem('telm.lastEmail',em);
    loadUser();if(S.active)restoreTimer();V.tab='hoje';V.own=false;V.stack=[];render();await sync();await offerLegacy();render();wake();
  }catch(e){msg.textContent=friendlyErr(e)}finally{if(btn.isConnected){btn.disabled=false;btn.textContent='Entrar'}}}
async function offerLegacy(){let L;try{L=JSON.parse(localStorage.getItem('telm.v1')||'null')}catch(e){}
  if(!L)return;const isM=ME.role==='master';const lib=libFrom(L.program);const lp=lib&&lib.plans[0];
  const nLogs=(L.logs||[]).filter(x=>!S.logs.some(y=>y.id===x.id)).length;const takeProg=isM&&!S.lib.plans.length&&lp;
  const drop=()=>{if(isM)localStorage.setItem('telm.v1.migrado',localStorage.getItem('telm.v1'));localStorage.removeItem('telm.v1')};
  if(!nLogs&&!takeProg){drop();return}
  return new Promise(res=>modal('Dados deste aparelho',`<p>Encontrei dados salvos neste aparelho de antes do login:</p><ul class="sm">${nLogs?`<li><b>${nLogs}</b> treino(s) registrado(s)</li>`:''}${takeProg?`<li>Seu programa (<b>${lp.sessions.length}</b> treinos, ${weeksOf(lp)} semanas) e a semana atual (<b>${L.week||1}</b>)</li>`:''}</ul><p>Enviar para a conta de <b>${esc(ME.name)}</b>?</p>`,
    [{label:'Agora não',fn:res},{label:'Enviar',cls:'pri',fn:()=>{
      if(takeProg){S.lib.plans.push(lp);S.lib.activeId=lp.id;S.prog[lp.id]={week:L.week||1};if(L.settings)['sound','wake'].forEach(k=>{if(L.settings[k]!=null)S.settings[k]=L.settings[k]})}
      const pid=takeProg?lp.id:null,pname=takeProg?lp.name:'Programa anterior';
      (L.logs||[]).forEach(x=>{if(!S.logs.some(y=>y.id===x.id)){x.planId=x.planId||pid||'legacy';x.planName=x.planName||pname;(x.exercises||[]).forEach(e=>{e.kind=e.kind||'load'});S.logs.push(x);markLog(x.id)}});sortLogs();
      drop();commit();sync();render();toast('Dados enviados para sua conta');res()}}]))}
/* conta do aparelho diferente da sessão (ex.: trocou de conta sem sair): usa a conta da sessão */
async function fixMe(uid){try{const{data:p}=await SB.from('profiles').select('id,name,email,role,active').eq('id',uid).maybeSingle();
  if(!p||!p.active){logoutNow();toast('Entre novamente');return}
  ME=p;localStorage.setItem('telm.me',JSON.stringify(ME));loadUser();V.tab='hoje';V.own=false;V.stack=[];if(window.AV)AV.cache={mine:null,byUser:{},all:null,det:{}};MANAGE=null;USERS=null;ACOMP=null;render();sync()}catch(e){console.warn('fixMe',e)}}
function logoutNow(){const id=ME&&ME.id;if(SB)SB.auth.signOut({scope:'local'}).catch(()=>{});if(id&&!pending())localStorage.removeItem(userKey(id));
  localStorage.removeItem('telm.me');ME=null;KEY=null;S=null;MANAGE=null;USERS=null;T=null;PULLED=false;DAUTO=0;V.tab='hoje';V.own=false;V.stack=[];render()}

/* ---------- edição dos planos de outro usuário (master) ---------- */
async function saveManaged(){const M=MANAGE;if(!M||!M.dirty)return;if(!navigator.onLine){toast('Sem internet — alterações de '+M.name+' NÃO foram salvas');return}
  M.saving=true;{const r=await SB.from('user_docs').select('program').eq('user_id',M.uid).maybeSingle();const rl=libFrom(r.data&&r.data.program);if(rl&&rl.anam)M.lib.anam=rl.anam}
const{error}=await SB.from('user_docs').update({program:M.lib,program_edited:Date.now()}).eq('user_id',M.uid);M.saving=false;
  if(error)toast('Erro ao salvar: '+friendlyErr(error));else{M.dirty=false;toast('Salvo para '+M.name)}}
async function openManage(u){if(!navigator.onLine){toast('Precisa de internet');return}
  const{data,error}=await SB.from('user_docs').select('program').eq('user_id',u.id).maybeSingle();if(error){toast(friendlyErr(error));return}
  MANAGE={uid:u.id,name:u.name,lib:libFrom(data&&data.program)||emptyLib(),dirty:false};go('planos',{uid:u.id})}
/* ---------- painel master ---------- */
async function loadUsers(){if(!navigator.onLine){USERS={err:'Sem internet'};render();return}
  const[r1,r2]=await Promise.all([SB.rpc('admin_list_users'),SB.from('client_info').select('*')]);
  if(r1.error)USERS={err:friendlyErr(r1.error)};else{const m={};if(!r2.error)(r2.data||[]).forEach(x=>m[x.user_id]=x);USERS={list:r1.data.map(u=>Object.assign(u,{info:m[u.id]||null})),infoErr:r2.error?friendlyErr(r2.error):null}}
  const top=V.stack[V.stack.length-1];if(top&&(top.view==='users'||top.view==='user')||!top&&V.tab==='alunos')render()}
function rel(ts){if(!ts)return'nunca';const d=(Date.now()-Date.parse(ts))/864e5;return d<1?'hoje':d<2?'ontem':Math.floor(d)+' dias atrás'}
VIEWS.users=function(o){const bk=!(o&&o.tab);if(!USERS){loadUsers();return hdr('Alunos','',bk)+'<div class="empty">Carregando…</div>'}
  const L=USERS.list||[],isEnc=u=>u.role!=='master'&&uStatus(u)==='encerrado',encs=L.filter(isEnc),studs=L.filter(u=>u.role!=='master'&&!isEnc(u));
  let h=hdr('Alunos',USERS.list?studs.length+' aluno(s)':'',bk,'<button class="btn smb" data-act="reloadUsers">↻</button>');
  if(USERS.err)return h+`<div class="card" style="color:var(--bad)">${esc(USERS.err)}</div>`;
  if(USERS.infoErr)h+=`<div class="card sm" style="color:var(--bad)">Dados de cadastro indisponíveis: ${esc(USERS.infoErr)}</div>`;
  const gs=groupsOf(),R=ACOMP&&ACOMP.rows,byId={};if(R)R.forEach(r=>byId[r.u.id]=r);
  if(!ACOMP||(!ACOMP.rows&&!ACOMP.loading&&!ACOMP.err)||Date.now()-ACOMP.at>6e5&&!ACOMP.loading)loadAcomp();
  const isSt=k=>u=>uStatus(u)===k,CF={ativo:isSt('ativo'),pausado:isSt('pausado'),encerrado:isSt('encerrado'),venc:u=>!!(byId[u.id]&&byId[u.id].finLate),teste:u=>!!(byId[u.id]&&byId[u.id].trial),idle:u=>!!(byId[u.id]&&byId[u.id].alerts.some(a=>a[0]==='idle'))},
    cn=k=>['venc','teste','idle'].includes(k)&&!R?null:studs.filter(CF[k]).length,
    CH=[['','Todos',studs.length],['ativo','Ativos',cn('ativo')],['venc','Vencidos',cn('venc')],['teste','Teste grátis',cn('teste')],['idle','Sem treinar',cn('idle')],['pausado','Pausados',cn('pausado')],...(encs.length?[['encerrado','Encerrados',encs.length]]:[])];if(UF.c==='encerrado'&&!encs.length)UF.c='';
  h+=`<button class="btn pri block" data-act="newUser">+ Novo aluno</button><button class="btn block" data-act="avLink" style="margin-top:8px">🔗 Link para novas avaliações</button>
    <input id="uSearch" type="search" placeholder="🔎 Buscar por nome" autocomplete="off" value="${esc(UF.q)}" style="margin-top:12px">
    <div class="chips lg" role="group" aria-label="Filtrar alunos" style="margin-top:8px">${CH.map(([k,l,n])=>`<button class="chip${UF.c===k?' on':''}" aria-pressed="${UF.c===k}" data-act="uChip" data-c="${k}">${l}${n==null?'':' '+n}</button>`).join('')}</div>
    ${gs.length?`<div style="margin-top:2px">${sel('',[['','Todos os grupos'],...gs.map(g=>[g,g])],UF.g,'id="uGrp" aria-label="Grupo"')}</div>`:''}`;
  const q=normTxt(UF.q),wait=['venc','teste','idle'].includes(UF.c)&&!R,
    vis=wait?[]:L.filter(u=>(UF.c==='encerrado'||!isEnc(u))&&(u.role==='master'?!UF.c&&!UF.g:(!UF.c||CF[UF.c](u))&&(!UF.g||(u.info&&u.info.goal_group)===UF.g))&&(!q||normTxt(u.name).includes(q)));
  h+=vis.length?`<div class="card" id="uList" style="padding:4px 14px;margin-top:12px">${vis.map(userRow).join('')}</div>`:`<div class="empty">${wait?'Carregando…':'Nenhum aluno com esses filtros.'}</div>`;
  if(encs.length&&UF.c!=='encerrado')h+=`<button class="btn block" data-act="uChip" data-c="encerrado" style="margin-top:10px">${encs.length===1?'1 aluno encerrado oculto · Ver':encs.length+' alunos encerrados ocultos · Ver'}</button>`;
  return h};
const UT={};
function acRowOf(u){if(!ACOMP||(!ACOMP.rows&&!ACOMP.loading&&!ACOMP.err)||Date.now()-ACOMP.at>6e5&&!ACOMP.loading){loadAcomp();return null}return ACOMP.rows&&ACOMP.rows.find(x=>x.u.id===u.id)||null}
function uTabs(u,t){const L=[['resumo','Resumo'],['treino','Treino'],['alim','Alimentação'],['fin','Financeiro'],['av','Avaliação'],['notas','Notas']];
  return`<div class="utabs" role="tablist">${L.map(([k,l])=>`<button role="tab" aria-selected="${t===k}" class="${t===k?'on':''}" data-act="uTab" data-id="${u.id}" data-t="${k}">${l}</button>`).join('')}</div>`}
function uSum(tag,title,detail,cta,t,id,primary,notice){return`<div class="card"><div class="eyb">${tag}</div><div style="font-size:17px;font-weight:800;margin-top:2px">${title}</div><div class="mu sm" style="margin-top:4px">${detail}</div>${notice||''}<button class="btn ${primary?'pri ':''}block" style="margin-top:10px" data-act="uTab" data-id="${id}" data-t="${t}">${cta}</button></div>`}
function userBody(u){const UBd=UB[u.id];return UBd&&!UBd.loading?`<h3>Perfil corporal</h3><div class="card">${(UBd.weights&&UBd.weights.length)||UBd.height?bodySummary(UBd)+(weightsSorted(UBd).length>1?'<div style="height:8px"></div>'+weightChart(UBd):''):'<div class="mu sm">Ainda não preenchido por ele.</div>'}</div>`:''}
function userAccess(u){return`<div class="card"><div class="row"><span class="sp">Acesso ao app</span><b style="color:${u.active?'var(--ok)':'var(--bad)'}">${u.active?'Liberado':'Desativado'}</b></div><div class="row" style="margin-top:6px"><span class="sp">Planos</span><b>${u.has_program?'sim':'nenhum ainda'}</b></div><div class="row" style="margin-top:6px"><span class="sp">Criado em</span><span>${new Date(u.created_at).toLocaleDateString(LOC())}</span></div></div>`}
function userFooter(u,me){return`<div class="row wrap" style="margin-top:8px"><button class="btn smb sp" data-act="renameUser" data-id="${u.id}">Alterar nome</button>${me?'':`<button class="btn smb sp" data-act="pwUser" data-id="${u.id}">Redefinir senha</button><button class="btn smb sp" data-act="toggleUser" data-id="${u.id}" style="color:${u.active?'var(--bad)':'var(--ok)'}">${u.active?'Desativar':'Reativar'}</button>`}</div>${!me&&u.role!=='master'&&uStatus(u)==='encerrado'&&!u.active?`<button class="btn block danger" data-act="delUser" data-id="${u.id}" style="margin-top:10px">Excluir definitivamente</button>`:''}`}
function joinPt(L){L=L.map(x=>x.toLowerCase());return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' e '+L[L.length-1]}
function msgFotos(name,missing){const w=missing&&missing.length&&missing.length<4?joinPt(missing):'frente, costas e os dois lados';return`Olá, ${firstName(name)}! Para eu acompanhar sua evolução, preciso das suas fotos (${w}).\n\nNo app, abra Ajustes › Minha avaliação, toque em "Como tirar as fotos", depois em "Enviar foto" e em "Salvar":\n${appURL()}\n\nQualquer dúvida, é só chamar!`}
/* aviso de fotos da última avaliação: linha de status + botão "Pedir fotos" (WhatsApp) quando faltam */
function photoNotice(u,btn){let ph=null;try{ph=typeof AV!=='undefined'&&AV.photoStatus?AV.photoStatus(u.id):null}catch(e){}if(!ph||!ph.aid)return'';
  {const c=AV.byUser?AV.byUser(u.id):null,Q=c&&c.list&&c.list[0];if(ph.n<4&&Q&&Q.photos_skip)return`<div class="mu sm" style="margin-top:8px">📷 ${AV.phTxt(Q,true)}</div>`}
  const ok=ph.n===4,txt=ok?'Fotos 4/4 ✓':ph.n===0?'Nenhuma foto enviada ainda':`Fotos ${ph.n}/4 · faltam ${joinPt(ph.missing)}`;
  const ask=!ok&&btn&&uStatus(u)==='ativo'&&u.info&&u.info.phone?`<button class="btn smb" style="margin-top:8px;min-height:44px" data-act="photoAsk" data-id="${u.id}">💬 Pedir fotos</button>`:'';
  return`<div class="sm" style="margin-top:8px${ok?'':';color:var(--warn)'}">📷 ${esc(txt)}</div>${ask}`}
function userResumo(u){const r=acRowOf(u),T=todayISO();let h='';
  const al=r&&r.alerts.length?`<div class="sm" style="margin-top:8px;color:var(--warn)">${AC_IC[r.alerts[0][0]]} ${esc(r.alerts[0][1])}${r.alerts.length>1?` <span class="mu">· +${r.alerts.length-1}</span>`:''}</div>`:'';
  h+=uSum('TREINO',r?(r.p?esc(r.p.name)+' · semana '+Math.min(r.w,r.N)+' de '+r.N:'Sem plano de treino ativo'):'Carregando…',r?`${r.perWeek?`${r.w7} de ${r.perWeek} treinos nesta semana · `:''}último treino ${u.last_workout?dshort(String(u.last_workout)):'—'}`:'','Abrir treino','treino',u.id,false,al);
  if(!DLIST&&navigator.onLine)loadDList();
  const dr=DLIST&&DLIST.rows&&DLIST.rows.find(x=>x.u.id===u.id);
  const dn=dr&&dr.rq?`<div class="sm" style="margin-top:8px;border-radius:12px;border:1px solid var(--warn);padding:10px 12px">🍽 Pedido de alteração em ${new Date(dr.rq.at).toLocaleDateString(LOC())}${dr.rq.msg?': '+esc(dr.rq.msg):''}</div>`:'';
  h+=uSum('ALIMENTAÇÃO',dr?`${DST[dr.st][0]}${dr.kcal?' · '+dr.kcal.toLocaleString('pt-BR')+' kcal por dia':''}`:(DLIST&&DLIST.err?'Indisponível agora':'Carregando…'),'Recomendação geral por metas, revisada por você.',dr&&dr.rq?'Revisar pedido':'Abrir alimentação','alim',u.id,!!(dr&&dr.rq),dn);
  const F=finEnsure(u);let fs='Carregando…',fd='';
  if(F&&!F.loading){if(F.err)fs='Indisponível agora';else{const s=F.sub,op=(F.inv||[]).filter(i=>i.status==='aberta'),lt=op.filter(i=>dDiff(T,i.due_date)<0);
    fs=s?`${esc(s.plan_name)} · vence dia ${s.due_day}`:'Sem assinatura';
    fd=lt.length?`<span style="color:var(--bad)">${lt.length} fatura${lt.length===1?'':'s'} vencida${lt.length===1?'':'s'}</span>`:op.length?`${op.length} em aberto`:'Em dia ✓';
    if(!s){const td=F.st&&F.st.trial_days;if(td){const end=(u.info&&u.info.trial_until)||addDays(String(u.created_at).slice(0,10),td-1),left=dDiff(T,end)+1;fd=(left<1?'Teste grátis encerrado':`Teste grátis · ${left} dia${left===1?'':'s'}`)+' · '+fd}}}}
  h+=uSum('FINANCEIRO',fs,fd,'Ver faturas','fin',u.id,false,'');
  h+=uSum('AVALIAÇÃO',r?(r.lastAv?'Última avaliação em '+esc(isoToBR(r.lastAv)):'Sem avaliação registrada'):'Carregando…','Questionário e avaliação física.','Ver avaliações','av',u.id,false,photoNotice(u,true));
  return h+infoCard(u)+userAccess(u)+userFooter(u,false)}
function userTreino(u){return acUserCard(u)+(typeof volCard==='function'?volCard(u):'')+rotFichaCard(u)+`<div class="ubig">${[['manageProg','Todas as rotinas',''],['go','Histórico de treinos',MASTER_HISTORY?'data-v="uhist"':'disabled']].concat(myActive()?[['copyProg','Enviar cópia do meu plano','']]:[]).map(([a,l,x])=>`<button class="btn" data-act="${a}" data-id="${u.id}" ${x}>${l}</button>`).join('')}</div>`}
function userAlim(u){if(!DLIST&&navigator.onLine)loadDList();const dr=DLIST&&DLIST.rows&&DLIST.rows.find(x=>x.u.id===u.id);
  let h=`<h3>Plano alimentar</h3><div class="card"><div class="row"><span class="sp">Situação</span><b style="color:${dr?DST[dr.st][1]:'inherit'}">${dr?DST[dr.st][0]:(DLIST&&DLIST.err?'Indisponível agora':'Carregando…')}</b></div>${dr&&dr.kcal?`<div class="row" style="margin-top:6px"><span class="sp">Meta diária</span><b>${dr.kcal.toLocaleString('pt-BR')} kcal</b></div>`:''}`;
  if(dr&&dr.rq)h+=`<div class="sm" style="margin-top:10px;border-radius:12px;border:1px solid var(--warn);padding:10px 12px">🍽 Pedido de alteração em ${new Date(dr.rq.at).toLocaleDateString(LOC())}${dr.rq.msg?': '+esc(dr.rq.msg):''}</div><button class="btn block" style="margin-top:8px" data-act="reqDone" data-id="${dr.rq.id}">Pedido atendido</button>`;
  return h+`<button class="btn pri block" style="margin-top:10px" data-act="dietOpenUser" data-id="${u.id}">${dr&&dr.st!=='sem'?'Abrir plano alimentar':'Montar plano alimentar'}</button></div>`}
function userAv(u){const pn=photoNotice(u,true),c=window.AV&&AV.byUser?AV.byUser(u.id):null,Q=c&&c.list&&c.list[0];
  const qc=Q?`<button class="card avq" data-act="avOpenDet" data-id="${Q.id}" data-uid="${Q.user_id}" style="margin-bottom:10px"><div class="row" style="gap:8px"><b class="sp">Última avaliação · ${new Date(Q.created_at).toLocaleDateString(LOC())}</b>${AV.stChip?AV.stChip(Q.status):''}</div><span class="mu sm">${AV.phTxt(Q,true)}${Q.req_open?' · <b style="color:var(--warn)">pedido de alteração</b>':''}${Q.photos_new?' · fotos novas':''}</span><span class="lnk">Abrir avaliação ›</span></button>`:'';
  return qc+(pn&&!Q?`<div class="card" style="margin-bottom:10px">${pn}</div>`:'')+`<div class="ubig" style="margin-top:0"><button class="btn" data-act="avOpenUser" data-id="${u.id}">Questionário</button><button class="btn" data-act="anOpenUser" data-id="${u.id}">Avaliação física</button></div>`+userBody(u)}
VIEWS.user=function({id}){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===id);if(!u){loadUsers();return hdr('Usuário','',true)+'<div class="empty">Carregando…</div>'}
  const me=u.id===ME.id;
  let h=`<div class="hd prof"><button class="bk" data-act="back" aria-label="Voltar">‹</button><span class="av">${esc(initials(u.name))}</span><div class="sp" style="min-width:0"><h1>${esc(u.name)}</h1><div class="mu sm">${esc(u.email)} · <b style="color:${u.active?'var(--ok)':'var(--bad)'}">${u.active?'ativo':'desativado'}</b></div></div></div>`;
  h+=`<div class="stat"><div><b>${u.workouts}</b><span>treinos</span></div><div><b>${u.last_workout?dshort(String(u.last_workout)):'—'}</b><span>último treino</span></div><div><b style="font-size:15px">${rel(u.last_seen_at)}</b><span>visto no app</span></div></div>`;
  if(!UB[id]){UB[id]={loading:true};SB.from('user_docs').select('state').eq('user_id',id).maybeSingle().then(({data})=>{UB[id]=(data&&data.state&&data.state.body)||{};const t=topV();if(t&&(t.view==='user'||t.view==='uhist')&&t.params.id===id)render()})}
  if(u.role==='master'){h+=userBody(u)+userAccess(u);
    if(!me)h+=`<div class="ubig">${[['manageProg','Ver / montar planos',''],['avOpenUser','Questionário',''],['anOpenUser','Avaliação física',''],['dietOpenUser','Plano alimentar',''],['go','Histórico de treinos',MASTER_HISTORY?'data-v="uhist"':'disabled']].concat(myActive()?[['copyProg','Enviar cópia do meu plano','']]:[]).map(([a,l,x])=>`<button class="btn" data-act="${a}" data-id="${u.id}" ${x}>${l}</button>`).join('')}</div>`;
    return h+userFooter(u,me)}
  const t=UT[id]||'resumo';
  return h+uTabs(u,t)+(t==='treino'?userTreino(u):t==='alim'?userAlim(u):t==='fin'?finCard(u):t==='av'?userAv(u):t==='notas'?notesCard(u):userResumo(u))};
const UH={},UB={};
VIEWS.uhist=function({id}){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===id);let h=hdr('Histórico',esc(u?u.name:''),true);
  if(!UH[id]){SB.from('workout_logs').select('data').eq('user_id',id).eq('deleted',false).order('date',{ascending:false}).limit(200).then(({data,error})=>{UH[id]=error?{err:friendlyErr(error)}:{list:(data||[]).map(r=>r.data)};render()});return h+'<div class="empty">Carregando…</div>'}
  if(UH[id].err)return h+`<div class="card">${esc(UH[id].err)}</div>`;if(!UH[id].list.length)return h+'<div class="empty">Nenhum treino registrado.</div>';
  const ub=UB[id]&&!UB[id].loading?UB[id]:null;return h+calendarHTML(UH[id].list,'u'+id,false)+UH[id].list.map(L=>`<div class="card"><div class="row"><b class="sp">${esc(L.name)}${(k=>k&&k.total?` <span class="mu sm">🔥 ${kcalTxt(k)}</span>`:'')(ub&&workoutKcal(L,ub))}</b><span class="mu sm">${dshort(L.date)} · ${esc(L.planName||'')} S${L.week}</span></div>${L.fb?`<div class="sm" style="margin-top:4px">${L.fb.rpe?'💪 '+rpeTxt(L.fb.rpe):''}${L.fb.pain||L.fb.painNote?' · 🩹 '+esc(L.fb.painNote||'relatou dor'):''}</div>`:''}${L.exercises.map(x=>`<div class="sm" style="margin-top:6px"><span class="mu">${KIND_ICON[x.kind||'load']||''} ${esc(x.name)}:</span> ${esc(exSummary(Object.assign({kind:'load'},x)))}</div>`).join('')}</div>`).join('')};
async function adminCall(body){const{data,error}=await SB.functions.invoke('admin-users',{body});
  if(error){let m=error.message;try{const j=await error.context.json();m=j.error||m}catch(e){}throw new Error(m)}if(data&&data.error)throw new Error(data.error);return data}
function genPass(){const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';let p='';const a=new Uint32Array(10);crypto.getRandomValues(a);a.forEach(v=>p+=c[v%c.length]);return p}
function busy1(fn){return async d=>{try{await fn(d)}catch(e){toast(e.message||String(e))}}}
function busy(fn){return async()=>{try{await fn()}catch(e){toast(e.message||String(e))}}}

Object.assign(ACT,{
  login:()=>doLogin(),
  syncNow:()=>sync(true),
  logout:()=>{const p=pending();if(p)confirmBox('Sair da conta',`<p><b>${p} alteração(ões)</b> ainda não foram enviadas para a nuvem${navigator.onLine?'':' (você está sem internet)'}. Elas ficam guardadas neste aparelho e sobem quando você entrar de novo.</p>`,'Sair mesmo assim',logoutNow,true);else confirmBox('Sair da conta','Seus dados estão salvos na nuvem.','Sair',logoutNow)},
  reloadUsers:()=>{USERS=null;for(const k in UB)delete UB[k];for(const k in UH)delete UH[k];render()},
  openUsers:()=>{USERS=null;go('users')},
  manageProg:d=>{const u=USERS.list.find(x=>x.id===d.id);if(V.tab==='treinos'&&!V.stack.length)ACOMP=null;openManage(u)},
  copyProg:d=>{const u=USERS.list.find(x=>x.id===d.id),mine=myActive();if(!mine){toast('Você não tem plano ativo');return}
    confirmBox('Enviar plano',`Uma cópia de <b>${esc(mine.name)}</b> (${weeksOf(mine)} semanas, ${mine.sessions.length} treinos) será <b>adicionada</b> aos planos de <b>${esc(u.name)}</b> e ficará ativa para ele. Os outros planos dele não são apagados. As cargas serão as suas — ajuste depois.`,'Enviar',busy(async()=>{
      const{data,error}=await SB.from('user_docs').select('program').eq('user_id',u.id).maybeSingle();if(error)throw new Error(friendlyErr(error));const lib=libFrom(data&&data.program)||emptyLib();
      const c=clone(mine);c.id=uid36('p');c.tips=[];c.nutrition=[];c.created=Date.now();lib.plans.push(c);lib.activeId=c.id;
      const{error:e2}=await SB.from('user_docs').update({program:lib,program_edited:Date.now()}).eq('user_id',u.id);if(e2)throw new Error(friendlyErr(e2));toast('Plano enviado');USERS=null;render()}))},
  newUser:()=>{const pw=genPass();modal('Novo aluno',`<label class="f"><span>Nome</span><input id="nuName" maxlength="80" autocomplete="off"></label><label class="f"><span>E-mail (será o login)</span><input id="nuEmail" type="email" autocapitalize="off" autocomplete="off"></label><label class="f"><span>Senha inicial</span><input id="nuPass" value="${pw}"></label><p class="mu sm">Mínimo 8 caracteres. Você poderá enviar o acesso pelo WhatsApp no próximo passo.</p><h3 style="margin-top:14px">Dados do aluno <span class="mu sm">(opcional)</span></h3>${infoForm(null,false)}`,
    [{label:'Cancelar'},{label:'Criar',cls:'pri',keep:true,fn:busy(async()=>{const name=$('#nuName').value.trim(),email=$('#nuEmail').value.trim().toLowerCase(),password=$('#nuPass').value;
      if(!name||!email){toast('Informe nome e e-mail');return}const info=readInfoForm();
      const r=await adminCall({action:'create',name,email,password});let warn='';
      const{error:ie}=await SB.from('client_info').upsert(Object.assign({user_id:r.id,updated_by:ME.id,updated_at:new Date().toISOString()},info));if(ie)warn=friendlyErr(ie);
      $('#modal').hidden=true;USERS=null;render();createdModal({id:r.id,name,email,password,phone:info.phone,warn})})}])},
  pwUser:d=>{const u=USERS.list.find(x=>x.id===d.id);modal('Redefinir senha',`<p>Nova senha para <b>${esc(u.name)}</b>:</p><input id="npPass" value="${genPass()}">`,[{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const pw=$('#npPass').value;await adminCall({action:'set_password',user_id:u.id,password:pw});$('#modal').hidden=true;toast('Senha alterada')})}])},
  renameUser:d=>{const u=USERS.list.find(x=>x.id===d.id);modal('Alterar nome',`<input id="rnName" value="${esc(u.name)}">`,[{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{await adminCall({action:'rename',user_id:u.id,name:$('#rnName').value});$('#modal').hidden=true;USERS=null;toast('Nome alterado');render()})}])},
  /* exclusão definitiva: só aluno encerrado; a função no servidor confere de novo */
  delUser:busy1(async d=>{const u=USERS.list.find(x=>x.id===d.id);if(!u)return;if(!navigator.onLine){toast('Precisa de internet');return}
    const{data:pg,error}=await SB.from('fin_invoices').select('amount,paid_amount').eq('user_id',u.id).eq('status','paga');if(error)throw new Error(friendlyErr(error));
    const tot=(pg||[]).reduce((s,i)=>s+Number((i.paid_amount!=null?i.paid_amount:i.amount)||0),0);
    modal('Excluir definitivamente',`<p style="margin-top:0">Você vai apagar <b data-notr>${esc(u.name)}</b><br><span class="mu sm" data-notr>${esc(u.email)}</span></p><p class="sm">Serão apagados: cadastro e login, treinos e histórico, dieta, avaliações e fotos, notas e financeiro.</p>${pg&&pg.length?`<p class="sm" style="color:var(--warn)">${pg.length===1?'1 pagamento recebido':pg.length+' pagamentos recebidos'} (${brl(tot)}) também ${pg.length===1?'sai':'saem'} dos totais do Financeiro. Se precisar desse registro, anote antes.</p>`:''}<p class="sm" style="color:var(--bad)"><b>Não dá para desfazer.</b></p><label class="f"><span>Para confirmar, digite EXCLUIR</span><input id="duConf" autocomplete="off" autocapitalize="characters" maxlength="10"></label>`,
      [{label:'Cancelar'},{label:'Excluir tudo',cls:'danger',keep:true,fn:busy(async()=>{if($('#duConf').value.trim().toUpperCase()!=='EXCLUIR'){toast('Digite EXCLUIR para confirmar');return}
        const bt=$('#modal .mbtns .danger');if(bt.disabled)return;bt.disabled=true;bt.textContent='Excluindo…';
        try{await adminCall({action:'delete',user_id:u.id,confirm_email:u.email})}catch(e){bt.disabled=false;bt.textContent='Excluir tudo';throw e}
        $('#modal').hidden=true;USERS=null;ACOMP=null;FIN=null;DLIST=null;if(MANAGE&&MANAGE.uid===u.id)MANAGE=null;for(const o of[UB,UH,UFIN,UT])delete o[u.id];if(typeof AV!=='undefined'&&AV.cache){delete AV.cache.byUser[u.id];AV.cache.all=null}
        V.stack=[];V.tab='alunos';UF.c='';render();toast('Aluno excluído')})}])}),
  toggleUser:d=>{const u=USERS.list.find(x=>x.id===d.id);const act=!u.active;
    confirmBox(act?'Reativar usuário':'Desativar usuário',act?`<b>${esc(u.name)}</b> volta a ter acesso, com todo o histórico.`:`<b>${esc(u.name)}</b> perde o acesso imediatamente (não consegue mais entrar nem sincronizar). Os dados dele <b>não</b> são apagados e voltam se você reativar.${u.role!=='master'?' O aluno sai da lista e fica no filtro <b>Encerrados</b>.':''}`,act?'Reativar':'Desativar',busy(async()=>{await adminCall({action:'set_active',user_id:u.id,active:act});if(u.role!=='master')await SB.from('client_info').upsert({user_id:u.id,status:act?'ativo':'encerrado',updated_by:ME.id,updated_at:new Date().toISOString()});USERS=null;toast(act?'Reativado':'Desativado');render()}),!act)},
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&(e.target.id==='lgPass'||e.target.id==='lgEmail'))doLogin()});

/* ---------- cadastro do aluno (v1.7.0) ---------- */
const GENDERS=[['','—'],['M','Masculino'],['F','Feminino'],['O','Outro'],['N','Prefere não informar']],
  MODS=[['','—'],['online','Online'],['presencial','Presencial'],['hibrido','Híbrido']],
  STS=[['ativo','Ativo'],['pausado','Pausado'],['encerrado','Encerrado']],
  STC={ativo:'var(--ok)',pausado:'var(--warn)',encerrado:'var(--s3)'};
const UF={q:'',c:'',g:''},NOTES={};let MYINFO=null,WANT_AV=false;
function lbl(L,v){const x=L.find(o=>o[0]===v);return x&&v?x[1]:''}
function normTxt(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim()}
function normPhone(s){let d=String(s||'').replace(/\D/g,'');if(!d)return null;if(d.length===10||d.length===11)d='55'+d;return/^\d{12,13}$/.test(d)?d:false}
function fmtPhone(d){d=String(d||'');const m=d.match(/^55(\d{2})(\d{4,5})(\d{4})$/);return m?`(${m[1]}) ${m[2]}-${m[3]}`:(d?'+'+d:'')}
function waURL(phone,text){return`https://wa.me/${phone}${text?'?text='+encodeURIComponent(text):''}`}
function appURL(){return location.origin+location.pathname}
function firstName(n){return String(n||'').trim().split(/\s+/)[0]||''}
function uStatus(u){const i=u.info;return!u.active&&!(i&&(i.billing_blocked||i.trial_blocked))?'encerrado':(i&&i.status)||'ativo'}
function groupsOf(){const g=new Set();((USERS&&USERS.list)||[]).forEach(u=>{if(u.info&&u.info.goal_group)g.add(u.info.goal_group)});return[...g].sort((a,b)=>a.localeCompare(b,'pt-BR'))}
function msgAccess(name,email,password){return`Olá, ${firstName(name)}! Seu acesso ao app Tel Morais está pronto 💪\n\nLink: ${appURL()}\nE-mail: ${email}${password?'\nSenha: '+password:''}\n\nNo celular, abra o link e toque em "Adicionar à Tela de Início" para instalar o app.`}
const AV_LINK_HASH='#avaliacao-gratuita';
function avLinkURL(){return appURL()+AV_LINK_HASH}
function msgAvLink(){return`Oi! Para eu montar o seu treino, faça a sua avaliação gratuita pelo link abaixo. Leva uns 5 minutos:\n${avLinkURL()}\n\nNo final você recebe um código por e-mail para criar a sua senha e entrar no app.`}
Object.assign(ACT,{
  avLink:()=>modal('Link para novas avaliações',`<p class="sm">Envie este link para quem vai começar com você. Ao abrir, a pessoa faz a avaliação gratuita (4 etapas), recebe um código por e-mail e cria a senha. Depois ela aparece em <b>Alunos</b>.</p><div class="card" style="word-break:break-all;margin:10px 0"><b class="sm">${esc(avLinkURL())}</b></div><div class="grid2"><button class="btn pri block" data-act="avLinkCopy">Copiar link</button><button class="btn block" data-act="avLinkWa">WhatsApp</button></div>${navigator.share?'<button class="btn block" style="margin-top:8px" data-act="avLinkShare">Compartilhar…</button>':''}`,[{label:'Fechar'}]),
  avLinkCopy:()=>copyTxt(avLinkURL(),'Link copiado'),
  avLinkWa:()=>openWa(waURL('',msgAvLink())),
  avLinkShare:()=>{try{navigator.share({title:'Avaliação gratuita',text:msgAvLink()}).catch(()=>{})}catch(e){copyTxt(avLinkURL(),'Link copiado')}},
});
function msgAnam(name){return`Olá, ${firstName(name)}! Para eu montar o seu treino, preciso que você responda a sua avaliação no app:\n${appURL()}#avaliacao\n\nEntre com seu e-mail e senha e toque em "Responder agora". Leva uns 10 minutos.`}
function userRow(u){const st=uStatus(u),i=u.info||{},m=u.role==='master';
  const sub=[m?'master':'',i.goal_group,lbl(MODS,i.modality),`${u.workouts} treino(s)`,'último: '+(u.last_workout?dshort(String(u.last_workout)):'—'),'visto '+rel(u.last_seen_at)].filter(Boolean).map(esc).join(' · ');
  return`<div class="li tap" data-act="go" data-v="user" data-id="${u.id}"><span class="pill" style="min-width:12px;background:${m?'var(--ac)':STC[st]};padding:5px"></span><div class="t"><b>${esc(u.name)}</b><span class="mu sm">${sub}${!m&&st!=='ativo'?` · <span style="color:${st==='encerrado'?'var(--bad)':'var(--warn)'}">${lbl(STS,st).toLowerCase()}</span>`:''}${i.billing_blocked&&!u.active?' · <span style="color:var(--bad)">🔒 bloqueado (atraso)</span>':''}${i.trial_blocked&&!u.active&&!i.billing_blocked?' · <span style="color:var(--bad)">🔒 teste encerrado</span>':''}${i.plan_choice_id&&st!=='encerrado'?` · <span style="color:var(--ac)">🧾 escolheu ${esc(i.plan_choice_name||'plano')}</span>`:''}</span></div>${i.phone?`<button class="btn smb" data-act="openWa" data-u="${esc(waURL(i.phone))}" aria-label="WhatsApp de ${esc(u.name)}">💬</button>`:''}<span class="mu">›</span></div>`}
/* campos vazios da ficha completados pelo questionário mais recente (só na tela; grava ao Salvar) */
const CI_GOAL={emagrecimento:'Emagrecimento',hipertrofia:'Hipertrofia',recomposicao:'Recomposição',condicionamento:'Condicionamento',saude:'Saúde'};
async function lastQ(uid){try{const c=window.AV&&AV.cache&&AV.cache.byUser[uid];if(c&&c.list)return c.list[0]||null;
  const{data}=await SB.from('assessments').select('answers,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(1);return data&&data[0]||null}catch(e){return null}}
function ciFromQ(info,Q){const out={info:Object.assign({},info),keys:[],at:''};
  const a=Q&&Q.answers;if(!a)return out;const I=out.info,add=(k,v,l)=>{if(!I[k]&&v){I[k]=v;out.keys.push(l)}};
  const ph=a.whatsapp?normPhone(a.whatsapp):null;add('phone',ph||null,'WhatsApp');add('birth_date',/^\d{4}-\d{2}-\d{2}$/.test(a.birth||'')?a.birth:null,'Nascimento');
  add('gender',a.sex==='M'||a.sex==='F'?a.sex:null,'Gênero');add('goal_group',CI_GOAL[a.goal]||null,'Grupo');out.at=new Date(Q.created_at).toLocaleDateString(LOC());return out}
/* formulário de dados do aluno (usado no "Novo aluno" e no "Editar") */
function infoForm(i,withStatus){i=i||{};const gs=groupsOf();
  return`<div class="grid2"><label class="f"><span>WhatsApp (DDD + número)</span><input id="ciPhone" type="tel" inputmode="tel" maxlength="20" placeholder="(81) 99999-0000" value="${esc(i.phone?fmtPhone(i.phone):'')}"></label><label class="f"><span>Nascimento (DD/MM/AAAA)</span><input id="ciBirth" inputmode="numeric" data-mask="date" maxlength="10" value="${esc(isoToBR(i.birth_date))}"></label></div>
  <div class="grid2"><label class="f"><span>Gênero</span>${sel('',GENDERS,i.gender||'','id="ciGender"')}</label><label class="f"><span>Modalidade</span>${sel('',MODS,i.modality||'','id="ciMod"')}</label></div>
  <div class="grid2"><label class="f"><span>Grupo / objetivo</span><input id="ciGroup" maxlength="40" list="ciGroups" placeholder="ex: Hipertrofia" value="${esc(i.goal_group||'')}"><datalist id="ciGroups">${['Hipertrofia','Emagrecimento','Condicionamento','Saúde',...gs].filter((v,k,a)=>a.indexOf(v)===k).map(g=>`<option value="${esc(g)}">`).join('')}</datalist></label><label class="f"><span>Cadastro</span><input id="ciStart" readonly tabindex="-1" aria-readonly="true" style="opacity:.6;pointer-events:none" value="${esc(i.start_date?isoToBR(i.start_date):(withStatus?'—':isoToBR(iso(new Date()))))}"></label></div>
  ${withStatus?`<label class="f"><span>Situação</span>${sel('',STS,i.status||'ativo','id="ciStatus"')}</label><p class="mu xs" style="margin:4px 2px 0"><b>Pausado</b>: mantém o acesso, mas fica fora dos alertas e da cobrança. <b>Encerrado</b>: desativa o acesso ao app; o histórico é mantido.</p>`:''}`}
function readInfoForm(){const v=id=>{const e=$('#'+id);return e?e.value.trim():''};
  const phone=normPhone(v('ciPhone'));if(phone===false)throw new Error('WhatsApp inválido — use DDD + número, ex: (81) 99999-0000');
  const bd=v('ciBirth'),birth=bd?brToISO(bd):null;if(bd&&!birth)throw new Error('Data de nascimento inválida (DD/MM/AAAA)');if(birth&&birth>iso(new Date()))throw new Error('Data de nascimento no futuro');
  const o={phone,birth_date:birth,gender:v('ciGender')||null,goal_group:v('ciGroup').slice(0,40)||null,modality:v('ciMod')||null};
  if($('#ciStatus'))o.status=v('ciStatus');return o}
/* cards da ficha do aluno (master) */
function infoCard(u){const i=u.info,st=uStatus(u),r=(k,x)=>x?`<div class="row" style="margin-top:6px"><span class="sp">${k}</span><b>${x}</b></div>`:'';
  let h=`<h3>Dados do aluno</h3><div class="card">`;
  h+=`<div class="row"><span class="sp">Situação</span><b style="color:${st==='ativo'?'var(--ok)':st==='pausado'?'var(--warn)':'var(--bad)'}">${lbl(STS,st)}</b></div>`;
  if(i){const a=i.birth_date?ageAt(i.birth_date):null;
    h+=r('WhatsApp',esc(fmtPhone(i.phone)))+r('Nascimento',i.birth_date?esc(isoToBR(i.birth_date))+(a!=null?` <span class="mu sm">(${a} anos)</span>`:''):'')+r('Gênero',esc(lbl(GENDERS,i.gender)))+r('Grupo',esc(i.goal_group||''))+r('Modalidade',esc(lbl(MODS,i.modality)))+r('Cadastro',esc(isoToBR(i.start_date)))}
  else h+=`<div class="mu sm" style="margin-top:6px">Cadastro ainda não preenchido.</div>`;
  h+=`<div style="height:10px"></div><button class="btn block" data-act="editInfo" data-id="${u.id}">✏️ ${i?'Editar dados':'Preencher dados'}</button>`;
  if(i&&i.phone)h+=`<div class="grid2" style="margin-top:8px"><button class="btn block" data-act="openWa" data-u="${esc(waURL(i.phone))}">💬 WhatsApp</button><button class="btn block" data-act="openWa" data-u="${esc(waURL(i.phone,msgAnam(u.name)))}">📋 Pedir avaliação</button></div><button class="btn block" style="margin-top:8px" data-act="openWa" data-u="${esc(waURL(i.phone,msgAccess(u.name,u.email)))}">🔗 Reenviar link do app</button>`;
  return h+`</div>`}
function notesCard(u){const N=NOTES[u.id];
  if(!N){NOTES[u.id]={loading:true};SB.from('coach_notes').select('id,author,body,created_at').eq('user_id',u.id).order('created_at',{ascending:false}).limit(100).then(({data,error})=>{NOTES[u.id]=error?{err:friendlyErr(error)}:{list:data||[]};const t=topV();if(t&&t.view==='user'&&t.params.id===u.id)render()})}
  const who=a=>{const m=USERS&&USERS.list&&USERS.list.find(x=>x.id===a);return m?firstName(m.name):''};
  let h=`<h3>Anotações do treinador</h3><div class="card"><textarea id="cnBody" rows="3" maxlength="2000" placeholder="Ex.: relatou dor no ombro; prefere treinar cedo…"></textarea><button class="btn pri block" style="margin-top:8px" data-act="addNote" data-id="${u.id}">Salvar anotação</button><div class="mu xs" style="margin-top:6px">🔒 Só os masters veem. O aluno nunca tem acesso.</div>`;
  const M=NOTES[u.id];
  if(M.loading)h+=`<div class="mu sm" style="margin-top:10px">Carregando…</div>`;
  else if(M.err)h+=`<div class="sm" style="margin-top:10px;color:var(--bad)">${esc(M.err)}</div>`;
  else h+=M.list.map(n=>`<div style="border-top:1px solid var(--s3);margin-top:10px;padding-top:8px"><div class="row"><span class="mu xs sp">${esc(new Date(n.created_at).toLocaleString(LOC(),{dateStyle:'short',timeStyle:'short'}))}${who(n.author)?' · '+esc(who(n.author)):''}</span>${n.author===ME.id?`<button class="btn smb" data-act="delNote" data-id="${u.id}" data-n="${n.id}" aria-label="Apagar anotação">✕</button>`:''}</div><div class="sm" style="white-space:pre-wrap;margin-top:4px">${esc(n.body)}</div></div>`).join('');
  return h+`</div>`}
/* modal depois de criar o aluno */
function createdModal(c){const cred=`<div class="card" style="user-select:all">Link: ${esc(appURL())}<br>E-mail: ${esc(c.email)}<br>Senha: ${esc(c.password)}</div>`;
  const btns=[{label:'Fechar'}];
  if(c.phone){btns.push({label:'💬 Enviar acesso',keep:true,fn:()=>openWa(waURL(c.phone,msgAccess(c.name,c.email,c.password)))});btns.push({label:'📋 Pedir avaliação',keep:true,fn:()=>openWa(waURL(c.phone,msgAnam(c.name)))})}
  btns.push({label:'Montar plano',cls:'pri',fn:busy(async()=>{await loadUsers();const u=USERS.list&&USERS.list.find(x=>x.id===c.id);if(u)openManage(u)})});
  modal('Aluno criado ✓',`<p>Dados de acesso de <b>${esc(c.name)}</b>:</p>${cred}${c.phone?'<p class="mu sm">Use os botões abaixo para enviar pelo WhatsApp.</p>':'<p class="mu sm">Sem WhatsApp cadastrado: copie e envie os dados acima.</p>'}${c.warn?`<p class="sm" style="color:var(--bad)">A conta foi criada, mas os dados do aluno não foram salvos (${esc(c.warn)}). Abra a ficha e use "Preencher dados".</p>`:''}`,btns)}
function openWa(url){if(!/^https:\/\/wa\.me\//.test(url))return;window.open(url,'_blank','noopener')}
/* aluno: cadastro no Perfil (somente leitura) */
function cadHook(){if(WANT_AV&&ME.role!=='master'){WANT_AV=false;V.tab='perfil';V.stack=[{view:'avaliacao',params:{}}]}
  if(ME.role==='master'||!navigator.onLine||(MYINFO&&MYINFO.uid===ME.id))return;
  MYINFO={uid:ME.id,loading:true};SB.from('client_info').select('*').eq('user_id',ME.id).maybeSingle().then(({data,error})=>{if(!ME||MYINFO.uid!==ME.id)return;MYINFO={uid:ME.id,data:error?null:data};
    const i=MYINFO.data;if(i&&S){const B=bodyOf();let ch=false;if(!B.sex&&(i.gender==='M'||i.gender==='F')){B.sex=i.gender;ch=true}if(!B.birth&&i.birth_date){B.birth=i.birth_date;ch=true}if(ch)save()}
    if(V.tab==='perfil'&&!V.stack.length)render()})}
function myInfoCard(){const i=MYINFO&&MYINFO.uid===ME.id&&MYINFO.data;if(!i)return'';const C=(window.AV&&AV.CFG)||{};
  const r=(k,x)=>x?`<div class="row" style="margin-top:6px"><span class="sp">${k}</span><b>${x}</b></div>`:'';
  return`<h3>Meu cadastro</h3><div class="card">${r('WhatsApp',esc(fmtPhone(i.phone)))+r('Nascimento',esc(isoToBR(i.birth_date)))+r('Gênero',esc(lbl(GENDERS,i.gender)))+r('Grupo',esc(i.goal_group||''))+r('Modalidade',esc(lbl(MODS,i.modality)))+r('Cadastro',esc(isoToBR(i.start_date)))}
    <div class="mu xs" style="margin-top:8px">Dados cadastrados por ${esc(C.CONTROLLER||'seu treinador')} para contato e acompanhamento do seu treino. Para corrigir ou pedir a exclusão, fale com o seu treinador${C.CONTACT?' ou escreva para '+esc(C.CONTACT):''}.</div></div>`}
if(/^#avaliacao$/.test(location.hash)){WANT_AV=true;history.replaceState(null,'',location.pathname+location.search)}
document.addEventListener('input',ev=>{if(ev.target.id==='uSearch'){UF.q=ev.target.value;const q=normTxt(UF.q);document.querySelectorAll('#uList [data-v="user"]').forEach(r=>{const u=USERS.list.find(x=>x.id===r.dataset.id);r.hidden=!!q&&!(u&&normTxt(u.name).includes(q))})}});
document.addEventListener('change',async ev=>{const t=ev.target;if(t.id!=='manualFile')return;const f=t.files&&t.files[0];t.value='';if(!f)return;
  if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){toast('Escolha um arquivo PDF');return}if(f.size>10*1024*1024){toast('PDF maior que 10 MB');return}
  toast('Enviando o manual…');const{error}=await SB.storage.from(MANUAL_BUCKET).upload(MANUAL_PATH,f,{upsert:true,contentType:'application/pdf',cacheControl:'60'});
  if(error){toast('Erro ao enviar: '+friendlyErr(error));return}MANUAL=null;manualPrefetch(true);toast('Manual atualizado ✓')});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='uGrp'){UF.g=t.value;render()}});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id!=='rfModel'||!RF)return;rfSync();const tp=tplPlans().find(x=>x.tpl.id===t.value);if(tp&&tp.tpl.wd){RF.mode='semana';RF.days=tp.tpl.wd.slice();render()}});
Object.assign(ACT,{
  reloadUsers:()=>{USERS=null;for(const k in UB)delete UB[k];for(const k in UH)delete UH[k];for(const k in NOTES)delete NOTES[k];render()},
  openWa:d=>openWa(d.u),
  editInfo:async d=>{const u=USERS.list.find(x=>x.id===d.id);if(!u)return;const F=ciFromQ(Object.assign({status:uStatus(u)},u.info||{}),await lastQ(u.id));
    modal('Dados de '+esc(firstName(u.name)),(F.keys.length?`<div class="av-note" style="margin-top:0">📋 ${esc(F.keys.length<2?F.keys.join(''):F.keys.slice(0,-1).join(', ')+' e '+F.keys[F.keys.length-1])} ${F.keys.length===1?'veio':'vieram'} do questionário de ${esc(F.at)}. Confira e toque em Salvar.</div>`:'')+infoForm(F.info,true),[{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const o=readInfoForm();
      const{error}=await SB.from('client_info').upsert(Object.assign({user_id:u.id,updated_by:ME.id,updated_at:new Date().toISOString()},o));if(error)throw new Error(friendlyErr(error));
      let note='';if(o.status==='encerrado'&&u.active){await adminCall({action:'set_active',user_id:u.id,active:false});note=' · acesso desativado'}
      else if(o.status!=='encerrado'&&!u.active){await adminCall({action:'set_active',user_id:u.id,active:true});note=' · acesso reativado'}
      $('#modal').hidden=true;USERS=null;toast('Dados salvos'+note);render()})}])},
  addNote:d=>{const t=$('#cnBody'),body=(t&&t.value||'').trim();if(!body){toast('Escreva a anotação');return}if(!navigator.onLine){toast('Precisa de internet');return}
    busy(async()=>{const{error}=await SB.from('coach_notes').insert({user_id:d.id,author:ME.id,body:body.slice(0,2000)});if(error)throw new Error(friendlyErr(error));delete NOTES[d.id];toast('Anotação salva');render()})()},
  delNote:d=>confirmBox('Apagar anotação','<p>Esta anotação será apagada definitivamente.</p>','Apagar',busy(async()=>{const{error}=await SB.from('coach_notes').delete().eq('id',d.n);if(error)throw new Error(friendlyErr(error));delete NOTES[d.id];toast('Anotação apagada');render()}),true),
});

function busyA(fn){return async(...a)=>{try{await fn(...a)}catch(e){toast(e.message||String(e))}}}
/* ---------- financeiro (v1.8.0) ---------- */
const PERIODS=[[1,'Mensal'],[3,'Trimestral'],[6,'Semestral'],[12,'Anual']],
  METHODS=[['pix','Pix'],['dinheiro','Dinheiro'],['cartao','Cartão'],['transferencia','Transferência'],['outro','Outro']];
let FIN=null,FINOPEN=null,MYBILL=null,FINMONTH=null,FINSEG=null;const UFIN={};
function brl(v){return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function todayISO(){return iso(new Date())}
function dDiff(a,b){return Math.round((pISO(b)-pISO(a))/864e5)}
function perLbl(m){const x=PERIODS.find(p=>p[0]===+m);return x?x[1]:m+' meses'}
function invSt(i){if(i.status!=='aberta')return i.status;return dDiff(todayISO(),i.due_date)<0?'vencida':'aberta'}
const INVC={aberta:['Em aberto','var(--warn)'],vencida:['Vencida','var(--bad)'],paga:['Paga','var(--ok)'],cancelada:['Cancelada','var(--mu)']};
function invPill(i){const[l,c]=INVC[invSt(i)];return`<b style="color:${c}">${l}</b>`}
function uName(id){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===id);return u?u.name:'—'}
function uInfo(id){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===id);return u&&u.info||null}
function parseMoney(s){s=String(s||'').trim().replace(/[R$\s]/g,'');if(!s)return null;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const v=Number(s);return isFinite(v)&&v>=0&&v<100000?Math.round(v*100)/100:NaN}
function moneyIn(v){return v==null?'':String(Number(v).toFixed(2)).replace('.',',')}
function copyTxt(t,msg){const ok=()=>toast(msg||'Copiado');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>prompt('Copie:',t));else prompt('Copie:',t)}
function msgCharge(name,i,st){const late=dDiff(todayISO(),i.due_date)<0;
  return`Olá, ${firstName(name)}! ${late?'Consta em aberto':'Lembrete'} a sua fatura ${i.description}: ${brl(i.amount)}, ${late?'vencida em':'vencimento em'} ${isoToBR(i.due_date)}.${st&&st.pix_key?`\n\nPix: ${st.pix_key}${st.pix_name?' ('+st.pix_name+')':''}`:''}\n\nDepois de pagar, me envie o comprovante por aqui. Obrigado!`}
async function finRefreshRpc(){try{await SB.rpc('fin_refresh')}catch(e){}}

/* ===== master: carregar dados ===== */
async function loadFin(){if(!navigator.onLine){FIN={err:'Sem internet'};render();return}
  if(!USERS||!USERS.list)await loadUsers();
  await finRefreshRpc();
  const y=todayISO().slice(0,4)+'-01-01';
  const[a,b,c]=await Promise.all([SB.from('fin_invoices').select('*').neq('status','cancelada').or(`status.eq.aberta,paid_at.gte.${y}`).order('due_date'),SB.from('fin_settings').select('*').eq('id',1).maybeSingle(),SB.from('fin_plans').select('*').order('name')]);
  const e=a.error||b.error||c.error;FIN=e?{err:friendlyErr(e)}:{inv:a.data||[],st:b.data||{},plans:c.data||[]};FINOPEN=null;
  const t=topV();if(t&&/^fin/.test(t.view)||!t&&(V.tab==='financeiro'||V.tab==='painel'))render()}
function finReset(uid){FIN=null;FINOPEN=null;if(uid)delete UFIN[uid];else for(const k in UFIN)delete UFIN[k]}

/* ===== master: painel ===== */
VIEWS.fin=function(o){let h=hdr('Financeiro','',!(o&&o.tab),'<button class="btn smb" data-act="finReload">↻</button>');
  if(!FIN){loadFin();return h+'<div class="empty">Carregando…</div>'}if(FIN.err)return h+`<div class="card" style="color:var(--bad)">${esc(FIN.err)}</div>`;
  const T=todayISO(),mo=T.slice(0,7),yr=T.slice(0,4),st=FIN.st,ahead=Math.max(st.alert_days_before||3,7);
  const paid=FIN.inv.filter(i=>i.status==='paga'),open=FIN.inv.filter(i=>i.status==='aberta');
  const sum=(L,k)=>L.reduce((s,i)=>s+Number(i[k]||0),0);
  const late=open.filter(i=>dDiff(T,i.due_date)<0),soon=open.filter(i=>{const d=dDiff(T,i.due_date);return d>=0&&d<=ahead});
  h+=`<div class="stat" style="grid-template-columns:1fr 1fr"><div><b style="font-size:17px">${brl(sum(paid.filter(i=>String(i.paid_at).slice(0,7)===mo),'paid_amount'))}</b><span>recebido no mês</span></div><div><b style="font-size:17px">${brl(sum(paid.filter(i=>String(i.paid_at).slice(0,4)===yr),'paid_amount'))}</b><span>recebido em ${yr}</span></div></div>
  <div class="stat" style="margin-top:8px;grid-template-columns:1fr 1fr"><div><b style="font-size:17px;color:var(--warn)">${brl(sum(open.filter(i=>dDiff(T,i.due_date)>=0),'amount'))}</b><span>em aberto</span></div><div><b style="font-size:17px;color:var(--bad)">${brl(sum(late,'amount'))}</b><span>vencido (${late.length})</span></div></div>`;
  if(!st.pix_key)h+=`<div class="card sm" style="margin-top:12px">⚠️ Cadastre a chave Pix em <b>Configurações</b> para ela aparecer nas cobranças e para os alunos.</div>`;
  if(!FIN.plans.some(p=>p.active))h+=`<div class="card sm" style="margin-top:12px">Comece criando um <b>plano de cobrança</b> e depois defina a assinatura na ficha de cada aluno.</div>`;
  const inf=i=>uInfo(i.user_id),
    openRow=i=>`<div class="card fcard"><div class="li tap" data-act="finInv" data-id="${i.id}"><div class="t"><b>${esc(uName(i.user_id))}</b><span class="mu sm">${esc(i.description)} · vence ${esc(isoToBR(i.due_date))}</span></div><div style="text-align:right"><b>${brl(i.amount)}</b><div class="xs">${invPill(i)}</div></div></div><div class="fbtns"><button class="btn pay" data-act="finPay" data-id="${i.id}">✓ Dar baixa</button><button class="btn" data-act="finCharge" data-id="${i.id}"${inf(i)&&inf(i).phone?'':' style="opacity:.55"'}>💬 Cobrar</button></div></div>`,
    paidRow=i=>`<div class="li tap" data-act="finInv" data-id="${i.id}"><div class="t"><b>${esc(uName(i.user_id))}</b><span class="mu sm">${esc(i.description)} · pago em ${esc(isoToBR(String(i.paid_at).slice(0,10)))}</span></div><div style="text-align:right"><b>${brl(i.paid_amount!=null?i.paid_amount:i.amount)}</b><div class="xs">${invPill(i)}</div></div></div>`,
    paidMo=paid.filter(i=>String(i.paid_at).slice(0,7)===mo).sort((a,b)=>String(b.paid_at).localeCompare(String(a.paid_at))),
    seg=FINSEG||(late.length?'venc':soon.length?'avenc':'venc'),
    SG=[['venc','Vencidos',late.length],['avenc','A vencer',soon.length],['pago','Pagos',paidMo.length]];
  h+=`<div class="seg lg" role="tablist" style="margin-top:14px">${SG.map(([k,l,n])=>`<button role="tab" aria-selected="${seg===k}" class="${seg===k?'on':''}" data-act="finSeg" data-s="${k}">${l} · ${n}</button>`).join('')}</div>`;
  if(seg==='venc')h+=late.length?late.map(openRow).join(''):'<div class="mu sm" style="margin:12px 2px">Nenhuma fatura vencida 👏</div>';
  else if(seg==='avenc')h+=`<div class="mu xs" style="margin:8px 2px 0">Vencem nos próximos ${ahead} dias</div>`+(soon.length?soon.map(openRow).join(''):'<div class="mu sm" style="margin:8px 2px">Nada vencendo nos próximos dias.</div>');
  else h+=`<div class="mu xs" style="margin:8px 2px 0">Recebidas neste mês</div>`+(paidMo.length?`<div class="card" style="padding:4px 14px;margin-top:8px">${paidMo.map(paidRow).join('')}</div>`:'<div class="mu sm" style="margin:8px 2px">Nenhum pagamento registrado neste mês.</div>');
  h+=`<div style="height:14px"></div><button class="btn block" data-act="go" data-v="finAll">📅 Todas as faturas por mês</button><div style="height:8px"></div><button class="btn block" data-act="go" data-v="finPlans">🏷️ Planos de cobrança</button><div style="height:8px"></div><button class="btn block" data-act="go" data-v="finCfg">⚙️ Configurações do financeiro</button>`;
  return h};
VIEWS.finAll=function(){const m=FINMONTH||(FINMONTH={ym:todayISO().slice(0,7),list:null});
  const[y,mm]=m.ym.split('-').map(Number),lbl=new Date(y,mm-1,1).toLocaleDateString(LOC(),{month:'long',year:'numeric'});
  let h=hdr('Faturas',esc(lbl),true)+`<div class="row" style="gap:8px"><button class="btn smb" data-act="finMonth" data-d="-1">◀</button><b class="sp" style="text-align:center;text-transform:capitalize">${esc(lbl)}</b><button class="btn smb" data-act="finMonth" data-d="1">▶</button></div>`;
  if(!m.list){const a=m.ym+'-01',b=iso(new Date(y,mm,0));if(!USERS||!USERS.list)loadUsers();
    SB.from('fin_invoices').select('*').gte('due_date',a).lte('due_date',b).order('due_date').then(({data,error})=>{if(FINMONTH!==m)return;m.list=error?{err:friendlyErr(error)}:data||[];render()});return h+'<div class="empty">Carregando…</div>'}
  if(m.list.err)return h+`<div class="card" style="color:var(--bad)">${esc(m.list.err)}</div>`;
  if(!m.list.length)return h+'<div class="empty">Nenhuma fatura neste mês.</div>';
  const tot=k=>m.list.filter(i=>i.status!=='cancelada').reduce((s,i)=>s+Number(i[k]||0),0);
  h+=`<div class="mu sm" style="margin:10px 2px">${m.list.length} fatura(s) · previsto ${brl(tot('amount'))} · recebido ${brl(m.list.filter(i=>i.status==='paga').reduce((s,i)=>s+Number(i.paid_amount||0),0))}</div>`;
  return h+`<div class="card" style="padding:4px 14px">${m.list.map(i=>`<div class="li tap" data-act="finInv" data-id="${i.id}"><div class="t"><b>${esc(uName(i.user_id))}</b><span class="mu sm">${esc(i.description)} · ${esc(isoToBR(i.due_date))}</span></div><div style="text-align:right"><b>${brl(i.amount)}</b><div class="xs">${invPill(i)}</div></div></div>`).join('')}</div>`};
VIEWS.finPlans=function(){let h=hdr('Planos de cobrança','',true);if(!FIN){loadFin();return h+'<div class="empty">Carregando…</div>'}if(FIN.err)return h+`<div class="card">${esc(FIN.err)}</div>`;
  h+=`<button class="btn pri block" data-act="finPlanEdit">+ Novo plano</button>`;
  if(!FIN.plans.length)return h+'<div class="empty">Nenhum plano ainda. Ex.: Mensal R$ 150, Trimestral R$ 400.</div>';
  return h+`<div class="card" style="padding:4px 14px;margin-top:12px">${FIN.plans.map(p=>`<div class="li tap" data-act="finPlanEdit" data-id="${p.id}"><div class="t"><b>${esc(p.name)}${p.active?'':' <span class="mu sm">· inativo</span>'}</b><span class="mu sm">${perLbl(p.months)}${p.modality?' · '+lbl(MODS,p.modality):''}</span></div><b>${brl(p.price)}</b><span class="mu">›</span></div>`).join('')}</div><p class="mu xs" style="margin:6px 2px">Mudar o valor de um plano não altera as assinaturas já feitas; mudar a modalidade atualiza a ficha de quem está nesse plano. Planos inativos deixam de aparecer para novas assinaturas.</p>`};
VIEWS.finCfg=function(){let h=hdr('Configurações','Financeiro',true);if(!FIN){loadFin();return h+'<div class="empty">Carregando…</div>'}if(FIN.err)return h+`<div class="card">${esc(FIN.err)}</div>`;const s=FIN.st;
  return h+`<h3>Recebimento</h3><div class="card"><label class="f" style="margin-top:0"><span>Chave Pix</span><input id="fcPix" maxlength="140" autocapitalize="off" value="${esc(s.pix_key||'')}" placeholder="CPF, e-mail, celular ou chave aleatória"></label><label class="f"><span>Nome de quem recebe</span><input id="fcName" maxlength="80" value="${esc(s.pix_name||'')}" placeholder="ex: Maria Souza"></label></div>
  <h3>Teste grátis</h3><div class="card"><label class="f" style="margin-top:0"><span>Dias de acesso grátis para aluno novo sem plano</span><input id="fcTrial" inputmode="numeric" maxlength="2" value="${s.trial_days??''}" placeholder="vazio = teste grátis desligado"></label>
    <p class="mu xs" style="margin:6px 0 0">${s.trial_days?`<b>Ligado:</b> aluno sem plano financeiro usa o app por ${s.trial_days} dia(s) a partir do cadastro; depois perde o acesso até você definir o plano. Na ficha do aluno dá para dar +7 dias.`:'<b>Desligado:</b> aluno sem plano usa o app sem limite de dias.'}</p></div>
  <h3>Seu WhatsApp</h3><div class="card"><label class="f" style="margin-top:0"><span>Número com DDD (os alunos falam com você por ele)</span><input id="fcWa" inputmode="tel" maxlength="20" value="${esc(s.coach_whatsapp||'')}" placeholder="(81) 99999-0000"></label>
    <p class="mu xs" style="margin:6px 0 0">Usado no pedido de plano novo e no fim do teste grátis.</p></div>
  <h3>Avisos de vencimento</h3><div class="card"><label class="f" style="margin-top:0"><span>Avisar quantos dias antes do vencimento</span><input id="fcBefore" inputmode="numeric" maxlength="2" value="${s.alert_days_before??''}" placeholder="vazio = sem aviso antecipado"></label>
    <div class="sw"><span>Avisar no dia do vencimento</span><input type="checkbox" id="fcOnDue" ${s.alert_on_due!==false?'checked':''}></div>
    <p class="mu xs" style="margin:6px 0 0">Os avisos aparecem para o aluno na tela <b>Hoje</b> do app e para você no Financeiro.</p></div>
  <h3>Bloqueio por atraso</h3><div class="card"><label class="f" style="margin-top:0"><span>Bloquear o acesso após quantos dias de atraso</span><input id="fcBlock" inputmode="numeric" maxlength="2" value="${s.block_after_days??''}" placeholder="vazio = bloqueio desligado"></label>
    <p class="mu xs" style="margin:6px 0 0">${s.block_after_days?`<b>Ligado:</b> após ${s.block_after_days} dia(s) sem confirmação do pagamento o aluno perde o acesso aos treinos e vê só a fatura e a chave Pix.`:'<b>Desligado.</b>'} O acesso volta sozinho quando você der baixa. Alunos <b>pausados</b> não são cobrados nem bloqueados.</p></div>
  <button class="btn pri block" data-act="finCfgSave" style="margin-top:12px">Salvar configurações</button>`};

/* ===== master: ficha do aluno ===== */
function finEnsure(u){let F=UFIN[u.id];
  if(!F){UFIN[u.id]={loading:true};Promise.all([SB.from('fin_subscriptions').select('*').eq('user_id',u.id).eq('active',true).maybeSingle(),SB.from('fin_invoices').select('*').eq('user_id',u.id).order('due_date',{ascending:false}).limit(8),finSettings()]).then(([a,b,stt])=>{const e=a.error||b.error;UFIN[u.id]=e?{err:friendlyErr(e)}:{sub:a.data,inv:b.data||[],st:stt||{}};const t=topV();if(t&&t.view==='user'&&t.params.id===u.id)render()});F=UFIN[u.id]}
  return F}
function subEndPill(e){const n=dDiff(todayISO(),e);return n<0?`<span class="pill" style="color:var(--bad);border-color:var(--bad)">terminou</span>`:n<=7?`<span class="pill" style="color:var(--warn);border-color:var(--warn)">${n===0?'termina hoje':'faltam '+n+' dia'+(n===1?'':'s')}</span>`:''}
VIEWS.planreq=function(){let h=hdr('Planos escolhidos','Confirme o Pix e defina o plano na ficha',true);if(!ACOMP||!ACOMP.rows){loadAcomp();return h+'<div class="empty">Carregando…</div>'}
  const L=ACOMP.rows.filter(r=>r.u.info&&r.u.info.plan_choice_id&&r.st!=='encerrado').sort((a,b)=>String(a.u.info.plan_choice_at)<String(b.u.info.plan_choice_at)?-1:1);
  return h+(L.length?`<div class="card" style="padding:4px 14px">${L.map(r=>{const i=r.u.info,ph=i.phone;return`<div class="li"><div class="t tap" data-act="finOpenUser" data-id="${r.u.id}"><b>${esc(r.u.name)}</b><span class="mu sm">${esc(i.plan_choice_name||'plano')}${i.plan_choice_price!=null?' · '+brl(i.plan_choice_price):''} · ${esc(new Date(i.plan_choice_at).toLocaleDateString(LOC()))}${r.u.active?'':' · 🔒 sem acesso'}</span></div>${ph?`<button class="btn smb" data-act="openWa" data-u="${esc(waURL(ph,`Olá, ${firstName(r.u.name)}! Vi que você escolheu o plano ${i.plan_choice_name||''}. Já recebi o seu Pix?`))}" aria-label="WhatsApp">💬</button>`:''}<span class="mu">›</span></div>`}).join('')}</div>`:'<div class="mu sm">Nenhuma escolha pendente.</div>')};
VIEWS.planosfim=function(){let h=hdr('Planos chegando ao fim','Renove (Alterar plano) ou encerre na ficha do aluno',true);if(!ACOMP||!ACOMP.rows){loadAcomp();return h+'<div class="empty">Carregando…</div>'}
  const L=ACOMP.rows.filter(r=>r.subLeft!=null&&r.subLeft<=7&&r.u.active!==false).sort((a,b)=>a.subLeft-b.subLeft);
  return h+(L.length?`<div class="card" style="padding:4px 14px">${L.map(r=>`<div class="li tap" data-act="finOpenUser" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b><span class="mu sm">fim em ${esc(isoToBR(r.subEnd))}</span></div>${subEndPill(r.subEnd)}<span class="mu">›</span></div>`).join('')}</div>`:'<div class="mu sm">Nenhum plano terminando nos próximos 7 dias.</div>')};
ACT.finOpenUser=d=>{UT[d.id]='fin';go('user',{id:d.id})};
function finCard(u){const F=finEnsure(u);
  let h=`<h3>Financeiro</h3><div class="card">`;
  if(F.loading)return h+'<div class="mu sm">Carregando…</div></div>';if(F.err)return h+`<div class="sm" style="color:var(--bad)">${esc(F.err)}</div></div>`;
  const s=F.sub,ch=u.info&&u.info.plan_choice_id?u.info:null;
  if(ch)h+=`<div style="border-left:4px solid var(--ac);padding:2px 0 2px 10px;margin-bottom:12px"><div class="sm">🧾 <b>Aluno escolheu</b> ${esc(ch.plan_choice_name||'um plano')}${ch.plan_choice_price!=null?' · '+brl(ch.plan_choice_price):''} em ${esc(new Date(ch.plan_choice_at).toLocaleDateString(LOC()))}.</div><div class="mu xs">Confirme o Pix e toque em "Definir este plano".</div><button class="btn pri block" style="margin-top:8px" data-act="finSub" data-id="${u.id}" data-plan="${ch.plan_choice_id}">Definir este plano</button></div>`;
  if(s)h+=`<div class="row"><span class="sp">Plano</span><b>${esc(s.plan_name)}</b></div><div class="row" style="margin-top:6px"><span class="sp">Valor</span><b>${brl(s.price)} <span class="mu sm">· ${perLbl(s.months).toLowerCase()}</span></b></div><div class="row" style="margin-top:6px"><span class="sp">Vencimento</span><b>todo dia ${s.due_day}</b></div><div class="row" style="margin-top:6px"><span class="sp">Início</span><span>${esc(isoToBR(s.start_date))}</span></div><div class="row" style="margin-top:6px"><span class="sp">Fim do plano</span>${s.end_date?`<span>${esc(isoToBR(s.end_date))} ${subEndPill(s.end_date)}</span>`:'<span class="mu">não definido</span>'}</div><button class="btn smb block" style="margin-top:8px" data-act="finSubFim" data-id="${u.id}">${s.end_date?'Alterar fim do plano':'Definir fim do plano'}</button>`;
  else{h+=`<div class="mu sm">Sem assinatura. Defina o plano para as faturas serem geradas automaticamente.</div>`;
    const td=F.st&&F.st.trial_days;if(td){const end=(u.info&&u.info.trial_until)||addDays(String(u.created_at).slice(0,10),td-1),left=dDiff(todayISO(),end)+1,off=u.info&&u.info.trial_blocked;
      h+=`<div class="row" style="margin-top:10px;gap:8px"><span class="sp sm">${off||left<1?`🔒 <b>Teste grátis encerrado</b> em ${esc(isoToBR(end))}${off&&!u.active?' · acesso bloqueado':''}`:`🎁 <b>Teste grátis</b> até ${esc(isoToBR(end))} · ${left} dia${left===1?'':'s'}`}</span><button class="btn smb" data-act="finTrialMore" data-id="${u.id}">+7 dias</button></div><div class="mu xs" style="margin-top:4px">Ao definir o plano, o acesso continua (ou volta) automaticamente.</div>`}}
  h+=`<div class="grid2" style="margin-top:10px"><button class="btn block" data-act="finSub" data-id="${u.id}">${s?'Alterar plano':'Definir plano'}</button><button class="btn block" data-act="finExtra" data-id="${u.id}">+ Cobrança avulsa</button></div>`;
  if(s)h+=`<button class="btn block" style="margin-top:8px;color:var(--bad)" data-act="finSubEnd" data-id="${u.id}">Encerrar assinatura</button>`;
  if(F.inv.length)h+=`<div style="margin-top:12px">${F.inv.map(i=>`<div class="li tap" data-act="finInv" data-id="${i.id}" data-u="${u.id}" style="padding-left:0;padding-right:0"><div class="t"><b class="sm">${esc(i.description)}</b><span class="mu xs">vence ${esc(isoToBR(i.due_date))}${i.status==='paga'?' · paga em '+esc(isoToBR(i.paid_at)):''}</span></div><div style="text-align:right"><b class="sm">${brl(i.amount)}</b><div class="xs">${invPill(i)}</div></div></div>`).join('')}</div>`;
  if(u.info&&u.info.billing_blocked&&!u.active)h+=`<div class="sm" style="margin-top:10px;color:var(--bad)">🔒 Acesso bloqueado por atraso. Volta sozinho ao dar baixa ou prorrogar o vencimento.</div>`;
  return h+`</div>`}
function invById(id){const all=[...((FIN&&FIN.inv)||[]),...((FINMONTH&&Array.isArray(FINMONTH.list)&&FINMONTH.list)||[]),...Object.values(UFIN).flatMap(F=>F.inv||[]),...((FINOPEN&&FINOPEN.list)||[])];return all.find(i=>i.id===id)}
async function finSettings(){if(FIN&&FIN.st)return FIN.st;const{data}=await SB.from('fin_settings').select('*').eq('id',1).maybeSingle();return data||{}}
async function finAfter(uid,msg){await finRefreshRpc();finReset();ACOMP=null;if(uid){USERS=null}FINMONTH&&(FINMONTH.list=null);toast(msg);render()}

/* ===== aluno ===== */
function finHook(){if(!ME||ME.role==='master')return finMasterHook();if(!navigator.onLine)return;
  if(MYBILL&&MYBILL.uid===ME.id&&(MYBILL.loading||Date.now()-MYBILL.at<6e5))return;loadMyBill()}
function loadMyBill(){MYBILL={uid:ME.id,loading:true,at:Date.now(),data:MYBILL&&MYBILL.uid===ME.id?MYBILL.data:null};const me=ME.id;
  SB.rpc('my_billing').then(({data,error})=>{if(!ME||ME.id!==me)return;MYBILL={uid:me,at:Date.now(),data:error?(MYBILL.data||null):data};if(V.tab==='hoje'||V.tab==='perfil'||ME.active===false)render()},()=>{MYBILL.loading=false})}
function finMasterHook(){manualPrefetch();if(!navigator.onLine||(FINOPEN&&(FINOPEN.loading||Date.now()-FINOPEN.at<3e5)))return;FINOPEN={loading:true,at:Date.now()};
  Promise.all([SB.from('fin_invoices').select('id,user_id,description,due_date,amount,status').eq('status','aberta').order('due_date'),finSettings()]).then(([a,st])=>{FINOPEN={at:Date.now(),list:a.error?[]:a.data||[],st};if(V.tab==='hoje'&&!V.stack.length)render()})}
function billAlert(b){if(!b)return null;const T=b.today||todayISO();const open=(b.invoices||[]).filter(i=>i.status==='aberta').sort((x,y)=>x.due_date<y.due_date?-1:1);if(!open.length)return null;
  const i=open[0],d=dDiff(T,i.due_date),N=b.block_after_days;
  if(d<0){const left=N?N+d+1:null;return{lvl:'bad',i,txt:`Sua fatura de <b>${brl(i.amount)}</b> venceu em ${esc(isoToBR(i.due_date))} (há ${-d} dia${d===-1?'':'s'}).`+(N?(left>0?` Para não ter o acesso bloqueado, pague em até <b>${left} dia${left===1?'':'s'}</b>.`:' O acesso pode ser bloqueado a qualquer momento.'):'')+(open.length>1?` Há ${open.length} faturas em aberto.`:'')}}
  if(d===0&&b.alert_on_due!==false)return{lvl:'warn',i,txt:`Sua fatura de <b>${brl(i.amount)}</b> vence <b>hoje</b>.`};
  if(d>0&&b.alert_days_before&&d<=b.alert_days_before)return{lvl:'warn',i,txt:`Sua fatura de <b>${brl(i.amount)}</b> vence em <b>${d} dia${d===1?'':'s'}</b> (${esc(isoToBR(i.due_date))}).`};
  return null}
function pixBox(b){return b&&b.pix_key?`<div class="row" style="margin-top:10px;gap:8px"><div class="sp sm" style="min-width:0;word-break:break-all">Pix: <b>${esc(b.pix_key)}</b>${b.pix_name?`<div class="mu xs">${esc(b.pix_name)}</div>`:''}</div><button class="btn smb" data-act="copyPix">Copiar</button></div>`:''}
/* pedido de plano novo (aluno → Tel): fica no estado do aluno; o Tel vê em Acompanhamento e marca como atendido no próprio estado */
function coachWa(){const b=MYBILL&&MYBILL.data;return b&&b.coach_whatsapp||''}
function reqWa(msg){const n=coachWa();return n?waURL(n,`Olá! Aqui é ${firstName(ME.name||'')}. Gostaria de um plano de treino novo.${msg?'\n'+msg:''}`):''}
function finBanner(){if(!ME)return'';
  if(ME.role==='master'){const F=FINOPEN;if(!F||!F.list)return'';const T=todayISO(),ah=(F.st&&F.st.alert_days_before)||0;
    const set=new Set(F.list.filter(i=>dDiff(T,i.due_date)<=ah).map(i=>i.user_id)),n=set.size;if(!n)return'';
    return`<div class="card tap" data-act="go" data-v="fin" style="border-left:4px solid var(--warn)"><div class="row"><span class="sp sm">🔔 <b>Fique atento aos vencimentos!</b> ${n===1?'1 aluno está próximo a vencer ou já está com a mensalidade vencida!':n+' alunos estão próximos a vencer ou já estão com a mensalidade vencida!'}</span><span class="mu">›</span></div></div>`}
  const b=MYBILL&&MYBILL.uid===ME.id&&MYBILL.data,a=billAlert(b);
  if(!a&&b&&b.trial_end&&!b.has_sub){const left=dDiff(b.today||todayISO(),b.trial_end)+1,lv=left<=3?'warn':'ac';
    return`<div class="card" style="border-left:4px solid var(--${lv})"><div class="sm">🎁 <b>Período gratuito:</b> ${left>1?`faltam <b>${left} dias</b>`:'<b>último dia</b>'} (até ${esc(isoToBR(b.trial_end))}). Para continuar usando o app depois disso, escolha um plano.</div>${(b.plans||[]).length?`<button class="btn pri block" style="margin-top:8px" data-act="go" data-v="myPlans">${b.plan_choice&&b.plan_choice.id?'Ver o plano que escolhi':'Ver planos e valores'}</button>`:''}${b.coach_whatsapp?`<button class="btn block" style="margin-top:8px" data-act="openWa" data-u="${esc(waURL(b.coach_whatsapp,`Olá! Aqui é ${firstName(ME.name||'')}. Estou no período gratuito do app e quero saber dos planos.`))}">💬 Falar com o coach</button>`:''}</div>`}
  if(!a)return'';
  return`<div class="card" style="border-left:4px solid var(--${a.lvl})"><div class="sm">${a.lvl==='bad'?'⚠️':'🔔'} ${a.txt}</div>${pixBox(b)}<button class="btn block" style="margin-top:8px" data-act="go" data-v="myFin">Ver minhas faturas</button></div>`}
function myFinCard(){const b=MYBILL&&MYBILL.uid===ME.id&&MYBILL.data;if(!b||!Array.isArray(b.invoices))return'';const pr=!b.has_sub&&(b.plans||[]).length,hasInv=b.invoices.length||b.pix_key;if(!hasInv&&!pr)return'';const o=b.invoices.filter(i=>i.status==='aberta');
  return`<h3>Financeiro</h3><div class="card" style="padding:4px 14px">${pr?`<div class="li tap" data-act="go" data-v="myPlans"><span class="kd">🧾</span><div class="t"><b>Planos</b><span class="mu sm">${b.plan_choice&&b.plan_choice.id?'Escolhido: '+esc(b.plan_choice.name):'Ver valores e escolher o seu'}</span></div><span class="mu">›</span></div>`:''}${hasInv?`<div class="li tap" data-act="go" data-v="myFin"><span class="kd">💳</span><div class="t"><b>Minhas faturas</b><span class="mu sm">${o.length?`${o.length} em aberto · ${brl(o.reduce((s,i)=>s+Number(i.amount),0))}`:'Tudo em dia ✓'}</span></div><span class="mu">›</span></div>`:''}</div>`}
function myInvList(b){if(!b.invoices.length)return'<div class="empty">Nenhuma fatura ainda.</div>';
  return`<div class="card" style="padding:4px 14px">${b.invoices.map(i=>`<div class="li"><div class="t"><b class="sm">${esc(i.description)}</b><span class="mu xs">vence ${esc(isoToBR(i.due_date))}${i.status==='paga'?' · paga em '+esc(isoToBR(i.paid_at))+(i.method?' ('+esc(lbl(METHODS,i.method))+')':''):''}</span></div><div style="text-align:right"><b class="sm">${brl(i.status==='paga'?i.paid_amount:i.amount)}</b><div class="xs">${invPill(i)}</div></div></div>`).join('')}</div>`}
VIEWS.myFin=function(){let h=hdr('Minhas faturas','',true);const b=MYBILL&&MYBILL.uid===ME.id&&MYBILL.data;if(!b){finHook();return h+'<div class="empty">Carregando…</div>'}
  const a=billAlert(b);if(a)h+=`<div class="card" style="border-left:4px solid var(--${a.lvl})"><div class="sm">${a.txt}</div></div>`;
  if(b.pix_key)h+=`<h3>Pagamento</h3><div class="card">${pixBox(b).replace('margin-top:10px;','')}<p class="mu xs" style="margin:8px 0 0">Depois de pagar, envie o comprovante ao seu treinador. A baixa é feita por ele.</p></div>`;
  return h+`<h3>Histórico</h3>`+myInvList(b)};
/* planos para o aluno escolher (arte da consultoria: Mensal 100 · Trimestral 250 · Semestral 500 · Anual 800).
   O aluno só registra a escolha (RPC choose_plan); quem define o plano e dá baixa é o treinador. */
const PLAN_INC=['Plano alimentar','Acompanhamento hormonal','Treino personalizado','Feedbacks semanais','Suporte direto','App de treino','Ajustes contínuos'];
function planSave(p,pl){const m=pl.find(x=>+x.months===1);return m&&p.months>1?Math.round((Number(m.price)*p.months-Number(p.price))*100)/100:0}
function planMsg(ch){return`Olá! Aqui é ${firstName(ME.name||'')}. Escolhi o plano ${ch.name} (${brl(ch.price)}). Vou fazer o Pix e já te envio o comprovante.`}
function planOpts(b,tt){const pl=Array.isArray(b.plans)?b.plans:[];if(!pl.length)return'';
  const ch=b.plan_choice&&b.plan_choice.id?b.plan_choice:null,best=pl.length>1?pl.reduce((a,p)=>Number(p.price)/p.months<Number(a.price)/a.months?p:a,pl[0]):null;let h='';
  if(ch)h+=`<div class="card" style="border-left:4px solid var(--ac)"><div class="sm">🧾 Você escolheu <b>${esc(ch.name)}</b> · <b>${brl(ch.price)}</b>.</div><ol class="sm" style="margin:8px 0 0;padding-left:18px"><li>Pague pelo Pix${b.pix_key?' (chave abaixo)':''}.</li><li>Envie o comprovante ao Tel.</li><li>Ele confirma e o seu plano começa${b.trial_blocked?'; o acesso volta sozinho':''}.</li></ol>${pixBox(b)}${b.coach_whatsapp?`<button class="btn pri block" style="margin-top:10px" data-act="openWa" data-u="${esc(waURL(b.coach_whatsapp,planMsg(ch)))}">💬 Enviar comprovante no WhatsApp</button>`:''}</div>`;
  h+=`<h3>${tt||(ch?'Trocar de plano':'Escolha seu plano')}</h3>`+pl.map(p=>{const on=ch&&ch.id===p.id,sv=planSave(p,pl),pm=Number(p.price)/p.months;
    return`<div class="card"${on?' style="border-color:var(--ac)"':''}><div class="row"><div class="sp"><b>${esc(p.name)}</b><div class="mu xs">${p.months===1?'cobrança todo mês':'cobrança a cada '+p.months+' meses'}</div></div><div style="text-align:right"><b style="font-size:20px">${brl(p.price)}</b>${p.months>1?`<div class="mu xs">${brl(pm)}/mês</div>`:''}</div></div>${sv>0||p===best&&p.months>1?`<div style="margin-top:6px">${sv>0?`<span class="pill">economia de ${brl(sv)}</span> `:''}${p===best&&p.months>1?'<span class="pill">menor valor por mês</span>':''}</div>`:''}<button class="btn ${on?'':'pri '}block" style="margin-top:10px" data-act="planPick" data-id="${p.id}"${on?' disabled':''}>${on?'✓ Plano escolhido':'Escolher '+esc(p.name.toLowerCase())}</button></div>`}).join('');
  return h+`<div class="card"><b class="sm">O que está incluso</b><div class="mu sm" style="margin-top:6px">${PLAN_INC.map(x=>'✔ '+esc(x)).join(' · ')}</div></div>`}
VIEWS.myPlans=function(){let h=hdr('Planos','Consultoria Online',true);const b=MYBILL&&MYBILL.uid===ME.id&&MYBILL.data;if(!b){finHook();return h+'<div class="empty">Carregando…</div>'}
  if(b.trial_end&&!b.has_sub){const left=dDiff(b.today||todayISO(),b.trial_end)+1;h+=`<div class="card"><div class="sm">🎁 ${left>0?`Seu período gratuito vai até <b>${esc(isoToBR(b.trial_end))}</b>. Você já pode escolher o plano agora.`:`Seu período gratuito terminou em <b>${esc(isoToBR(b.trial_end))}</b>.`}</div></div>`}
  const o=planOpts(b);return h+(o||'<div class="empty">Nenhum plano disponível agora. Fale com seu coach.</div>')};
/* fim do plano = um dia antes do mesmo dia, N meses depois (31/01 + 1 mês → 28/02) */
function planEndISO(st,months){const[y,m,d]=st.split('-').map(Number),t=new Date(y,m-1+months,1),last=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();
  const e=new Date(t.getFullYear(),t.getMonth(),Math.min(d,last));if(d<=last)e.setDate(e.getDate()-1);return iso(e)}
/* 1º vencimento: dia escolhido no mês do início; se já passou, no mês seguinte (igual ao fin_job) */
function firstDueISO(st,day){const[y,m]=st.split('-').map(Number);let d=iso(new Date(y,m-1,day));if(d<st)d=iso(new Date(y,m,day));return d}
let FSP=null;
function fsAutoEnd(force){const s=$('#fsStart'),e=$('#fsEnd'),p=$('#fsPlan');if(!s||!e||!p||!FSP)return;if(e.dataset.touched&&!force)return;
  const st=brToISO(s.value),pl=FSP.find(x=>x.id===p.value);if(!st||!pl)return;e.value=isoToBR(planEndISO(st,+pl.months||1));e.dataset.touched=''}
function viewBlocked(){const b=MYBILL&&MYBILL.uid===ME.id&&MYBILL.data;if(!b&&navigator.onLine&&SB&&!(MYBILL&&MYBILL.loading))loadMyBill();
  if(b&&b.trial_blocked&&!b.blocked){const po=planOpts(b),wa=b.coach_whatsapp;return`<div class="login" style="text-align:left"><h1>Período gratuito encerrado</h1><p class="mu">Seus ${b.trial_end?'dias gratuitos terminaram em '+esc(isoToBR(b.trial_end)):'dias gratuitos terminaram'}. ${po?'Escolha um plano abaixo para continuar treinando com o app.':'Para continuar treinando com o app, combine um plano com seu coach.'} O acesso volta sozinho assim que ele registrar o seu plano.</p>${po}${wa?`<button class="btn ${po?'':'pri '}block" data-act="openWa" data-u="${esc(waURL(wa,`Olá! Aqui é ${firstName(ME.name||'')}. Meu período gratuito no app terminou e quero continuar. Quais são os planos?`))}">💬 Falar com o coach</button><div style="height:8px"></div>`:''}<button class="btn block" data-act="recheck">${po?'Já paguei — verificar':'Já combinei — verificar'}</button><div style="height:8px"></div><button class="btn block" data-act="logout">Sair</button></div>`}
  if(b&&b.blocked){const po=planOpts(b,b.plan_choice&&b.plan_choice.id?'Trocar de plano':'Quer mudar de plano?'),wa=b.coach_whatsapp;return`<div class="login" style="text-align:left"><h1>Acesso bloqueado</h1><p class="mu">Seu acesso foi bloqueado por fatura em atraso. Ele volta assim que o pagamento for confirmado${po?', ou quando o Tel registrar um novo plano para você':''}.</p>${pixBox(b)}<div style="height:10px"></div>${myInvList({invoices:b.invoices.filter(i=>i.status==='aberta')})}<div style="height:10px"></div>${wa?`<button class="btn pri block" data-act="openWa" data-u="${esc(waURL(wa,`Olá! Aqui é ${firstName(ME.name||'')}. Meu acesso ao app está bloqueado por fatura em atraso. Pode me ajudar?`))}">💬 Falar com o coach</button><div style="height:8px"></div>`:''}<button class="btn ${wa?'':'pri '}block" data-act="recheck">Já paguei — verificar</button>${po?`<div style="height:12px"></div>${po}`:''}<div style="height:8px"></div><button class="btn block" data-act="logout">Sair</button></div>`}
  return null}

Object.assign(ACT,{
  finReload:()=>{finReset();render()},
  finSeg:d=>{FINSEG=d.s;render()},
  photoAsk:d=>{const u=USERS.list.find(x=>x.id===d.id),inf=u&&u.info;if(!inf||!inf.phone){toast('Aluno sem WhatsApp cadastrado');return}const ph=AV.photoStatus(u.id);openWa(waURL(inf.phone,msgFotos(u.name,ph&&ph.missing)))},
  uChip:d=>{UF.c=d.c;render()},
  planPick:d=>{const b=MYBILL&&MYBILL.data,p=b&&(b.plans||[]).find(x=>x.id===d.id);if(!p)return;
    confirmBox('Escolher '+esc(p.name),`<p class="sm" style="margin-top:0">Plano <b>${esc(p.name)}</b> · <b>${brl(p.price)}</b>${p.months>1?` a cada ${p.months} meses`:' por mês'}.</p><p class="mu sm">Nada é cobrado agora: o Tel confirma quando receber o seu Pix.</p>`,'Escolher',busy(async()=>{
      const{error}=await SB.rpc('choose_plan',{p_plan:p.id});if(error)throw new Error(friendlyErr(error));
      const b2=MYBILL&&MYBILL.data;if(b2)b2.plan_choice={id:p.id,name:p.name,price:p.price,at:new Date().toISOString()};render();toast('Plano escolhido ✓ Agora é só pagar e enviar o comprovante')}))},
  copyPix:()=>{const b=(MYBILL&&MYBILL.data)||{};copyTxt(b.pix_key,'Chave Pix copiada')},
  recheck:()=>{toast('Verificando…');MYBILL=null;loadMyBill();sync(true)},
  finMonth:d=>{const[y,m]=FINMONTH.ym.split('-').map(Number),t=new Date(y,m-1+(+d.d),1);FINMONTH={ym:t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0'),list:null};render()},
  finTrialMore:busyA(async d=>{const u=USERS.list.find(x=>x.id===d.id);const F=UFIN[u.id]||{},td=(F.st&&F.st.trial_days)||15;const end=(u.info&&u.info.trial_until)||addDays(String(u.created_at).slice(0,10),td-1);const base=end<todayISO()?todayISO():end,nu=addDays(base,7);
    const{error}=await SB.from('client_info').upsert({user_id:u.id,trial_until:nu},{onConflict:'user_id'});if(error)throw new Error(friendlyErr(error));u.info=Object.assign({},u.info||{},{trial_until:nu});await finRefreshRpc();delete UFIN[u.id];await loadUsers();render();toast('Teste grátis até '+isoToBR(nu))}),
  finCfgSave:busy(async()=>{const n=(id,lo,hi)=>{const v=$('#'+id).value.trim();if(!v)return null;const x=+v;if(!Number.isInteger(x)||x<lo||x>hi)throw new Error(`Use um número de ${lo} a ${hi} (ou deixe vazio)`);return x};
    const o={pix_key:$('#fcPix').value.trim()||null,pix_name:$('#fcName').value.trim()||null,alert_days_before:n('fcBefore',1,30),alert_on_due:$('#fcOnDue').checked,block_after_days:n('fcBlock',1,90),trial_days:n('fcTrial',1,90),coach_whatsapp:(w=>{if(!w)return null;const x=w.length<=11?'55'+w:w;if(x.length<12||x.length>13)throw new Error('WhatsApp: use DDD + número (ex.: 81 99999-0000)');return x})($('#fcWa').value.replace(/\D/g,'')),updated_by:ME.id,updated_at:new Date().toISOString()};
    const{error}=await SB.from('fin_settings').update(o).eq('id',1);if(error)throw new Error(friendlyErr(error));await finAfter(null,'Configurações salvas')}),
  finPlanEdit:d=>{const p=d.id&&FIN.plans.find(x=>x.id===d.id)||{months:1,active:true};
    modal(d.id?'Editar plano':'Novo plano',`<label class="f"><span>Nome</span><input id="fpName" maxlength="60" value="${esc(p.name||'')}" placeholder="ex: Consultoria mensal"></label><div class="grid2"><label class="f"><span>Valor (R$)</span><input id="fpPrice" inputmode="decimal" value="${esc(moneyIn(p.price))}" placeholder="150,00"></label><label class="f"><span>Período</span>${sel('',PERIODS,p.months,'id="fpMonths"')}</label></div><label class="f"><span>Modalidade</span>${sel('',MODS,p.modality||'','id="fpMod"')}</label><p class="mu xs" style="margin:-4px 2px 8px">Vai para a ficha do aluno quando ele assina este plano.</p>${d.id?`<div class="sw"><span>Plano ativo</span><input type="checkbox" id="fpActive" ${p.active?'checked':''}></div>`:''}`,
      [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const name=$('#fpName').value.trim(),price=parseMoney($('#fpPrice').value);if(!name)throw new Error('Informe o nome');if(!price)throw new Error('Valor inválido');
        const o={name,price,months:+$('#fpMonths').value,modality:$('#fpMod').value||null,active:d.id?$('#fpActive').checked:true};const{error}=d.id?await SB.from('fin_plans').update(o).eq('id',d.id):await SB.from('fin_plans').insert(o);if(error)throw new Error(friendlyErr(error));$('#modal').hidden=true;finReset();toast('Plano salvo');render()})}])},
  finSub:busyA(async d=>{const u=USERS.list.find(x=>x.id===d.id);const{data:plans,error}=await SB.from('fin_plans').select('*').eq('active',true).order('name');if(error)throw new Error(friendlyErr(error));
    if(!plans.length){confirmBox('Nenhum plano','<p>Cadastre primeiro um plano de cobrança (ex.: Mensal R$ 150).</p>','Criar plano',()=>go('finPlans'));return}
    const T0=todayISO(),{data:od,error:e2}=await SB.from('fin_invoices').select('id,description,due_date,amount').eq('user_id',u.id).eq('status','aberta').lt('due_date',T0).order('due_date');if(e2)throw new Error(friendlyErr(e2));
    const cur=UFIN[u.id]&&UFIN[u.id].sub,dd=Math.min(new Date().getDate(),28),pre=d.plan&&plans.find(x=>x.id===d.plan)||null,p0=pre||(cur&&plans.find(x=>x.id===cur.plan_id))||plans[0],odT=(od||[]).reduce((s,i)=>s+Number(i.amount),0);FSP=plans;
    const odBox=od&&od.length?`<div class="card" style="border-left:4px solid var(--bad);margin:10px 0 0;padding:10px 12px"><div class="sm">⚠️ <b>${od.length} fatura${od.length>1?'s':''} vencida${od.length>1?'s':''}</b> · ${brl(odT)}</div><div class="mu xs" style="margin:4px 0 8px">${od.map(i=>esc(i.description)+' · venceu '+esc(isoToBR(i.due_date))).join('<br>')}</div><label class="row" style="gap:8px;align-items:flex-start"><input type="checkbox" id="fsCancel" checked style="width:auto;margin-top:3px"><span class="sm">Cancelar ${od.length>1?'essas faturas':'essa fatura'} ao salvar (o aluno passa a pagar o novo plano e o acesso volta)</span></label></div>`:'';
    const payBox=`<label class="row" style="gap:8px;align-items:flex-start;margin-top:12px"><input type="checkbox" id="fsPaid" style="width:auto;margin-top:3px"><span class="sm">Já recebi o pagamento do 1º período do novo plano (dar baixa na 1ª fatura)</span></label><div id="fsPayBox" hidden><label class="f" style="margin-top:6px"><span>Forma de pagamento</span>${sel('',METHODS,'pix','id="fsPayM"')}</label></div>`;
    modal((cur?'Alterar plano de ':'Plano de ')+esc(firstName(u.name)),`<label class="f"><span>Plano</span>${sel('',plans.map(p=>[p.id,`${p.name} · ${brl(p.price)} · ${perLbl(p.months).toLowerCase()}${p.modality?' · '+lbl(MODS,p.modality).toLowerCase():''}`]),p0.id,'id="fsPlan"')}</label><div class="grid2"><label class="f"><span>Valor para este aluno (R$)</span><input id="fsPrice" inputmode="decimal" value="${esc(moneyIn(cur&&!pre?cur.price:p0.price))}"></label><label class="f"><span>Dia do vencimento</span>${sel('',Array.from({length:28},(_,k)=>[k+1,String(k+1)]),cur?cur.due_day:dd,'id="fsDay"')}</label></div><div class="grid2"><label class="f"><span>Início (DD/MM/AAAA)</span><input id="fsStart" data-mask="date" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value=""></label><label class="f"><span>Fim do plano (DD/MM/AAAA)</span><input id="fsEnd" data-mask="date" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value=""></label></div><p class="mu xs" style="margin:6px 2px 0">O fim é preenchido pelo período do plano ao digitar o início; você pode alterá-lo. A primeira fatura vence no primeiro dia escolhido a partir do início. Valor diferente do plano = desconto ou acréscimo só para este aluno.${cur?' As faturas futuras ainda em aberto do plano atual serão canceladas.':''}</p>${odBox}${payBox}`,
      [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:()=>{const p=plans.find(x=>x.id===$('#fsPlan').value),price=parseMoney($('#fsPrice').value),start=brToISO($('#fsStart').value),fim=brToISO($('#fsEnd').value),day=+$('#fsDay').value;
        try{if(price==null||isNaN(price))throw new Error('Valor inválido');if(!start)throw new Error('Data de início inválida');if(!fim)throw new Error('Data de fim do plano inválida');if(fim<start)throw new Error('O fim do plano precisa ser depois do início')}catch(e){toast(e.message);return}
        const canc=!!($('#fsCancel')&&$('#fsCancel').checked)&&od&&od.length,paid=!!$('#fsPaid').checked,pm=paid?$('#fsPayM').value:null,due1=firstDueISO(start,day);
        const doSave=async()=>{const T=todayISO();
          if(cur){let r=await SB.from('fin_subscriptions').update({active:false,end_date:T}).eq('id',cur.id);if(r.error)throw new Error(friendlyErr(r.error));r=await SB.from('fin_invoices').update({status:'cancelada',updated_by:ME.id,updated_at:new Date().toISOString()}).eq('subscription_id',cur.id).eq('status','aberta').gt('due_date',T);if(r.error)throw new Error(friendlyErr(r.error))}
          const{data:ns,error:e}=await SB.from('fin_subscriptions').insert({user_id:u.id,plan_id:p.id,plan_name:p.name,price,months:p.months,due_day:day,start_date:start,end_date:fim,created_by:ME.id}).select('id').single();if(e)throw new Error(friendlyErr(e));
          if(canc){const r=await SB.from('fin_invoices').update({status:'cancelada',notes:'Cancelada ao definir o plano '+p.name,updated_by:ME.id,updated_at:new Date().toISOString()}).in('id',od.map(i=>i.id)).eq('status','aberta');if(r.error)throw new Error('Plano salvo, mas não consegui cancelar as faturas vencidas: '+friendlyErr(r.error))}
          if(paid&&ns&&ns.id){const r=await SB.from('fin_invoices').insert({user_id:u.id,subscription_id:ns.id,period_date:due1,description:p.name+' · '+due1.slice(5,7)+'/'+due1.slice(0,4),due_date:due1,amount:price,status:'paga',paid_at:T,paid_amount:price,method:pm,updated_by:ME.id});if(r.error)throw new Error('Plano salvo, mas não consegui dar baixa no pagamento: '+friendlyErr(r.error))}
          u.info=Object.assign({},u.info||{},p.modality?{modality:p.modality}:{},{plan_choice_id:null,plan_choice_name:null,plan_choice_price:null,plan_choice_at:null});$('#modal').hidden=true;
          await finAfter(null,'Plano definido para '+firstName(u.name)+(canc?' · vencidas canceladas':'')+(paid?' · pagamento registrado':''))};
        confirmBox('Confirmar plano de '+esc(firstName(u.name)),`<div class="sm" style="margin-top:0;line-height:1.7"><b>${esc(p.name)}</b> · ${brl(price)} ${p.months>1?'a cada '+p.months+' meses':'por mês'}<br>De ${esc(isoToBR(start))} até ${esc(isoToBR(fim))}<br>1º vencimento: ${esc(isoToBR(due1))}${cur?`<br>Plano atual (${esc(cur.plan_name)}) será encerrado hoje`:''}${od&&od.length?`<br>${canc?`❌ Cancelar ${od.length} fatura${od.length>1?'s':''} vencida${od.length>1?'s':''} (${brl(odT)})`:`⚠️ ${od.length} fatura${od.length>1?'s':''} vencida${od.length>1?'s':''} continua${od.length>1?'m':''} em aberto`}`:''}<br>${paid?`✅ Pagamento do 1º período recebido (${esc(lbl(METHODS,pm))}) · ${brl(price)}`:'Pagamento: ainda não recebido'}</div>`,'Confirmar',busy(doSave))}}])}),
  finSubFim:d=>{const u=USERS.list.find(x=>x.id===d.id),cur=UFIN[u.id]&&UFIN[u.id].sub;if(!cur)return;
    modal('Fim do plano de '+esc(firstName(u.name)),`<label class="f"><span>Fim do plano (DD/MM/AAAA)</span><input id="fsFim" data-mask="date" inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa" value="${esc(cur.end_date?isoToBR(cur.end_date):'')}"></label><p class="mu xs" style="margin:6px 2px 0">Início em ${esc(isoToBR(cur.start_date))}. Depois do fim, o app para de gerar faturas e avisa você no Painel; o acesso do aluno continua até você renovar ou encerrar.</p>`,
      [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const fim=brToISO($('#fsFim').value);if(!fim)throw new Error('Data inválida');if(fim<cur.start_date)throw new Error('O fim precisa ser depois do início');
        const{error}=await SB.from('fin_subscriptions').update({end_date:fim}).eq('id',cur.id);if(error)throw new Error(friendlyErr(error));
        const r=await SB.from('fin_invoices').update({status:'cancelada',updated_by:ME.id,updated_at:new Date().toISOString()}).eq('subscription_id',cur.id).eq('status','aberta').gt('due_date',fim);if(r.error)throw new Error(friendlyErr(r.error));
        $('#modal').hidden=true;await finAfter(null,'Fim do plano: '+isoToBR(fim))})}])},
  finSubEnd:d=>{const u=USERS.list.find(x=>x.id===d.id),cur=UFIN[u.id]&&UFIN[u.id].sub;if(!cur)return;
    confirmBox('Encerrar assinatura',`<p>Parar de gerar faturas de <b>${esc(u.name)}</b>? As faturas futuras em aberto serão canceladas; as já vencidas continuam em aberto.</p>`,'Encerrar',busy(async()=>{const T=todayISO();let r=await SB.from('fin_subscriptions').update({active:false,end_date:T}).eq('id',cur.id);if(r.error)throw new Error(friendlyErr(r.error));
      r=await SB.from('fin_invoices').update({status:'cancelada',updated_by:ME.id,updated_at:new Date().toISOString()}).eq('subscription_id',cur.id).eq('status','aberta').gt('due_date',T);if(r.error)throw new Error(friendlyErr(r.error));await finAfter(null,'Assinatura encerrada')}),true)},
  finExtra:d=>{const u=USERS.list.find(x=>x.id===d.id);
    modal('Cobrança avulsa',`<p class="mu sm">Para ${esc(u.name)}. Ex.: avaliação presencial, material.</p><label class="f"><span>Descrição</span><input id="feDesc" maxlength="120"></label><div class="grid2"><label class="f"><span>Valor (R$)</span><input id="feVal" inputmode="decimal"></label><label class="f"><span>Vencimento</span><input id="feDue" data-mask="date" inputmode="numeric" maxlength="10" value="${esc(isoToBR(todayISO()))}"></label></div>`,
      [{label:'Cancelar'},{label:'Criar',cls:'pri',keep:true,fn:busy(async()=>{const desc=$('#feDesc').value.trim(),v=parseMoney($('#feVal').value),due=brToISO($('#feDue').value);if(!desc)throw new Error('Informe a descrição');if(!v)throw new Error('Valor inválido');if(!due)throw new Error('Vencimento inválido');
        const{error}=await SB.from('fin_invoices').insert({user_id:u.id,description:desc,amount:v,due_date:due,updated_by:ME.id});if(error)throw new Error(friendlyErr(error));$('#modal').hidden=true;await finAfter(null,'Cobrança criada')})}])},
  finInv:d=>{const i=invById(d.id);if(!i)return;const s=invSt(i),inf=uInfo(i.user_id),r=(k,x)=>`<div class="row" style="margin-top:6px"><span class="sp">${k}</span><b>${x}</b></div>`;
    let b=`<p class="sm" style="margin-top:0">${esc(uName(i.user_id))}</p><div class="card">${r('Valor',brl(i.amount))+r('Vencimento',esc(isoToBR(i.due_date)))+r('Situação',invPill(i))}${i.status==='paga'?r('Pago em',esc(isoToBR(i.paid_at)))+r('Valor pago',brl(i.paid_amount))+r('Forma',esc(lbl(METHODS,i.method)||'—')):''}${i.notes?`<div class="mu sm" style="margin-top:8px">${esc(i.notes)}</div>`:''}</div>`;
    const bb=(act,l,x='')=>`<button class="btn block" style="margin-top:8px;${x}" data-act="${act}" data-id="${i.id}">${l}</button>`;
    if(i.status==='aberta')b+=bb('finPay','✓ Dar baixa','background:var(--ac);color:#fff')+(inf&&inf.phone?bb('finCharge','💬 Cobrar no WhatsApp'):'')+bb('finDue','📅 Mudar vencimento')+bb('finCancel','Cancelar fatura','color:var(--bad)');
    else if(i.status==='paga')b+=bb('finUndo','Desfazer baixa','color:var(--bad)');
    else b+=bb('finReopen','Reabrir fatura');
    const btns=[{label:'Fechar'}];
    modal(esc(i.description),b,btns)},
  finCancel:d=>{const i=invById(d.id);confirmBox('Cancelar fatura',`<p>Cancelar <b>${esc(i.description)}</b> (${brl(i.amount)})? Ela deixa de ser cobrada.</p>`,'Cancelar fatura',busy(async()=>{await finUpd(i,{status:'cancelada'},'Fatura cancelada')}),true)},
  finUndo:d=>{const i=invById(d.id);confirmBox('Desfazer baixa','<p>A fatura volta a ficar em aberto.</p>','Desfazer',busy(async()=>{await finUpd(i,{status:'aberta',paid_at:null,paid_amount:null,method:null},'Baixa desfeita')}),true)},
  finReopen:busyA(async d=>{const i=invById(d.id);await finUpd(i,{status:'aberta'},'Fatura reaberta')}),
  finPay:d=>{const i=invById(d.id);modal('Dar baixa',`<p class="sm" style="margin-top:0">${esc(uName(i.user_id))} · ${esc(i.description)}</p><div class="grid2"><label class="f"><span>Data do pagamento</span><input id="fyDate" data-mask="date" inputmode="numeric" maxlength="10" value="${esc(isoToBR(todayISO()))}"></label><label class="f"><span>Valor recebido (R$)</span><input id="fyVal" inputmode="decimal" value="${esc(moneyIn(i.amount))}"></label></div><label class="f"><span>Forma de pagamento</span>${sel('',METHODS,'pix','id="fyMethod"')}</label><label class="f"><span>Observação (opcional)</span><input id="fyNote" maxlength="300" value="${esc(i.notes||'')}"></label>`,
    [{label:'Cancelar'},{label:'Confirmar',cls:'pri',keep:true,fn:busy(async()=>{const dt=brToISO($('#fyDate').value),v=parseMoney($('#fyVal').value);if(!dt)throw new Error('Data inválida');if(dt>todayISO())throw new Error('Data no futuro');if(v==null||isNaN(v))throw new Error('Valor inválido');
      await finUpd(i,{status:'paga',paid_at:dt,paid_amount:v,method:$('#fyMethod').value,notes:$('#fyNote').value.trim()||null},'Baixa registrada ✓')})}])},
  finDue:d=>{const i=invById(d.id);modal('Mudar vencimento',`<p class="sm" style="margin-top:0">${esc(i.description)} · hoje vence em ${esc(isoToBR(i.due_date))}</p><label class="f"><span>Novo vencimento</span><input id="fdDate" data-mask="date" inputmode="numeric" maxlength="10" value="${esc(isoToBR(i.due_date))}"></label><p class="mu xs">Use para combinar um prazo extra com o aluno. Se ele estiver bloqueado por atraso, o acesso volta se o novo prazo permitir.</p>`,
    [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const dt=brToISO($('#fdDate').value);if(!dt)throw new Error('Data inválida');await finUpd(i,{due_date:dt},'Vencimento alterado')})}])},
  finCharge:busyA(async d=>{const i=invById(d.id),inf=uInfo(i.user_id);if(!inf||!inf.phone){toast('Aluno sem WhatsApp cadastrado');return}const st=await finSettings();openWa(waURL(inf.phone,msgCharge(uName(i.user_id),i,st)))}),
});
async function finUpd(i,o,msg){const{error}=await SB.from('fin_invoices').update(Object.assign(o,{updated_by:ME.id,updated_at:new Date().toISOString()})).eq('id',i.id);if(error)throw new Error(friendlyErr(error));$('#modal').hidden=true;await finAfter(i.user_id,msg)}

/* ---------- acompanhamento (v1.9.0) ---------- */
const AC_IDLE=7,AC_REEVAL=56;let ACOMP=null;
const RPE_OPTS=[['','—'],['1','1 · muito leve'],['2','2'],['3','3 · leve'],['4','4'],['5','5 · moderado'],['6','6'],['7','7 · difícil'],['8','8'],['9','9 · muito difícil'],['10','10 · máximo']];
function fbForm(){return`<div style="border-top:1px solid var(--s3);margin-top:12px;padding-top:10px"><b class="sm">Como foi o treino?</b> <span class="mu xs">(opcional · o treinador vê)</span>
  <div class="grid2"><label class="f"><span>Esforço (1 a 10)</span>${sel('',RPE_OPTS,'','id="fbRpe"')}</label><label class="f"><span>Dor ou desconforto?</span>${sel('',[['','Não'],['1','Sim']],'','id="fbPain"')}</label></div>
  <label class="f"><span>Onde / observação</span><input id="fbPainNote" maxlength="200" placeholder="ex: ombro direito no supino"></label></div>`}
function readFb(){const g=id=>{const e=document.getElementById(id);return e?e.value.trim():''};const rpe=+g('fbRpe')||null,pain=g('fbPain')==='1',note=g('fbPainNote').slice(0,200);
  if(!rpe&&!pain&&!note)return null;const o={};if(rpe)o.rpe=rpe;if(pain)o.pain=true;if(note)o.painNote=note;return o}
function rpeTxt(r){return r?`esforço ${String(r).replace('.',',')}/10`:''}
/* carrega tudo o que o painel precisa (só master) */
async function loadAcomp(){if(!navigator.onLine){ACOMP={err:'Sem internet',at:Date.now()};return}ACOMP={loading:true,at:Date.now()};try{await loadAcomp2()}catch(e){ACOMP={err:e.message||String(e),at:Date.now()}}}
async function loadAcomp2(){
  if(!USERS||!USERS.list)await loadUsers();
  const from=iso(new Date(Date.now()-35*864e5));
  const[d,l,a,f,sb,fst]=await Promise.all([SB.from('user_docs').select('user_id,program,state'),SB.from('workout_logs').select('user_id,date,data').eq('deleted',false).gte('date',from).order('date',{ascending:false}),SB.from('assessments').select('id,user_id,created_at,status,sent_at,photos_new,photos_at,req_open,req_msg,req_at'),SB.from('fin_invoices').select('user_id,due_date').eq('status','aberta').lt('due_date',todayISO()),SB.from('fin_subscriptions').select('user_id,end_date').eq('active',true),finSettings()]);
  const e=d.error||l.error;if(e){ACOMP={err:friendlyErr(e),at:Date.now()};return}
  const docs={};(d.data||[]).forEach(x=>docs[x.user_id]=x);const logs={};(l.data||[]).forEach(x=>(logs[x.user_id]=logs[x.user_id]||[]).push(x.data||{date:x.date}));
  const av={};(a.data||[]).forEach(x=>{const t=String(x.created_at).slice(0,10);if(!av[x.user_id]||av[x.user_id]<t)av[x.user_id]=t});
  const late=new Set((f.data||[]).map(x=>x.user_id)),subs=new Set(((sb&&sb.data)||[]).map(x=>x.user_id)),subEnd={};((sb&&sb.data)||[]).forEach(x=>{if(x.end_date)subEnd[x.user_id]=x.end_date});const td=fst&&fst.trial_days,T0=todayISO();
  const trialOf=u=>{if(!td||subs.has(u.id)||sb&&sb.error)return null;const end=(u.info&&u.info.trial_until)||addDays(String(u.created_at).slice(0,10),td-1),left=dDiff(T0,end)+1;return left>=1?left:null};
  ACOMP={at:Date.now(),rows:(USERS.list||[]).filter(u=>u.role!=='master').map(u=>Object.assign({today:(logs[u.id]||[]).filter(x=>x.date===T0)},acRow(u,docs[u.id],logs[u.id]||[],av[u.id],late.has(u.id),trialOf(u)),{subEnd:subEnd[u.id]||null,subLeft:subEnd[u.id]?dDiff(T0,subEnd[u.id]):null}))};
  {const um={};(USERS.list||[]).forEach(u=>um[u.id]=u);ACOMP.avq=(a.data||[]).filter(x=>x.status==='enviada'||(x.photos_new&&x.status!=='rascunho')||x.req_open).map(x=>Object.assign({},x,{u:um[x.user_id]})).filter(x=>x.u&&x.u.role!=='master'&&uStatus(x.u)!=='encerrado')}
  const t=topV();if(!t&&(V.tab==='hoje'||V.tab==='painel'||V.tab==='alunos')||t&&(t.view==='acomp'||t.view==='user'||t.view==='avfila'||t.view==='painelst'))render()}
function r0trial(u,t){return u.active&&uStatus(u)==='ativo'&&t?t:null}
function acRow(u,doc,logs,avDate,finLate,trial){const T=todayISO(),prog=doc&&doc.program,st=doc&&doc.state||{};
  const lib=prog&&Array.isArray(prog.plans)?prog:null,p=lib&&lib.plans.find(x=>x.id===lib.activeId)||null;
  const perWeek=p&&!isSem(p)&&p.freq?+p.freq:p&&p.sessions?p.sessions.length:0,N=p?weeksOf(p):0,w=p&&st.prog&&st.prog[p.id]?+st.prog[p.id].week||1:1;
  const ev=lib&&lib.anam&&lib.anam.evals||[];let lastAv=avDate||null;ev.forEach(x=>{if(x.date&&(!lastAv||x.date>lastAv))lastAv=x.date});
  const inDays=n=>logs.filter(L=>L.date&&dDiff(L.date,T)<n).length;
  const wk=[0,1,2,3].map(k=>logs.filter(L=>{const d=dDiff(L.date,T);return d>=k*7&&d<k*7+7}).length);
  const last=u.last_workout?String(u.last_workout):(logs[0]&&logs[0].date)||null;
  const rp=logs.filter(L=>L.fb&&L.fb.rpe&&dDiff(L.date,T)<28).map(L=>L.fb.rpe);
  const pains=logs.filter(L=>L.fb&&(L.fb.pain||L.fb.painNote)&&dDiff(L.date,T)<7);
  const start=u.info&&u.info.start_date||String(u.created_at).slice(0,10);
  const r={u,st:uStatus(u),p,perWeek,N,w,wk,w7:inDays(7),w28:inDays(28),last,idle:last?dDiff(last,T):null,lastAv,avAge:lastAv?dDiff(lastAv,T):null,
    rpe:rp.length?Math.round(rp.reduce((a,b)=>a+b,0)/rp.length*10)/10:null,pains,finLate,start,trial:r0trial(u,trial)};
  r.freq=perWeek?Math.round(r.w28/(perWeek*4)*100):null;
  r.vol=typeof volCalc==='function'?volCalc(u.info&&u.info.series_meta,p,w,logs,volPlanMap(lib),start,T):null;
  const al=[];if(r.st==='ativo'&&u.active){
    if(r.idle==null?dDiff(start,T)>=AC_IDLE:r.idle>=AC_IDLE)al.push(['idle',r.idle==null?'Ainda não registrou treino':`Sem treinar há ${r.idle} dias`]);
    if(!p)al.push(['plan','Sem plano de treino ativo']);else if(w>N)al.push(['plan',`Plano "${p.name}" concluído`]);else if(w===N)al.push(['plan',`Última semana do plano "${p.name}"`]);
    if(r.avAge==null?dDiff(start,T)>=AC_REEVAL:r.avAge>=AC_REEVAL)al.push(['eval',r.avAge==null?'Sem avaliação registrada':`Última avaliação há ${Math.floor(r.avAge/7)} semanas`]);
    if(r.vol&&r.vol.under.length)al.push(['vol','Séries abaixo da meta na semana passada: '+volTxt(r.vol.under)]);
    if(r.vol&&r.vol.over.length)al.push(['vol','Séries acima da meta nesta semana: '+volTxt(r.vol.over)]);
    if(pains.length)al.push(['pain',`Relatou dor: ${pains.map(L=>L.fb.painNote||'sem detalhe').join('; ')}`]);
    if(finLate)al.push(['fin','Mensalidade vencida'])}
  if(u.info&&u.info.plan_choice_id&&r.st!=='encerrado')al.unshift(['pchoice',`Escolheu o plano ${u.info.plan_choice_name||''}${u.info.plan_choice_price!=null?' ('+brl(u.info.plan_choice_price)+')':''}: confirme o Pix e defina o plano`,u.id]);
  if(st.dreq&&st.dreq.id&&!(S.reqDone&&S.reqDone[st.dreq.id]))al.unshift(['dreq',`Pediu alteração na alimentação em ${new Date(st.dreq.at).toLocaleDateString(LOC())}${st.dreq.msg?': '+st.dreq.msg:''}`,st.dreq.id]);
  if(st.preq&&st.preq.id&&!(S.reqDone&&S.reqDone[st.preq.id]))al.unshift(['preq',`Pediu exclusão dos dados (LGPD) em ${new Date(st.preq.at).toLocaleDateString(LOC())}${st.preq.msg?': '+st.preq.msg:''}`,st.preq.id]);
  if(st.req&&st.req.id&&!(S.reqDone&&S.reqDone[st.req.id]))al.unshift(['req',`Pediu plano novo em ${new Date(st.req.at).toLocaleDateString(LOC())}${st.req.msg?': '+st.req.msg:''}`,st.req.id]);
  r.alerts=al;return r}
const AC_IC={pchoice:'🧾',vol:'📊',idle:'💤',plan:'📋',eval:'📏',pain:'🩹',fin:'💰',req:'📝',dreq:'🍽',preq:'🔒'};
function acCard(r){return`<div class="li tap" data-act="go" data-v="user" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b>${r.alerts.map(([k,t])=>`<span class="sm" style="display:block">${AC_IC[k]} ${esc(t)}</span>`).join('')}</div>${r.u.info&&r.u.info.phone?`<button class="btn smb" data-act="openWa" data-u="${esc(waURL(r.u.info.phone,`Olá, ${firstName(r.u.name)}! Tudo bem? Passando para saber como estão os treinos 💪`))}" aria-label="WhatsApp">💬</button>`:''}<span class="mu">›</span></div>`}
VIEWS.acomp=function(){let h=hdr('Acompanhamento','',true,'<button class="btn smb" data-act="acReload">↻</button>');
  if(!ACOMP||(!ACOMP.loading&&!ACOMP.rows&&!ACOMP.err)){loadAcomp();return h+'<div class="empty">Carregando…</div>'}if(ACOMP.loading)return h+'<div class="empty">Carregando…</div>';if(ACOMP.err)return h+`<div class="card" style="color:var(--bad)">${esc(ACOMP.err)}</div>`;
  const R=ACOMP.rows.filter(r=>r.st==='ativo'&&r.u.active),att=R.filter(r=>r.alerts.length).sort((a,b)=>b.alerts.length-a.alerts.length);
  const tw=R.reduce((s,r)=>s+r.w7,0),avgF=(x=>x.length?Math.round(x.reduce((a,b)=>a+b,0)/x.length):null)(R.filter(r=>r.freq!=null).map(r=>Math.min(r.freq,100)));
  h+=`<div class="stat"><div><b>${R.length}</b><span>alunos ativos</span></div><div><b>${tw}</b><span>treinos em 7 dias</span></div><div><b>${avgF!=null?avgF+'%':'—'}</b><span>frequência 4 sem.</span></div></div>`;
  h+=`<h3>Precisam de atenção (${att.length})</h3>`+(att.length?`<div class="card" style="padding:4px 14px">${att.map(acCard).join('')}</div>`:'<div class="mu sm" style="margin:0 2px">Ninguém precisando de atenção agora 👏</div>');
  h+=`<h3>Frequência · últimas 4 semanas</h3><div class="card" style="padding:4px 14px">${R.sort((a,b)=>(b.freq??-1)-(a.freq??-1)).map(r=>`<div class="li tap" data-act="go" data-v="user" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b><span class="mu sm">${r.perWeek?`${r.w7}/${r.perWeek} nesta semana · `:''}${r.w28} em 4 sem.${r.rpe?' · '+rpeTxt(r.rpe)+' (média)':''}</span></div>${freqBadge(r.freq)}<span class="mu">›</span></div>`).join('')||'<div class="mu sm" style="padding:10px 0">Nenhum aluno ativo.</div>'}</div>
  <p class="mu xs" style="margin:6px 2px">Frequência = treinos feitos ÷ treinos previstos no plano ativo. Alertas: ${AC_IDLE}+ dias sem treinar, plano no fim, avaliação com mais de ${AC_REEVAL/7} semanas, dor relatada nos últimos 7 dias e mensalidade vencida. Alunos pausados ficam fora.</p>`;
  return h};
function freqBadge(f){if(f==null)return'<span class="mu sm">—</span>';const c=f>=80?'var(--ok)':f>=50?'var(--warn)':'var(--bad)';return`<b style="color:${c};min-width:46px;text-align:right">${Math.min(f,999)}%</b>`}
/* ficha do aluno: frequência e feedback */
function acUserCard(u){if(!ACOMP||(!ACOMP.rows&&!ACOMP.loading&&!ACOMP.err)||Date.now()-ACOMP.at>6e5&&!ACOMP.loading){loadAcomp();return''}
  const r=ACOMP.rows&&ACOMP.rows.find(x=>x.u.id===u.id);if(!r)return'';
  const mx=Math.max(r.perWeek||0,...r.wk,1),lbs=['esta sem.','1 sem.','2 sem.','3 sem.'];
  let h=`<h3>Acompanhamento</h3><div class="card">${r.alerts.length?r.alerts.map(([k,t,id])=>`<div class="sm" style="margin-bottom:4px">${AC_IC[k]} ${esc(t)}</div>${k==='pchoice'?`<div class="row" style="gap:8px;margin:6px 0 8px"><button class="btn smb sp" data-act="finOpenUser" data-id="${u.id}">Ver financeiro</button></div>`:k==='req'?`<div class="row" style="gap:8px;margin:6px 0 8px"><button class="btn smb sp" data-act="manageProg" data-id="${u.id}">Ver / montar planos</button><button class="btn smb sp" data-act="reqDone" data-id="${id}">Pedido atendido</button></div>`:k==='dreq'?`<div class="row" style="gap:8px;margin:6px 0 8px"><button class="btn smb sp" data-act="dietOpenUser" data-id="${u.id}">Plano alimentar</button><button class="btn smb sp" data-act="reqDone" data-id="${id}">Pedido atendido</button></div>`:k==='preq'?`<div class="mu xs" style="margin:2px 0 4px">Exclua as avaliações do aluno (Questionário › Excluir avaliação) e, se for o caso, desative ou exclua a conta. Depois marque como atendido.</div><div class="row" style="gap:8px;margin:6px 0 8px"><button class="btn smb sp" data-act="avOpenUser" data-id="${u.id}">Avaliações</button><button class="btn smb sp" data-act="reqDone" data-id="${id}">Pedido atendido</button></div>`:''}`).join('')+'<div style="height:6px"></div>':''}
    <div class="row" style="align-items:flex-end;gap:10px;height:90px">${r.wk.slice().reverse().map((n,k)=>`<div class="sp" style="text-align:center"><div class="xs mu">${n}${r.perWeek?'/'+r.perWeek:''}</div><div style="height:${Math.max(4,Math.round(n/mx*56))}px;background:${r.perWeek&&n>=r.perWeek?'var(--ok)':'var(--ac)'};border-radius:6px;margin:4px 6px 0"></div><div class="xs mu" style="margin-top:4px">${lbs[3-k]}</div></div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><span class="sp sm">Frequência (4 sem.)</span>${freqBadge(r.freq)}</div>
    ${r.p?`<div class="row" style="margin-top:6px"><span class="sp sm">Plano</span><span class="sm">${esc(r.p.name)} · semana ${Math.min(r.w,r.N)} de ${r.N}</span></div>`:''}
    <div class="row" style="margin-top:6px"><span class="sp sm">Última avaliação</span><span class="sm">${r.lastAv?esc(isoToBR(r.lastAv)):'—'}</span></div>
    ${r.rpe?`<div class="row" style="margin-top:6px"><span class="sp sm">Esforço médio</span><span class="sm">${String(r.rpe).replace('.',',')}/10</span></div>`:''}</div>`;
  return h}
/* banner do master na tela Hoje */
function acBanner(){if(!ME||ME.role!=='master')return'';if(!ACOMP||(!ACOMP.loading&&Date.now()-ACOMP.at>6e5)){if(navigator.onLine&&SB)loadAcomp();return''}
  if(!ACOMP.rows)return'';const n=ACOMP.rows.filter(r=>r.alerts.some(a=>a[0]!=='fin')).length;if(!n)return'';
  return`<div class="card tap" data-act="go" data-v="acomp" style="border-left:4px solid var(--ac)"><div class="row"><span class="sp sm">👀 <b>Acompanhamento:</b> ${n===1?'1 aluno precisa':n+' alunos precisam'} de atenção (treinos, plano, pedidos, avaliação ou dor).</span><span class="mu">›</span></div></div>`}
/* manual do treinador: PDF privado no Supabase Storage (bucket master-docs, só master lê e grava) */
const MANUAL_BUCKET='master-docs',MANUAL_PATH='manual-treinador.pdf';let MANUAL=null;
function manualPrefetch(force){if(!ME||ME.role!=='master'||!SB||!SB.storage||!navigator.onLine)return;if(!force&&MANUAL&&(MANUAL.loading||Date.now()-MANUAL.at<45*60e3))return;
  MANUAL={loading:true,at:Date.now()};SB.storage.from(MANUAL_BUCKET).createSignedUrl(MANUAL_PATH,3600).then(({data,error})=>{MANUAL={at:Date.now(),url:!error&&data&&data.signedUrl||null}},()=>{MANUAL={at:Date.now(),url:null}})}
Object.assign(ACT,{openManual:()=>{if(MANUAL&&MANUAL.url){window.open(MANUAL.url,'_blank','noopener');return}
    if(MANUAL&&!MANUAL.loading){toast(navigator.onLine?'Manual ainda não enviado. Em Ajuda, use "Enviar manual (PDF)".':'Precisa de internet para abrir o manual');manualPrefetch(true);return}
    toast('Preparando o manual… toque de novo em instantes');manualPrefetch()},
  manualUpload:()=>{const f=document.getElementById('manualFile');if(f)f.click()},acReload:()=>{ACOMP=null;USERS=null;render()}});


/* ---------- ações gerais ---------- */
Object.assign(ACT,{
  tab:d=>{if(d.t==='painel'&&ACOMP&&ACOMP.at&&Date.now()-ACOMP.at>3e5)ACOMP=null;V.tab=d.t;V.stack=[];render();scrollTo(0,0)},
  uTab:d=>{UT[d.id]=d.t;render();scrollTo(0,0)},ownOn:()=>{V.own=true;V.tab='hoje';V.stack=[];render();scrollTo(0,0)},ownOff:()=>{V.own=false;V.tab='painel';V.stack=[];render();scrollTo(0,0)},painelReload:()=>{ACOMP=null;USERS=null;FIN=null;FINOPEN=null;render()},
  progTab:d=>{PROG=d.t;render()},
  wzSet:d=>{WZ[d.k]=d.k==='days'?+d.v:d.v;WZ.preview=null;render()},
  wzSkip:()=>{V.stack=V.stack.filter(x=>x.view!=='montar');WZ=null;render();ACT.newPlan()},
  wzNext:()=>{WZ.step++;WZ.preview=null;render();scrollTo(0,0)},
  wzForClient:async d=>{if(!navigator.onLine){toast('Precisa de internet');return}try{const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.uid);await loadManage(d.uid,(u&&u.name)||d.name||'cliente');WZ=null;RF=null;go('novarotina',{uid:d.uid})}catch(e){toast(e.message)}},
  wzCreate:d=>{const w=WZ;if(!w)return;const p=w.preview||wzBuild(w),lib=LIB(),uid=w.uid;lib.plans.push(p);lib.activeId=p.id;if(!uid)S.prog[p.id]={week:1};psave();WZ=null;
    toast(uid?'Treino salvo e ativado para '+whoName():'Treino pronto!');
    if(uid){V.stack=V.stack.filter(x=>x.view!=='montar');go('plan',{id:p.id,uid});return}
    V.stack=d.then==='edit'&&ME.role==='master'?[{view:'meutreino',params:{}}]:[];V.tab=d.then==='edit'?'treinos':'hoje';render();scrollTo(0,0)},
  tplReset:d=>{const p=planById(d.pid,TPL.lib);if(!p)return;confirmBox('Restaurar modelo',`<p>Voltar <b>${esc(p.name)}</b> para a versão original do app? As suas alterações neste modelo serão perdidas. Planos já criados não mudam.</p>`,'Restaurar',async()=>{const{error}=await SB.from('workout_templates').delete().eq('id',p.tpl.id);if(error){toast(friendlyErr(error));return}delete TPL.rows[p.tpl.id];TPL.rebuild=true;tplPlans();toast('Modelo restaurado');render()})},
  avTab:d=>{AVT=d.t;render()},
  back:d=>{const t=topV();if(t&&t.view==='montar'&&WZ&&WZ.step>1){WZ.step--;WZ.preview=null;render();return}ACT._back(d)},
  _back:()=>{const t=V.stack.pop();if(t&&t.params&&t.params.uid&&!V.stack.some(x=>x.params&&x.params.uid)&&MANAGE&&MANAGE.dirty)saveManaged();render()},
  go:d=>{if(d.v==='picker'){PK.q='';PK.cat=d.mode==='insert'?'Crossfit':'';PK.grp='';PK.sel=[]}go(d.v,{id:d.id,pid:d.pid,sid:d.sid,eid:d.eid,mode:d.mode,uid:d.uid||'',k:d.k})},
  openLog:d=>go('log',{id:d.id}),
  startShort:d=>{SEMDAY=d.day!=null&&d.day!==''?+d.day:null;openShort(d.id)},
  start:d=>{SEMDAY=d.day!=null&&d.day!==''?+d.day:null;if(S.active){if(S.active.sessionId===d.id){V.tab='hoje';V.stack=[];render();return}const sd=SEMDAY;confirmBox('Treino em andamento',`Você tem <b>${esc(S.active.name)}</b> em andamento. Descartar e iniciar outro?`,'Descartar e iniciar',()=>{S.active=null;SEMDAY=sd;startWorkout(d.id)},true);return}startWorkout(d.id)},
  setTheme:d=>{try{localStorage.setItem(THEME_KEY,d.t)}catch(e){}applyTheme();render()},
  setDone:d=>{audio();const ax=S.active.exercises[+d.i],s=ax.sets[+d.j];
    document.querySelectorAll(`[data-wf][data-i="${d.i}"][data-j="${d.j}"]`).forEach(el=>s[el.dataset.wf]=num(el.value));
    if(s.done){s.done=false;save();render();return}
    if(d.s==='1'){if(isValid(s)){const ki=document.querySelector(`[data-wk="kg"][data-i="${d.i}"]`);if(ki&&+d.j===ax.sets.findIndex(x=>isValid(x)&&!x.done))s.kg=num(ki.value)}s.simples=true;if(ax.rir!=null&&isValid(s))s.rir=ax.rir}
    const need=ax.kind==='time'?'sec':'reps';if(d.s!=='1'&&s[need]==null){const el=document.querySelector(`[data-wf="${need}"][data-i="${d.i}"][data-j="${d.j}"]`);if(el)el.focus();toast(ax.kind==='time'?'Informe os segundos':'Informe as repetições');return}
    s.done=true;save();const p=planById(S.active.planId,S.lib),f=p&&exIn(p,ax.exId);const nxs=ax.sets.findIndex(x=>!x.done);const nxe=S.active.exercises[+d.i+1];
    const X=S.active.exercises,ch=chainAt(X,+d.i);
    if(nxs>=0&&ax.sets[nxs].t==='d'&&ax.sets.indexOf(s)<nxs){T=null;persistTimer();render();toast(`Drop: sem descanso → reduza para ${ax.sets[nxs].kg!=null?fkg(ax.sets[nxs].kg)+' kg':'~75%'} e continue`);return}
    if(ch.len>1){const nm=chainName(ch.len);
      if(ch.pos<ch.len){const nx=X[+d.i+1],ns=nx.sets?nx.sets.findIndex(x=>!x.done):-1;
        if(nx.kind==='cardio'||nx.kind==='wod'||ns>=0){T=null;persistTimer();render();toast(`${nm}: sem descanso → ${nx.name}${ns>=0?' · série '+(ns+1):''}`);const el=document.getElementById('ex'+(+d.i+1));if(el)el.scrollIntoView({behavior:'smooth',block:'start'});return}}
      let first=-1,fs=-1;for(let q=ch.start;q<=ch.end;q++){const k=X[q].sets?X[q].sets.findIndex(x=>!x.done):-1;if(k>=0){first=q;fs=k;break}}
      const after=X[ch.end+1];
      startTimer(restFor(f&&f.e.restSec?f.e.restSec:90),nm+' concluído',first>=0?`${nm} · ${X[first].name} · série ${fs+1}`:(after?'Próximo: '+after.name:'Último exercício concluído'));render();return}
    startTimer(restFor(s.t==='a'||s.t==='p'?Math.min(60,f&&f.e.restSec?f.e.restSec:90):(f&&f.e.restSec?f.e.restSec:90)),ax.name,nxs>=0?`${ax.name} · ${setNm(ax.sets,nxs)}`:(nxe?'Próximo: '+nxe.name:'Último exercício concluído'));render()},
  exCheck:d=>{const ax=S.active.exercises[+d.i];if(!ax)return;const el=document.querySelector(`[data-xkg][data-i="${d.i}"]`);
    if(el){const v=num(el.value);ax.sets.forEach(x=>{if(isValid(x))x.kg=v})}
    if(exDone(ax))ax.sets.forEach(x=>{x.done=false});
    else{const p=planById(S.active.planId,S.lib),f=p&&exIn(p,ax.exId),lo=range(f&&f.e.reps)[0]||1;
      ax.sets.forEach(x=>{if(isValid(x)){if(ax.kind==='time'){if(x.sec==null)x.sec=lo}else if(x.reps==null)x.reps=lo}x.done=true})}
    save();render()},
  xDone:d=>{const ax=S.active.exercises[+d.i];ax.done=!ax.done;save();render()},
  wkMode:d=>{S.settings.wkMode=d.m==='avancado'?'avancado':'simples';if(S.active)S.active.focus=null;save();render()},
  setRir:d=>{const A=S.active;if(!A)return;const i=+d.i,ax=A.exercises[i];if(!ax)return;
    if(d.v==='skip')ax.rirSkip=true;else{const v=d.v==='clear'?null:+d.v;ax.rir=v;ax.rirSkip=false;ax.sets.forEach(s=>{if(s.done&&isValid(s))s.rir=v})}
    if(A.focus===i&&!needsRir(ax))A.focus=null;save();render();
    if(ax.rir!=null){const p=planById(A.planId,S.lib),sg=p&&suggest(ax,p,A.week);if(sg&&sg.type!=='ok')toast(sg.msg.replace(/<[^>]+>/g,''))}
    if(!needsRir(ax)){const nx=wkFocus(A);if(nx!==i){const el=document.getElementById('ex'+nx);if(el)el.scrollIntoView({block:'start',behavior:'smooth'})}}},
  wodTimer:d=>{audio();const ax=S.active.exercises[+d.i],p=planById(S.active.planId,S.lib),f=p&&exIn(p,ax.exId);const cap=f&&f.e.wod&&f.e.wod.cap||10;startTimer(cap*60,ax.name,ax.name,'wod')},
  addSet:d=>{const ax=S.active.exercises[+d.i];let li=-1;ax.sets.forEach((x,k)=>{if(isValid(x))li=k});const l=li>=0?ax.sets[li]:ax.sets[ax.sets.length-1];ax.sets.splice(li>=0?li+1:ax.sets.length,0,{kg:l?l.kg:null,reps:null,rir:null,sec:null,done:false});save();render()},
  rmSet:d=>{const ax=S.active.exercises[+d.i];let li=-1;ax.sets.forEach((x,k)=>{if(isValid(x)&&!x.done)li=k});if(ax.sets.filter(isValid).length>1&&li>=0)ax.sets.splice(li,1);save();render()},
  wkFocus:d=>{if(!S.active)return;S.active.exercises.forEach((x,j)=>{if(j!==+d.i&&needsRir(x))x.rirSkip=true});S.active.focus=+d.i;save();render();const el=document.getElementById('ex'+d.i);if(el)el.scrollIntoView({block:'start',behavior:'smooth'})},
  toggleWhy:d=>{const ax=S.active&&S.active.exercises[+d.i];if(!ax)return;ax.open=!ax.open;save();render()},
  applySug:d=>{const ax=S.active.exercises[+d.i];const p=planById(S.active.planId,S.lib);const sg=suggest(ax,p,S.active.week);const f=exIn(p,ax.exId);if(!sg||!sg.act||!f)return;
    const e=f.e,before=e.plan.slice();shiftFuture(e,p,sg.act.from,sg.act.delta);const rows=[];for(let k=sg.act.from;k<=weeksOf(p);k++)if(before[k-1]!==e.plan[k-1])rows.push([`S${k}`,fkg(before[k-1]),`<b>${fkg(e.plan[k-1])}</b>`]);
    e.plan=before;confirmBox('Ajustar plano',`<p>${esc(e.name)}</p>${diffTable(rows,['Semana','Antes','Depois'])}`,'Aplicar',()=>{shiftFuture(e,p,sg.act.from,sg.act.delta);ax.applied=true;save();render();toast('Plano ajustado')})},
  finish:()=>{const A=S.active;const ok=A.exercises.filter(exHasData).length;
    if(!ok){confirmBox('Nada registrado','Nenhuma série ou bloco foi concluído. Deseja descartar este treino?','Descartar',()=>{S.active=null;T=null;save();saveNow();wake();render()},true);return}
    const pend=A.exercises.filter(x=>!exDone(x)).length;
    confirmBox('Finalizar treino',`<p><b>${ok}</b> de ${A.exercises.length} exercícios com registro · ${mmss(elapsedMs(A)/1000)} de treino.${(()=>{const k=workoutKcal(A,null,true);return k&&k.total?` Gasto estimado: <b>${kcalTxt(k)}</b> (ativas ~${k.active}).`:''})()}</p>${pend?'<p class="mu sm">Exercícios sem ✓ não serão salvos.</p>':''}`+fbForm(),'Salvar treino',finishWorkout)},
  discard:()=>confirmBox('Descartar treino','Tudo que foi registrado neste treino será perdido.','Descartar',()=>{S.active=null;T=null;save();saveNow();wake();render()},true),
  tAdd:d=>{if(T){T.end+=(+d.s)*1000;T.total=Math.max(T.total,(T.end-Date.now())/1000);const left=(T.end-Date.now())/1000;if(left>0)T.fired=false;if(left>5)T.warned=false;persistTimer();tick()}},
  tClose:()=>{T=null;persistTimer();tick()},
  pauseW:()=>{const A=S.active;if(!A)return;if(A.pausedAt){A.pausedMs=(A.pausedMs||0)+(Date.now()-A.pausedAt);A.pausedAt=null;A.autoPaused=false;toast('Cronômetro retomado')}else{A.pausedAt=Date.now();toast('Cronômetro pausado')}save();render()},
  addWeight:()=>{const B=bodyOf();modal('Registrar peso',`<div class="grid2"><label class="f"><span>Data (DD/MM/AAAA)</span><input id="wDate" data-mask="date" inputmode="numeric" maxlength="10" value="${isoToBR(iso(new Date()))}"></label><label class="f"><span>Peso (kg)</span><input id="wKg" inputmode="decimal" value="${weightAt(B)??''}" placeholder="ex: 85,4"></label></div>`,
    [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:()=>{const d=brToISO($('#wDate').value),kg=num($('#wKg').value);if(!d||d>iso(new Date())){toast('Data inválida — use DD/MM/AAAA');return}if(!kg||kg<25||kg>350){toast('Peso inválido');return}B.weights=(B.weights||[]).filter(x=>x.date!==d);B.weights.push({date:d,kg:r2(kg)});$('#modal').hidden=true;save();render();toast('Peso registrado')}}])},
  delWeight:d=>{const B=bodyOf();const x=(B.weights||[]).find(w=>w.date===d.date);confirmBox('Excluir pesagem',`Remover <b>${fnum(x.kg,1)} kg</b> de ${dshort(d.date)}?`,'Excluir',()=>{B.weights=B.weights.filter(w=>w.date!==d.date);save();render()},true)},
  saveBody:async()=>{const B=bodyOf();const nm=($('#bfName')?$('#bfName').value:'').replace(/\s+/g,' ').trim();if(nm&&nm!==ME.name){if(!navigator.onLine){toast('Sem internet: o nome não foi alterado');return}try{await setProfileName(ME.id,nm)}catch(e){toast(e.message);$('#bfName').focus();return}}else if($('#bfName')&&!nm){toast('Informe seu nome de exibição');$('#bfName').focus();return}
    const sex=$('#bfSex').value,bt=$('#bfBirth').value.trim(),ht=$('#bfHeight').value.trim();
    let birth='';if(bt){birth=brToISO(bt);if(!birth){toast('Data de nascimento inválida — use DD/MM/AAAA');$('#bfBirth').focus();return}const a=ageAt(birth);if(a==null||a<10||a>100){toast('Confira o ano de nascimento');$('#bfBirth').focus();return}}
    let height=null;if(ht){height=Math.round(num(ht));if(!height||height<100||height>250){toast('Altura em centímetros (ex: 175)');$('#bfHeight').focus();return}}
    B.sex=sex;B.birth=birth;B.height=height;save();render();toast('Perfil salvo ✓')},
  testSound:()=>{audio();beep('warn');setTimeout(()=>beep('end'),900)},
  advWeek:()=>{const p=myActive(),pr=progOf(p),done=doneThisWeek(p),miss=p.sessions.filter(s=>!done.has(s.id)).map(s=>esc(s.name));const N=weeksOf(p);
    confirmBox(`Encerrar semana ${pr.week}`,`<p>Ir para a <b>semana ${pr.week+1}</b>${pr.week<N?' ('+esc(phaseAt(p,pr.week+1).name)+')':''} sem fazer: ${miss.join(', ')||'—'}?</p>`,'Avançar semana',()=>{pr.week++;if(pr.week>N&&p.repeat){pr.week=1;pr.round=(pr.round||1)+1}save();render();toast(pr.week>N?'Plano concluído':'Semana '+pr.week+' · '+phaseAt(p,pr.week).name)})},
  planMode:d=>{const p=planOf(d);if(!p)return;if(d.m==='semana'){p.mode='semana';semFromCycle(p);semOrder(p)}else{delete p.mode}psave();render();toast(d.m==='semana'?'Agora por dia da semana':'Agora por ciclo (sequência)')},
  grdCopyGo:d=>{const p=planOf(d);const g=gradeOf(p),s0=sessIn(p,g[+d.from]);if(!s0)return;const c=sessCopyFor(p,s0,+d.to);g[+d.to]=c.id;gradeSet(p,g);$('#modal').hidden=true;psave();render();toast('Copiado para '+DSEML[+d.to])},
  reqPlan:()=>{if(!MYBILL)loadMyBill();modal('Pedir plano novo ao coach',`<p class="sm" style="margin-top:0">O pedido aparece para o seu coach no app${coachWa()?' e abre uma conversa com ele no WhatsApp':''}.</p><label class="f"><span>O que você gostaria de mudar? (opcional)</span><textarea id="reqMsg" rows="3" maxlength="300" placeholder="Ex.: treinar 4 vezes por semana, focar em pernas, treinar em casa"></textarea></label>`,[{label:'Cancelar'},{label:'Enviar pedido',cls:'pri',fn:()=>{const msg=($('#reqMsg')&&$('#reqMsg').value||'').trim().slice(0,300);S.req={id:uid36('r'),at:Date.now(),msg};save();render();toast('Pedido enviado ao coach');const u=reqWa(msg);if(u)window.open(u,'_blank','noopener')}}])},
  reqCancel:()=>confirmBox('Cancelar pedido','Cancelar o pedido de plano novo?','Cancelar pedido',()=>{S.req=null;save();render()},true),
  reqDone:d=>{S.reqDone=Object.assign({},S.reqDone||{});S.reqDone[d.id]=Date.now();const ks=Object.keys(S.reqDone);if(ks.length>200)ks.sort((a,b)=>S.reqDone[a]-S.reqDone[b]).slice(0,ks.length-200).forEach(k=>delete S.reqDone[k]);save();if(ACOMP&&ACOMP.rows)ACOMP.rows.forEach(r=>{r.alerts=r.alerts.filter(a=>a[2]!==d.id)});render();toast('Pedido marcado como atendido')},
  semSkip:d=>{const p=myActive();if(!p)return;const W=semWeek(p),o=W.days[+d.day];if(!o||!o.s)return;confirmBox('Pular treino',`Pular <b>${esc(o.s.name)}</b> de ${DSEML[o.d]}? Ele sai dos pendentes e, no fim da semana, fica registrado como perdido.`,'Pular',()=>{const pr=progOf(p);pr.skip=(pr.skip||[]).filter(k=>k>=addDays(W.mon,-28)).concat(W.mon+':'+o.d);save();render();toast('Treino pulado')})},
  shiftWeek:d=>{const p=myActive();if(!p)return;const pr=progOf(p);if(isSem(p)){semSync(p);pr.start=addDays(pr.start,-7*(+d.d));semSync(p);save();render();return}pr.week=Math.min(weeksOf(p)+1,Math.max(1,pr.week+(+d.d)));save();render()},
  delLog:d=>confirmBox('Excluir registro','Este treino será removido do histórico.','Excluir',()=>{const L0=S.logs.find(L=>L.id===d.id);S.logs=S.logs.filter(L=>L.id!==d.id);if(L0){S._sync.dirtyLogs=S._sync.dirtyLogs.filter(x=>x!==d.id);S._sync.delLogs.push({id:L0.id,date:L0.date})}save();V.stack.pop();render()},true),
  exportJSON:()=>{if(!ME||ME.role!=='master')return;share(`treino-backup-${iso(new Date())}.json`,JSON.stringify(Object.assign({},S,{_sync:undefined})),'application/json');S.settings.lastBackup=Date.now();save();setTimeout(render,500)},
  importJSON:()=>ME&&ME.role==='master'&&$('#importFile').click(),
  exportCSV:()=>{if(!ME||ME.role!=='master')return;const rows=[['data','plano','semana','treino','exercicio','tipo','serie','kg','reps','rir','segundos','minutos','km','resultado_wod']];
    S.logs.forEach(L=>L.exercises.forEach(x=>{if(x.kind==='cardio')rows.push([L.date,L.planName||'',L.week,L.name,x.name,'cardio',1,'','','','',x.cardio.min??'',x.cardio.km??'','']);else if(x.kind==='wod')rows.push([L.date,L.planName||'',L.week,L.name,x.name,'wod',1,x.wod.kg??'','','','','','',wodScore(x.wod)]);
      else doneSets(x).forEach((s,j)=>rows.push([L.date,L.planName||'',L.week,L.name,x.name,x.kind||'load',j+1,s.kg??'',s.reps??'',s.rir??'',s.sec??'','','','']))}));
    const csv='﻿'+rows.map(r=>r.map(c=>{c=String(c);if(/^-?\d+\.\d+$/.test(c))c=c.replace('.',',');return/[;"\n]/.test(c)?`"${c.replace(/"/g,'""')}"`:c}).join(';')).join('\n');share(`treino-historico-${iso(new Date())}.csv`,csv,'text/csv')},
});

/* ---------- eventos ---------- */
document.addEventListener('touchend',()=>{if(S&&S.active)audio()},{passive:true});
ACT.demoT=d=>{const i=+d.i;if(WKD.has(i))WKD.delete(i);else WKD.add(i);render()};
ACT.demo=d=>{const I=demoInfo(d.c),t=esc(d.n||'Exercício');
  if(!I){modal(t,'<p class="mu">Demonstração em breve para este exercício. Em caso de dúvida na execução, fale com o seu treinador.</p>',[{label:'Fechar',cls:'pri'}]);return}
  const vid=I.video?demoVideo(I.video):'';
  const media=vid||(I.fotos.length?`<div class="demo">${I.fotos.map((u,k)=>`<img src="${u}" alt="${k?'Posição final':'Posição inicial'}" loading="lazy">`).join('')}</div>`:'');
  modal(t,`${media}${I.musc?`<div class="mu sm"><b>Trabalha:</b> ${esc(I.musc)}</div>`:''}${I.passos.length?`<ol class="dsteps">${I.passos.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:''}${I.evite.length?`<div class="mu sm"><b>Evite:</b></div><ul class="dsteps">${I.evite.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}${I.aprox&&!vid?'<p class="mu xs">A imagem mostra uma variação próxima deste exercício.</p>':''}${I.fonte==='fedb'&&!vid?`<p class="mu xs">${esc(creditoDe(MID()[I.id]))}</p>`:''}`,[{label:'Fechar',cls:'pri'}])};
ACT.demoSave=async d=>{const u=($('#dmUrl').value||'').trim(),t=($('#dmTxt').value||'').trim();
  if(u&&!/^https:\/\/\S+$/.test(u)){toast('O link precisa começar com https://');return}
  if(!SB||!navigator.onLine){toast('Sem conexão: tente de novo quando estiver online');return}
  if(!u&&!t){ACT.demoReset(d);return}
  const{error}=await SB.from('exercise_media').upsert({cat_id:d.c,video_url:u||null,instrucoes:t||null,updated_by:ME.id,updated_at:new Date().toISOString()});
  if(error){toast('Não salvou: '+friendlyErr(error));return}
  MEDIA[d.c]={v:u,t};try{localStorage.setItem('telm.media',JSON.stringify(MEDIA))}catch(e){}toast('Demonstração salva para todos os alunos');render()};
ACT.demoReset=d=>{if(!MEDIA[d.c]){toast('Já está usando a demonstração padrão');return}
  confirmBox('Voltar ao padrão','Remover o vídeo e as instruções personalizadas deste exercício? Os alunos voltam a ver a demonstração padrão.','Remover',async()=>{
    if(!SB||!navigator.onLine){toast('Sem conexão: tente de novo quando estiver online');return}
    const{error}=await SB.from('exercise_media').delete().eq('cat_id',d.c);if(error){toast('Não removeu: '+friendlyErr(error));return}
    delete MEDIA[d.c];try{localStorage.setItem('telm.media',JSON.stringify(MEDIA))}catch(e){}toast('Voltou à demonstração padrão');render()},true)};
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const f=ACT[b.dataset.act];if(f){ev.preventDefault();f(b.dataset,b)}});
function onWkKg(t){const A=S.active;if(!A)return;const ax=A.exercises[+t.dataset.i];if(!ax)return;const v=num(t.value);const open=ax.sets.filter(s=>isValid(s)&&!s.done);(open.length?open:ax.sets.filter(isValid)).forEach(s=>s.kg=v);save()}
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
  if(d.wk==='kg'){onWkKg(t);return}if(d.wk)return;
  if(d.wf||d.wc||d.xkg!==undefined||(d.ww&&d.ww!=='capped'&&t.tagName!=='SELECT'))onWorkoutInput(t,false);
  else if(d.wnote&&S.active){S.active.note=t.value;save()}
  else if(t.id==='pkQ'){PK.q=t.value;refreshPicker()}
  else if(d.mask==='date'){const v=maskDate(t.value);if(v!==t.value)t.value=v}});
/* plano do aluno: início preenche o fim; o fim pode ser editado (aí não é mais recalculado, a menos que seja apagado) */
document.addEventListener('input',ev=>{const t=ev.target;if(t.id==='fsEnd')t.dataset.touched=t.value.trim()?'1':'';else if(t.id==='fsStart')fsAutoEnd()});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='fsPlan'&&FSP){const pl=FSP.find(x=>x.id===t.value),pr=$('#fsPrice');if(pl&&pr)pr.value=moneyIn(pl.price);fsAutoEnd(true)}
  else if(t.id==='fsPaid'){const b=$('#fsPayBox');if(b)b.hidden=!t.checked}});
document.addEventListener('change',ev=>{const t=ev.target,d=t.dataset;
  if(d.wk==='kg')return onWkKg(t);
  if(d.wk==='rir')return ACT.setRir({i:d.i,v:t.value===''?'clear':t.value});
  if(d.wf||d.wc||d.ww||d.xkg!==undefined)return onWorkoutInput(t,true);
  if(t.id==='importFile')return onImport(t);
  if(t.id==='exSel'){S.settings.progEx=t.value;save();if($('#evo'))$('#evo').innerHTML=evoBody(t.value);else render();return}
  if(t.id==='pkGrp'){PK.grp=t.value;refreshPicker();return}
  if(d.libopt){const L=LIB();L.opts=Object.assign({},L.opts,{[d.libopt]:t.checked});psave();toast(t.checked?'Ativado: aparece nos próximos treinos':'Desativado');return}
  if(d.grd!=null&&d.grd!==''){const p=planOf(d),k=+d.grd,g=gradeOf(p);if(t.value==='+copy'){grdCopy(p,k);return}
    if(t.value==='+new'){const id=uid36('s');p.sessions.push({id,name:'Treino de '+DSEML[k],groups:'',duration:'',notes:'',cardio:'',exercises:[]});g[k]=id;gradeSet(p,g);psave();go('sessedit',{id,pid:p.id,uid:U()});return}
    // o treino escolhido já tem dia e o que estava aqui ficaria sem nenhum: os dois trocam de dia
    const old=g[k],nv=t.value||null,at=nv?g.map((x,i)=>x===nv&&i!==k?i:-1).filter(i=>i>=0):[],sw=old&&old!==nv&&at.length===1&&g.filter(x=>x===old).length===1;
    // já está em outro dia e não há troca: o dia recebe uma cópia independente
    const cp=nv&&old!==nv&&at.length&&!sw;g[k]=cp?sessCopyFor(p,sessIn(p,nv),k).id:nv;if(sw)g[at[0]]=old;gradeSet(p,g,nv?[]:[k]);psave();render();
    if(cp)toast('Cópia criada para '+DSEML[k]+': mudar uma não altera a outra');
    if(sw)toast(`Dias trocados: ${DSEML[k]} e ${DSEML[at[0]]}`);return}
  if(d.plf){const p=planOf(d);p[d.plf]=t.type==='checkbox'?t.checked:t.value;psave();return}
  if(d.phf){const p=planOf(d),ph=p.phases[+d.k],f=d.phf;let v=t.value;
    if(f==='weeks'||f==='hold'){v=Math.round(num(v)??0);if(f==='weeks'&&(v<1||v>52)){toast('Semanas: entre 1 e 52');render();return}if(v<0)v=0}
    else if(f==='step'||f==='vol'){v=num(v);if(v==null){toast('Valor inválido');render();return}}
    ph[f]=v;if(f==='mode'){if(v==='deload'){ph.step=60;ph.vol=0.5}else if(v==='inc'&&(ph.step<=0||ph.step>10))ph.step=1;else if(v==='pct'&&Math.abs(ph.step)>20)ph.step=2.5}
    if(f==='weeks'){p.weekNotes=[];fitPlans(p)}psave();if(['weeks','mode','color'].includes(f))render();return}
  if(d.pf){const s=sessIn(planOf(d),d.sid);s[d.pf]=t.value;psave();if(d.pf==='name')render();return}
  if(d.ef){const p=planOf(d),e=exIn(p,d.eid).e,f=d.ef;let v=t.value;
    if(['sets','restSec'].includes(f)){v=Math.round(num(v));if(!v||v<0){toast('Valor inválido');render();return}}
    if(f==='inc'){v=num(v);if(!v||v<=0){toast('Valor inválido');render();return}}
    if(f==='bo')v=v==='1';
    if(f==='met'){e[f]=v;psave();render();return}
    e[f]=v;if(f==='kind'){const df=defaultsFor(v);if(usesLoad(e)&&!e.plan)e.plan=Array(weeksOf(p)).fill(null);if(v==='cardio'&&!e.cardio)e.cardio=df.cardio;if(v==='wod'&&!e.wod)e.wod=df.wod;if(!e.sets)e.sets=df.sets}
    psave();if(f==='name'||f==='kind')render();return}
  if(d.ec){const e=exIn(planOf(d),d.eid).e;e.cardio=e.cardio||{};e.cardio[d.ec]=d.ec==='zone'?t.value:num(t.value);psave();return}
  if(d.ew){const e=exIn(planOf(d),d.eid).e;e.wod=e.wod||{};e.wod[d.ew]=d.ew==='cap'?num(t.value):t.value;psave();if(d.ew==='format')render();return}
  if(d.pl!=null){const e=exIn(planOf(d),d.eid).e,k=+d.pl,v=num(t.value);if(k<0)e.base=v;else e.plan[k]=v;psave();return}
  if(d.lf){const L=S.logs.find(l=>l.id===d.lid);L.exercises[+d.i].sets[+d.j][d.lf]=num(t.value);markLog(L.id);save();return}
  if(d.sf){S.settings[d.sf]=t.type==='checkbox'?t.checked:t.value;save();if(d.sf==='wake')wake();render();return}
});

/* ---------- boot ---------- */
async function boot(){
  try{ME=JSON.parse(localStorage.getItem('telm.me')||'null')}catch(e){ME=null}
  try{CUSTOM_CAT=JSON.parse(localStorage.getItem('telm.cat')||'[]')}catch(e){CUSTOM_CAT=[]}
  try{MEDIA=JSON.parse(localStorage.getItem('telm.media')||'{}')||{}}catch(e){MEDIA={}}
  sbInit();
  if(/^#avaliacao-gratuita$/.test(location.hash)){history.replaceState(null,'',location.pathname+location.search);if(!ME&&window.AV)AV.state={mode:'form'};else if(ME&&ME.role!=='master')WANT_AV=true}
  if(ME){loadUser();if(S&&S.active){restoreTimer();setTimeout(()=>toast('Treino em andamento retomado 💪'),300)}}
  setTimeout(()=>{if(!PULLED){BOOT_TO=true;render()}},8000); // internet lenta: depois de 8 s mostra o que está no aparelho
  try{render()}catch(e){console.warn('1º render',e);setTimeout(render,0)}wake();
  if(SB){
    SB.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&ME&&navigator.onLine){toast('Sessão encerrada — entre novamente');const keep=pending();ME=null;KEY=null;S=null;localStorage.removeItem('telm.me');render();if(keep)toast('Seus dados pendentes continuam guardados')}});
    try{const{data}=await SB.auth.getSession();if(ME&&!data.session&&navigator.onLine){ME=null;KEY=null;S=null;localStorage.removeItem('telm.me');render();toast('Entre novamente')}else if(ME&&data.session&&data.session.user&&data.session.user.id!==ME.id)await fixMe(data.session.user.id);else if(ME)sync()}catch(e){}
  }
}
// o boot espera todos os scripts (rotina.js, series.js e as telas definidas no fim deste arquivo) para não desenhar uma tela que ainda não existe
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>boot(),{once:true});else setTimeout(()=>boot(),0);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
/* ---------- v4: vídeos dos exercícios (links colados pelo master) ----------
   Guardados como um registro da tabela workout_templates (id 'videos-exercicios'): todos os usuários ativos leem,
   só o master grava. Não exige mudança no banco. data = {map:{<id do catálogo>: <url>}} */
const VID={map:{},loaded:false,loading:false}; /* Tel: vídeos ficam na tabela exercise_media (MEDIA) */
function loadVideos(){VID.map={};for(const k in MEDIA)if(MEDIA[k]&&MEDIA[k].v)VID.map[k]=MEDIA[k].v;VID.loaded=true}
async function saveVideos(){if(!SB||!navigator.onLine)throw new Error('Sem conexão: tente de novo quando estiver online');
  const ks=new Set([...Object.keys(VID.map),...Object.keys(MEDIA).filter(k=>MEDIA[k]&&MEDIA[k].v)]);
  for(const k of ks){const nu=VID.map[k]||'',old=(MEDIA[k]&&MEDIA[k].v)||'';if(nu===old)continue;const t=(MEDIA[k]&&MEDIA[k].t)||'';
    const r=!nu&&!t?await SB.from('exercise_media').delete().eq('cat_id',k):await SB.from('exercise_media').upsert({cat_id:k,video_url:nu||null,instrucoes:t||null,updated_by:ME.id,updated_at:new Date().toISOString()});
    if(r.error)throw new Error('Não salvou: '+friendlyErr(r.error));if(!nu&&!t)delete MEDIA[k];else MEDIA[k]={v:nu,t}}
  try{localStorage.setItem('telm.media',JSON.stringify(MEDIA))}catch(e){}}
function ytId(u){const m=String(u||'').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);return m?m[1]:null}
function vidOk(u){return/^https:\/\//i.test(String(u||''))&&(ytId(u)||/\.(mp4|webm|mov)(\?|$)/i.test(u))}
function videoOf(k){const m=k&&MEDIA[k];return m&&/^https:\/\//i.test(m.v||'')?m.v:null}
function videoHTML(u){const id=ytId(u);if(id)return`<div class="vbox"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1" title="Vídeo de demonstração" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  if(!/\.(mp4|webm|mov)(\?|$)/i.test(u))return`<p><a class="btn block" href="${esc(u)}" target="_blank" rel="noopener noreferrer">▶ Abrir vídeo do exercício</a></p>`;
  return`<div class="vbox"><video src="${esc(u)}" controls playsinline preload="metadata"></video></div>`}
VIEWS.videos=function(){if(ME.role!=='master')return hdr('Vídeos','',true)+'<div class="empty">Apenas o master edita os vídeos.</div>';
  if(!VID.loaded)loadVideos();const all=CATALOG.filter(c=>MIDIA[c.id]),n=all.filter(c=>VID.map[c.id]).length;
  const q=norm(VQ.q).split(/\s+/).filter(Boolean),list=all.filter(c=>(VQ.f==='com'?VID.map[c.id]:VQ.f==='sem'?!VID.map[c.id]:VQ.f==='semfoto'?!MIDIA[c.id].f:true)&&q.every(t=>norm(c.name+' '+c.grp).includes(t)));
  let h=hdr('Vídeos dos exercícios',`${n} de ${all.length} com vídeo`,true);
  h+=`<p class="mu sm" style="margin:0 2px 8px">Cole o link de um vídeo do YouTube (ou de um arquivo .mp4). Ele aparece para todos os usuários no detalhe do exercício.</p>
    <label class="srch"><span class="sr">Buscar exercício</span><input id="vidQ" placeholder="Buscar exercício…" value="${esc(VQ.q)}" autocomplete="off"></label>
    <div class="chips" style="margin-top:8px">${[['','Todos'],['sem','Sem vídeo'],['com','Com vídeo'],['semfoto','Sem foto']].map(([k,l])=>`<button class="chip ${VQ.f===k?'on':''}" data-act="vidF" data-f="${k}">${l}</button>`).join('')}</div>
    <div id="vidList">${vidList(list)}</div>`;
  return h};
const VQ={q:'',f:''};
function vidList(list){return list.length?`<div class="card list">${list.slice(0,150).map(c=>{const u=fotoDe(c.id,0),has=!!VID.map[c.id];return`<button class="li2" data-act="vidEdit" data-cid="${esc(c.id)}">${u?`<img class="thumb" src="${u}" alt="" loading="lazy" style="width:44px;height:44px">`:`<span class="thumb ph" style="width:44px;height:44px">${KIND_ICON[c.kind]}</span>`}<span class="t"><b>${esc(c.name)}</b><span class="${has?'ok':'mu'} sm">${has?'▶ com vídeo':'sem vídeo · tocar para adicionar'}</span></span><span class="mu">›</span></button>`}).join('')}</div>${list.length>150?`<p class="mu sm">+${list.length-150} — refine a busca</p>`:''}`:'<div class="empty">Nada encontrado.</div>'}
ACT.vidF=d=>{VQ.f=d.f;render()};
ACT.vidEdit=d=>{const c=CATALOG.find(x=>x.id===d.cid);if(!c)return;const cur=VID.map[c.id]||'';
  modal('Vídeo: '+esc(c.name),`<label class="f" style="margin-top:0"><span>Link do vídeo (YouTube ou .mp4)</span><input id="vidUrl" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/watch?v=…" value="${esc(cur)}"></label><div id="vidPrev">${cur&&vidOk(cur)?videoHTML(cur):''}</div><p class="mu xs">Dica: no YouTube, toque em Compartilhar › Copiar link e cole aqui. Prefira vídeos curtos, mostrando a execução de lado.</p>`,
    [{label:'Cancelar'}].concat(cur?[{label:'Remover',cls:'danger',keep:true,fn:busy(async()=>{const old=VID.map[c.id];delete VID.map[c.id];try{await saveVideos();$('#modal').hidden=true;toast('Vídeo removido');render()}catch(e){VID.map[c.id]=old;toast(e.message)}})}]:[]).concat([{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const u=$('#vidUrl').value.trim();if(!vidOk(u)){toast('Link inválido: use um link do YouTube ou de um arquivo .mp4 (https)');return}const old=VID.map[c.id];VID.map[c.id]=u;try{await saveVideos();$('#modal').hidden=true;toast('Vídeo salvo para todos');render()}catch(e){if(old)VID.map[c.id]=old;else delete VID.map[c.id];toast(e.message)}})}]))};
document.addEventListener('input',ev=>{const t=ev.target;if(t.id==='vidQ'){VQ.q=t.value;const all=CATALOG.filter(c=>MIDIA[c.id]);const q=norm(VQ.q).split(/\s+/).filter(Boolean);const el=$('#vidList');if(el)el.innerHTML=vidList(all.filter(c=>(VQ.f==='com'?VID.map[c.id]:VQ.f==='sem'?!VID.map[c.id]:VQ.f==='semfoto'?!MIDIA[c.id].f:true)&&q.every(x=>norm(c.name+' '+c.grp).includes(x))))}
  else if(t.id==='vidUrl'){const p=$('#vidPrev');if(p)p.innerHTML=vidOk(t.value.trim())?videoHTML(t.value.trim()):''}});
/* v4: edição do treino */

ACT.seSets=d=>{const p=planOf(d),f=exIn(p,d.eid);if(!f)return;const e=f.e;e.sets=Math.max(1,Math.min(12,(+e.sets||1)+(+d.d)));psave();render()};
document.addEventListener('change',ev=>{const t=ev.target,d=t.dataset;if(d.ef==='restSec'){try{const f=exIn(planOf(d),d.eid);if(f)f.e.rest=''}catch(e){}}},true);
/* v4: arrastar ☰ para reordenar exercícios na edição do treino */
function seMove(X,i,k){if(i===k||i<0||k<0||i>=X.length||k>=X.length)return false;
  if(X[i-1])delete X[i-1].link;delete X[i].link;const [it]=X.splice(i,1);X.splice(k,0,it);if(X[k-1])delete X[k-1].link;return true}
(function(){let D=null;
  const items=()=>[...document.querySelectorAll('#selist .eitem')];
  function auto(){if(!D)return;const y=D.y;if(y<90)scrollBy(0,-12);else if(y>innerHeight-130)scrollBy(0,12);D.raf=requestAnimationFrame(auto);place()}
  function place(){if(!D)return;const dy=D.y-D.y0+(scrollY-D.sy);D.el.style.transform=`translateY(${dy}px)`;const mid=D.r.top+D.r.height/2+dy-(scrollY-D.sy);let k=D.i;
    D.others.forEach(o=>{const c=o.r.top+o.r.height/2-(scrollY-D.sy);let t=0;if(o.i>D.i&&mid>c){t=-D.r.height;k=Math.max(k,o.i)}else if(o.i<D.i&&mid<c){t=D.r.height;k=Math.min(k,o.i)}o.el.style.transform=t?`translateY(${t}px)`:''});D.k=k}
  document.addEventListener('pointerdown',ev=>{const hnd=ev.target.closest('[data-drag]');if(!hnd)return;const el=hnd.closest('.eitem'),list=document.getElementById('selist');if(!el||!list)return;ev.preventDefault();
    const all=items(),i=all.indexOf(el);D={el,list,i,k:i,y0:ev.clientY,y:ev.clientY,sy:scrollY,r:el.getBoundingClientRect(),others:all.filter(x=>x!==el).map(x=>({el:x,i:all.indexOf(x),r:x.getBoundingClientRect()})),pid:ev.pointerId};
    try{hnd.setPointerCapture(ev.pointerId)}catch(e){}el.classList.add('dragging');list.classList.add('sorting');if(navigator.vibrate)navigator.vibrate(15);D.raf=requestAnimationFrame(auto)});
  document.addEventListener('pointermove',ev=>{if(!D||ev.pointerId!==D.pid)return;ev.preventDefault();D.y=ev.clientY},{passive:false});
  function end(ev){if(!D||(ev&&ev.pointerId!==D.pid))return;cancelAnimationFrame(D.raf);const{i,k,list}=D;D=null;
    const p=planById(list.dataset.pid),s=p&&sessIn(p,list.dataset.sid);if(s&&seMove(s.exercises,i,k)){psave();toast('Ordem atualizada')}render()}
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)})();
/* v4: ao terminar o exercício em foco, o foco volta a seguir a ordem do treino */
{const _sd=ACT.setDone,_xd=ACT.xDone;ACT.setDone=d=>{_sd(d);_wkRefocus(+d.i)};ACT.xDone=d=>{_xd(d);_wkRefocus(+d.i)}}
/* ---------- Atualização do app ----------
   Procura versão nova ao abrir, ao voltar para o app e a cada 30 min. Quando ela termina de instalar:
   app parado numa aba principal → recarrega sozinho; treino, formulário ou edição em andamento → barra com botão. */
let UPD=false;
function updIdle(){
  if(S&&S.active||!$('#modal').hidden||V.stack.length||window.AV&&AV.state)return false;
  return![...document.querySelectorAll('#app input,#app textarea')].some(i=>i===document.activeElement||(!/^(checkbox|radio|button|submit|hidden|range)$/.test(i.type)&&i.value!==i.defaultValue))}
function updNow(){saveNow();location.reload()}
function updBar(){if($('#upd'))return;const d=document.createElement('div');d.id='upd';d.setAttribute('role','status');
  d.innerHTML='<span>Nova versão disponível</span><button class="btn pri smb" id="updGo">Atualizar agora</button><button class="btn smb" id="updX" aria-label="Fechar">✕</button>';
  document.body.appendChild(d);$('#updGo').onclick=updNow;$('#updX').onclick=()=>d.remove()}
async function updReady(){if(updIdle())return updNow();
  const w=navigator.serviceWorker.controller; // espera a ativação terminar (é quando o cache antigo é apagado)
  if(w&&w.state!=='activated')await new Promise(ok=>{w.addEventListener('statechange',ok,{once:true});setTimeout(ok,5000)});
  if(await caches.has('telm-'+APP_VERSION).catch(()=>false))return; // esta tela já abriu na versão nova
  UPD=true;updBar()}
if('serviceWorker'in navigator&&location.protocol!=='file:'){
  let had=!!navigator.serviceWorker.controller,reg=null,last=Date.now();
  const check=min=>{if(!reg||!navigator.onLine||Date.now()-last<min)return;last=Date.now();reg.update().catch(()=>{})};
  navigator.serviceWorker.register('sw.js').then(r=>{reg=r}).catch(e=>console.warn('SW',e));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had){had=true;return}updReady()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(UPD&&updIdle())updNow();else check(60e3)});
  setInterval(()=>{if(!document.hidden)check(0)},30*60e3)}

/* ===================== ALIMENTAÇÃO (coach: gerar, revisar, publicar) =====================
   Recomendação geral com base em metas (não é prescrição dietética individual). O plano fica em lib.diet do aluno:
   lib.diet = { draft: <plano em edição>, pub: <última versão publicada>, pubAt }. Cálculos em js/dieta.js; alimentos em js/taco.js. */
const DIET_TAGS=[['lactose','Sem lactose'],['gluten','Sem glúten'],['ovo','Sem ovo'],['peixe','Sem peixe'],['carne','Sem carne vermelha'],['frango','Sem frango']];
const DGF={};let DGT=null;
function dietOk(){return typeof gerarDieta==='function'&&typeof TACO!=='undefined'}
function dietOf(lib){return lib&&lib.diet||null}
// dados do aluno para o cálculo: questionário + última avaliação física
function dietInputs(c){const a=anamOf(c.lib),k=anamBasics(c,a),Q=anamQ(c),A=Q&&Q.answers||{};
  const ev=(a.evals||[]).slice().sort((x,y)=>(y.date||'').localeCompare(x.date||'')),E=ev[0],R=E?evalCalc(E,k):null;
  const sexo=k.sex||A.sex||'',birth=k.birth||A.birth||'',idade=birth?ageAt(birth):null,altura=(E&&+E.height)||k.height||+A.height||null,peso=(E&&+E.weight)||+A.weight||null;
  // alergias e restrições escritas pelo aluno: a leitura fica em js/dieta.js (lerRestricoes)
  const alergias=[A.allergies,A.diet_restr].filter(Boolean).join('; '),tags=({vegano:['carne','frango','peixe','ovo','lactose'],vegetariano:['carne','frango','peixe'],sem_carne_vermelha:['carne']})[A.diet_type]||[];
  return{sexo,idade,altura,peso,bf:R&&R.bf?r1(R.bf.v):null,fator:+A.activity||1.375,objetivo:({emagrecimento:'emagrecer',hipertrofia:'ganhar'})[A.goal]||'manter',tags:[...new Set(tags.concat(lerRestricoes([],'',alergias).tags))],alergias,aversoes:A.food_avoid||A.food_dislikes||'',preferencias:A.food_likes||'',nref:+A.meals||null,horarios:lerHorarios(A.meal_times),fonte:{q:!!Q,av:!!E,restr:[A.allergies,A.diet_restr,A.diet_type&&A.diet_type!=='tudo'?dietTypeTxt(A.diet_type):''].filter(Boolean).join(' · '),info:dietInfo(A)}}}
function dietTypeTxt(v){return({tudo:'Come de tudo',sem_carne_vermelha:'Sem carne vermelha',vegetariano:'Vegetariano(a)',vegano:'Vegano(a)',outra:'Outra restrição (ver observações)'})[v]||v}
function dietInfo(A){const L=(k,v)=>{const q=window.AV&&AV.QS.find(x=>x.k===k);if(v==null||v==='')return null;const o=q&&q.opts&&q.opts.find(x=>String(x[0])===String(v));return[q?q.l.replace(/ \(opcional\)/,'').replace(/\?$/,''):k,o?o[1]:String(v)]};
  return[['meal_times',A.meal_times],['hunger',A.hunger],['prep',A.prep],['cook_time',A.cook_time],['budget',A.budget],['difficulty',A.difficulty],['work_type',A.work_type]].map(([k,v])=>L(k,v)).filter(Boolean)}
// restrições do plano; plano antigo (antes da 2.44.0) não guardava as alergias: usa as do questionário
function dRestr(c,D){const R=D.restricoes||{};if(R.alergias!==undefined)return R;const I=dietInputs(c);return{tags:[...new Set((R.tags||[]).concat(I.tags))],aversoes:R.aversoes||'',alergias:I.alergias}}
function dRestrL(c,D){const R=dRestr(c,D);return lerRestricoes(R.tags,R.aversoes,R.alergias)}
function alNomes(ks){return ks.map(k=>`<span>${esc(ALIM[k].n)}</span>`).join(', ')}
// o que um texto de restrição bloqueia (mostrado abaixo do campo, no formulário)
function dBloqTxt(txt,tipo){const L=(tipo==='alergia'?lerRestricoes([],'',txt):lerRestricoes([],txt)).itens,ks=[...new Set(L.flatMap(x=>x.ks))],nao=L.filter(x=>tipo==='alergia'?!x.ks.length:!x.conhecido);
  return(ks.length?`<div class="mu xs" style="margin-top:6px"><span>Não entram no cardápio:</span> ${alNomes(ks)}</div>`:'')+(nao.length?`<div class="xs" style="margin-top:6px;color:var(--warn)"><span>${tipo==='alergia'?'Sem alimento correspondente no app:':'O app não reconheceu:'}</span> <span data-notr>${esc(nao.map(x=>x.t).join(', '))}</span></div>`:'')}
function dRefLim(n){if(n<REF_MIN)return'<span>O app usa no mínimo 3 para a conta do dia fechar.</span>';if(REF_MAX<n)return'<span>O app usa no máximo 6.</span>';return''}
// total do dia: menor e maior soma, conforme as opções que o aluno escolher
function diaTotal(D){const M=D.metas,f=faixaDoDia(D),lim={kcal:.05,p:.1,c:.2,g:.2},ok=m=>f[m][0]>=M[m]*(1-lim[m])-1&&f[m][1]<=M[m]*(1+lim[m])+1,N=v=>v.toLocaleString('pt-BR'),faixa=m=>f[m][0]===f[m][1]?N(f[m][0]):`${N(f[m][0])} a ${N(f[m][1])}`;
  return{ok:['kcal','p','c','g'].every(ok),faixa,linhas:[['kcal','Calorias',''],['p','Proteína',' g'],['c','Carboidrato',' g'],['g','Gordura',' g']].map(([m,l,u])=>`<div class="row" style="gap:10px;margin-top:6px"><span class="sm sp">${l}</span><span class="sm"${ok(m)?'':' style="color:var(--warn);font-weight:700"'}><span>${faixa(m)}${u}</span></span><span class="mu xs" style="width:86px;text-align:right">meta ${N(M[m])}${u}</span></div>`).join('')}}
function dietDiaCard(c,D,uid){const T=diaTotal(D),tudo=T.ok,n=dietInputs(c).nref;
  return`<div class="card" style="border-left:4px solid var(--${tudo?'ok':'warn'})"><div class="row"><div class="av-eyb sp" style="margin:0">Total do dia</div><span class="sm" style="color:var(--${tudo?'ok':'warn'});font-weight:700">${tudo?'dentro da meta':'fora da meta'}</span></div>
    ${T.linhas}
    <div class="mu xs" style="margin-top:8px">Vai do menor ao maior total, conforme as opções que o aluno escolher.</div>
    ${D.v>=3?(tudo?'':`<button class="btn block" data-act="dFechar" data-uid="${uid||''}" style="margin-top:10px">Ajustar almoço e jantar para fechar o dia</button>`):`<div class="sm" style="margin-top:8px">Este plano usa o cálculo antigo: pode repetir alimentos e tem ${D.refeicoes.length} refeições${n?` (o aluno respondeu ${n})`:''}.</div><button class="btn block" data-act="dEditMetas" data-uid="${uid||''}" style="margin-top:8px">Gerar com o cálculo novo</button>`}</div>`}
// texto da avaliação de uma opção: "dentro da meta" ou o que mais foge
function dAvalTxt(o,mt){const a=avaliaOpcao(o,mt);return a.ok?'<span>dentro da meta</span>':`<span>${a.n}</span> <span>${Math.abs(a.d)} ${a.m==='kcal'?'kcal':'g'} ${a.d>0?'acima':'abaixo'}</span>`}
// quadro "Confira com o aluno": conflitos, alergias e pedidos que o app não tem
function dietAvisosCard(c,D){const R=dRestr(c,D),A=dietaAvisos(R,D.preferencias),C=dietaConflitos(D,dRestrL(c,D)),L=[];const li=x=>`<div class="sm" style="margin-top:6px">${x}</div>`,tx=l=>`<span data-notr>${esc(l.join(', '))}</span>`;
  if(C.length)L.push(li(`<b style="color:var(--bad)">Está no cardápio e o aluno não pode ou não come:</b> ${C.map(x=>`<span>${esc(ALIM[x.k].n)}</span> (${x.refs.map(r=>`<span>${esc(r)}</span>`).join(', ')})`).join('; ')}. <span>Troque o alimento ou gere de novo.</span>`));
  A.alergias.forEach(x=>L.push(li(`<b>Alergia ou intolerância:</b> <span data-notr>${esc(x.t)}</span>. ${x.ks.length?`<span>Não entram no cardápio:</span> ${alNomes(x.ks)}.`:'<span>Nenhum alimento do app corresponde. Confira os ingredientes com o aluno.</span>'}`)));
  if(A.naoEntendi.length)L.push(li(`<b>Não gosta, e o app não reconheceu:</b> ${tx(A.naoEntendi)}.`));
  if(A.semAlim.length)L.push(li(`<b>Pediu, e o app não tem na lista:</b> ${tx(A.semAlim)}.`));
  if(A.parecidos.length)L.push(li(`<b>Usado o mais parecido:</b> ${A.parecidos.map(x=>`<span data-notr>${esc(x.t)}</span> → <span>${esc(ALIM[x.k].n)}</span>`).join('; ')}.`));
  return L.length?`<div class="card" style="border-left:4px solid var(--${C.length?'bad':'warn'})"><div class="av-eyb" style="margin:0">Confira com o aluno</div>${L.join('')}</div>`:''}
function dietForm(uid,c){if(!DGF[uid||'me']){const I=dietInputs(c),d=dietOf(c.lib),D=d&&d.draft;DGF[uid||'me']=Object.assign(I,D?{objetivo:D.objetivo,ajuste:D.metas.ajuste,macros:Object.assign({},D.metas.macros),tags:dRestr(c,D).tags.slice(),aversoes:D.restricoes.aversoes,alergias:dRestr(c,D).alergias,preferencias:D.preferencias||'',refeicoes:D.v>=3?D.refeicoes.map(r=>({k:r.k,n:r.n,h:r.h,pct:r.pct,opc:(DIETA_REFEICOES.find(x=>x.k===r.k)||{}).opc||1})):refeicoesPara(I.nref,I.horarios)}:{ajuste:null,macros:Object.assign({},DIETA_MACROS_PADRAO),refeicoes:refeicoesPara(I.nref,I.horarios)})}return DGF[uid||'me']}
function dietSave(c){if(c.self){commit();return}clearTimeout(DGT);DGT=setTimeout(()=>anamSave(c),900)}
function barra(v,m,cor){const p=m?Math.min(100,Math.round(v/m*100)):0;return`<div style="height:6px;border-radius:3px;background:var(--s3);overflow:hidden"><i style="display:block;height:100%;width:${p}%;background:${cor}"></i></div>`}

VIEWS.dieta=function({uid}){const c=anamCtx(uid);let h=hdr('Plano alimentar',c?esc(c.name):'',true);
  if(!c)return h+'<div class="empty">Abra pela ficha do aluno.</div>';if(!dietOk())return h+'<div class="card">Módulo de alimentação não carregou. Atualize o app.</div>';
  const d=dietOf(c.lib),D=d&&d.draft,F=dietForm(uid,c);
  if(!D||F.editando){const tmb=dietaTMB(F),met=tmb?dietaMetas({tmb:tmb.v,fator:F.fator,objetivo:F.objetivo,ajuste:F.ajuste,macros:F.macros}):null,soma=(+F.macros.c||0)+(+F.macros.p||0)+(+F.macros.g||0),spct=F.refeicoes.reduce((s,r)=>s+(+r.pct||0),0);
    h+=`<div class="card"><div class="av-eyb">Gasto de energia</div>${tmb?`<div class="avt av3">${avTile('Basal',tmb.v.toLocaleString('pt-BR'),'kcal')}${avTile('× atividade',fz(F.fator),'')}${avTile('Gasto diário',met.gasto.toLocaleString('pt-BR'),'kcal')}</div><div class="mu xs" style="margin-top:8px">Fórmula ${tmb.metodo}${F.bf!=null?` (% de gordura ${fz(F.bf)}% da última avaliação física)`:''}.</div>`:'<p class="sm" style="color:var(--warn)">Faltam dados para calcular o gasto: sexo, idade, peso e altura (questionário ou avaliação física).</p>'}
      <div class="grid2" style="margin-top:10px"><label class="f" style="margin-top:0"><span>Peso (kg)</span><input data-dgf="peso" inputmode="decimal" value="${F.peso??''}"></label><label class="f" style="margin-top:0"><span>Altura (cm)</span><input data-dgf="altura" inputmode="numeric" value="${F.altura??''}"></label><label class="f"><span>Idade</span><input data-dgf="idade" inputmode="numeric" value="${F.idade??''}"></label><label class="f"><span>Sexo</span>${sel('',[['','—'],['M','Masculino'],['F','Feminino']],F.sexo,'data-dgf="sexo"')}</label></div>
      <label class="f"><span>Nível de atividade</span>${sel('',[['1.2','Sedentário (1,2)'],['1.375','Leve (1,375)'],['1.55','Moderado (1,55)'],['1.725','Intenso (1,725)'],['1.9','Muito intenso (1,9)']],String(F.fator),'data-dgf="fator"')}</label>
      <div class="mu xs" style="margin-top:6px">${F.fonte.q?'Dados do questionário':'Sem questionário respondido'}${F.fonte.av?' e da última avaliação física':''}.</div></div>
    <h3>Objetivo</h3><div class="seg">${Object.entries(DIETA_OBJ).map(([k,o])=>`<button class="${F.objetivo===k&&F.ajuste==null?'on':''}" data-act="dObj" data-k="${k}" data-uid="${uid||''}">${o.n.replace(' / recompor','')}</button>`).join('')}</div>
    <div class="card" style="margin-top:8px"><div class="row"><span class="sp sm">Ajuste nas calorias (%)</span><input data-dgf="ajuste" inputmode="numeric" style="width:80px;text-align:right" value="${F.ajuste??DIETA_OBJ[F.objetivo].aj}"></div>${met?`<div class="row" style="margin-top:8px"><span class="sp">Meta diária</span><b style="font-size:22px">${met.kcal.toLocaleString('pt-BR')} kcal</b></div>`:''}</div>
    <h3>Macros</h3><div class="card"><div class="grid3">${[['c','Carboidrato'],['p','Proteína'],['g','Gordura']].map(([k,l])=>`<label class="f" style="margin-top:0"><span>${l} %</span><input data-dgm="${k}" inputmode="numeric" value="${F.macros[k]}"></label>`).join('')}</div>
      ${met?`<div class="mu sm" style="margin-top:8px">${met.c} g carboidrato · ${met.p} g proteína (${F.peso?fz(r1(met.p/F.peso)):'—'} g/kg) · ${met.g} g gordura</div>`:''}${soma!==100?`<div class="sm" style="color:var(--bad);margin-top:6px">A soma está em ${soma}%. Precisa dar 100%.</div>`:''}</div>
    <h3>Refeições</h3><div class="seg">${[3,4,5,6].map(n=>`<button class="${F.refeicoes.filter(r=>+r.pct>0).length===n?'on':''}" data-act="dNref" data-n="${n}" data-uid="${uid||''}">${n}</button>`).join('')}</div>
    <div class="mu xs" style="margin:6px 2px 8px">${F.nref?`<span>O aluno respondeu ${F.nref} ${F.nref===1?'refeição':'refeições'} por dia.</span> ${dRefLim(F.nref)}`:'<span>O aluno não informou quantas refeições faz.</span>'}</div>
    <div class="card" style="padding:4px 14px">${F.refeicoes.map((r,i)=>`<div class="row" style="padding:8px 0;border-top:${i?'1px solid var(--s3)':'none'};gap:8px"><span class="sp sm"><b>${esc(r.n)}</b></span><input data-dgr="${i}" data-f="h" style="width:76px" value="${esc(r.h)}" aria-label="Horário"><input data-dgr="${i}" data-f="pct" inputmode="numeric" style="width:56px;text-align:right" value="${r.pct}" aria-label="Porcentagem do dia"><span class="mu xs">%</span></div>`).join('')}</div>${spct!==100?`<div class="sm" style="color:var(--bad);margin:6px 2px">As refeições somam ${spct}%. Precisa dar 100% (use 0% para tirar uma refeição).</div>`:'<div class="mu xs" style="margin:6px 2px">% das calorias do dia. Os lanches levam menos proteína, e o almoço e o jantar levam mais.</div>'}
    <h3>Preferências e restrições</h3><div class="card"><label class="f" style="margin-top:0"><span>Alimentos que prefere ou não abre mão <span class="mu">(entram primeiro no cardápio)</span></span><input data-dgf="preferencias" maxlength="400" value="${esc(F.preferencias||'')}" placeholder="Ex.: cuscuz, macaxeira, ovo, frango"></label><div class="row wrap" style="gap:6px;margin-top:12px">${DIET_TAGS.map(([k,l])=>`<button class="chip ${F.tags.includes(k)?'on':''}" data-act="dTag" data-k="${k}" data-uid="${uid||''}">${l}</button>`).join('')}</div>
      <label class="f"><span>Alergias e intolerâncias</span><input data-dgf="alergias" maxlength="800" value="${esc(F.alergias||'')}" placeholder="Ex.: amendoim, lactose"></label>${dBloqTxt(F.alergias,'alergia')}
      <label class="f"><span>Alimentos que não come</span><input data-dgf="aversoes" maxlength="300" value="${esc(F.aversoes||'')}" placeholder="Ex.: fígado, beterraba"></label>${dBloqTxt(F.aversoes,'aversao')}${F.fonte.restr?`<div class="mu xs" style="margin-top:6px">Questionário: ${esc(F.fonte.restr)}</div>`:''}</div>
    ${F.fonte.info&&F.fonte.info.length?`<h3>Do questionário</h3><div class="card" style="padding:4px 14px">${F.fonte.info.map(([l,v],i)=>`<div style="padding:8px 0;border-top:${i?'1px solid var(--s3)':'none'}"><div class="mu xs">${esc(l)}</div><div class="sm">${esc(v)}</div></div>`).join('')}</div>`:''}
    <button class="btn pri block big" data-act="dGerar" data-uid="${uid||''}" style="margin-top:12px" ${!tmb||soma!==100||spct!==100?'disabled':''}>${D?'Gerar de novo com estas metas':'Gerar cardápio · 3 opções'}</button>${D?`<button class="btn block" data-act="dCancelEdit" data-uid="${uid||''}" style="margin-top:8px">Cancelar</button>`:''}`;
    return h}
  const M=D.metas,ini=!!d.inicial,mud=ini||!d.pub||d.pubAt<(D.editado||D.criado),rq=!c.self&&ANM[uid]&&ANM[uid].dreq;
  if(rq&&!(S.reqDone&&S.reqDone[rq.id]))h+=`<div class="card" style="border-left:4px solid var(--warn)"><div class="sm">🍽 <b>${esc(firstName(c.name))} pediu alteração</b> em ${new Date(rq.at).toLocaleDateString(LOC())}${rq.msg?`:<div style="margin-top:4px">"${esc(rq.msg)}"</div>`:'.'}</div><button class="btn smb" data-act="reqDone" data-id="${rq.id}" style="margin-top:8px">Pedido atendido</button></div>`;
  h+=`<div class="card"><div class="row"><div class="sp"><div class="av-eyb" style="margin:0">${esc(DIETA_OBJ[D.objetivo]?DIETA_OBJ[D.objetivo].n:'')} · meta diária</div><b style="font-size:24px">${M.kcal.toLocaleString('pt-BR')} kcal</b></div><button class="btn smb" data-act="dEditMetas" data-uid="${uid||''}">Alterar metas</button></div>
    <div class="avt av3" style="margin-top:8px">${avTile(`Carboidrato ${M.macros.c}%`,M.c+' g','')}${avTile(`Proteína ${M.macros.p}%`,M.p+' g',D.base.peso?fz(r1(M.p/D.base.peso))+' g/kg':'')}${avTile(`Gordura ${M.macros.g}%`,M.g+' g','')}</div>
    <div class="mu xs" style="margin-top:8px">Basal ${D.base.tmb} kcal (${D.base.metodo}) × ${fz(D.base.fator)} = ${M.gasto.toLocaleString('pt-BR')} kcal · ajuste ${M.ajuste>0?'+':''}${M.ajuste}% · água ${fz(D.agua)} L/dia</div></div>`;
  h+=`<div class="card" style="border-left:4px solid var(--${mud?'warn':'ok'})"><div class="sm">${ini?'🍽 <b>Cardápio inicial automático:</b> o aluno já vê a versão gerada a partir do questionário, como recomendação geral. Abra com ele na conversa, ajuste ao dia a dia dele e publique.':!d.pub?'📝 <b>Rascunho:</b> o aluno ainda não vê este plano.':mud?`📝 <b>Mudanças não publicadas.</b> O aluno vê a versão de ${new Date(d.pubAt).toLocaleDateString(LOC())}.`:`✓ <b>Publicado</b> em ${new Date(d.pubAt).toLocaleDateString(LOC())}. O aluno vê esta versão.`}</div></div>`;
  h+=dietDiaCard(c,D,uid);
  h+=dietAvisosCard(c,D);
  h+=`<h3>Refeições</h3><div class="card" style="padding:4px 14px">${D.refeicoes.map((r,i)=>{const w=r.opcoes.filter(o=>!avaliaOpcao(o,r.meta).ok).length;return`<div class="li tap" data-act="go" data-v="dietaref" data-uid="${uid||''}" data-k="${r.k}" style="${i?'':'border-top:none'}"><div class="t"><b>${esc(r.n)} <span class="mu sm">· ${esc(r.h)}</span></b><span class="mu sm">${r.meta.kcal} kcal · ${r.opcoes.length} opç${r.opcoes.length===1?'ão':'ões'}${w?` · <span style="color:var(--warn)">${w} fora da meta</span>`:''}</span><span class="xs mu">${r.opcoes.map(o=>esc(o.nome)).join(' · ')}</span></div><span class="mu">›</span></div>`}).join('')}</div>`;
  h+=`<button class="btn pri block big" data-act="dPublicar" data-uid="${uid||''}" style="margin-top:12px" ${mud?'':'disabled'}>${ini?'Publicar plano revisado':d.pub?'Publicar mudanças para o aluno':'Publicar para o aluno'}</button>
    <p class="mu xs" style="margin:8px 2px">Recomendação geral com base nas metas de calorias e macros; não substitui o acompanhamento de um nutricionista. Valores: ${esc(DIETA_FONTE)}.</p>
    ${d.pub?`<button class="btn ghost block" data-act="dDespublicar" data-uid="${uid||''}" style="color:var(--bad)">Tirar o plano do aluno</button>`:''}`;
  return h};

let DREF={k:null,o:0};
VIEWS.dietaref=function({uid,k}){const c=anamCtx(uid),d=c&&dietOf(c.lib),D=d&&d.draft;if(!D)return hdr('Revisar cardápio','',true)+'<div class="empty">Sem plano.</div>';
  const r=D.refeicoes.find(x=>x.k===k)||D.refeicoes[0];if(DREF.k!==r.k)DREF={k:r.k,o:0};const o=r.opcoes[Math.min(DREF.o,r.opcoes.length-1)];
  let h=hdr('Revisar cardápio',`${esc(r.n)} · meta ${r.meta.kcal} kcal`,true);
  h+=`<div class="row wrap" style="gap:6px;margin-bottom:8px">${D.refeicoes.map(x=>`<button class="chip ${x.k===r.k?'on':''}" data-act="dRefGo" data-uid="${uid||''}" data-k="${x.k}">${esc(x.n.replace(' da manhã',' manhã').replace(' da tarde',' tarde'))}</button>`).join('')}</div>`;
  if(r.opcoes.length>1)h+=`<div class="seg" style="margin-bottom:8px">${r.opcoes.map((x,i)=>`<button class="${i===DREF.o?'on':''}" data-act="dOpc" data-i="${i}">Opção ${i+1}</button>`).join('')}</div>`;
  if(!o)return h+'<div class="card">Nenhuma opção. Toque em "Gerar de novo".</div>'+`<button class="btn block" data-act="dRefRegen" data-uid="${uid||''}" data-k="${r.k}">Gerar de novo</button>`;
  h+=`<div class="card"><label class="f" style="margin-top:0"><span>Nome da opção</span><input data-dgo="nome" data-uid="${uid||''}" data-k="${r.k}" maxlength="60" value="${esc(o.nome)}"></label>${nomeFaltas(o.nome,o.itens).length?`<div class="xs" style="margin-top:6px;color:var(--warn)">O nome cita alimento que não está nesta opção.</div><button class="btn smb" data-act="dNome" data-uid="${uid||''}" data-k="${r.k}" style="margin-top:6px"><span>Usar o nome dos itens:</span> <span data-notr>${esc(nomeDeItens(o.itens))}</span></button>`:''}</div>`;
  const PRF=lerPreferencias(D.preferencias),RST=dRestrL(c,D);
  h+=`<div class="card" style="padding:4px 14px">${o.itens.map((it,i)=>{const a=ALIM[it.k]||{n:it.k};return`<div class="row" style="padding:8px 0;border-top:${i?'1px solid var(--s3)':'none'};gap:8px"><span class="sp sm" style="min-width:0">${esc(a.n)}${alimPreferido(it.k,PRF)?' <span title="O aluno prefere" style="color:var(--ac)">★</span>':''}<div class="mu xs">${esc(medidaTxt(it))}</div>${ALIM[it.k]&&!alimPermitido(it.k,RST)?'<div class="xs" style="color:var(--bad)">⚠ restrição do aluno</div>':''}</span>${a.livre?'<span class="mu xs">à vontade</span>':`<input data-dgi="${i}" data-uid="${uid||''}" data-k="${r.k}" inputmode="numeric" style="width:66px;text-align:right" value="${it.gramas}" aria-label="Gramas de ${esc(a.n)}"><span class="mu xs">g</span>`}<button class="btn smb" data-act="dSwap" data-uid="${uid||''}" data-k="${r.k}" data-i="${i}" aria-label="Trocar ${esc(a.n)}">⇄</button><button class="btn smb ghost" data-act="dDel" data-uid="${uid||''}" data-k="${r.k}" data-i="${i}" aria-label="Tirar ${esc(a.n)}">✕</button></div>`}).join('')}
    <button class="btn block ghost" data-act="dAdd" data-uid="${uid||''}" data-k="${r.k}" style="margin:6px 0 8px;border:1px dashed var(--s3)">+ Adicionar alimento</button>${PRF.length?'<div class="mu xs" style="margin-bottom:8px">★ alimento que o aluno prefere</div>':''}</div>`;
  const T=o.total,mt=r.meta,ok=avaliaOpcao(o,mt).ok;
  h+=`<div class="card"><div class="row" style="margin-bottom:8px"><b class="sp">Opção ${DREF.o+1} vs meta</b><span class="sm" style="color:var(--${ok?'ok':'warn'});font-weight:700">${dAvalTxt(o,mt)}</span></div>
    ${[['Calorias',T.kcal,mt.kcal,'','var(--ac)'],['Carboidrato',T.c,mt.c,' g','var(--ac)'],['Proteína',T.p,mt.p,' g','var(--ok)'],['Gordura',T.g,mt.g,' g','var(--warn)']].map(([l,v,m,u,cor])=>`<div class="row" style="gap:10px;margin-top:6px"><span class="sm" style="width:92px">${l}</span><div class="sp">${barra(v,m,cor)}</div><span class="sm" style="width:84px;text-align:right">${v} / ${m}${u}</span></div>`).join('')}
    <button class="btn block" data-act="dAjustar" data-uid="${uid||''}" data-k="${r.k}" style="margin-top:10px">Ajustar quantidades para a meta</button></div>`;
  if(r.subs&&r.subs.some(s=>s.por.length))h+=`<h3>Substituições mostradas ao aluno</h3><div class="card sm">${r.subs.filter(s=>s.por.length).map(s=>`<div style="padding:4px 0">${esc(subsTxt(s))}</div>`).join('')}</div>`;
  h+=`<div class="grid2" style="margin-top:12px"><button class="btn" data-act="dRefRegen" data-uid="${uid||''}" data-k="${r.k}">Gerar esta refeição de novo</button><button class="btn pri" data-act="back">Pronto</button></div>`;
  return h};

function dCtx(d){const c=anamCtx(d.uid||null),dd=c&&dietOf(c.lib);return{c,D:dd&&dd.draft,dd}}
function dRef(D,k){return D.refeicoes.find(x=>x.k===k)}
function dTouch(c,D){D.editado=Date.now();dietSave(c)}
function dRecalcSubs(r,D,c){r.subs=subsDaRefeicao(D,r,dRestrL(c,D),lerPreferencias(D.preferencias))}
Object.assign(ACT,{
  dObj:d=>{const F=DGF[d.uid||'me'];F.objetivo=d.k;F.ajuste=null;render()},
  dTag:d=>{const F=DGF[d.uid||'me'];F.tags=F.tags.includes(d.k)?F.tags.filter(x=>x!==d.k):F.tags.concat(d.k);render()},
  dEditMetas:d=>{const c=anamCtx(d.uid||null);delete DGF[d.uid||'me'];dietForm(d.uid||null,c).editando=true;render()},
  dCancelEdit:d=>{delete DGF[d.uid||'me'];render()},
  dGerar:d=>{const c=anamCtx(d.uid||null),F=DGF[d.uid||'me'];const P=gerarDieta({sexo:F.sexo,peso:+F.peso,altura:+F.altura,idade:+F.idade,bf:F.bf,fator:+F.fator,objetivo:F.objetivo,ajuste:F.ajuste,macros:{c:+F.macros.c,p:+F.macros.p,g:+F.macros.g},refeicoes:F.refeicoes.map(r=>({k:r.k,n:r.n,h:r.h,pct:+r.pct,opc:r.opc||(DIETA_REFEICOES.find(x=>x.k===r.k)||{}).opc||1})),restricoes:{tags:F.tags,aversoes:F.aversoes,alergias:F.alergias||''},preferencias:F.preferencias||''});
    if(P.erro){toast(P.erro);return}const old=dietOf(c.lib);c.lib.diet={draft:P,pub:old&&old.pub||null,pubAt:old&&old.pubAt||0,inicial:!!(old&&old.inicial&&old.pub)};delete DGF[d.uid||'me'];dietSave(c);render();toast('Cardápio gerado: revise e publique')},
  dPublicar:d=>{const{c,D,dd}=dCtx(d);if(!D)return;confirmBox(dd.pub?'Publicar mudanças':'Publicar plano alimentar',`O aluno passa a ver este plano na tela Alimentação. Ele pode só consultar e pedir alterações.`,'Publicar',()=>{const P=clone(D);P.status='publicado';dd.pub=P;dd.pubAt=Date.now();D.status='publicado';dd.inicial=false;dietSave(c);render();toast('Plano publicado para o aluno')})},
  dDespublicar:d=>{const{c,dd}=dCtx(d);confirmBox('Tirar o plano do aluno','O aluno deixa de ver o plano alimentar. O rascunho continua aqui.','Tirar do aluno',()=>{dd.pub=null;dd.pubAt=0;dd.inicial=false;dietSave(c);render()},true)},
  dRefGo:d=>{DREF={k:d.k,o:0};const t=topV();if(t&&t.view==='dietaref'){t.params.k=d.k}render()},
  dOpc:d=>{DREF.o=+d.i;render()},
  dAjustar:d=>{const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o],au=nomeAutomatico(o);ajustarOpcao(o,r.meta);renomear(o,au);if(DREF.o===0)dRecalcSubs(r,D,c);dTouch(c,D);render();toast(avaliaOpcao(o,r.meta).ok?'Quantidades ajustadas':'Ajustado o possível. Para chegar mais perto, troque um alimento')},
  dDel:d=>{const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o],au=nomeAutomatico(o);o.itens.splice(+d.i,1);renomear(o,au);recalcOpcao(o,r.meta);if(DREF.o===0)dRecalcSubs(r,D,c);dTouch(c,D);render()},
  dSwap:d=>{const{D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o],it=o.itens[+d.i],g=ALIM[it.k].g;dPick(d,`Trocar ${ALIM[it.k].n}`,Object.keys(ALIM).filter(k=>ALIM[k].g===g&&k!==it.k),true)},
  dAdd:d=>dPick(d,'Adicionar alimento',Object.keys(ALIM),false),
  dPickGo:d=>{const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o],a=ALIM[d.a],g0=a.passo==='un'?a.un[1]:(a.un?a.un[1]:100),au=nomeAutomatico(o);
    if(d.swap==='1'){const it=o.itens[+d.i],eq=substituicoes(it.k,it.gramas,null,99,null).find(s=>s.k===d.a);o.itens[+d.i]={k:d.a,papel:it.papel,gramas:eq?eq.gramas:g0,un:eq?eq.un:(a.passo==='un'?1:null)}}
    else o.itens.push({k:d.a,papel:a.livre?'fixo':(a.g==='C'||a.g==='P'||a.g==='G'?a.g:'fixo'),gramas:g0,un:a.passo==='un'?1:null});
    renomear(o,au);recalcOpcao(o,r.meta);if(DREF.o===0)dRecalcSubs(r,D,c);dTouch(c,D);$('#modal').hidden=true;render()},
  dNome:d=>{const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o];o.nome=nomeDeItens(o.itens);dTouch(c,D);render()},
  dNref:d=>{const F=DGF[d.uid||'me'];F.refeicoes=refeicoesPara(+d.n,F.horarios);render()},
  dFechar:d=>{const{c,D}=dCtx(d);fecharPlano(D,dRestrL(c,D),lerPreferencias(D.preferencias));dTouch(c,D);render();toast('Almoço e jantar ajustados')},
  dRefRegen:d=>{const{c,D}=dCtx(d);D.seed=(D.seed||0)+1;const r=dRef(D,d.k),opc=(DIETA_REFEICOES.find(x=>x.k===d.k)||{}).opc||1;
    if(!r||!regerarRefeicao(D,d.k,dRestrL(c,D),lerPreferencias(D.preferencias),D.seed,opc)){toast('Não foi possível gerar');return}
    DREF.o=0;dTouch(c,D);render();toast('Refeição gerada de novo')}
});
function dPick(d,titulo,keys,swap){const{c,D}=dCtx(d),RST=dRestrL(c,D),grupos={C:'Carboidratos',P:'Proteínas',G:'Gorduras',L:'Leguminosas',F:'Frutas',V:'Vegetais'};
  modal(titulo,`<div style="max-height:56vh;overflow:auto">${Object.entries(grupos).map(([g,l])=>{const ks=keys.filter(k=>ALIM[k].g===g);return ks.length?`<div class="mu xs" style="margin:10px 0 4px">${l}</div>${ks.map(k=>`<button class="li tap" style="width:100%;background:none;border:none;color:inherit;font:inherit;text-align:left" data-act="dPickGo" data-uid="${d.uid||''}" data-k="${d.k}" data-i="${d.i||''}" data-a="${k}" data-swap="${swap?1:0}"><div class="t"><b class="sm">${esc(ALIM[k].n)}</b>${alimPermitido(k,RST)?'':'<span class="xs" style="color:var(--bad)">⚠ restrição do aluno</span>'}<span class="mu xs">${(v=>`${v.kcal} kcal · C ${fz(v.c)} · P ${fz(v.p)} · G ${fz(v.g)} por 100 g`)(alimVal(k))}</span></div></button>`).join('')}`:''}).join('')}</div>`,[{label:'Cancelar'}])}
document.addEventListener('input',ev=>{const t=ev.target,d=t.dataset;
  if(d.dgf||d.dgm||d.dgr!=null&&d.dgr!==''){const F=DGF[(topV()&&topV().params.uid)||'me'];if(!F)return;
    if(d.dgf){const v=t.value;F[d.dgf]=['peso','altura','idade','ajuste'].includes(d.dgf)?(v===''?null:+String(v).replace(',','.')):d.dgf==='fator'?+v:v}
    else if(d.dgm)F.macros[d.dgm]=+t.value||0;else{const r=F.refeicoes[+d.dgr];if(d.f==='pct')r.pct=+t.value||0;else r.h=t.value}
    clearTimeout(DGF._t);DGF._t=setTimeout(()=>{const a=document.activeElement,id=a&&(a.dataset.dgf||a.dataset.dgm||('r'+a.dataset.dgr+a.dataset.f)),pos=a&&a.selectionStart;render();const b=[...document.querySelectorAll('[data-dgf],[data-dgm],[data-dgr]')].find(x=>(x.dataset.dgf||x.dataset.dgm||('r'+x.dataset.dgr+x.dataset.f))===id);if(b){b.focus();try{b.setSelectionRange(pos,pos)}catch(e){}}},700);return}
  if(d.dgi!=null&&d.dgi!==''){const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o],it=o.itens[+d.dgi],v=+t.value;if(!(v>=0))return;it.gramas=v;it.un=ALIM[it.k].passo==='un'?Math.max(1,Math.round(v/ALIM[it.k].un[1])):null;recalcOpcao(o,r.meta);if(DREF.o===0)dRecalcSubs(r,D,c);dTouch(c,D);clearTimeout(DGF._t2);DGF._t2=setTimeout(render,900);return}
  if(d.dgo==='nome'){const{c,D}=dCtx(d),r=dRef(D,d.k),o=r.opcoes[DREF.o];o.nome=t.value.slice(0,60);dTouch(c,D)}});
document.addEventListener('change',ev=>{const t=ev.target,d=t.dataset;if(d.dgf==='sexo'||d.dgf==='fator'){const F=DGF[(topV()&&topV().params.uid)||'me'];if(F){F[d.dgf]=d.dgf==='fator'?+t.value:t.value;render()}}});

/* ===================== ALIMENTAÇÃO (aluno: ver e pedir alteração) =====================
   O aluno vê só a versão publicada (lib.diet.pub): o cardápio inicial automático ou o plano revisado pelo coach. Pedido de alteração fica no estado do aluno (S.dreq)
   e aparece para o coach no Acompanhamento e na tela Plano alimentar. */
function myDiet(){const d=S.lib&&S.lib.diet;return d&&d.pub||null}
/* cardápio inicial: assim que o aluno responde o questionário, o app gera um cardápio de recomendação geral
   e já mostra para ele. Depois o coach abre o plano na conversa com o aluno, ajusta e publica a versão revisada.
   Só roda depois da 1ª sincronização (para não sobrescrever um plano que o coach já tenha salvo na nuvem). */
function dietAuto(){if(DAUTO||!PULLED||!ME||ME.role==='master'||!S||!S.lib||S.lib.diet||S._sync.progDirty||!dietOk()||!window.AV||!AV.mine)return;
  const c=anamCtx(null),Q=anamQ(c);if(!Q)return;DAUTO=1;
  try{const I=dietInputs(c);const P=gerarDieta({sexo:I.sexo,peso:I.peso,altura:I.altura,idade:I.idade,bf:I.bf,fator:I.fator,objetivo:I.objetivo,refeicoes:refeicoesPara(I.nref,I.horarios),restricoes:{tags:I.tags,aversoes:I.aversoes,alergias:I.alergias},preferencias:I.preferencias});
    if(!P||P.erro)return;P.status='inicial';const pub=clone(P);S.lib.diet={draft:P,pub,pubAt:Date.now(),inicial:true};commit()}catch(e){console.warn('cardápio inicial',e)}}
function hMin(h){const m=/^(\d{1,2})(?::|h)?(\d{2})?/.exec(String(h||''));return m?(+m[1])*60+(+m[2]||0):null}
function hTxt(h){const v=hMin(h);if(v==null)return esc(h||'');const H=Math.floor(v/60),M=v%60;return H+'h'+(M?String(M).padStart(2,'0'):'')}
function nextMeal(P){const n=new Date(),now=n.getHours()*60+n.getMinutes();let best=null;P.refeicoes.forEach(r=>{const v=hMin(r.h);if(v!=null&&v+30>=now&&(!best||v<hMin(best.h)))best=r});return best}
function itemTxt(it){const a=ALIM[it.k]||{n:it.k};return{n:a.n,m:medidaTxt(it)}}
function optResumo(o){return o.itens.map(it=>{const a=ALIM[it.k]||{n:it.k};return a.livre?a.n.toLowerCase():`${a.n.toLowerCase()} ${it.gramas} g`}).join(' · ')}
function subsTxt(s){return[s].concat(s.por).map(x=>`${(ALIM[x.k]||{n:x.k}).n} ${x.gramas} g (${Math.round(itemVal(x.k,x.gramas).kcal)} kcal)`).join(' ↔ ')}
// aluno: alergia que o app não conseguiu conferir no cardápio inicial, ou alimento com restrição num plano antigo
function dietAlergiaCard(P,ini){const c=anamCtx(null),R=dRestr(c,P),L=lerRestricoes(R.tags,'',R.alergias),C=dietaConflitos(P,L),N=ini?L.itens.filter(x=>x.tipo==='alergia'&&!x.ks.length):[];if(!C.length&&!N.length)return'';
  return`<div class="card" style="border-left:4px solid var(--${C.length?'bad':'warn'})">${C.length?`<div class="sm"><b>Atenção à sua alergia ou restrição.</b> <span>Antes de comer, fale com seu coach sobre:</span> ${C.map(x=>`<span>${esc(ALIM[x.k].n)}</span>`).join(', ')}.</div>`:''}${N.length?`<div class="sm"${C.length?' style="margin-top:6px"':''}><b>Você informou alergia ou intolerância a:</b> <span data-notr>${esc(N.map(x=>x.t).join(', '))}</span>. <span>O cardápio inicial não confere esse item sozinho. Veja os ingredientes e fale com seu coach.</span></div>`:''}</div>`}
function dietWa(msg){const n=coachWa();return n?waURL(n,`Olá! Aqui é ${firstName(ME.name||'')}. Gostaria de uma alteração no meu plano alimentar.${msg?'\n'+msg:''}`):''}
function dietBanner(){dietAuto();const P=myDiet();if(!P)return'';const r=nextMeal(P);
  return`<div class="card tap" data-act="tab" data-t="alim" style="display:flex;gap:12px;align-items:center"><div style="font-size:26px">${r?DIET_IC[r.k]||'🍽':'🍽'}</div><div class="sp"><div class="av-eyb" style="margin:0">Alimentação</div><b>${r?`${esc(r.n)} · ${hTxt(r.h)}`:'Seu plano alimentar'}</b><div class="mu sm">${r?`${r.meta.kcal} kcal${r.opcoes.length>1?' · '+r.opcoes.length+' opções':''}`:`${P.metas.kcal.toLocaleString('pt-BR')} kcal por dia`}</div></div><span class="mu">›</span></div>`}
function dreqCard(){return S.dreq&&!S.dreq.done?`<div class="card" style="border-left:4px solid var(--warn)"><div class="sm">📝 <b>Pedido de alteração enviado</b> em ${new Date(S.dreq.at).toLocaleDateString(LOC())}.${S.dreq.msg?`<div class="mu xs" style="margin-top:4px">"${esc(S.dreq.msg)}"</div>`:''}</div><button class="lnk" data-act="dreqCancel" style="margin-top:6px">Cancelar pedido</button></div>`:''}
VIEWS.alim=function(){if(ME&&ME.role==='master'&&!topV())return dietMaster();dietAuto();const P=myDiet(),d=S.lib.diet,ini=!!(d&&d.inicial);let h=hdr('Alimentação',P?`${ini?'Cardápio inicial':'Plano revisado'} · ${esc((DIETA_OBJ[P.objetivo]||{n:''}).n.toLowerCase())} · desde ${new Date(d.pubAt).toLocaleDateString(LOC())}`:'Seu plano alimentar',!!topV(),topV()?'':syncBadge());
  if(!P)return h+`<div class="card hero"><h2>Seu plano alimentar aparece aqui</h2><p class="mu sm">Assim que você responder o questionário, o app monta um cardápio inicial com meta de calorias, refeições e opções de cardápio. Depois você e seu coach ajustam juntos.</p>${S.dreq&&!S.dreq.done?'':'<button class="btn pri block" data-act="dreqNew">📝 Pedir um plano alimentar ao coach</button>'}</div>`+dreqCard();
  const M=P.metas,nx=nextMeal(P);
  if(ini)h+=`<div class="card" style="border-left:4px solid var(--ac)"><div class="sm">🍽 <b>Cardápio inicial</b><div class="mu" style="margin-top:4px">Montado automaticamente a partir do seu questionário, como recomendação geral, para você conhecer como a dieta vai funcionar. Na conversa com seu coach, vocês ajustam ao seu dia a dia.</div></div></div>`;
  h+=dietAlergiaCard(P,ini);
  h+=`<div class="card"><div class="av-eyb">Meta de hoje</div><b style="font-size:30px">${M.kcal.toLocaleString('pt-BR')} kcal</b>
    <div class="avt av3" style="margin-top:8px">${avTile('Carboidrato',M.c+' g','')}${avTile('Proteína',M.p+' g','')}${avTile('Gordura',M.g+' g','')}</div>
    <div class="mu sm" style="margin-top:8px">💧 Água: ${fz(P.agua)} L por dia</div></div>`;
  if(P.v>=3){const T=diaTotal(P);h+=`<div class="card"><div class="av-eyb" style="margin:0">Suas refeições somam</div>${T.linhas}<div class="mu xs" style="margin-top:8px"><span>Do menor ao maior total, conforme as opções que você escolher.</span>${T.ok?' <span>Qualquer combinação fica perto da meta.</span>':''}</div></div>`}
  h+=`<div class="card" style="padding:4px 14px">${P.refeicoes.map((r,i)=>`<div class="li tap" data-act="go" data-v="alimref" data-k="${r.k}" style="${i?'':'border-top:none'}"><span style="font-size:22px;width:30px">${DIET_IC[r.k]||'🍽'}</span><div class="t"><b>${esc(r.n)} <span class="mu sm">· ${nx&&nx.k===r.k?'<span style="color:var(--ac)">próxima</span>':hTxt(r.h)}</span></b><span class="mu sm">${r.opcoes.length>1?r.opcoes.length+' opções':esc(r.opcoes[0]?r.opcoes[0].nome:'')} · ${r.meta.kcal} kcal</span></div><span class="mu">›</span></div>`).join('')}</div>`;
  h+=`<div class="grid2" style="margin-top:12px"><button class="btn" data-act="go" data-v="alimsubs">Substituições</button><button class="btn" data-act="dietPdf">Baixar PDF</button></div>
    ${S.dreq&&!S.dreq.done?'':`<button class="btn pri block" data-act="dreqNew" style="margin-top:8px">📝 Pedir alteração ao seu coach</button>`}${dreqCard()}
    <p class="mu xs" style="margin:10px 2px">Recomendação geral com base nas suas metas de calorias e macros. Não substitui o acompanhamento de um nutricionista. Valores: ${esc(DIETA_FONTE)}.</p>`;
  return h};
let AOPEN=0,AOPK=null;
VIEWS.alimref=function({k}){const P=myDiet();if(AOPK!==k){AOPK=k;AOPEN=0}if(!P)return hdr('Refeição','',true)+'<div class="empty">Sem plano publicado.</div>';const r=P.refeicoes.find(x=>x.k===k)||P.refeicoes[0],m=r.meta;
  let h=hdr(r.n,`${hTxt(r.h)} · ${m.kcal} kcal · C ${m.c} g · P ${m.p} g · G ${m.g} g`,true);
  if(r.opcoes.length>1)h+=`<p class="mu sm" style="margin:0 2px 8px">${r.opcoes.length} opções com calorias parecidas. Escolha uma.</p>`;
  h+=r.opcoes.map((o,i)=>{const open=r.opcoes.length===1||i===AOPEN;return`<div class="card${open?'':' tap'}" ${open?'':`data-act="aOpen" data-i="${i}"`}><div class="row"><b class="sp">${r.opcoes.length>1?`Opção ${i+1} · `:''}${esc(o.nome)}</b>${open?'':'<span class="mu">›</span>'}</div>
    ${open?o.itens.map(it=>{const t=itemTxt(it);return`<div style="padding:8px 0;border-top:1px solid var(--s3)"><div class="sm">${esc(t.n)}</div><div class="mu xs">${esc(t.m)}</div></div>`}).join('')+`<div class="mu xs" style="margin-top:6px">${o.total.kcal} kcal · C ${o.total.c} g · P ${o.total.p} g · G ${o.total.g} g</div>`:`<div class="mu xs" style="margin-top:4px">${esc(optResumo(o))}</div>`}</div>`}).join('');
  if(r.subs&&r.subs.some(s=>s.por.length))h+=`<h3>Pode trocar por</h3><div class="card sm">${r.subs.filter(s=>s.por.length).map(s=>`<div style="padding:4px 0">${esc(subsTxt(s))}</div>`).join('')}</div>`;
  h+=`<div class="grid2" style="margin-top:12px"><button class="btn" data-act="back">Voltar</button><button class="btn pri" data-act="dreqNew" data-k="${r.k}" ${S.dreq&&!S.dreq.done?'disabled':''}>📝 Pedir alteração</button></div>`;
  return h};
VIEWS.alimsubs=function(){const P=myDiet();let h=hdr('Substituições','Trocas com calorias parecidas',true);if(!P)return h+'<div class="empty">Sem plano publicado.</div>';
  return h+P.refeicoes.filter(r=>r.subs&&r.subs.some(s=>s.por.length)).map(r=>`<h3>${DIET_IC[r.k]||''} ${esc(r.n)}</h3><div class="card sm">${r.subs.filter(s=>s.por.length).map(s=>`<div style="padding:4px 0">${esc(subsTxt(s))}</div>`).join('')}</div>`).join('')}
function dietPrintHtml(P,nome){const M=P.metas;
  return`<h1>Plano alimentar${nome?' · '+esc(nome):''}</h1><p>${S.lib.diet.inicial?'Cardápio inicial (recomendação geral, a ajustar com o coach)':'Plano revisado com o coach'} · ${esc((DIETA_OBJ[P.objetivo]||{n:''}).n)} · ${new Date(S.lib.diet.pubAt).toLocaleDateString(LOC())}</p>
  <p><b>Meta diária: ${M.kcal} kcal</b> · Carboidrato ${M.c} g · Proteína ${M.p} g · Gordura ${M.g} g · Água ${fz(P.agua)} L</p>${P.v>=3?`<p>Suas refeições somam ${diaTotal(P).faixa('kcal')} kcal e ${diaTotal(P).faixa('p')} g de proteína, conforme as opções escolhidas.</p>`:''}
  ${P.refeicoes.map(r=>`<h2>${esc(r.n)} · ${hTxt(r.h)} · ${r.meta.kcal} kcal</h2>${r.opcoes.map((o,i)=>`<h3>${r.opcoes.length>1?`Opção ${i+1} · `:''}${esc(o.nome)}</h3><ul>${o.itens.map(it=>{const t=itemTxt(it);return`<li>${esc(t.n)} — ${esc(t.m)}</li>`}).join('')}</ul>`).join('')}${r.subs&&r.subs.some(s=>s.por.length)?`<p class="subs">Pode trocar: ${r.subs.filter(s=>s.por.length).map(s=>esc(subsTxt(s))).join('; ')}</p>`:''}`).join('')}
  <p class="disc">Recomendação geral com base nas metas de calorias e macros; não substitui o acompanhamento de um nutricionista. Valores: ${esc(DIETA_FONTE)}.</p>`}
Object.assign(ACT,{
  aOpen:d=>{AOPEN=+d.i;render()},
  dietPdf:()=>{const P=myDiet();if(!P)return;let el=document.getElementById('printArea');if(!el){el=document.createElement('div');el.id='printArea';document.body.appendChild(el)}
    el.innerHTML=dietPrintHtml(P,ME&&ME.name);document.body.classList.add('printing');const fim=()=>{document.body.classList.remove('printing');el.innerHTML=''};
    toast('Escolha "Salvar como PDF" na janela de impressão');setTimeout(()=>{try{window.print()}catch(e){}setTimeout(fim,800)},300)},
  dreqNew:d=>{if(!MYBILL)loadMyBill();const r=d.k&&myDiet()?myDiet().refeicoes.find(x=>x.k===d.k):null;
    modal(myDiet()?'Pedir alteração ao coach':'Pedir plano alimentar',`<p class="sm" style="margin-top:0">O pedido aparece para o seu coach no app${coachWa()?' e abre uma conversa com ele no WhatsApp':''}.</p><label class="f"><span>O que você gostaria de mudar?</span><textarea id="dreqMsg" rows="3" maxlength="300" placeholder="Ex.: não gosto de tilápia, prefiro jantar mais cedo"></textarea></label>`,
      [{label:'Cancelar'},{label:'Enviar pedido',cls:'pri',fn:()=>{let msg=($('#dreqMsg')&&$('#dreqMsg').value||'').trim().slice(0,300);if(r)msg=(r.n+': '+msg).slice(0,300);S.dreq={id:uid36('d'),at:Date.now(),msg};save();render();toast('Pedido enviado ao coach');const u=dietWa(msg);if(u)window.open(u,'_blank','noopener')}}])},
  preqNew:()=>{try{if(AV.loadLgpd)AV.loadLgpd()}catch(e){}const C=(window.AV&&AV.CFG)||{};
    const who=C.DPO?`Encarregado de dados: ${esc(C.DPO)}${C.CONTACT?' ('+esc(C.CONTACT)+')':''}.`:C.CONTACT?`Contato do encarregado: ${esc(C.CONTACT)}.`:'';
    if(S.preq)return modal('Pedido de exclusão',`<p style="margin-top:0">Pedido enviado em ${new Date(S.preq.at).toLocaleDateString(LOC())}.${S.preq.msg?`<br><span class="mu sm">"${esc(S.preq.msg)}"</span>`:''}</p><p class="mu sm">O coach, responsável pelos dados, vai tratar o pedido. ${who}</p>`,[{label:'Cancelar pedido',fn:()=>{S.preq=null;save();render();toast('Pedido cancelado')}},{label:'Fechar',cls:'pri'}]);
    modal('Pedir exclusão dos meus dados',`<p class="sm" style="margin-top:0">Pela LGPD, você pode pedir a exclusão das suas avaliações, fotos e dados pessoais. O pedido vai para o coach, responsável pelos dados, que faz a exclusão. ${who}</p><label class="f"><span>Observação (opcional)</span><textarea id="preqMsg" rows="3" maxlength="300" placeholder="Ex.: quero excluir só as fotos"></textarea></label>`,[{label:'Cancelar'},{label:'Enviar pedido',cls:'pri',fn:()=>{const msg=(($('#preqMsg')||{}).value||'').trim().slice(0,300);S.preq={id:uid36('x'),at:Date.now(),msg};save();render();toast('Pedido enviado ao coach ✔')}}])},
  dreqCancel:()=>confirmBox('Cancelar pedido','Cancelar o pedido de alteração no plano alimentar?','Cancelar pedido',()=>{S.dreq=null;save();render()},true)
});

/* aba Alimentação do master: planos alimentares dos alunos */
let DLIST=null;
async function loadDList(){if(!navigator.onLine){DLIST={err:'Sem internet'};render();return}DLIST={loading:true};
  try{if(!USERS||!USERS.list)await loadUsers();const{data,error}=await SB.from('user_docs').select('user_id,diet:program->diet,dreq:state->dreq');if(error)throw error;
    const m={};(data||[]).forEach(x=>m[x.user_id]=x);DLIST={at:Date.now(),rows:((USERS&&USERS.list)||[]).filter(u=>u.role!=='master'&&uStatus(u)!=='encerrado').map(u=>{const x=m[u.id]||{},d=x.diet||null,D=d&&d.draft,rq=x.dreq&&x.dreq.id&&!(S.reqDone&&S.reqDone[x.dreq.id])?x.dreq:null;
      const st=!D?'sem':d.inicial&&d.pub?'ini':!d.pub?'rasc':d.pubAt<(D.editado||D.criado)?'mud':'pub';return{u,st,rq,kcal:D&&D.metas&&D.metas.kcal,pubAt:d&&d.pubAt}})}}
  catch(e){DLIST={err:friendlyErr(e)}}const tv=topV();if(V.tab==='alim'&&!V.stack.length||tv&&(tv.view==='dietmaster'||tv.view==='user'))render()}
const DST={sem:['Sem plano','var(--mu,#888)'],ini:['Cardápio inicial · revisar com o aluno','var(--ac)'],rasc:['Rascunho','var(--warn)'],mud:['Mudanças não publicadas','var(--warn)'],pub:['Publicado','var(--ok)']};
let DLQ='';
function dietMaster(bk){let h=hdr('Alimentação','Planos alimentares dos alunos',!!bk,'<button class="btn smb" data-act="dlReload">↻</button>');
  if(!DLIST){loadDList();return h+'<div class="empty">Carregando…</div>'}if(DLIST.loading)return h+'<div class="empty">Carregando…</div>';if(DLIST.err)return h+`<div class="card" style="color:var(--bad)">${esc(DLIST.err)}</div>`;
  const R=DLIST.rows.filter(r=>r.u.active!==false),rq=R.filter(r=>r.rq),cnt=k=>R.filter(r=>r.st===k).length;
  h+=`<div class="stat"><div><b>${cnt('pub')}</b><span>publicados</span></div><div><b>${cnt('ini')+cnt('rasc')+cnt('mud')}</b><span>em revisão</span></div><div><b>${cnt('sem')}</b><span>sem plano</span></div></div>`;
  if(rq.length)h+=`<h3>Pedidos de alteração (${rq.length})</h3><div class="card" style="padding:4px 14px">${rq.map(r=>`<div class="li tap" data-act="dietOpenUser" data-id="${r.u.id}"><span style="font-size:20px">🍽</span><div class="t"><b>${esc(r.u.name)}</b><span class="mu sm">${new Date(r.rq.at).toLocaleDateString(LOC())}${r.rq.msg?' · '+esc(r.rq.msg):''}</span></div><span class="mu">›</span></div>`).join('')}</div>`;
  const ord={ini:0,rasc:1,mud:2,sem:3,pub:4},q=normTxt(DLQ),L=R.filter(r=>!q||normTxt(r.u.name).includes(q)).sort((a,b)=>ord[a.st]-ord[b.st]||a.u.name.localeCompare(b.u.name));
  h+=`<h3>Alunos</h3><label class="srch" style="margin-bottom:8px"><span class="sr">Buscar aluno</span><input data-dlq="1" placeholder="Buscar aluno" value="${esc(DLQ)}"></label><div class="card" style="padding:4px 14px">${L.map(r=>`<div class="li tap" data-act="dietOpenUser" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b><span class="sm" style="color:${DST[r.st][1]}">${DST[r.st][0]}${r.kcal?` <span class="mu">· ${r.kcal.toLocaleString('pt-BR')} kcal</span>`:''}</span></div><span class="mu">›</span></div>`).join('')||'<div class="mu sm" style="padding:10px 0">Nenhum aluno.</div>'}</div>`;
  if(myDiet())h+=`<button class="btn block" data-act="go" data-v="alim" style="margin-top:10px">Ver o meu plano alimentar</button>`;
  return h}
VIEWS.dietmaster=function(){return dietMaster(true)};
Object.assign(ACT,{dlReload:()=>{DLIST=null;render()}});
document.addEventListener('input',ev=>{if(ev.target.dataset.dlq){DLQ=ev.target.value;clearTimeout(DLIST&&DLIST._t);const pos=ev.target.selectionStart;setTimeout(()=>{render();const b=document.querySelector('[data-dlq]');if(b){b.focus();try{b.setSelectionRange(pos,pos)}catch(e){}}},400)}});

/* ===== modo treinador: Painel (tela inicial do master) ===== */
function painelRow(n,t,sub,act,attrs,tone){return`<div class="li tap" data-act="${act}" ${attrs}><span class="pcnt ${tone}">${n}</span><div class="t"><b>${esc(t)}</b><span class="mu sm">${esc(sub)}</span></div><span class="mu">›</span></div>`}
VIEWS.avfila=function(){let h=hdr('Avaliações','Para analisar e pedidos dos alunos',true);
  if(!ACOMP||(!ACOMP.loading&&!ACOMP.rows&&!ACOMP.err)){loadAcomp();return h+'<div class="empty">Carregando…</div>'}if(ACOMP.loading)return h+'<div class="empty">Carregando…</div>';if(ACOMP.err)return h+`<div class="card">${esc(ACOMP.err)}</div>`;
  const AQ=ACOMP.avq||[],dt=t=>t?new Date(t).toLocaleDateString(LOC()):'';
  const sec=(t,L,sub)=>L.length?`<h3>${t}</h3><div class="card" style="padding:4px 14px">${L.map(x=>`<div class="li tap" data-act="avOpenDet" data-id="${x.id}" data-uid="${x.user_id}"><div class="t"><b>${esc(x.u.name)}</b><span class="mu sm">${esc(sub(x))}</span></div><span class="mu">›</span></div>`).join('')}</div>`:'';
  h+=sec('Para analisar',AQ.filter(x=>x.status==='enviada'),x=>'Enviada em '+dt(x.sent_at||x.created_at))+sec('Fotos novas',AQ.filter(x=>x.photos_new&&x.status!=='rascunho'),x=>'Fotos salvas em '+dt(x.photos_at))+sec('Pedidos de alteração',AQ.filter(x=>x.req_open),x=>dt(x.req_at)+': "'+String(x.req_msg||'').slice(0,80)+'"');
  return h+(AQ.length?'':'<div class="empty">Nada pendente por aqui 👏</div>')};
/* os três números do Painel: o mesmo grupo serve para a contagem e para a lista "quem são" */
function painelSet(k){const R=((ACOMP&&ACOMP.rows)||[]).filter(r=>r.st==='ativo'&&r.u.active);
  return k==='atraso'?R.filter(r=>r.finLate):k==='hoje'?R.filter(r=>r.idle===0):R}
VIEWS.painelst=function({k}){const TT={ativos:'Alunos ativos',atraso:'Alunos em atraso',hoje:'Treinaram hoje'};let h=hdr(TT[k]||TT.ativos,'Toque no aluno para abrir a ficha',true);
  if(!ACOMP||(!ACOMP.rows&&!ACOMP.loading&&!ACOMP.err)){loadAcomp();return h+'<div class="empty">Carregando…</div>'}
  if(ACOMP.loading)return h+'<div class="empty">Carregando…</div>';
  if(ACOMP.err)return h+`<div class="card" style="color:var(--bad)">${esc(ACOMP.err)}</div>`;
  const L=painelSet(k).slice().sort((a,b)=>String(a.u.name).localeCompare(String(b.u.name))),
    ult=r=>r.idle==null?'Ainda não registrou treino':r.idle<=0?'Treinou hoje':r.idle===1?'Último treino ontem':`Último treino há ${r.idle} dias`,
    sub=r=>k==='atraso'?'Mensalidade vencida':k==='hoje'&&r.today&&r.today.length?[...new Set(r.today.map(x=>x.name).filter(Boolean))].join(' · ')||ult(r):ult(r);
  return h+(L.length?`<div class="card" style="padding:4px 14px">${L.map(r=>`<div class="li tap" data-act="${k==='atraso'?'finOpenUser':'go'}" data-v="user" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b><span class="mu sm">${esc(sub(r))}</span></div><span class="mu">›</span></div>`).join('')}</div>`:`<div class="empty">${k==='atraso'?'Nenhum aluno em atraso 👏':k==='hoje'?'Ninguém treinou hoje ainda.':'Nenhum aluno ativo.'}</div>`)};
VIEWS.painel=function(){
  const dt=(t=>t.charAt(0).toUpperCase()+t.slice(1))(new Date().toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'}));
  let h=hdr(ME&&ME.name?'Olá, '+ME.name.split(' ')[0]:'Painel',esc(dt),false,`<div class="row" style="gap:6px">${syncBadge()}<button class="ib" data-act="painelReload" aria-label="Atualizar">↻</button><button class="ib" data-act="go" data-v="ajuda" aria-label="Ajuda">?</button></div>`);
  if(!FIN&&!window._finL&&navigator.onLine){window._finL=1;Promise.resolve(loadFin()).finally(()=>{window._finL=0})}
  if(!ACOMP||(!ACOMP.loading&&!ACOMP.rows&&!ACOMP.err)){loadAcomp();return h+'<div class="empty">Carregando…</div>'}
  if(ACOMP.loading)return h+'<div class="empty">Carregando…</div>';
  if(ACOMP.err)return h+`<div class="card" style="color:var(--bad)">${esc(ACOMP.err)}</div>`;
  const T=todayISO(),all=ACOMP.rows.filter(r=>r.u.active!==false),R=all.filter(r=>r.st==='ativo'&&r.u.active),has=(r,k)=>r.alerts.some(a=>a[0]===k);
  const late=R.filter(r=>r.finLate),idle=R.filter(r=>has(r,'idle')).sort((a,b)=>(b.idle==null?1e9:b.idle)-(a.idle==null?1e9:a.idle));
  const reqN=all.filter(r=>has(r,'req')).length,dreqN=all.filter(r=>has(r,'dreq')).length,othN=R.filter(r=>has(r,'plan')||has(r,'eval')||has(r,'pain')).length;
  let soon=0,ahead=7;if(FIN&&FIN.inv){ahead=Math.max((FIN.st&&FIN.st.alert_days_before)||3,7);soon=new Set(FIN.inv.filter(i=>i.status==='aberta'&&dDiff(T,i.due_date)>=0&&dDiff(T,i.due_date)<=ahead).map(i=>i.user_id)).size}
  h+=`<div class="stat">${[['ativos','alunos ativos'],['atraso','em atraso'],['hoje','treinaram hoje']].map(([k,l])=>`<button data-act="go" data-v="painelst" data-k="${k}"><b>${painelSet(k).length}</b><span>${l}</span><i aria-hidden="true">›</i></button>`).join('')}</div>`;
  const rows=[];
  {const pc=ACOMP.rows.filter(r=>r.u.info&&r.u.info.plan_choice_id&&r.st!=='encerrado');if(pc.length)rows.push(pc.length===1?painelRow(1,'Aluno escolheu um plano',`${firstName(pc[0].u.name)}: ${pc[0].u.info.plan_choice_name||'plano'} · confirmar o Pix`,'finOpenUser',`data-id="${pc[0].u.id}"`,'ac'):painelRow(pc.length,'Alunos escolheram um plano',pc.slice(0,3).map(r=>firstName(r.u.name)).join(', ')+(pc.length>3?` e mais ${pc.length-3}`:''),'go','data-v="planreq"','ac'))}
  if(late.length)rows.push(painelRow(late.length,late.length===1?'Aluno com mensalidade vencida':'Alunos com mensalidade vencida',soon?`${soon} ${soon===1?'vence':'vencem'} nos próximos ${ahead} dias`:'Dar baixa ou cobrar','tab','data-t="financeiro"','bad'));
  else if(soon)rows.push(painelRow(soon,soon===1?'Mensalidade a vencer':'Mensalidades a vencer',`Nos próximos ${ahead} dias`,'tab','data-t="financeiro"','warn'));
  {const fe=R.filter(r=>r.subLeft!=null&&r.subLeft<=7);if(fe.length){const gone=fe.filter(r=>r.subLeft<0).length;rows.push(painelRow(fe.length,fe.length===1?'Plano chegando ao fim':'Planos chegando ao fim',gone?`${gone} já ${gone===1?'terminou':'terminaram'} · renovar ou encerrar`:'Nos próximos 7 dias · renovar ou encerrar','go','data-v="planosfim"','warn'))}}
  {const re=R.filter(r=>r.p&&r.p.rot&&r.p.end&&dDiff(T,r.p.end)<=7);if(re.length){const gone=re.filter(r=>dDiff(T,r.p.end)<0).length;rows.push(painelRow(re.length,re.length===1?'Rotina de treino chegando ao fim':'Rotinas de treino chegando ao fim',gone?`${gone} já ${gone===1?'venceu':'venceram'} · montar a próxima`:'Nos próximos 7 dias · montar a próxima','go','data-v="rotfim"','warn'))}}
  {const AQ=ACOMP.avq||[],env=AQ.filter(x=>x.status==='enviada'),nov=AQ.filter(x=>x.photos_new&&x.status!=='rascunho'),rq=AQ.filter(x=>x.req_open),preqN=all.filter(r=>has(r,'preq')).length;
    const nm=L=>L.slice(0,3).map(x=>firstName(x.u.name)).join(', ')+(L.length>3?` e mais ${L.length-3}`:'');
    const one=(L,t,sub)=>rows.push(L.length===1?painelRow(1,t,sub,'avOpenDet',`data-id="${L[0].id}" data-uid="${L[0].user_id}"`,'ac'):painelRow(L.length,t,sub,'go','data-v="avfila"','ac'));
    if(env.length)one(env,env.length===1?'Avaliação para analisar':'Avaliações para analisar',nm(env));
    if(nov.length)one(nov,'Fotos novas em avaliação enviada',nm(nov));
    if(rq.length)one(rq,rq.length===1?'Pedido de alteração na avaliação':'Pedidos de alteração na avaliação',rq.length===1?`${firstName(rq[0].u.name)}: "${String(rq[0].req_msg||'').slice(0,50)}"`:nm(rq));
    if(preqN)rows.push(painelRow(preqN,'Pedidos de exclusão de dados (LGPD)','Ver no acompanhamento','go','data-v="acomp"','warn'))}
  if(reqN)rows.push(painelRow(reqN,'Pedidos de plano de treino','Aguardando você montar','tab','data-t="treinos"','ac'));
  if(dreqN)rows.push(painelRow(dreqN,'Pedidos de alteração na dieta','Abrir os planos alimentares','go','data-v="dietmaster"','ac'));
  if(othN)rows.push(painelRow(othN,'Plano no fim, avaliação ou dor','Ver o acompanhamento completo','go','data-v="acomp"','warn'));
  h+=`<h3>Precisa de atenção</h3>`+(rows.length?`<div class="card" style="padding:4px 14px">${rows.join('')}</div>`:'<div class="mu sm" style="margin:0 2px">Tudo em dia por aqui 👏</div>');
  const L=idle.slice(0,5);
  h+=`<h3>Sem treinar há ${AC_IDLE} dias ou mais${idle.length>L.length?` <span class="mu sm">· ${idle.length} no total</span>`:''}</h3>`+(L.length?`<div class="card" style="padding:4px 14px">${L.map(r=>{const a=r.alerts.find(x=>x[0]==='idle'),ph=r.u.info&&r.u.info.phone;return`<div class="li"><div class="t tap" data-act="go" data-v="user" data-id="${r.u.id}"><b>${esc(r.u.name)}</b><span class="mu sm">${esc(a[1])}</span></div>${ph?`<button class="btn smb" data-act="openWa" data-u="${esc(waURL(ph,`Olá, ${firstName(r.u.name)}! Tudo bem? Passando para saber como estão os treinos 💪`))}" aria-label="Chamar ${esc(firstName(r.u.name))} no WhatsApp">💬 Chamar</button>`:''}</div>`}).join('')}</div>`:'<div class="mu sm" style="margin:0 2px">Ninguém parado 👏</div>');
  h+=`<button class="btn block" data-act="go" data-v="acomp" style="margin-top:12px">👀 Acompanhamento completo</button>`;
  return h};

/* aba Treinos do master: painel com o treino de todos os alunos (espelha a aba Alimentação) */
let TLQ='';
function wkBars(wk,per){const mx=Math.max(per||0,...wk,1);return`<span class="wkb" title="Treinos por semana (4 semanas)">${wk.slice().reverse().map(n=>`<i style="height:${Math.max(3,Math.round(n/mx*18))}px;${n?'':'opacity:.35'}"></i>`).join('')}</span>`}
function treinosMaster(){let h=hdr('Treinos','Planos de treino dos alunos',false,'<button class="btn smb" data-act="acReload">↻</button>');
  if(!ACOMP||(!ACOMP.loading&&!ACOMP.rows&&!ACOMP.err)){loadAcomp().then(()=>{if(V.tab==='treinos'&&!V.stack.length)render()});return h+'<div class="empty">Carregando…</div>'}
  if(ACOMP.loading)return h+'<div class="empty">Carregando…</div>';if(ACOMP.err)return h+`<div class="card" style="color:var(--bad)">${esc(ACOMP.err)}</div>`;
  const R=ACOMP.rows.filter(r=>r.u.active!==false&&r.st!=='inativo'),ativos=R.filter(r=>r.st==='ativo');
  const tw=ativos.reduce((s,r)=>s+r.w7,0),fr=ativos.filter(r=>r.freq!=null).map(r=>Math.min(r.freq,100)),avgF=fr.length?Math.round(fr.reduce((a,b)=>a+b,0)/fr.length):null;
  h+=`<div class="stat"><div><b>${ativos.filter(r=>r.p).length}</b><span>com plano</span></div><div><b>${tw}</b><span>treinos em 7 dias</span></div><div><b>${avgF!=null?avgF+'%':'—'}</b><span>frequência 4 sem.</span></div></div>`;
  const rq=R.map(r=>({r,a:r.alerts.find(a=>a[0]==='req')})).filter(x=>x.a);
  if(rq.length)h+=`<h3>Pedidos de plano novo (${rq.length})</h3><div class="card" style="padding:4px 14px">${rq.map(({r,a})=>`<div class="li"><span style="font-size:20px">📝</span><div class="t tap" data-act="manageProg" data-id="${r.u.id}"><b>${esc(r.u.name)}</b><span class="mu sm">${esc(a[1])}</span></div><button class="btn smb" data-act="reqDone" data-id="${a[2]}">Atendido</button></div>`).join('')}</div>`;
  const pl=R.filter(r=>r.alerts.some(a=>a[0]==='plan'));
  const ord=r=>!r.p?0:r.w>r.N?1:r.w===r.N?2:3,q=normTxt(TLQ),L=R.filter(r=>!q||normTxt(r.u.name).includes(q)).sort((a,b)=>ord(a)-ord(b)||a.u.name.localeCompare(b.u.name));
  h+=`<h3>Alunos${pl.length?` <span class="mu sm">· ${pl.length} precisa${pl.length>1?'m':''} de plano</span>`:''}</h3><label class="srch" style="margin-bottom:8px"><span class="sr">Buscar aluno</span><input data-tlq="1" placeholder="Buscar aluno" value="${esc(TLQ)}"></label>
    <div class="card" style="padding:4px 14px">${L.map(r=>{const sit=!r.p?['Sem plano ativo','var(--warn)']:r.w>r.N?['Plano concluído','var(--warn)']:r.w===r.N?['Última semana','var(--warn)']:[`Semana ${r.w} de ${r.N}`,''];
      return`<div class="li tap" data-act="manageProg" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}${r.st!=='ativo'?` <span class="mu xs">· ${esc(r.st)}</span>`:''}</b><span class="sm">${r.p?esc(r.p.name)+' · ':''}<span style="${sit[1]?'color:'+sit[1]:''}" class="${sit[1]?'':'mu'}">${sit[0]}</span></span><span class="mu xs">${r.perWeek?`${r.w7}/${r.perWeek} nesta semana · `:''}${r.w28} em 4 sem.</span></div>${wkBars(r.wk,r.perWeek)}${freqBadge(r.freq)}<span class="mu">›</span></div>`}).join('')||'<div class="mu sm" style="padding:10px 0">Nenhum aluno.</div>'}</div>
    <h3>Biblioteca</h3><div class="card alist">${aitem('go','Modelos de treino','Editar os treinos prontos do app','data-v="modelos"')}${aitem('go','Vídeos dos exercícios','Colar links do YouTube','data-v="videos"')}${aitem('go','Métodos de treino','Drop set, rest-pause, cluster e outros','data-v="metodos"')}</div>
    <p class="mu xs" style="margin:8px 2px">Barras: treinos feitos em cada uma das últimas 4 semanas. Frequência = treinos feitos ÷ previstos no plano ativo. Toque no aluno para ver, montar ou trocar o plano.</p>`;
  return h}
document.addEventListener('input',ev=>{if(ev.target.dataset.tlq){TLQ=ev.target.value;const pos=ev.target.selectionStart;clearTimeout(window._tlqT);window._tlqT=setTimeout(()=>{render();const b=document.querySelector('[data-tlq]');if(b){b.focus();try{b.setSelectionRange(pos,pos)}catch(e){}}},400)}});
