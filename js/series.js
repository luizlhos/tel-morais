/* ---------- séries por grupo muscular (v2.19.0) ----------
   O treinador define, por aluno, quantas séries por semana cada grupo deve ter (client_info.series_meta).
   O app compara com o que o aluno realmente fez (semana seg–dom) e gera alertas no Acompanhamento. */
const VOL_TOL=1;// tolerância (± séries por grupo) antes de alertar
const VOL_GROUPS=['Peito','Costas','Ombros','Bíceps','Tríceps','Antebraço','Quadríceps','Posterior','Glúteos','Adutores','Panturrilha','Trapézio','Core'];
const VOL_SET=VOL_GROUPS.reduce((o,g)=>(o[g]=1,o),{});
let _VCI=null,_VCN=null;
function volMaps(){if(_VCI)return;_VCI={};_VCN={};CATALOG.forEach(c=>{_VCI[c.id]=c.grp;_VCN[String(c.name).toLowerCase()]=c.grp})}
/* grupo de um exercício (do plano ou do registro de treino): catálogo → grupo gravado → plano do aluno → nome */
function volGrp(x,gm){volMaps();let g=x.cat&&_VCI[x.cat];
  if(!g&&x.cat){const c=CUSTOM_CAT.find(k=>k.id===x.cat);g=c&&c.grp}
  if(!g&&x.grp&&VOL_SET[x.grp])g=x.grp;
  if(!g&&gm&&x.exId&&gm[x.exId])g=gm[x.exId];
  if(!g)g=_VCN[String(x.name||'').toLowerCase()];
  return VOL_SET[g]?g:null}
/* mapa id do exercício → grupo, de todos os planos do aluno (cobre exercícios personalizados) */
function volPlanMap(lib){const m={};((lib&&lib.plans)||[]).forEach(p=>(p.sessions||[]).forEach(s=>(s.exercises||[]).forEach(e=>{const g=volGrp(e);if(g)m[e.id]=g})));return m}
/* séries prescritas por semana pelo plano ativo (considera o volume da fase atual) */
function volPresc(p,w){const o={};if(!p)return o;const wk=Math.min(Math.max(+w||1,1),weeksOf(p));
  (p.sessions||[]).forEach(s=>(s.exercises||[]).forEach(e=>{const k=e.kind||'load';if(k!=='load'&&k!=='bw'&&k!=='time')return;const g=volGrp(e);if(g)o[g]=(o[g]||0)+setsFor(e,p,wk)}));return o}
/* séries realizadas entre duas datas (inclusive), só séries válidas e feitas */
function volReal(logs,from,to,gm){const o={};(logs||[]).forEach(L=>{if(!L.date||L.date<from||L.date>to)return;
  (L.exercises||[]).forEach(x=>{if(x.kind==='cardio'||x.kind==='wod')return;const n=doneSets(x).length;if(!n)return;const g=volGrp(x,gm);if(g)o[g]=(o[g]||0)+n})});return o}
/* tudo de uma vez para um aluno */
function volCalc(meta,p,w,logs,gm,start,T){
  const M={};Object.keys(meta||{}).forEach(g=>{const n=Math.round(+meta[g]);if(VOL_SET[g]&&n>0)M[g]=n});
  const mon=weekStartISO(T),pm0=addDays(mon,-7),pe=addDays(mon,-1);
  const cur=volReal(logs,mon,T,gm),prev=volReal(logs,pm0,pe,gm),presc=volPresc(p,w);
  const prevTrained=(logs||[]).some(L=>L.date&&L.date>=pm0&&L.date<=pe),under=[],over=[];
  Object.keys(M).forEach(g=>{const m=M[g];
    if(prevTrained&&start<=pm0&&(prev[g]||0)<m-VOL_TOL)under.push({g,n:prev[g]||0,m});// semana fechada: só avalia "abaixo" depois dela terminar
    if((cur[g]||0)>m+VOL_TOL)over.push({g,n:cur[g]||0,m})});// "acima" já vale na semana corrente (séries só aumentam)
  return{meta:M,cur,prev,presc,under,over}}
function volTxt(a){const s=a.slice(0,3).map(x=>`${x.g} ${x.n}/${x.m}`).join(', ');return s+(a.length>3?` e +${a.length-3}`:'')}
function volSum(o){return Object.keys(o).reduce((s,g)=>s+o[g],0)}

