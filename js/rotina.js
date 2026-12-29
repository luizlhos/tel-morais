/* ---------- ROTINA (fluxo do treinador no estilo MFIT): Nova rotina → Rotina → treinos ----------
   Uma "rotina" é um plano (mesmo formato de sempre) com campos a mais:
   start/end (datas), level, days (dias de treino, 0=seg), notes (orientações), showTime, expire ('retirar').
   As semanas e as fases são calculadas a partir das datas. */
const ROT_GOALS=[['massa','Hipertrofia','hip12'],['gordura','Perder gordura','lin8'],['saude','Saúde e condicionamento','man4'],['forca','Força','for6']];
const ROT_LEVELS=[['iniciante','Iniciante'],['inter','Intermediário'],['avancado','Avançado']];
let RF=null;// formulário da Nova rotina / Editar rotina
function rotWeeks(a,b){if(!a||!b)return 0;const d=Math.round((pISO(b)-pISO(a))/864e5)+1;return d>0?Math.ceil(d/7):0}
function rotEndFor(start,n){return addDays(start,n*7-1)}
function dbr(s){if(!s)return'—';const[y,m,d]=s.split('-');return`${d}/${m}/${y}`}
function rotNextMon(){const t=new Date();const d=dIdx(t);return d===0?iso(t):addDays(mondayIso(t),7)}
/* encaixa as fases de um modelo de periodização no número de semanas da rotina */
function fitPhases(phases,N){let ph=clone(phases);const sum=ph.reduce((a,x)=>a+x.weeks,0);if(N<1)N=1;if(sum===N)return ph;
  if(N<ph.length){const dl=ph.find(x=>x.mode==='deload');ph=ph.filter(x=>x.mode!=='deload').slice(0,Math.max(1,N-(dl&&N>=3?1:0)));if(dl&&N>=3)ph.push(dl)}
  const fixed=ph.filter(x=>x.mode==='deload').length,flex=ph.filter(x=>x.mode!=='deload'),tot=flex.reduce((a,x)=>a+x.weeks,0)||1,room=Math.max(flex.length,N-fixed);
  flex.forEach(x=>x.weeks=Math.max(1,Math.round(x.weeks*room/tot)));ph.filter(x=>x.mode==='deload').forEach(x=>x.weeks=1);
  let diff=N-ph.reduce((a,x)=>a+x.weeks,0);for(let i=0;diff!==0&&i<200;i++){const x=flex[i%flex.length];if(diff>0){x.weeks++;diff--}else if(x.weeks>1){x.weeks--;diff++}}
  return ph}
function rotRegen(p){const N=weeksOf(p);p.sessions.forEach(s=>s.exercises.forEach(e=>{if(usesLoad(e))e.plan=e.base!=null?genPlan(e.base,e.inc,p):Array(N).fill(null)}))}
/* dia de cada treino ao salvar a rotina: quem já tem dia fica onde está; dia novo recebe os treinos sem dia, na ordem.
   Rotina nova com mais dias que treinos (fill): o dia recebe uma cópia independente */
function rotGrade(p,fill){if(!p.days||!p.days.length)return;const n=p.sessions.length,g=Array(7).fill(null),old=Array.isArray(p.grade)&&p.grade.length===7?p.grade:[];
  p.days.forEach(d=>{if(old[d]&&sessIn(p,old[d]))g[d]=old[d]});const free=p.sessions.filter(s=>!g.includes(s.id));let c=0;
  p.days.forEach(d=>{if(g[d])return;const s=free.shift();if(s)g[d]=s.id;else if(fill&&n)g[d]=sessCopyFor(p,p.sessions[c++%n],d).id});p.grade=g}
