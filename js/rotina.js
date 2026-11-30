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
function rotGrade(p){if(!p.days||!p.days.length)return;const g=Array(7).fill(null);if(p.sessions.length)p.days.forEach((d,i)=>{g[d]=p.sessions[i%p.sessions.length].id});p.grade=g}
function rotStatus(p){const t=todayISO();if(p.end&&t>p.end)return['vencida','var(--bad)'];if(p.start&&t<p.start)return['começa '+dbr(p.start).slice(0,5),'var(--warn)'];return['ativa','var(--ok)']}
function rfNew(){const s=rotNextMon();return{edit:'',name:'',goal:'massa',level:'inter',days:[0,1,3,4],start:s,end:rotEndFor(s,12),notes:'',showTime:true,expire:true,model:''}}
function rfFrom(p){return{edit:p.id,name:p.name,goal:p.goal||'massa',level:p.level||'inter',days:(p.days&&p.days.length?p.days:gradeOf(p).map((x,i)=>x?i:-1).filter(i=>i>=0)).slice(),start:p.start||todayISO(),end:p.end||rotEndFor(p.start||todayISO(),weeksOf(p)),notes:p.notes||'',showTime:p.showTime!==false,expire:p.expire!==false,model:''}}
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
  <div class="f"><span>Dias de treino na semana</span><div class="rf-days">${DSEM.map((d,i)=>`<button class="${r.days.includes(i)?'on':''}" data-act="rfDay" data-d="${i}" aria-pressed="${r.days.includes(i)}">${d}</button>`).join('')}</div><span class="mu xs">${r.days.length} dia${r.days.length===1?'':'s'}. Você escolhe qual treino cai em cada dia depois.</span></div>
  <div class="grid2"><label class="f"><span>Começa em</span><input type="date" id="rfStart" value="${esc(r.start)}"></label><label class="f"><span>Termina em</span><input type="date" id="rfEnd" value="${esc(r.end)}" min="${esc(r.start)}"></label></div>
  <div class="chips rf-wrap" style="margin-top:6px;align-items:center"><span class="mu sm">Duração:</span>${[4,8,12,16].map(n=>`<button class="chip ${N===n?'on':''}" data-act="rfDur" data-n="${n}">${n} sem</button>`).join('')}${N&&![4,8,12,16].includes(N)?`<span class="mu sm">${N} semanas</span>`:''}</div>
  <label class="f"><span>Orientações gerais <span class="mu" style="font-weight:400">(${uid?'o aluno vê':'aparece'} no início de cada treino)</span></span><textarea id="rfNotes" rows="3" maxlength="600" placeholder="ex: cardio todos os dias, 30 minutos">${esc(r.notes)}</textarea></label>
  <div class="card" style="padding:4px 14px"><div class="sw"><span>Mostrar o tempo do treino${uid?' para o aluno':''}<div class="mu xs">Cronômetro e duração na tela do treino</div></span><input type="checkbox" id="rfShow" ${r.showTime?'checked':''}></div>
    <div class="sw"><span>Retirar da tela ${uid?'do aluno':''} quando vencer<div class="mu xs">Depois de ${dbr(r.end)} a rotina some do app${uid?' dele e você recebe um aviso no Painel':''}</div></span><input type="checkbox" id="rfExp" ${r.expire?'checked':''}></div></div>`;
  if(!edit){const T=tplPlans();h+=`<label class="f"><span>Modelo pronto <span class="mu" style="font-weight:400">(opcional · já cria os treinos com exercícios)</span></span>${sel('',[['','Não, vou montar os treinos']].concat(T.map(t=>[t.tpl.id,tplLabel(t)+' — '+t.name])),r.model,'id="rfModel"')}</label>`}
  else h+=`<p class="mu xs" style="margin:10px 2px 0">Mudar as datas recalcula as semanas e as fases. Treinos e exercícios continuam.</p>`;
  h+=`<div style="height:14px"></div><button class="btn pri block" data-act="rfSave">${edit?'Salvar alterações':'Salvar rotina'}</button>`;
  return h};
ACT.rfSet=d=>{rfSync();RF[d.k]=d.v;render()};
ACT.rfDay=d=>{rfSync();const i=+d.d,a=RF.days;RF.days=a.includes(i)?a.filter(x=>x!==i):a.concat(i).sort((x,y)=>x-y);render()};
ACT.rfDur=d=>{rfSync();if(!RF.start)RF.start=todayISO();RF.end=rotEndFor(RF.start,+d.n);render()};
ACT.rfSave=()=>{rfSync();const r=RF;const nm=(r.name||'').trim();
  if(!nm){toast('Dê um nome para a rotina');$('#rfName')&&$('#rfName').focus();return}
  if(!r.days.length){toast('Escolha pelo menos um dia de treino');return}
  const N=rotWeeks(r.start,r.end);if(!N){toast('A data de fim precisa ser depois do início');return}if(N>52){toast('Máximo de 52 semanas');return}
  const lib=LIB(),per=(ROT_GOALS.find(g=>g[0]===r.goal)||ROT_GOALS[0])[2];let p;
  if(r.edit){p=planById(r.edit);if(!p)return;const old=weeksOf(p);Object.assign(p,{name:nm,goal:r.goal,level:r.level,days:r.days.slice(),start:r.start,end:r.end,notes:r.notes.trim(),showTime:r.showTime,expire:r.expire});
    if(old!==N){p.phases=fitPhases(p.phases,N);p.repeat=false;rotRegen(p)}rotGrade(p)}
  else{if(r.model){const tp=tplPlans().find(t=>t.tpl.id===r.model);p=planFromTpl(tp,nm,r.goal==='forca'?'massa':r.goal,per)}else p=newPlan(nm,per);
    Object.assign(p,{mode:'semana',rot:1,goal:r.goal,level:r.level,days:r.days.slice(),start:r.start,end:r.end,notes:r.notes.trim(),showTime:r.showTime,expire:r.expire,repeat:false});
    p.phases=fitPhases(p.phases,N);rotRegen(p);rotGrade(p);lib.plans.push(p);lib.activeId=p.id;if(!U())S.prog[p.id]={week:1}}
  psave();const uid=r.uid;RF=null;V.stack=V.stack.filter(x=>x.view!=='novarotina');toast(r.edit?'Rotina atualizada':'Rotina salva');
  if(r.edit)render();else go('rotina',{id:p.id,uid})};
ACT.rotNova=busyA(async d=>{RF=null;if(d.id&&(!MANAGE||MANAGE.uid!==d.id)){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.id);await loadManage(d.id,(u&&u.name)||'aluno')}go('novarotina',{uid:d.id||''})});
ACT.rotOpen=busyA(async d=>{if(d.id&&(!MANAGE||MANAGE.uid!==d.id)){const u=USERS&&USERS.list&&USERS.list.find(x=>x.id===d.id);await loadManage(d.id,(u&&u.name)||'aluno')}go('rotina',{id:d.pid,uid:d.id||''})});
ACT.rotEdit=d=>{RF=null;go('novarotina',{uid:U(),id:d.pid})};
ACT.rotSess=d=>{const p=planOf(d);const id=uid36('s');const g0=p.days&&p.days.length?gradeOf(p):null;p.sessions.push({id,name:'Treino '+LETRA(p.sessions.length),groups:'',duration:'',notes:'',cardio:'',exercises:[]});
  if(g0){const free=p.days.find(x=>!g0[x]);if(free!=null)g0[free]=id;p.grade=g0}psave();go('sessedit',{id,pid:p.id,uid:U()})};
function rotWeekHTML(p){const g=gradeOf(p);return`<div class="rf-week">${DSEM.map((d,i)=>{const s=g[i]&&sessIn(p,g[i]);return`<div><span>${d}</span><b class="${s?'on':''}">${s?LETRA(p.sessions.indexOf(s)):'—'}</b></div>`}).join('')}</div>`}
function rotSummary(p,full){const st=rotStatus(p),N=weeksOf(p),gl=(ROT_GOALS.find(g=>g[0]===p.goal)||[])[1],lv=(ROT_LEVELS.find(l=>l[0]===p.level)||[])[1];
  return`<div class="card"><div class="row" style="align-items:flex-start"><div class="sp"><h2 style="margin:0">${esc(p.name)}</h2><div class="mu sm">${p.start?dbr(p.start)+' → '+dbr(p.end)+' · ':''}${N} semana${N===1?'':'s'}</div></div><span class="pill" style="color:${st[1]};border-color:${st[1]}">${st[0]}</span></div>
    ${gl||lv?`<div class="chips" style="margin-top:8px">${gl?`<span class="pill">${esc(gl)}</span>`:''}${lv?`<span class="pill">${esc(lv)}</span>`:''}</div>`:''}
    ${rotWeekHTML(p)}
    ${p.notes?`<div class="rf-notes"><b>Orientações:</b> ${esc(p.notes)}</div>`:''}
    ${full&&p.start?`<div class="row mu sm" style="margin-top:10px;gap:14px;flex-wrap:wrap"><span>Mostrar tempo: <b style="color:var(--tx)">${p.showTime===false?'Não':'Sim'}</b></span><span>Ao vencer: <b style="color:var(--tx)">${p.expire===false?'Manter':'Retirar'}</b></span></div>`:''}</div>`}
VIEWS.rotina=function({id}){const p=planById(id);if(!p)return hdr('Rotina','',true)+'<div class="empty">Não encontrada</div>';const lib=LIB(),u=U(),isAct=lib.activeId===p.id;
  let h=hdr('Rotina',u?esc(whoName()):'Meu treino',true,`<button class="btn smb" data-act="rotEdit" data-pid="${p.id}" ${ua()}>Editar</button>`);
  h+=rotSummary(p,true);
  if(!isAct)h+=`<button class="btn pri block" data-act="activatePlan" data-pid="${p.id}" ${ua()} style="margin-top:10px">Tornar esta a rotina atual</button>`;
  if(!p.sessions.length)h+=`<div class="card" style="text-align:center;padding:26px 18px;margin-top:12px"><div class="rf-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg></div><h2 style="margin:12px 0 4px">Essa rotina ainda não tem treinos</h2><p class="mu sm" style="margin:0 0 16px">Crie o Treino A. Depois o B, o C… e diga em que dia cada um cai.</p><button class="btn pri block" data-act="rotSess" data-pid="${p.id}" ${ua()}>Criar primeiro treino</button></div>`;
  else{const g=gradeOf(p);h+=`<div class="row" style="margin:18px 2px 6px"><h3 class="sp" style="margin:0">Treinos</h3><button class="btn ghost smb" data-act="rotSess" data-pid="${p.id}" ${ua()}>+ Novo treino</button></div>
    <div class="card" style="padding:4px 14px">${p.sessions.map((s,i)=>{const ds=g.map((x,k)=>x===s.id?DSEM[k]:null).filter(Boolean);return`<div class="li tap" data-act="go" data-v="session" data-id="${s.id}" data-pid="${p.id}" ${ua()}><span class="rf-l">${LETRA(i)}</span><div class="t"><b>${esc(s.name)}</b><span class="mu sm">${s.exercises.length} exercício${s.exercises.length===1?'':'s'}${s.duration?' · '+esc(s.duration):''}</span></div>${ds.length?`<span class="pill">${ds.join(' · ')}</span>`:'<span class="mu xs">sem dia</span>'}<span class="mu">›</span></div>`}).join('')}</div>`;
    if(isSem(p))h+=`<details class="card" style="margin-top:12px"><summary><b>Dia de cada treino</b> <span class="mu sm">mudar a semana</span></summary>${modeHTML(p).replace(/<h3>Como o treino se organiza<\/h3>[\s\S]*?<\/p>/,'')}</details>`}
  if(ME&&ME.role==='master'){const n=['prep','met','curto'].filter(k=>lib.opts&&lib.opts[k]).length;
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