/* card da aba Treino da ficha */
function volCard(u){const r=typeof acRowOf==='function'?acRowOf(u):null;if(!r||!r.vol)return'';const v=r.vol;
  const rows=VOL_GROUPS.filter(g=>v.meta[g]||v.presc[g]||v.cur[g]||v.prev[g]);
  let h=`<h3>Séries por grupo muscular</h3><div class="card">`;
  if(!rows.length)h+=`<div class="mu sm">Sem metas definidas e sem séries prescritas no plano ativo.</div>`;
  else{const tp=volSum(v.presc),tc=volSum(v.cur);
    h+=`<div class="row sm" style="margin-bottom:8px"><span class="sp">Séries prescritas por semana</span><b>${tp||'—'}</b></div>
    <div class="vg hd"><span>Grupo</span><span>Meta</span><span>Prescrito</span><span>Esta sem.</span></div>`+rows.map(g=>{
      const m=v.meta[g],c=v.cur[g]||0,pv=v.prev[g]||0,up=v.under.find(x=>x.g===g),ov=v.over.find(x=>x.g===g);
      return`<div class="vg"><span><b>${esc(g)}</b>${m?`<span class="xs ${up?'':'mu'}" style="display:block;${up?'color:var(--warn)':''}">sem. passada ${pv}${up?' · abaixo':''}</span>`:''}</span><span>${m||'—'}</span><span>${v.presc[g]||'—'}</span><span${ov?' style="color:var(--warn);font-weight:700"':''}>${c}${ov?' · acima':''}</span></div>`}).join('')+
      `<div class="row xs mu" style="margin-top:8px"><span class="sp">Total feito nesta semana</span><span>${tc}</span></div>`}
  return h+`<button class="btn block" style="margin-top:10px" data-act="volEdit" data-id="${u.id}">${Object.keys(v.meta).length?'Editar metas':'Definir metas por grupo'}</button></div>`}

let VOLED=null;
function volInputs(meta){return VOL_GROUPS.map(g=>`<div class="vg-in"><span>${esc(g)}</span><input data-vg="${esc(g)}" inputmode="numeric" maxlength="2" placeholder="—" value="${meta&&meta[g]?meta[g]:''}" aria-label="Séries por semana de ${esc(g)}"></div>`).join('')}
function volRead(){const o={};document.querySelectorAll('#modal [data-vg]').forEach(i=>{const n=parseInt(i.value,10);if(n>0&&n<=60)o[i.dataset.vg]=n});return o}
Object.assign(ACT,{
  volEdit:d=>{const u=USERS&&USERS.list.find(x=>x.id===d.id);if(!u)return;const r=acRowOf(u);VOLED={uid:u.id,presc:r&&r.vol?r.vol.presc:{}};
    const cur=(u.info&&u.info.series_meta)||{};
    modal('Séries por semana · '+esc(firstName(u.name)),`<p class="mu sm">Quantas séries por semana cada grupo deve ter. Deixe em branco o que não precisa acompanhar. Você é avisado se o aluno ficar ${VOL_TOL+1} ou mais séries abaixo ou acima da meta.</p>
      <div class="row" style="gap:8px;margin:8px 0"><button class="btn smb sp" data-act="volFill">Copiar do treino</button><button class="btn smb sp" data-act="volClear">Limpar</button></div>${volInputs(cur)}`,
      [{label:'Cancelar'},{label:'Salvar',cls:'pri',keep:true,fn:busy(async()=>{const o=volRead(),val=Object.keys(o).length?o:null;
        const{error}=await SB.from('client_info').upsert({user_id:u.id,series_meta:val,updated_by:ME.id,updated_at:new Date().toISOString()});if(error)throw new Error(friendlyErr(error));
        u.info=Object.assign({},u.info||{},{series_meta:val});ACOMP=null;$('#modal').hidden=true;toast('Metas salvas');render()})}])},
  volFill:()=>{const p=(VOLED&&VOLED.presc)||{};if(!volSum(p)){toast('O plano ativo não tem séries por grupo');return}
    document.querySelectorAll('#modal [data-vg]').forEach(i=>{i.value=p[i.dataset.vg]||''})},
  volClear:()=>{document.querySelectorAll('#modal [data-vg]').forEach(i=>{i.value=''})},
});