function rotStatus(p){const t=todayISO();if(p.end&&t>p.end)return['vencida','var(--bad)'];if(p.start&&t<p.start)return['começa '+dbr(p.start).slice(0,5),'var(--warn)'];return['ativa','var(--ok)']}
function rfDays(p){const g=gradeOf(p);if(!isSem(p)&&p.sessions.some(s=>!g.includes(s.id)))return(GRADE_AUTO[Math.min(7,p.sessions.length)]||[]).slice();return[0,1,2,3,4,5,6].filter(d=>g[d]||(p.days||[]).includes(d))}
function rfNew(){const s=rotNextMon();return{edit:'',name:'',goal:'massa',level:'inter',mode:'semana',ncyc:4,freq:4,days:[0,1,3,4],start:s,end:rotEndFor(s,12),notes:'',showTime:true,expire:true,model:''}}
function rfFrom(p){return{edit:p.id,name:p.name,goal:p.goal||'massa',level:p.level||'inter',mode:isSem(p)?'semana':'ciclo',ncyc:p.sessions.length||4,freq:p.freq||null,days:rfDays(p),start:p.start||todayISO(),end:p.end||rotEndFor(p.start||todayISO(),weeksOf(p)),notes:p.notes||'',showTime:p.showTime!==false,expire:p.expire!==false,model:''}}
function rfSync(){if(!RF)return;const v=id=>{const e=document.getElementById(id);return e?e.value:null};
  const n=v('rfName');if(n!=null)RF.name=n;const a=v('rfStart');if(a)RF.start=a;const b=v('rfEnd');if(b)RF.end=b;const o=v('rfNotes');if(o!=null)RF.notes=o;const m=v('rfModel');if(m!=null)RF.model=m;
  const st=document.getElementById('rfShow');if(st)RF.showTime=st.checked;const ex=document.getElementById('rfExp');if(ex)RF.expire=ex.checked}
VIEWS.novarotina=function(prm){const uid=prm.uid||'',edit=prm.id||'';if(!RF||RF.uid!==uid||RF.edit!==edit){const p=edit&&planById(edit);RF=Object.assign(p?rfFrom(p):rfNew(),{uid})}
  const r=RF,who=uid?whoName():'',N=rotWeeks(r.start,r.end);
  const chip=(k,v,t)=>`<button class="chip ${r[k]===v?'on':''}" data-act="rfSet" data-k="${k}" data-v="${v}" aria-pressed="${r[k]===v}">${t}</button>`;
  let h=hdr(edit?'Editar rotina':'Nova rotina',who?'para '+esc(who):'para você',true);
  h+=`<label class="f" style="margin-top:0"><span>Nome da rotina</span><input id="rfName" value="${esc(r.name)}" placeholder="ex: Hipertrofia — Bloco 1" maxlength="80"></label>
  <div class="f"><span>Objetivo</span><div class="chips rf-wrap">${ROT_GOALS.map(([k,l])=>chip('goal',k,l)).join('')}</div></div>
  <div class="f"><span>Nível</span><div class="seg">${ROT_LEVELS.map(([k,l])=>`<button class="${r.level===k?'on':''}" data-act="rfSet" data-k="level" data-v="${k}">${l}</button>`).join('')}</div></div>
  <div class="f"><span>Como ${uid?'o aluno segue':'você segue'} os treinos</span><div class="rf-modo">${[['semana','Por dia da semana','Cada dia tem seu treino'],['ciclo','Por ciclo (A, B, C…)','Em sequência, em qualquer dia']].map(([k,t,d])=>`<button class="${r.mode===k?'on':''}" data-act="rfSet" data-k="mode" data-v="${k}" aria-pressed="${r.mode===k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div></div>
  ${r.mode==='semana'?`<div class="f"><span>Dias de treino</span><div class="rf-days">${DSEM.map((d,i)=>`<button class="${r.days.includes(i)?'on':''}" data-act="rfDay" data-d="${i}" aria-pressed="${r.days.includes(i)}">${d}</button>`).join('')}</div><span class="mu xs">${r.days.length} dia${r.days.length===1?'':'s'}. ${edit?'Os treinos continuam nos dias em que estão. Se você tirar um dia, o treino dele fica sem dia.':'Você escolhe qual treino cai em cada dia depois.'}</span></div>`
  :`${edit?'':`<div class="f"><span>Treinos no ciclo</span><div class="chips rf-wrap">${[2,3,4,5,6].map(n=>`<button class="chip ${+r.ncyc===n?'on':''}" data-act="rfSet" data-k="ncyc" data-v="${n}">A–${LETRA(n-1)}</button>`).join('')}</div><span class="mu xs">O app já cria ${Array.from({length:+r.ncyc},(_,i)=>LETRA(i)).join(', ').replace(/, ([^,]*)$/,' e $1')} vazios para você montar${r.model?' (com modelo pronto, valem os treinos do modelo)':''}. ${uid?'O aluno faz':'Você faz'} na ordem, no dia em que puder; depois do ${LETRA(r.ncyc-1)} volta para o A e a semana do plano avança.</span></div>`}
  <div class="f"><span>Frequência esperada</span><div class="chips rf-wrap">${[2,3,4,5,6].map(n=>`<button class="chip ${+r.freq===n?'on':''}" data-act="rfSet" data-k="freq" data-v="${n}">${n}x</button>`).join('')}</div><span class="mu xs">Só para o acompanhamento (alerta de frequência). Não prende o treino a um dia.</span></div>`}
  <div class="grid2"><label class="f"><span>Começa em</span><input type="date" id="rfStart" value="${esc(r.start)}"></label><label class="f"><span>Termina em</span><input type="date" id="rfEnd" value="${esc(r.end)}" min="${esc(r.start)}"></label></div>
  <div class="chips rf-wrap" style="margin-top:6px;align-items:center"><span class="mu sm">Duração:</span>${[4,8,12,16].map(n=>`<button class="chip ${N===n?'on':''}" data-act="rfDur" data-n="${n}">${n} sem</button>`).join('')}${N&&![4,8,12,16].includes(N)?`<span class="mu sm">${N} semanas</span>`:''}</div>
  <label class="f"><span>Orientações gerais <span class="mu" style="font-weight:400">(${uid?'o aluno vê':'aparece'} no início de cada treino)</span></span><textarea id="rfNotes" rows="3" maxlength="600" placeholder="ex: cardio todos os dias, 30 minutos">${esc(r.notes)}</textarea></label>
  <div class="card" style="padding:4px 14px"><div class="sw"><span>Mostrar o tempo do treino${uid?' para o aluno':''}<div class="mu xs">Cronômetro e duração na tela do treino</div></span><input type="checkbox" id="rfShow" ${r.showTime?'checked':''}></div>
    <div class="sw"><span>Retirar da tela ${uid?'do aluno':''} quando vencer<div class="mu xs">Depois de ${dbr(r.end)} a rotina some do app${uid?' dele e você recebe um aviso no Painel':''}</div></span><input type="checkbox" id="rfExp" ${r.expire?'checked':''}></div></div>`;
  if(!edit){const T=tplVis();h+=`<label class="f"><span>Modelo pronto <span class="mu" style="font-weight:400">(opcional · já cria os treinos com exercícios)</span></span>${sel('',[['','Não, vou montar os treinos']].concat(T.map(t=>[t.tpl.id,tplLabel(t)+' — '+t.name])),r.model,'id="rfModel"')}</label>`}
  else h+=`<p class="mu xs" style="margin:10px 2px 0">Mudar as datas recalcula as semanas e as fases. Treinos e exercícios continuam.</p>`;
  h+=`<div style="height:14px"></div><button class="btn pri block" data-act="rfSave">${edit?'Salvar alterações':'Salvar rotina'}</button>`;
  return h};
/* por dia da semana (mode 'semana', dias e grade) ou por ciclo (sem mode: treinos em sequência; freq só para o acompanhamento) */
function rotMode(p,r){if(r.mode==='ciclo'){delete p.mode;p.days=[];if(r.freq)p.freq=+r.freq;else delete p.freq}else{if(!r.edit)p.grade=null;else if(!isSem(p))semFromCycle(p);p.mode='semana';p.days=r.days.slice();delete p.freq;rotGrade(p,!r.edit);semOrder(p)}}
ACT.rfSet=d=>{rfSync();RF[d.k]=d.k==='ncyc'||d.k==='freq'?+d.v:d.v;render()};
ACT.rfDay=d=>{rfSync();const i=+d.d,a=RF.days;RF.days=a.includes(i)?a.filter(x=>x!==i):a.concat(i).sort((x,y)=>x-y);render()};
ACT.rfDur=d=>{rfSync();if(!RF.start)RF.start=todayISO();RF.end=rotEndFor(RF.start,+d.n);render()};
ACT.rfSave=()=>{rfSync();const r=RF;const nm=(r.name||'').trim();
  if(!nm){toast('Dê um nome para a rotina');$('#rfName')&&$('#rfName').focus();return}
  if(r.mode==='semana'&&!r.days.length){toast('Escolha pelo menos um dia de treino');return}
  const N=rotWeeks(r.start,r.end);if(!N){toast('A data de fim precisa ser depois do início');return}if(N>52){toast('Máximo de 52 semanas');return}
  const lib=LIB(),per=(ROT_GOALS.find(g=>g[0]===r.goal)||ROT_GOALS[0])[2];let p;
  if(r.edit){p=planById(r.edit);if(!p)return;const old=weeksOf(p);Object.assign(p,{name:nm,goal:r.goal,level:r.level,start:r.start,end:r.end,notes:r.notes.trim(),showTime:r.showTime,expire:r.expire});rotMode(p,r);
    if(old!==N){p.phases=fitPhases(p.phases,N);p.repeat=false;rotRegen(p)}}
  else{if(r.model){const tp=tplPlans().find(t=>t.tpl.id===r.model);p=planFromTpl(tp,nm,r.goal==='forca'?'massa':r.goal,per)}else p=newPlan(nm,per);
    Object.assign(p,{rot:1,goal:r.goal,level:r.level,start:r.start,end:r.end,notes:r.notes.trim(),showTime:r.showTime,expire:r.expire,repeat:false});
    if(r.mode==='ciclo'&&!r.model&&!p.sessions.length)for(let i=0;i<+r.ncyc;i++)p.sessions.push({id:uid36('s'),name:'Treino '+LETRA(i),groups:'',duration:'',notes:'',cardio:'',letra:LETRA(i),exercises:[]});
    rotMode(p,r);p.phases=fitPhases(p.phases,N);rotRegen(p);lib.plans.push(p);lib.activeId=p.id;if(!U())S.prog[p.id]={week:1}}
  psave();const uid=r.uid;RF=null;V.stack=V.stack.filter(x=>x.view!=='novarotina');toast(r.edit?'Rotina atualizada':'Rotina salva');
  if(r.edit)render();else go('rotina',{id:p.id,uid})};
ACT.rotNova=busyA(async d=>{RF=null;if(d.id&&(!MANAGE||MANAGE.uid!==d.id)){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.id);await loadManage(d.id,(u&&u.name)||'aluno')}go('novarotina',{uid:d.id||''})});
ACT.rotOpen=busyA(async d=>{if(d.id&&(!MANAGE||MANAGE.uid!==d.id)){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.id);await loadManage(d.id,(u&&u.name)||'aluno')}go('rotina',{id:d.pid,uid:d.id||''})});
ACT.rotEdit=d=>{RF=null;go('novarotina',{uid:U(),id:d.pid})};
ACT.rotSess=d=>{const p=planOf(d);const id=uid36('s');const g0=p.days&&p.days.length?gradeOf(p):null;p.sessions.push({id,name:'Treino '+LETRA(p.sessions.length),groups:'',duration:'',notes:'',cardio:'',exercises:[]});
  if(g0){const free=p.days.find(x=>!g0[x]);if(free!=null)g0[free]=id;p.grade=g0}psave();go('sessedit',{id,pid:p.id,uid:U()})};
function rotWeekHTML(p){const g=gradeOf(p);return`<div class="rf-week">${DSEM.map((d,i)=>{const s=g[i]&&sessIn(p,g[i]);return`<div><span>${d}</span><b class="${s?'on':''}">${s?LETRA(p.sessions.indexOf(s)):'—'}</b></div>`}).join('')}</div>`}
function rotCycleHTML(p){const L=p.sessions.map((s,i)=>LETRA(i));return`<div class="rf-cyc"><div class="mu xs b">POR CICLO${p.freq?' · '+p.freq+'x NA SEMANA':''}</div><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${L.length?L.map(l=>`<span class="rf-l">${l}</span><span class="mu">→</span>`).join('')+'<span class="mu xs">repete</span>':'<span class="mu sm">Nenhum treino ainda</span>'}</div></div>`}
function rotSummary(p,full){const st=rotStatus(p),N=weeksOf(p),gl=(ROT_GOALS.find(g=>g[0]===p.goal)||[])[1],lv=(ROT_LEVELS.find(l=>l[0]===p.level)||[])[1];
  return`<div class="card"><div class="row" style="align-items:flex-start"><div class="sp"><h2 style="margin:0">${esc(p.name)}</h2><div class="mu sm">${p.start?dbr(p.start)+' → '+dbr(p.end)+' · ':''}${N} semana${N===1?'':'s'}</div></div><span class="pill" style="color:${st[1]};border-color:${st[1]}">${st[0]}</span></div>
    ${gl||lv?`<div class="chips" style="margin-top:8px">${gl?`<span class="pill">${esc(gl)}</span>`:''}${lv?`<span class="pill">${esc(lv)}</span>`:''}</div>`:''}
    ${isSem(p)?rotWeekHTML(p):rotCycleHTML(p)}
    ${p.notes?`<div class="rf-notes"><b>Orientações:</b> ${esc(p.notes)}</div>`:''}
    ${full&&p.start?`<div class="row mu sm" style="margin-top:10px;gap:14px;flex-wrap:wrap"><span>Mostrar tempo: <b style="color:var(--tx)">${p.showTime===false?'Não':'Sim'}</b></span><span>Ao vencer: <b style="color:var(--tx)">${p.expire===false?'Manter':'Retirar'}</b></span></div>`:''}</div>`}
VIEWS.rotina=function({id}){const p=planById(id);if(!p)return hdr('Rotina','',true)+'<div class="empty">Não encontrada</div>';const lib=LIB(),u=U(),isAct=lib.activeId===p.id;
  let h=hdr('Rotina',u?esc(whoName()):'Meu treino',true,`<button class="btn smb" data-act="rotEdit" data-pid="${p.id}" ${ua()}>Editar</button>`);
  h+=rotSummary(p,true);
  if(!isAct)h+=`<button class="btn pri block" data-act="activatePlan" data-pid="${p.id}" ${ua()} style="margin-top:10px">Tornar esta a rotina atual</button>`;
  if(!p.sessions.length)h+=`<div class="card" style="text-align:center;padding:26px 18px;margin-top:12px"><div class="rf-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg></div><h2 style="margin:12px 0 4px">Essa rotina ainda não tem treinos</h2><p class="mu sm" style="margin:0 0 16px">Crie o Treino A. Depois o B, o C… e diga em que dia cada um cai.</p><button class="btn pri block" data-act="rotSess" data-pid="${p.id}" ${ua()}>Criar primeiro treino</button><div style="height:8px"></div><button class="btn block" data-act="impOpen" data-pid="${p.id}" ${ua()}>📋 Colar treino escrito</button></div>`;
  else{const g=gradeOf(p);h+=`<div class="row" style="margin:18px 2px 6px"><h3 class="sp" style="margin:0">Treinos</h3><button class="btn ghost smb" data-act="rotSess" data-pid="${p.id}" ${ua()}>+ Novo treino</button></div>
    <div class="card" style="padding:4px 14px">${p.sessions.map((s,i)=>{const ds=g.map((x,k)=>x===s.id?DSEM[k]:null).filter(Boolean);return`<div class="li tap" data-act="go" data-v="session" data-id="${s.id}" data-pid="${p.id}" ${ua()}><span class="rf-l">${LETRA(i)}</span><div class="t"><b>${esc(s.name)}</b><span class="mu sm">${s.exercises.length} exercício${s.exercises.length===1?'':'s'}${s.duration?' · '+esc(s.duration):''}</span></div>${!isSem(p)?'':ds.length?`<span class="pill">${ds.join(' · ')}</span>`:'<span class="mu xs">sem dia</span>'}<span class="mu">›</span></div>`}).join('')}</div><button class="btn block" data-act="impOpen" data-pid="${p.id}" ${ua()} style="margin-top:8px">📋 Colar treino escrito</button>`;
    if(isSem(p)){const vz=(p.days||[]).filter(d=>!g[d]);if(vz.length)h+=`<p class="mu sm" style="margin:8px 2px 0">Dia de treino ainda vazio: ${vz.map(d=>DSEM[d]).join(', ')}.</p>`}
    if(isSem(p))h+=`<details class="card" style="margin-top:12px"><summary><b>Dia de cada treino</b> <span class="mu sm">mudar a semana</span></summary>${modeHTML(p).replace(/<h3>Como o treino se organiza<\/h3>[\s\S]*?<\/p>/,'')}</details>`}
  if(ME&&ME.role==='master'){const n=[prepOn(lib),metOn(lib),curtoOn(lib)].filter(Boolean).length;
    h+=`<details class="card" style="margin-top:12px"><summary><b>Técnicas ${u?'para este aluno':''}</b> <span class="mu sm">${n} de 3 ligadas</span></summary>
      <div class="sw"><span>Séries preparatórias e back off<div class="mu xs">Aquecimento 30%, preparatórias 55% e 75% e back off 60%, ajustáveis em cada exercício.</div></span><input type="checkbox" data-libopt="prep" ${prepOn(lib)?'checked':''}></div>
      <div class="sw"><span>Métodos de treino<div class="mu xs">Drop set, rest-pause, cluster e outros, escolhidos em cada exercício. <span data-act="go" data-v="metodos" class="ac b" style="cursor:pointer">Ver métodos ›</span></div></span><input type="checkbox" data-libopt="met" ${metOn(lib)?'checked':''}></div>
      <div class="sw"><span>Modo treino curto<div class="mu xs">“Tenho pouco tempo” na tela Hoje: 30, 45 ou 60 min.</div></span><input type="checkbox" data-libopt="curto" ${curtoOn(lib)?'checked':''}></div></details>`}
  h+=`<div class="row" style="gap:8px;margin-top:12px"><button class="btn sp" data-act="go" data-v="plan" data-id="${p.id}" ${ua()}>Mais opções</button><button class="btn sp" data-act="go" data-v="planos" ${ua()}>Todas as rotinas</button></div>
    <p class="mu xs" style="text-align:center;margin-top:10px">Em “Mais opções”: fases e progressão de cargas, duplicar e excluir.</p>`;
  return h};
/* cartão da rotina na ficha do aluno (aba Treino) */
const ULIB={};
function rotFichaCard(u){let L=MANAGE&&MANAGE.uid===u.id?{lib:MANAGE.lib}:ULIB[u.id];if(!L){ULIB[u.id]={loading:true};SB.from('user_docs').select('program').eq('user_id',u.id).maybeSingle().then(({data})=>{ULIB[u.id]={lib:libFrom(data&&data.program)||emptyLib()};const t=topV();if(t&&t.view==='user'&&t.params.id===u.id)render()});L=ULIB[u.id]}
  if(L.loading)return`<h3>Rotina de treino</h3><div class="card mu sm">Carregando…</div>`;
  const lib=L.lib,p=planById(lib.activeId,lib);
  if(!p)return`<h3>Rotina de treino</h3><div class="card" style="text-align:center;padding:24px 18px"><div class="rf-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg></div><h2 style="margin:12px 0 4px">${esc(String(u.name||'').split(' ')[0])} ainda não tem rotina</h2><p class="mu sm" style="margin:0 0 16px">Crie a rotina com datas de início e fim. Monte os treinos A, B, C… ou comece de um modelo pronto.</p><button class="btn pri block" data-act="rotNova" data-id="${u.id}">+ Nova rotina</button></div>`;
  return`<h3>Rotina atual</h3><div class="tap" data-act="rotOpen" data-id="${u.id}" data-pid="${p.id}">${rotSummary(p,false)}</div><button class="btn pri block" data-act="rotNova" data-id="${u.id}" style="margin-top:10px">+ Nova rotina</button>`}
ACT.rotNovaFicha=ACT.rotNova;

/* ---------- etapa 2: Novo treino, janela do exercício e efeitos da rotina para o aluno ---------- */
let NT=null;// formulário do Novo treino
VIEWS.novotreino=function({pid}){const p=planById(pid);if(!p)return hdr('Novo treino','',true)+'<div class="empty">Não encontrado</div>';
  if(!NT||NT.pid!==pid){const g=gradeOf(p),days=(p.days&&p.days.length?p.days:[0,1,2,3,4,5,6]),free=days.find(x=>!g[x]);NT={pid,letra:LETRA(p.sessions.length),nome:'',days:free!=null?[free]:[],copy:'',notes:''}}
  const r=NT,g=gradeOf(p),days=[0,1,2,3,4,5,6];
  let h=hdr('Novo treino',esc(p.name),true);
  h+=`<button class="card aitem" data-act="impOpen" data-pid="${p.id}" ${ua()} style="width:100%;margin-top:0"><span class="t"><b>📋 Colar treino escrito</b><span class="mu sm">Tem o treino no papel ou no WhatsApp? Cole o texto e o app monta os treinos para você conferir</span></span><span class="mu" aria-hidden="true">›</span></button>`;
  h+=`${isSem(p)?'':`<div class="f" style="margin-top:0"><span>Treino</span><div class="rf-days" style="grid-template-columns:repeat(6,minmax(0,1fr))">${'ABCDEFG'.split('').slice(0,6).map(l=>`<button class="${r.letra===l?'on':''}" data-act="ntSet" data-k="letra" data-v="${l}" style="font-size:16px">${l}</button>`).join('')}</div></div>`}
  <label class="f"><span>Nome</span><input id="ntNome" value="${esc(r.nome)}" placeholder="ex: Peito, ombro e tríceps" maxlength="60"></label>
  ${!isSem(p)?`<p class="mu xs" style="margin:6px 2px 0">Rotina por ciclo: o treino entra na sequência pela letra.</p>`:`<div class="f"><span>Em que dia ${U()?'o aluno faz':'você faz'} este treino?</span><div class="rf-days">${DSEM.map((d,i)=>{const ok=days.includes(i),busy=g[i]&&!r.days.includes(i),s=g[i]&&sessIn(p,g[i]);return`<button class="${r.days.includes(i)?'on':''}" data-act="ntDay" data-d="${i}" ${ok?'':'disabled style="opacity:.35"'} title="${busy&&s?'Hoje: '+esc(s.name):''}">${d}${busy&&s?`<small style="display:block;font-size:10px;font-weight:400">${LETRA(p.sessions.indexOf(s))}</small>`:''}</button>`}).join('')}</div><span class="mu xs">Pode marcar mais de um. Se o dia já tem treino, ele é trocado por este.</span><span class="mu xs">A letra (A, B, C…) segue a ordem dos dias da semana.</span></div>`}`;
  const T=tplVis(),opts=[['','Nenhum — começar vazio']].concat(p.sessions.map((s,i)=>['s:'+s.id,'Desta rotina: '+LETRA(i)+' · '+s.name]));T.forEach(t=>t.sessions.forEach((s,i)=>opts.push(['m:'+t.tpl.id+':'+i,'Modelo '+tplLabel(t)+': '+s.name])));
  h+=`<label class="f"><span>Copiar de <span class="mu" style="font-weight:400">(opcional)</span></span>${sel('',opts,r.copy,'id="ntCopy"')}</label>
  <label class="f"><span>Orientações do treino <span class="mu" style="font-weight:400">(opcional)</span></span><textarea id="ntNotes" rows="3" maxlength="400" placeholder="ex: comece pelo aquecimento na esteira, 5 min">${esc(r.notes)}</textarea></label>
  <div style="height:12px"></div><button class="btn pri block" data-act="ntSave">Salvar e adicionar exercícios</button>`;
  return h};
function ntSync(){if(!NT)return;const v=id=>{const e=document.getElementById(id);return e?e.value:null};const a=v('ntNome');if(a!=null)NT.nome=a;const b=v('ntCopy');if(b!=null)NT.copy=b;const c=v('ntNotes');if(c!=null)NT.notes=c}
ACT.ntSet=d=>{ntSync();NT[d.k]=d.v;render()};
ACT.ntDay=d=>{ntSync();const i=+d.d;NT.days=NT.days.includes(i)?NT.days.filter(x=>x!==i):NT.days.concat(i).sort((a,b)=>a-b);render()};
ACT.ntSave=()=>{ntSync();const r=NT,p=planById(r.pid);if(!p)return;const id=uid36('s');let src=null;
  if(r.copy.startsWith('s:'))src=sessIn(p,r.copy.slice(2));else if(r.copy.startsWith('m:')){const[,tid,ix]=r.copy.split(':');const t=tplPlans().find(x=>x.tpl.id===tid);src=t&&t.sessions[+ix]}
  const nome=(r.nome||'').trim()||(src?src.name:'Treino '+r.letra);
  const s={id,name:nome,groups:src?src.groups||'':'',duration:src?src.duration||'':'',notes:(r.notes||'').trim(),cardio:src?src.cardio||'':'',letra:r.letra,exercises:src?clone(src.exercises).map(e=>Object.assign(e,{id:uid36('e')})):[]};
  s.exercises.forEach(e=>{if(usesLoad(e))e.plan=e.base!=null?genPlan(e.base,e.inc,p):Array(weeksOf(p)).fill(null)});
  const ix=Math.max(0,Math.min(p.sessions.length,r.letra.charCodeAt(0)-65));p.sessions.splice(ix,0,s);
  if(isSem(p)){const g=gradeOf(p);r.days.forEach(d=>g[d]=id);gradeSet(p,g)}psave();NT=null;
  V.stack=V.stack.filter(x=>x.view!=='novotreino');toast('Treino criado');go('sessedit',{id,pid:p.id,uid:U()})};
ACT.rotSess=d=>{NT=null;go('novotreino',{pid:d.pid,uid:U()})};
/* janela do exercício (substitui o painel aberto na lista) */
function seSheet(pid,eid){const p=planById(pid),f=exIn(p,eid);if(!f)return;const e=f.e,s=f.s,ea=`data-eid="${e.id}" data-pid="${p.id}"`,k=midiaKey(e),u=k&&fotoDe(k,0);
  let b=`<div class="row" style="gap:12px;margin:-4px 0 6px">${u?pvBtn(k,e.name,`<img class="thumb" src="${u}" alt="" style="width:52px;height:52px">`,`data-back="se" data-pid="${p.id}" data-eid="${e.id}"`):''}<div class="sp"><button class="lnk" data-act="go" data-v="exercise" data-id="${e.id}" data-pid="${p.id}" ${ua()} style="padding:0">Ver como fazer ›</button></div></div>`;
  if(e.kind==='load'||e.kind==='bw'||e.kind==='time'){const rs=+e.restSec||90;
    b+=`<div class="grid2"><div class="f"><span>Séries</span><div class="step"><button class="ib" data-act="seSheetSets" ${ea} data-d="-1" aria-label="Menos séries">−</button><b>${e.sets||1}</b><button class="ib" data-act="seSheetSets" ${ea} data-d="1" aria-label="Mais séries">+</button></div></div><label class="f"><span>${e.kind==='time'?'Segundos':'Repetições'}</span><input data-ef="reps" ${ea} value="${esc(e.reps||'')}" placeholder="ex: 8-12"></label></div>
    <div class="f"><span>Descanso</span><div class="rf-rest">${[[45,'45 s'],[60,'60 s'],[90,'90 s'],[120,'2 min'],[180,'3 min']].map(([v,l])=>`<button class="${rs===v?'on':''}" data-act="seRest" ${ea} data-s="${v}">${l}</button>`).join('')}</div>${[45,60,90,120,180].includes(rs)?'':`<span class="mu xs">Atual: ${esc(restTxt({restSec:rs}))}</span>`}</div>
    <div class="grid2">${usesLoad(e)?`<label class="f"><span>Carga inicial (kg${e.kind==='bw'?' de lastro':''})</span><input data-pl="-1" ${ea} inputmode="decimal" value="${e.base??''}" placeholder="opcional"></label>`:''}${metOn()?`<label class="f"><span>Método</span>${sel('',[['','Nenhum']].concat(Object.entries(METODOS).map(([k,m])=>[k,m.nm])),e.met||'',`data-ef="met" ${ea}`)}</label>`:''}</div>`}
  else b+=`<p class="mu sm">${e.kind==='cardio'?'Cardio':'WOD'}: ajuste os detalhes em Mais opções.</p>`;
  b+=`<div class="grid3" style="margin-top:12px"><button class="btn smb" data-act="go" data-v="picker" data-pid="${p.id}" data-sid="${s.id}" data-eid="${e.id}" data-mode="swap" ${ua()}>Trocar</button><button class="btn smb" data-act="go" data-v="exedit" data-id="${e.id}" data-pid="${p.id}" ${ua()}>Mais opções</button><button class="btn smb" data-act="delEx" ${ea} style="color:var(--bad)">Remover</button></div>`;
  SE.sheet={pid,eid};modal(esc(e.name),b,[{label:'Pronto',cls:'pri',fn:()=>{SE.sheet=null;render()}}]);
  const m=$('#modal'),prev=m.onclick;m.onclick=ev=>{const a=ev.target.closest('[data-act]');if(a&&!/^se(SheetSets|Rest)$/.test(a.dataset.act)){m.hidden=true;SE.sheet=null}if(ev.target===m){SE.sheet=null;render()}prev(ev)}}
ACT.seOpen=d=>{const t=topV();seSheet(d.pid||(t&&t.params.pid),d.eid)};
ACT.seSheetSets=d=>{const p=planOf(d),f=exIn(p,d.eid);if(!f)return;f.e.sets=Math.max(1,Math.min(12,(+f.e.sets||1)+(+d.d)));psave();seSheet(d.pid,d.eid)};
ACT.seRest=d=>{const p=planOf(d),f=exIn(p,d.eid);if(!f)return;f.e.restSec=+d.s;f.e.rest='';psave();seSheet(d.pid,d.eid)};
/* rotina para o aluno: começa em / venceu */
function rotPhase(p){if(!p||!p.rot)return'';const t=todayISO();if(p.start&&t<p.start)return'antes';if(p.end&&t>p.end)return'depois';return''}
function rotGone(p){return!!p&&p.expire!==false&&rotPhase(p)==='depois'}
VIEWS.rotfim=function(){let h=hdr('Rotinas chegando ao fim','Monte a próxima rotina na ficha do aluno',true);if(!ACOMP||!ACOMP.rows){loadAcomp();return h+'<div class="empty">Carregando…</div>'}
  const T=todayISO(),L=ACOMP.rows.filter(r=>r.u.active!==false&&r.p&&r.p.rot&&r.p.end&&dDiff(T,r.p.end)<=7).sort((a,b)=>a.p.end<b.p.end?-1:1);
  return h+(L.length?`<div class="card" style="padding:4px 14px">${L.map(r=>{const n=dDiff(T,r.p.end);return`<div class="li tap" data-act="rotFimOpen" data-id="${r.u.id}"><div class="t"><b>${esc(r.u.name)}</b><span class="mu sm">${esc(r.p.name)} · até ${esc(dbr(r.p.end))}</span></div><span class="pill" style="color:${n<0?'var(--bad)':'var(--warn)'};border-color:${n<0?'var(--bad)':'var(--warn)'}">${n<0?(r.p.expire===false?'venceu':'retirada'):n===0?'termina hoje':'faltam '+n+' dia'+(n===1?'':'s')}</span><span class="mu">›</span></div>`}).join('')}</div>`:'<div class="mu sm">Nenhuma rotina terminando nos próximos 7 dias.</div>')};
ACT.rotFimOpen=d=>{UT[d.id]='treino';go('user',{id:d.id})};
