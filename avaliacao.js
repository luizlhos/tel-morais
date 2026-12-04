/* =============================================================================
   avaliacao.js — Avaliação (anamnese) integrada ao app Treino
   • Formulário PÚBLICO na tela de login (sem cadastro) → link por e-mail para criar a senha
   • Área do cliente: vê só as próprias respostas/análise e envia as 4 fotos
   • Master: vê todos os clientes e cria avaliações para eles
   Depende de (globais do index.html, usadas só em tempo de execução):
   SB, sbInit, ME, V, VIEWS, ACT, render, go, hdr, esc, num, toast, modal, confirmBox, $,
   isoToBR, brToISO, ageAt, iso, imcOf, rcqOf, rceOf, bfTape, bfClass, kv, loadUser, sync, USERS
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- configuração (ajuste aqui) ---------- */
  const CFG = {
    BRAND: 'Treino',                 // nome mostrado no formulário e no termo
    // LGPD: responsável pelos dados, encarregado e e-mail vêm da tabela app_settings (Ajustes › Privacidade (LGPD)).
    CONTROLLER: '',                  // responsável pelos dados (nome/empresa). Vazio = "o profissional responsável"
    DPO: '',                         // nome do encarregado de dados
    CONTACT: '',                     // e-mail do encarregado, para pedidos de privacidade. Mostrado no termo se preenchido
    FN: 'public-intake',             // Edge Function pública
    BUCKET: 'assessment-photos',
    CONSENT_VERSION: 'v2-2026-12',   // mude ao alterar o texto do termo
    TURNSTILE_SITEKEY: '',           // opcional: chave do Cloudflare Turnstile (anti-robô). Vazio = desligado
  };

  /* ---------- perguntas (chaves e limites espelham supabase/functions/public-intake/validate.ts) ---------- */
  const PARQ = [
    'Algum médico já disse que você tem problema no coração ou pressão alta?',
    'Você sente dor no peito em repouso, nas atividades do dia a dia ou durante atividade física?',
    'Você perde o equilíbrio por tontura ou perdeu a consciência nos últimos 12 meses?',
    'Você já foi diagnosticado com outra doença crônica (além de coração ou pressão alta)?',
    'Você toma atualmente remédios receitados para alguma doença crônica?',
    'Você tem (ou teve nos últimos 12 meses) problema em ossos, articulações ou tecidos moles que possa piorar com atividade física?',
    'Algum médico já disse que você só deve fazer atividade física com supervisão médica?',
  ];
  const Q = (k, l, t, o) => Object.assign({ k, l, t }, o || {});
  // v3: 5 etapas e 44 perguntas; perguntas repetidas foram unidas (ver OLD_QS)
  const SECTIONS = [
    { t: 'Você e medidas', qs: [
      Q('whatsapp', 'WhatsApp (com DDD)', 'tel', { req: 1, ph: '(11) 99999-0000' }),
      Q('birth', 'Data de nascimento', 'date', { req: 1 }),
      Q('sex', 'Sexo (usado nas fórmulas de cálculo)', 'radio2', { req: 1, opts: [['F', 'Feminino'], ['M', 'Masculino']] }),
      Q('weight', 'Peso atual', 'num', { req: 1, u: 'kg', ph: '68,5', min: 30, max: 300 }),
      Q('goal_weight', 'Peso meta', 'num', { req: 1, u: 'kg', ph: '62', min: 30, max: 300 }),
      Q('height', 'Altura', 'num', { req: 1, u: 'cm', ph: '168', min: 100, max: 230 }),
      Q('bf_scale', '% de gordura da balança (opcional)', 'num', { u: '%', ph: '27,5', min: 3, max: 60,
        help: 'Se a sua balança de bioimpedância informa o percentual de gordura, digite aqui. É uma estimativa: varia com hidratação, horário e refeições. Meça sempre nas mesmas condições (ex.: ao acordar, em jejum).' }),
      Q('neck', 'Pescoço (opcional)', 'num', { u: 'cm', min: 20, max: 80, grp: 'fita', help: 'Com fita métrica. Pescoço + cintura (+ quadril, para mulheres) permitem estimar a gordura pelo método da Marinha dos EUA.' }),
      Q('waist', 'Cintura (opcional)', 'num', { u: 'cm', min: 40, max: 200, grp: 'fita', help: 'Na parte mais estreita do tronco.' }),
      Q('abdomen', 'Abdômen na altura do umbigo (opcional)', 'num', { u: 'cm', grp: 'fita', min: 40, max: 200 }),
      Q('hip', 'Quadril (opcional)', 'num', { u: 'cm', min: 50, max: 200, grp: 'fita', help: 'Na parte mais larga do quadril.' }),
    ] },
    { t: 'Objetivo e rotina', qs: [
      Q('goal', 'Qual é o seu objetivo principal?', 'sel', { req: 1, opts: [['emagrecimento', 'Emagrecimento'], ['hipertrofia', 'Ganho de massa muscular'], ['recomposicao', 'Recomposição corporal'], ['condicionamento', 'Condicionamento físico'], ['saude', 'Saúde e bem-estar'], ['outro', 'Outro (conte nas observações)']] }),
      Q('weight_change', 'Seu peso mudou nos últimos 6 meses? (opcional)', 'sel', { opts: [['nao', 'Não mudou'], ['ganhou', 'Ganhei peso'], ['perdeu', 'Perdi peso'], ['oscila', 'Sobe e desce']] }),
      Q('activity', 'Nível de atividade no dia a dia', 'radio', { req: 1, opts: [['1.2', 'Sedentário', 'Pouco ou nenhum exercício'], ['1.375', 'Leve', '1 a 3 dias por semana'], ['1.55', 'Moderado', '3 a 5 dias por semana'], ['1.725', 'Ativo', '6 a 7 dias por semana'], ['1.9', 'Muito ativo', 'Treino intenso, 2x ao dia']] }),
      Q('work_type', 'Como é o seu trabalho? (opcional)', 'sel', { opts: [['sedentario', 'Sentado a maior parte do tempo'], ['em_pe', 'Em pé / andando'], ['ativo', 'Esforço físico'], ['turnos', 'Turnos / horários variáveis']] }),
      Q('train_hist', 'Você treina atualmente? Conte seu histórico de treino', 'area', { req: 1, max: 600, ph: 'Ex.: musculação 4x por semana há 1 ano; caminhada nos outros dias. Ou: nunca treinei.' }),
      Q('train_days', 'Quantos dias por semana você consegue treinar?', 'sel', { req: 1, int: 1, opts: [0, 1, 2, 3, 4, 5, 6, 7].map(n => [String(n), String(n)]) }),
      Q('train_place', 'Onde você treina (ou pretende treinar)?', 'sel', { opts: [['academia', 'Academia'], ['casa', 'Em casa'], ['ar_livre', 'Ao ar livre'], ['box', 'Box de CrossFit'], ['outro', 'Outro']] }),
    ] },
    { t: 'Saúde', qs: [
      Q('parq', 'Questionário de prontidão para atividade física (PAR-Q)', 'parq', { req: 1 }),
      Q('injuries', 'Você tem lesões, dores ou limitações?', 'area', { req: 1, max: 600, ph: 'Ex.: dor no joelho, lesão no ombro, nenhuma…' }),
      Q('conditions', 'Você tem alguma doença diagnosticada?', 'area', { req: 1, max: 600, ph: 'Ex.: nenhuma' }),
      Q('meds', 'Usa medicamentos ou suplementos?', 'area', { req: 1, max: 600, ph: 'Nome, dose e frequência, se houver. Ou: nenhum.' }),
      Q('allergies', 'Você tem alergias ou intolerâncias alimentares?', 'area', { req: 1, max: 400, ph: 'Ex.: lactose, glúten, frutos do mar, nenhuma…' }),
      Q('pregnancy', 'Você está gestante ou amamentando?', 'sel', { opts: [['nao', 'Não'], ['gestante', 'Gestante'], ['lactante', 'Amamentando']], onlyF: 1 }),
      Q('bowel', 'Funcionamento do intestino (opcional)', 'sel', { opts: [['regular', 'Regular'], ['constipacao', 'Prisão de ventre'], ['diarreia', 'Tendência a diarreia'], ['irregular', 'Irregular']] }),
      Q('smoker', 'Tabagismo (opcional)', 'sel', { opts: [['nao', 'Não fumo'], ['sim', 'Fumo'], ['ex', 'Ex-fumante']] }),
      Q('alcohol', 'Consumo de álcool (opcional)', 'sel', { opts: [['nunca', 'Não bebo'], ['social', 'Socialmente'], ['semanal', 'Toda semana'], ['diario', 'Quase todo dia']] }),
    ] },
    { t: 'Alimentação', qs: [
      Q('diet_type', 'Como é a sua alimentação?', 'sel', { req: 1, opts: [['tudo', 'Como de tudo'], ['sem_carne_vermelha', 'Sem carne vermelha'], ['vegetariano', 'Vegetariano(a)'], ['vegano', 'Vegano(a)'], ['outra', 'Outra restrição (conte nas observações)']] }),
      Q('food_avoid', 'Alimentos que você não come ou não gosta (opcional)', 'area', { max: 300, ph: 'Ex.: fígado, beterraba, peixe…' }),
      Q('food_likes', 'Alimentos que você prefere ou não abre mão (opcional)', 'area', { max: 400, ph: 'Ex.: cuscuz, macaxeira, ovo, frango, banana…', help: 'Os que você acha mais fáceis de comer no dia a dia. Eles entram primeiro no seu cardápio.' }),
      Q('meals', 'Quantas refeições você faz por dia?', 'sel', { req: 1, int: 1, opts: [1, 2, 3, 4, 5, 6, 7, 8].map(n => [String(n), n === 8 ? '8 ou mais' : String(n)]) }),
      Q('meal_times', 'Em quais horários você costuma comer? (opcional)', 'area', { max: 300, ph: 'Ex.: 8h café, 12h almoço, 16h lanche, 20h jantar' }),
      Q('hunger', 'Em que horário sente mais fome? (opcional)', 'sel', { opts: [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite'], ['madrugada', 'Madrugada'], ['igual', 'Igual o dia todo']] }),
      Q('prep', 'Quem prepara a maior parte das suas refeições? (opcional)', 'sel', { opts: [['eu', 'Eu mesmo(a)'], ['outra', 'Outra pessoa da casa'], ['pronta', 'Compro pronta, delivery ou restaurante']] }),
      Q('cook_time', 'Quanto tempo você tem para preparar as refeições? (opcional)', 'sel', { opts: [['15', 'Até 15 minutos'], ['30', '15 a 30 minutos'], ['mais', 'Mais de 30 minutos']] }),
      Q('budget', 'Orçamento para a alimentação (opcional)', 'sel', { opts: [['economico', 'Econômico'], ['medio', 'Médio'], ['livre', 'Sem restrição']] }),
      Q('water', 'Quantos litros de água você bebe por dia?', 'num', { req: 1, u: 'L', ph: '1,8', min: 0, max: 10 }),
      Q('prev_diets', 'Já fez dietas antes? Como foi? (opcional)', 'area', { max: 500 }),
      Q('difficulty', 'Qual a sua maior dificuldade com a alimentação? (opcional)', 'area', { max: 400, ph: 'Ex.: beliscar à noite, falta de tempo, doces, fim de semana…' }),
    ] },
    { t: 'Hábitos e compromisso', qs: [
      Q('sleep_h', 'Quantas horas você dorme por noite?', 'num', { req: 1, u: 'h', ph: '7', min: 2, max: 14 }),
      Q('sleep_q', 'Como é a qualidade do seu sono?', 'sel', { req: 1, opts: [['1', '1 · Muito ruim'], ['2', '2 · Ruim'], ['3', '3 · Regular'], ['4', '4 · Boa'], ['5', '5 · Ótima']] }),
      Q('stress', 'Nível de estresse no dia a dia (opcional)', 'sel', { opts: [['1', '1 · Muito baixo'], ['2', '2 · Baixo'], ['3', '3 · Médio'], ['4', '4 · Alto'], ['5', '5 · Muito alto']] }),
      Q('commit', 'Qual é o seu nível de comprometimento? (1 a 10)', 'sel', { req: 1, int: 1, opts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [String(n), String(n)]) }),
      Q('notes', 'Algo mais que precisamos saber? (opcional)', 'area', { max: 1000, ph: 'Preferências, horários, dificuldades, metas com prazo…' }),
    ] },
  ];
  // perguntas antigas que foram unidas a outras: só para mostrar respostas antigas
  const OLD_QS = [
      Q('diet_restr', 'Você tem alguma restrição alimentar?', 'area', { max: 400 }),
      Q('food_dislikes', 'Alimentos que você não come ou não gosta', 'area', { max: 400 }),
      Q('eats_out', 'Com que frequência come fora de casa?', 'sel', { opts: [['raramente', 'Raramente'], ['1a2', '1 a 2 vezes por semana'], ['3a5', '3 a 5 vezes por semana'], ['todos', 'Quase todos os dias']] }),
      Q('tired', 'Você acorda cansado(a)?', 'sel', { opts: [['nao', 'Não'], ['as_vezes', 'Às vezes'], ['sempre', 'Quase sempre']] }),
  ];
  const QS = SECTIONS.flatMap(s => s.qs);
  const QMAP = Object.fromEntries(QS.map(q => [q.k, q]));
  const MIN_AGE = 18;

  /* ---------- estado ---------- */
  const AV = {
    state: null,           // tela pública: {mode:'form'|'sent'|'activate', ...}
    draft: { name: '', email: '', a: {}, consent: false },
    cache: { mine: null, byUser: {}, all: null, det: {} },
    cf: '', cooldown: 0,
    QS, CFG,
  };

  /* ---------- utilidades ---------- */
  const g = n => (typeof window !== 'undefined' ? window : globalThis)[n];
  const f1 = v => (v == null || isNaN(v) ? '—' : (Math.round(v * 10) / 10).toLocaleString('pt-BR'));
  const optLabel = (q, v) => { const o = (q.opts || []).find(x => String(x[0]) === String(v)); return o ? o[1] : v; };
  const needF = q => !!q.onlyF;

  /* ---------- cálculos / análise ---------- */
  function analyze(row) {
    const a = row.answers || {};
    const w = +row.weight_kg || a.weight || null, h = +row.height_cm || a.height || null;
    const sex = a.sex || '';
    const age = a.birth ? ageAt(a.birth, String(row.created_at || '').slice(0, 10) || undefined) : null;
    const out = { w, h, sex, age, flags: [] };
    out.imc = imcOf(w, h);
    if (w && h && age != null && sex) {
      out.tmb = Math.round(10 * w + 6.25 * h - 5 * age + (sex === 'M' ? 5 : -161));
      const f = +a.activity || null;
      if (f) { out.tdee = Math.round(out.tmb * f); out.factor = f; }
    }
    const waist = +a.waist || null, hip = +a.hip || null;
    out.rcq = rcqOf(waist, hip, sex);
    out.rce = rceOf(waist, h);
    const tape = bfTape({ circ: { neck: +a.neck || 0, waist: waist || 0, abdomen: +a.abdomen || 0, hip: hip || 0 } }, sex, h);
    out.bfTape = tape;
    out.bfScale = row.bf_scale_pct != null ? +row.bf_scale_pct : null;
    const bf = out.bfScale != null ? out.bfScale : (tape ? tape.v : null);
    if (bf != null && w) { out.bf = bf; out.fat = Math.round(w * bf) / 100; out.lean = Math.round((w - out.fat) * 10) / 10; out.bfc = bfClass(bf, sex); }
    if (w) out.waterGoal = Math.round(w * 35 / 100) / 10; // 35 mL/kg
    // alertas
    if ((a.parq || []).some(x => x === true)) out.flags.push('PAR-Q com resposta "Sim": recomenda-se avaliação médica antes de aumentar a intensidade dos treinos.');
    if (a.pregnancy && a.pregnancy !== 'nao') out.flags.push('Gestante/amamentando: plano alimentar e de treino devem ser conduzidos com acompanhamento de saúde.');
    if (out.imc && (out.imc.v < 18.5)) out.flags.push('IMC abaixo de 18,5.');
    if (out.imc && out.imc.v >= 35) out.flags.push('IMC a partir de 35 (obesidade grau II ou maior): priorizar avaliação médica.');
    if (a.sleep_h != null && a.sleep_h < 6) out.flags.push('Sono abaixo de 6 h por noite — pode atrapalhar recuperação e controle do apetite.');
    if (out.bfScale != null && tape && Math.abs(out.bfScale - tape.v) >= 6) out.flags.push('% de gordura da balança e da fita diferem em 6 pontos ou mais — repita as medidas nas mesmas condições.');
    return out;
  }

  /* ---------- CSS ---------- */
  function injectCss() {
    if (typeof document === 'undefined' || document.getElementById('avcss')) return;
    const s = document.createElement('style'); s.id = 'avcss';
    s.textContent = `
.av-exists{border:1px solid var(--warn);background:color-mix(in srgb,var(--warn) 10%,transparent);border-radius:var(--r,14px);padding:12px 14px;margin:10px 0}.av-exists .btn{margin:0}
.av-eyb{font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--ac2,var(--ac));text-transform:uppercase;margin-bottom:8px}
.av-sum{border-top:1px solid var(--s3)}.av-sum:first-child{border-top:none}.av-sum summary{display:flex;align-items:center;gap:10px;padding:12px 0;cursor:pointer;list-style:none}.av-sum summary::-webkit-details-marker{display:none}.av-sum summary>span{flex:1;min-width:0;display:flex;flex-direction:column}.av-sum summary small{color:var(--mu);font-size:13px}.av-sum summary i{color:var(--mu);font-style:normal;transition:transform .15s}.av-sum[open] summary i{transform:rotate(90deg)}
.av-prog{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:4px 0 6px}.av-prog i{height:5px;border-radius:3px;background:var(--s3)}.av-prog i.on{background:var(--ac)}
.av-progl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;font-size:11px;color:var(--mu)}.av-progl .on{color:var(--ac2,var(--ac));font-weight:700}
.av-nav{display:grid;grid-template-columns:110px 1fr;gap:10px;margin-top:14px}.av-nav .btn{margin:0}
.av-more{border:1px dashed var(--s3);border-radius:var(--r,14px);padding:12px 14px;margin:10px 0}.av-more summary{cursor:pointer;list-style:none}.av-more summary::-webkit-details-marker{display:none}.av-more summary small{display:block;color:var(--mu);font-size:13px;margin-top:2px}.av-more[open] summary{margin-bottom:4px}
.av-sec{margin:24px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--mu);font-weight:600}
.av-q{background:var(--s1);border-radius:var(--r,14px);padding:14px;margin:10px 0}
.av-q.err{outline:2px solid var(--bad)}
.av-q .t{display:flex;gap:10px;align-items:flex-start;font-weight:600;margin-bottom:8px;line-height:1.3}
.av-n{flex:none;background:var(--ac);color:#fff;border-radius:999px;min-width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700}
.av-opt{display:flex;gap:10px;align-items:flex-start;background:var(--s2);border:1px solid var(--s3);border-radius:12px;padding:10px 12px;margin:6px 0;cursor:pointer}
.av-opt input{width:auto;margin-top:3px;flex:none}
.av-opt.on{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 12%,var(--s2))}
.av-opt small{display:block;color:var(--mu)}
.av-unit{position:relative}.av-unit input{padding-right:48px}.av-unit span{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--mu);font-size:14px}
.av-msg{color:var(--bad);font-size:13px;margin-top:6px}
.av-help{color:var(--mu);font-size:12px;margin-top:6px}
.av-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none}
.av-parq .row{margin:8px 0 0}.av-parq .qq{padding:10px 0;border-top:1px solid var(--s3)}.av-parq .qq:first-of-type{border-top:0}
.av-ph{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.av-ph .slot{background:var(--s2);border-radius:12px;padding:8px;text-align:center}
.av-ph .ph{width:100%;aspect-ratio:3/4;border-radius:8px;background:var(--s3);display:flex;align-items:center;justify-content:center;overflow:hidden}
.av-ph img{width:100%;height:100%;object-fit:cover}
.av-ph svg{width:46%;height:auto;opacity:.7}
.av-ph .btn{margin-top:8px;width:100%}
.av-guide{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;text-align:left;background:var(--s2);border:1px solid var(--s3);border-radius:12px;padding:10px 12px;margin-bottom:12px;color:var(--tx);font:inherit;cursor:pointer}
.av-guide .t{flex:1}.av-guide .t b{display:block}
.av-ph .hint{font-size:11.5px;color:var(--mu);line-height:1.25;margin-top:2px}
.gp-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px}
.gp-strip figure{margin:0;text-align:center}
.gp-strip img{width:100%;aspect-ratio:3/10;object-fit:contain;background:var(--s3);border-radius:8px;display:block}
.gp-strip .n{display:inline-flex;width:22px;height:22px;border-radius:50%;background:var(--ac);color:#fff;font-weight:700;font-size:13px;align-items:center;justify-content:center;margin:6px 0 2px}
.gp-strip b{display:block;font-size:13px}.gp-strip span.d{display:block;font-size:11.5px;color:var(--mu);line-height:1.25}
.gp-h{font-weight:700;margin:16px 0 4px;font-size:15px}
.gp-ul{margin:0;padding:0;list-style:none}.gp-ul li{padding:5px 0 5px 24px;position:relative;font-size:14px;line-height:1.35}.gp-ul li:before{content:'✓';position:absolute;left:0;color:var(--ac);font-weight:700}
.av-note{background:var(--s2);border-left:4px solid var(--ac);border-radius:10px;padding:10px 12px;font-size:13px;margin:10px 0}
.av-top{display:flex;gap:10px;align-items:center;margin:8px 0 4px}
html[data-theme=light] .av-n{color:#fff}
html[data-theme=light] .av-q{box-shadow:0 1px 2px rgba(16,24,40,.06)}
`;
    document.head.appendChild(s);
  }

  /* ---------- formulário ---------- */
  function fig(kind) {
    const side = kind === 'left' || kind === 'right';
    const x = side ? 0 : 6;
    return `<svg viewBox="0 0 60 120" aria-hidden="true"><circle cx="30" cy="12" r="9" fill="#5b8cff"/>${side
      ? '<rect x="22" y="24" width="16" height="42" rx="7" fill="#5b8cff"/><rect x="25" y="64" width="10" height="50" rx="4" fill="#9097a6"/>'
      : `<rect x="${14 + x - 6}" y="24" width="${32 - 2 * (x - 6)}" height="42" rx="7" fill="#5b8cff"/><rect x="${6}" y="26" width="7" height="40" rx="3" fill="#5b8cff"/><rect x="47" y="26" width="7" height="40" rx="3" fill="#5b8cff"/><rect x="19" y="64" width="9" height="50" rx="4" fill="#9097a6"/><rect x="32" y="64" width="9" height="50" rx="4" fill="#9097a6"/>`}</svg>`;
  }

  function qHtml(q, val, n, A) {
    const id = 'av_' + q.k, v = val == null ? '' : val;
    const hidden = needF(q) && A.sex !== 'F';
    let body = '';
    if (q.t === 'tel') body = `<input id="${id}" type="tel" inputmode="tel" autocomplete="tel" placeholder="${esc(q.ph || '')}" value="${esc(v)}">`;
    else if (q.t === 'date') body = `<input id="${id}" data-mask="date" inputmode="numeric" maxlength="10" placeholder="DD/MM/AAAA" autocomplete="bday" value="${esc(v)}">`;
    else if (q.t === 'num') body = `<div class="av-unit"><input id="${id}" inputmode="decimal" placeholder="${esc(q.ph || '')}" value="${esc(v)}"><span>${esc(q.u || '')}</span></div>`;
    else if (q.t === 'sel') body = `<select id="${id}"><option value="">Selecione…</option>${q.opts.map(([o, l]) => `<option value="${esc(o)}" ${String(o) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    else if (q.t === 'area') body = `<textarea id="${id}" rows="2" maxlength="${q.max || 500}" placeholder="${esc(q.ph || '')}">${esc(v)}</textarea>`;
    else if (q.t === 'radio2') body = `<div class="grid2">${q.opts.map(([o, l]) => `<label class="av-opt ${String(o) === String(v) ? 'on' : ''}"><input type="radio" name="${id}" value="${esc(o)}" ${String(o) === String(v) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div>`;
    else if (q.t === 'radio') body = q.opts.map(([o, l, d]) => `<label class="av-opt ${String(o) === String(v) ? 'on' : ''}"><input type="radio" name="${id}" value="${esc(o)}" ${String(o) === String(v) ? 'checked' : ''}><span><b>${esc(l)}</b> <span class="mu xs">×${esc(String(o).replace(".", ","))}</span><small>${esc(d || '')}</small></span></label>`).join('');
    else if (q.t === 'parq') {
      const arr = Array.isArray(v) ? v : [];
      body = `<div class="av-parq">${PARQ.map((t, i) => `<div class="qq"><div class="sm">${i + 1}. ${esc(t)}</div><div class="row">${[['1', 'Sim'], ['0', 'Não']].map(([o, l]) => `<label class="av-opt ${arr[i] === (o === '1') ? 'on' : ''}" style="margin:6px 0;flex:1"><input type="radio" name="av_parq${i}" value="${o}" ${arr[i] === (o === '1') ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`).join('')}</div>`;
    }
    return `<div class="av-q" id="avc_${q.k}" data-q="${q.k}" ${hidden ? 'hidden' : ''}><div class="t"><span class="av-n">${n}</span><span>${esc(q.l)}</span></div>${body}${q.help ? `<div class="av-help">${esc(q.help)}</div>` : ''}<div class="av-msg" id="avm_${q.k}" hidden></div></div>`;
  }

  function formHtml(mode, ctx) {
    const D = AV.draft, A = D.a, last = SECTIONS.length - 1, st = Math.min(AV.step || 0, last);
    AV.formMode = mode;
    let n = 0, h = `<div class="av-prog" aria-label="Etapa ${st + 1} de ${SECTIONS.length}">${SECTIONS.map((x, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div><div class="av-progl">${SECTIONS.map((x, i) => `<span class="${i === st ? 'on' : ''}">${esc(x.t)}</span>`).join('')}</div>`;
    h += `<div class="av-step" data-st="0" ${st !== 0 ? 'hidden' : ''}>`;
    if (mode === 'public') {
      h += `<div class="av-q" id="avc_name"><div class="t"><span class="av-n">${++n}</span><span>Nome completo</span></div><input id="av_name" autocomplete="name" maxlength="80" value="${esc(D.name)}"><div class="av-msg" id="avm_name" hidden></div></div>`;
      h += `<div class="av-q" id="avc_email"><div class="t"><span class="av-n">${++n}</span><span>E-mail</span></div><input id="av_email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" maxlength="254" value="${esc(D.email)}"><div class="av-help">Enviaremos para este e-mail um código para você criar sua senha e ver sua análise.</div><div class="av-msg" id="avm_email" hidden></div></div>`;
      h += `<div class="av-exists" id="avExists" ${AV.exists ? '' : 'hidden'}><b>Este e-mail já está cadastrado.</b><div class="sm">Se você já é aluno, entre com sua senha. Esqueceu a senha? Use "Criar ou redefinir minha senha". Se o seu acesso estiver desativado, fale com o seu treinador.</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn smb sp" data-act="avClose">Entrar</button><button class="btn smb sp" data-act="avOpenResend">Criar ou redefinir senha</button></div></div>`;
    }
    if (mode !== 'public') {
      h += `<div class="av-q" id="avc_name"><div class="t"><span class="av-n">${++n}</span><span>${mode === 'master' ? 'Nome do aluno' : 'Seu nome'}</span></div><input id="av_name" autocomplete="name" maxlength="80" value="${esc(D.name)}"><div class="av-help">É o nome de exibição no app${mode === 'master' ? ' para este aluno' : ''}. Alterar aqui também altera no Perfil.</div><div class="av-msg" id="avm_name" hidden></div></div>`;
    }
    SECTIONS.forEach((s, si) => {
      if (si > 0) h += `</div><div class="av-step" data-st="${si}" ${st !== si ? 'hidden' : ''}>`;
      h += `<div class="av-sec">Etapa ${si + 1} de ${SECTIONS.length} · ${esc(s.t)}</div>`;
      const fita = s.qs.filter(q => q.grp === 'fita');
      for (const q of s.qs) {
        if (q === fita[0]) h += `<details class="av-more" ${fita.some(x => A[x.k] != null && A[x.k] !== '') ? 'open' : ''}><summary><b>Medidas com fita</b> <span class="mu">(opcional)</span><small>Pescoço, cintura, abdômen e quadril. Seu treinador também pode medir na avaliação física.</small></summary>`;
        const hide = needF(q) && A.sex !== 'F'; h += qHtml(q, A[q.k], hide ? '' : ++n, A);
        if (q === fita[fita.length - 1]) h += `</details>`;
      }
      if (si < last) h += `<div class="av-nav">${si > 0 ? '<button class="btn" data-act="avStep" data-d="-1">Voltar</button>' : '<span></span>'}<button class="btn pri" data-act="avStep" data-d="1">Continuar</button></div>`;
    });
    if (mode !== 'master') loadLgpd();
    h += `<div class="av-sec">Consentimento</div><div class="av-q" id="avc_consent"><label class="av-opt ${D.consent ? 'on' : ''}" style="margin:0"><input type="checkbox" id="av_consent" ${D.consent ? 'checked' : ''}><span class="sm" id="av_consent_txt"${mode === 'master' ? ' data-master="1"' : ''}>${consentText(mode)}</span></label><div class="av-msg" id="avm_consent" hidden></div></div>`;
    if (mode === 'public') {
      h += `<input class="av-hp" id="av_hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">`;
      if (CFG.TURNSTILE_SITEKEY) h += `<div id="avCf" style="margin:12px 0"></div>`;
      h += `<div class="av-note">📷 As <b>4 fotos</b> (frente, costas e lados) são enviadas depois, dentro do app, quando você criar sua senha.</div>`;
    }
    h += `<div id="avErr" class="av-msg" hidden></div><div class="av-nav"><button class="btn" data-act="avStep" data-d="-1">Voltar</button><button class="btn pri" data-act="avSubmit" id="avBtn">${mode === 'public' ? 'Enviar avaliação' : 'Salvar avaliação'}</button></div>`;
    h += `<p class="mu xs" style="margin-top:10px">Esta avaliação não substitui avaliação médica. Use o resultado como ponto de partida.</p></div>`;
    return h;
  }

  /* ---------- LGPD: dados do responsável e do encarregado (tabela app_settings, leitura pública) ---------- */
  function consentText(mode) {
    if (mode === 'master') return 'Confirmo que o cliente foi informado e autorizou o registro destes dados pessoais, inclusive de saúde, para elaboração do plano alimentar e de treino.';
    const who = CFG.CONTROLLER ? esc(CFG.CONTROLLER) : 'o profissional responsável pelo seu acompanhamento';
    const dpo = CFG.DPO ? 'com o encarregado de dados, ' + esc(CFG.DPO) + (CFG.CONTACT ? ', pelo e-mail ' + esc(CFG.CONTACT) : '') : CFG.CONTACT ? 'pelo e-mail ' + esc(CFG.CONTACT) : 'falando com o profissional';
    return `Declaro ter 18 anos ou mais e autorizo ${who} a tratar meus dados pessoais, inclusive <b>dados de saúde e fotos</b> (dados sensíveis), para elaborar meu plano alimentar e de treino. Os dados ficam acessíveis só a mim e ao profissional responsável. Posso revogar este consentimento e pedir a exclusão dos meus dados a qualquer momento pelo próprio app (Minha avaliação → Excluir) ou ${dpo}.`;
  }
  function applyLgpd(d) {
    CFG.CONTROLLER = (d && d.controller_name) || ''; CFG.DPO = (d && d.dpo_name) || ''; CFG.CONTACT = (d && d.dpo_email) || '';
    const el = document.getElementById('av_consent_txt'); if (el && !el.dataset.master) el.innerHTML = consentText('public');
  }
  function loadLgpd(force) {
    const sb = typeof SB !== 'undefined' ? SB : null;
    if ((AV.lgpd && !force) || !sb) return AV.lgpd || null;
    AV.lgpd = { loading: true };
    AV.lgpdP = Promise.resolve(sb.from('app_settings').select('controller_name,dpo_name,dpo_email').eq('id', 1).maybeSingle())
      .then(({ data, error }) => { AV.lgpd = error ? { err: error.message } : (data || {}); if (!error) applyLgpd(data); })
      .catch(e => { AV.lgpd = { err: String(e && e.message || e) }; });
    return AV.lgpd;
  }

  function renumber() {
    let n = 0;
    document.querySelectorAll('#avForm .av-q').forEach(c => {
      if (c.hidden || c.id === 'avc_consent') return;
      const b = c.querySelector('.av-n'); if (b) b.textContent = ++n;
    });
  }

  function readDraft() {
    const form = document.getElementById('avForm'); if (!form) return;
    const D = AV.draft, A = D.a;
    const nm = document.getElementById('av_name'), em = document.getElementById('av_email');
    if (nm) D.name = nm.value; if (em) D.email = em.value;
    for (const q of QS) {
      if (q.t === 'radio2' || q.t === 'radio') { const r = form.querySelector(`input[name="av_${q.k}"]:checked`); A[q.k] = r ? r.value : ''; }
      else if (q.t === 'parq') A.parq = PARQ.map((_, i) => { const r = form.querySelector(`input[name="av_parq${i}"]:checked`); return r ? r.value === '1' : null; });
      else { const el = document.getElementById('av_' + q.k); if (el) A[q.k] = el.value; }
    }
    const c = document.getElementById('av_consent'); if (c) D.consent = c.checked;
  }

  // converte o rascunho em respostas "limpas" e valida (mesmas regras do servidor)
  function collect(mode) {
    const D = AV.draft, A = D.a, out = {}, err = {};
    const isF = A.sex === 'F';
    if ((D.name || '').trim().length < 2) err.name = mode === 'public' ? 'Informe seu nome completo.' : 'Informe o nome.';
    if (mode === 'public') {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test((D.email || '').trim())) err.email = 'E-mail inválido.';
    }
    for (const q of QS) {
      const raw = A[q.k], req = !!q.req || (q.k === 'pregnancy' && isF);
      if (needF(q) && !isF) continue;
      if (q.t === 'parq') {
        if (!Array.isArray(raw) || raw.length !== PARQ.length || raw.some(x => typeof x !== 'boolean')) err.parq = 'Responda todas as perguntas (Sim ou Não).'; else out.parq = raw;
        continue;
      }
      if (raw == null || String(raw).trim() === '') { if (req) err[q.k] = 'Campo obrigatório.'; continue; }
      if (q.t === 'num') {
        const x = num(raw);
        if (x == null || x < q.min || x > q.max || (q.int && !Number.isInteger(x))) err[q.k] = `Informe um valor entre ${q.min} e ${q.max}.`; else out[q.k] = x;
      } else if (q.t === 'sel' || q.t === 'radio' || q.t === 'radio2') {
        if (!q.opts.some(o => String(o[0]) === String(raw))) err[q.k] = 'Opção inválida.';
        else out[q.k] = q.int ? Number(raw) : String(raw);
      } else if (q.t === 'area') {
        const s = String(raw).replace(/\r\n?/g, '\n').trim();
        if (s.length > q.max) err[q.k] = `Máximo de ${q.max} caracteres.`; else if (s) out[q.k] = s; else if (req) err[q.k] = 'Campo obrigatório.';
      } else if (q.t === 'tel') {
        const d = String(raw).replace(/\D/g, '');
        if (d.length < 10 || d.length > 13) err[q.k] = 'WhatsApp inválido (com DDD).'; else out[q.k] = d;
      } else if (q.t === 'date') {
        const isoD = brToISO(raw);
        if (!isoD) err[q.k] = 'Data inválida (DD/MM/AAAA).';
        else { const ag = ageAt(isoD); if (ag < MIN_AGE) err[q.k] = 'Esta avaliação é para maiores de 18 anos.'; else if (ag > 100) err[q.k] = 'Data inválida.'; else out[q.k] = isoD; }
      }
    }
    if (!D.consent) err.consent = 'É necessário marcar o consentimento para continuar.';
    return { out, err };
  }

  // 1º passo do formulário público: o e-mail já é de um aluno? (falha de rede: segue; o servidor confere de novo no envio)
  async function emailExists(email) {
    const em = String(email || '').trim().toLowerCase(); if (!em || !navigator.onLine || !sbInit()) return false;
    if (AV.checked && AV.checked.email === em) return AV.checked.exists;
    try { const { data, error } = await SB.functions.invoke(CFG.FN, { body: { action: 'check', email: em } }); if (error || !data) return false; AV.checked = { email: em, exists: !!data.exists }; return !!data.exists; } catch (e) { return false; }
  }
  function stepOf(k) { if (k === 'name' || k === 'email') return 0; if (k === 'consent' || k === 'form') return SECTIONS.length - 1; const i = SECTIONS.findIndex(s => s.qs.some(q => q.k === k)); return i < 0 ? (AV.step || 0) : i; }
  function stepErrors(err) { const st = AV.step || 0, e = {}; for (const k in err) if (stepOf(k) === st) e[k] = err[k]; return e; }
  function showErrors(err) {
    const keys = Object.keys(err), st = AV.step || 0;
    const lo = keys.length ? Math.min(...keys.map(stepOf)) : st;
    if (lo !== st) { AV.step = lo; render(); setTimeout(() => showErrors(err), 0); return; }
    document.querySelectorAll('#avForm .av-q.err').forEach(c => c.classList.remove('err'));
    document.querySelectorAll('#avForm .av-msg').forEach(m => { m.hidden = true; });
    let first = null;
    for (const [k, msg] of Object.entries(err)) {
      const c = document.getElementById('avc_' + k), m = document.getElementById('avm_' + k);
      if (c) { c.classList.add('err'); const dt = c.closest('details'); if (dt) dt.open = true; if (!first && !c.closest('.av-step[hidden]')) first = c; }
      if (m) { m.textContent = msg; m.hidden = false; }
    }
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function fnError(error) {
    let j = null; try { j = await error.context.json(); } catch (e) { /* sem corpo */ }
    return j || { error: 'network' };
  }

  async function submit(mode, ctx) {
    readDraft();
    const { out, err } = collect(mode);
    if (Object.keys(err).length) { showErrors(err); toast('Revise os campos destacados'); return; }
    const btn = document.getElementById('avBtn'), msg = document.getElementById('avErr');
    msg.hidden = true;
    if (!navigator.onLine) { msg.textContent = 'Sem internet. Conecte-se para enviar.'; msg.hidden = false; return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Enviando…';
    try {
      if (!sbInit()) throw new Error('Servidor não configurado.');
      if (mode === 'public') {
        const hp = (document.getElementById('av_hp') || {}).value || '';
        const { data, error } = await SB.functions.invoke(CFG.FN, { body: { action: 'submit', name: AV.draft.name.trim(), email: AV.draft.email.trim(), answers: out, consent: { accepted: true, version: CFG.CONSENT_VERSION }, hp, cf_token: AV.cf } });
        if (error) {
          const j = await fnError(error);
          if (j.error === 'exists') { AV.exists = true; AV.checked = { email: AV.draft.email.trim().toLowerCase(), exists: true }; showErrors({ email: 'Este e-mail já está cadastrado.' }); toast('Este e-mail já está cadastrado'); return; }
          if (j.error === 'validation') { showErrors(j.fields || {}); toast('Revise os campos destacados'); }
          else msg.textContent = j.error === 'rate_limited' ? 'Muitas tentativas. Aguarde um pouco e tente de novo.'
            : j.error === 'captcha' ? 'Não foi possível confirmar que você não é um robô. Recarregue e tente de novo.'
            : j.error === 'email_failed' ? 'Suas respostas foram salvas, mas não conseguimos enviar o e-mail. Use "Reenviar e-mail" na próxima tela.'
            : 'Não foi possível enviar agora. Tente novamente em instantes.';
          if (j.error === 'email_failed') { AV.state = { mode: 'sent', email: AV.draft.email.trim(), warn: true }; clearDraft(); render(); return; }
          if (j.error !== 'validation') msg.hidden = false;
          return;
        }
        AV.state = { mode: 'sent', email: AV.draft.email.trim() }; clearDraft(); render(); scrollTo(0, 0); return;
      }
      const uid = mode === 'master' ? ctx.uid : ME.id;
      const nm = (AV.draft.name || '').replace(/\s+/g, ' ').trim(), oldNm = mode === 'master' ? (ctx.name || '') : (ME.name || '');
      if (nm && nm !== oldNm && window.setProfileName) { try { await window.setProfileName(uid, nm); if (ctx) ctx.name = nm; } catch (e) { toast('Avaliação salva, mas o nome não foi alterado: ' + e.message); } }
      const row = { user_id: uid, created_by: ME.id, source: mode === 'master' ? 'master' : 'self', weight_kg: out.weight, height_cm: out.height, bf_scale_pct: out.bf_scale ?? null, answers: out, consent_version: CFG.CONSENT_VERSION, consent_at: new Date().toISOString() };
      const { data, error } = await SB.from('assessments').insert(row).select('id').single();
      if (error) throw new Error(friendlyErr(error));
      clearDraft(); AV.cache.mine = null; delete AV.cache.byUser[uid]; AV.cache.all = null;
      toast('Avaliação salva');
      V.stack.pop(); go('avdet', { id: data.id, uid });
    } catch (e) { msg.textContent = e.message || String(e); msg.hidden = false; }
    finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = label; } }
  }

  function clearDraft() { AV.draft = { name: '', email: '', a: {}, consent: false }; AV.step = 0; AV.exists = false; }

  /* ---------- telas PÚBLICAS (sem login) ---------- */
  function pubHeader(title, sub) {
    return `<div class="av-top"><button class="bk" data-act="avClose" aria-label="Voltar" style="background:var(--s2);border:0;color:var(--tx);width:38px;height:38px;border-radius:12px;font-size:26px;line-height:1">‹</button><div style="min-width:0"><h1 style="margin:0">${esc(title)}</h1>${sub ? `<div class="mu sm">${sub}</div>` : ''}</div></div>`;
  }

  function viewPublic() {
    const s = AV.state;
    if (s.mode === 'form') {
      return `<div style="max-width:560px;margin:0 auto">${pubHeader('Avaliação gratuita', '4 etapas · leva uns 5 minutos')}
        <div class="av-note">Responda com calma. Ao enviar, você recebe por e-mail um <b>código de acesso</b> para criar sua senha; só então terá acesso à sua análise. Seus dados de saúde ficam visíveis apenas para você e para o profissional responsável.</div>
        <div id="avForm">${formHtml('public')}</div></div>`;
    }
    if (s.mode === 'sent') {
      return `<div class="login" style="max-width:420px">${s.warn ? '<h1>⚠️ Quase lá</h1><p class="mu">Suas respostas foram salvas, mas o e-mail não saiu. Toque em <b>Reenviar código</b>.</p>' : '<h1>📬 Confira seu e-mail</h1><p class="mu">Enviamos um <b>código de acesso</b> para <b>' + esc(s.email) + '</b>. Digite-o no próximo passo para criar sua senha e ver sua análise.</p>'}
        <p class="mu sm">Não chegou em alguns minutos? Veja a caixa de spam. O código vale por 1 hora e é de uso único.</p>
        <button class="btn pri block" data-act="avOpenCode" data-email="${esc(s.email)}" style="margin-top:10px">Digitar o código</button>
        <button class="btn block" data-act="avResend" id="avRsBtn" data-email="${esc(s.email)}">Reenviar código</button>
        <div id="avRsMsg" class="sm mu" style="min-height:20px;margin-top:8px"></div>
        <button class="btn ghost block" data-act="avClose">Voltar ao login</button></div>`;
    }
    if (s.mode === 'resend') {
      return `<div class="login" style="max-width:420px"><h1>Criar ou redefinir senha</h1><p class="mu">Digite o e-mail da sua avaliação. Se houver conta, enviaremos um código de acesso.</p>
        <label class="f"><span>E-mail</span><input id="av_rsEmail" type="email" autocomplete="email" autocapitalize="off"></label>
        <div id="avRsMsg" class="sm" style="min-height:20px;margin-top:8px"></div>
        <button class="btn pri block" data-act="avResend" id="avRsBtn">Enviar código</button>
        <button class="btn block" data-act="avOpenCode">Já tenho um código</button>
        <button class="btn ghost block" data-act="avClose">Voltar ao login</button></div>`;
    }
    if (s.mode === 'code') {
      return `<div class="login" style="max-width:420px"><h1>Criar sua senha</h1><p class="mu">Digite o código que enviamos por e-mail e escolha sua senha (mínimo 8 caracteres, com letras e números).</p>
        <label class="f"><span>E-mail</span><input id="av_cdEmail" type="email" autocomplete="email" autocapitalize="off" value="${esc(s.email || '')}"></label>
        <label class="f"><span>Código do e-mail</span><input id="av_cdCode" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="somente números"></label>
        <label class="f"><span>Nova senha</span><input id="av_pw1" type="password" autocomplete="new-password"></label>
        <label class="f"><span>Repita a senha</span><input id="av_pw2" type="password" autocomplete="new-password"></label>
        <div id="avPwMsg" class="sm" style="color:var(--bad);min-height:20px"></div>
        <button class="btn pri block" data-act="avCode" id="avPwBtn">Salvar e entrar</button>
        <button class="btn block" data-act="avOpenResend">Pedir novo código</button>
        <button class="btn ghost block" data-act="avClose">Voltar ao login</button></div>`;
    }
    if (s.mode === 'activate') {
      if (s.phase === 'checking') return `<div class="login"><h1>Verificando link…</h1><p class="mu">Só um instante.</p></div>`;
      if (s.phase === 'invalid') return `<div class="login"><h1>Link inválido ou expirado</h1><p class="mu">Os acessos por e-mail são de uso único e expiram em 1 hora. Peça um novo código.</p>
        <button class="btn pri block" data-act="avOpenResend">Receber novo código</button><button class="btn ghost block" data-act="avClose">Voltar ao login</button></div>`;
      return `<div class="login"><h1>Crie sua senha</h1><p class="mu">Ela dá acesso à sua avaliação e ao app. Use no mínimo 8 caracteres, com letras e números.</p>
        <label class="f"><span>Senha</span><input id="av_pw1" type="password" autocomplete="new-password"></label>
        <label class="f"><span>Repita a senha</span><input id="av_pw2" type="password" autocomplete="new-password"></label>
        <div id="avPwMsg" class="sm" style="color:var(--bad);min-height:20px"></div>
        <button class="btn pri block" data-act="avSetPw" id="avPwBtn">Salvar e entrar</button></div>`;
    }
    return null;
  }

  function takeover() {
    if (!AV.state) return null;
    const h = viewPublic();
    if (h && typeof document !== 'undefined') {
      document.body.classList.add('nologin');
      if (AV.state.mode === 'form') setTimeout(mountForm, 0);
    }
    return h;
  }

  function mountForm() {
    if (!document.getElementById('avForm') || !CFG.TURNSTILE_SITEKEY || !document.getElementById('avCf') || AV.cfMounted === document.getElementById('avCf')) return;
    const draw = () => { if (window.turnstile) { window.turnstile.render('#avCf', { sitekey: CFG.TURNSTILE_SITEKEY, callback: t => { AV.cf = t; }, 'expired-callback': () => { AV.cf = ''; } }); AV.cfMounted = document.getElementById('avCf'); } };
    if (window.turnstile) return draw();
    const sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; sc.async = true; sc.onload = draw; document.head.appendChild(sc);
  }

  /* ---------- ativação do link do e-mail ---------- */
  async function activate(token) {
    try {
      if (!sbInit()) throw new Error('config');
      const { data, error } = await SB.auth.verifyOtp({ token_hash: token, type: 'recovery' });
      if (error || !data || !data.session) { AV.state = { mode: 'activate', phase: 'invalid' }; render(); return; }
      AV.state = { mode: 'activate', phase: 'setpw' }; render();
    } catch (e) { AV.state = { mode: 'activate', phase: 'invalid' }; render(); }
  }

  function pwProblem(p1, p2) {
    if (p1.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (!/[A-Za-z]/.test(p1) || !/\d/.test(p1)) return 'Use letras e números.';
    if (p1 !== p2) return 'As senhas não conferem.';
    return '';
  }

  // código de acesso do e-mail → valida → grava a senha → entra
  async function codeLogin() {
    const email = $('#av_cdEmail').value.trim().toLowerCase(), code = $('#av_cdCode').value.replace(/\D/g, '');
    const p1 = $('#av_pw1').value, p2 = $('#av_pw2').value, msg = $('#avPwMsg'), btn = $('#avPwBtn');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { msg.textContent = 'Informe o e-mail da sua avaliação.'; return; }
    if (code.length < 6) { msg.textContent = 'Digite o código completo que chegou no e-mail.'; return; }
    const bad = pwProblem(p1, p2); if (bad) { msg.textContent = bad; return; }
    btn.disabled = true; btn.textContent = 'Verificando…'; msg.textContent = '';
    try {
      if (!sbInit()) throw new Error('config');
      const { data, error } = await SB.auth.verifyOtp({ email, token: code, type: 'recovery' });
      if (error || !data || !data.session) { msg.textContent = 'Código inválido ou expirado. Confira o e-mail ou peça um novo código.'; return; }
      btn.textContent = 'Salvando…';
      await savePassword(p1, msg);
    } catch (e) { msg.textContent = friendlyErr(e); }
    finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = 'Salvar e entrar'; } }
  }

  async function savePassword(p1, msg) {
    const { error } = await SB.auth.updateUser({ password: p1 });
    if (error) { msg.textContent = /same|different/i.test(error.message) ? 'Escolha uma senha diferente da anterior.' : /weak|pwned|compromis/i.test(error.message) ? 'Essa senha é fraca ou apareceu em vazamentos. Escolha outra.' : error.message; return; }
    await enter();
  }

  async function setPassword() {
    const p1 = $('#av_pw1').value, p2 = $('#av_pw2').value, msg = $('#avPwMsg'), btn = $('#avPwBtn');
    const bad = pwProblem(p1, p2); if (bad) { msg.textContent = bad; return; }
    btn.disabled = true; btn.textContent = 'Salvando…'; msg.textContent = '';
    try {
      const { error } = await SB.auth.updateUser({ password: p1 });
      if (error) { msg.textContent = /same|different/i.test(error.message) ? 'Escolha uma senha diferente da anterior.' : /weak|pwned|compromis/i.test(error.message) ? 'Essa senha é fraca ou apareceu em vazamentos. Escolha outra.' : error.message; return; }
      await enter();
    } catch (e) { msg.textContent = friendlyErr(e); }
    finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = 'Salvar e entrar'; } }
  }

  // mesmo caminho do login normal
  async function enter() {
    const { data: u } = await SB.auth.getUser();
    const uid = u && u.user && u.user.id;
    const { data: p, error } = await SB.from('profiles').select('id,name,email,role,active').eq('id', uid).single();
    if (error || !p || !p.active) { await SB.auth.signOut({ scope: 'local' }); AV.state = null; render(); toast('Conta indisponível. Fale com o administrador.'); return; }
    ME = p; localStorage.setItem('telm.me', JSON.stringify(ME)); localStorage.setItem('telm.lastEmail', p.email || '');
    loadUser(); V.tab = 'hoje'; V.stack = []; AV.state = null; AV.cache = { mine: null, byUser: {}, all: null, det: {} };
    render();
    try { await sync(); } catch (e) { /* offline: segue */ }
    go('aval', { welcome: 1 });
  }

  async function resend(btn) {
    const el = document.getElementById('av_rsEmail');
    const email = (el ? el.value : btn.dataset.email || '').trim();
    const msg = document.getElementById('avRsMsg');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) { msg.textContent = 'Informe um e-mail válido.'; msg.style.color = 'var(--bad)'; return; }
    if (Date.now() < AV.cooldown) { msg.textContent = 'Aguarde um instante antes de pedir de novo.'; return; }
    btn.disabled = true;
    try {
      if (!sbInit()) throw new Error('config');
      const { error } = await SB.functions.invoke(CFG.FN, { body: { action: 'resend', email, cf_token: AV.cf } });
      if (error) { const j = await fnError(error); msg.style.color = 'var(--bad)'; msg.textContent = j.error === 'rate_limited' ? 'Muitas tentativas. Tente mais tarde.' : 'Não foi possível enviar agora.'; return; }
      AV.cooldown = Date.now() + 60000;
      if (el) { AV.state = { mode: 'code', email }; render(); toast('Se houver conta com este e-mail, enviamos um código.'); return; }
      msg.style.color = 'var(--ok)'; msg.textContent = 'Se houver uma conta com este e-mail, um novo código foi enviado.';
    } catch (e) { msg.style.color = 'var(--bad)'; msg.textContent = 'Sem conexão.'; }
    finally { if (btn.isConnected) btn.disabled = false; }
  }

  /* ---------- análise: HTML ---------- */
  // v2: números em quadrinhos; respostas resumidas por etapa, abrindo ao tocar
  const clrOf = c => c === 'ok' ? 'var(--ok)' : c === 'bad' ? 'var(--bad)' : c === 'warn' ? 'var(--warn)' : 'var(--mu)';
  const tile = (l, v, s, c) => `<div><span>${l}</span><b>${v}</b>${s ? `<span style="color:${clrOf(c)};font-weight:${c ? 700 : 400}">${s}</span>` : ''}</div>`;
  function resultHtml(row) {
    const R = analyze(row), a = row.answers || {};
    let h = '';
    if (R.flags.length) h += R.flags.map(f => `<div class="sug down" style="margin:8px 0">⚠️ ${esc(f)}</div>`).join('');
    const t = [];
    t.push(tile(a.goal_weight ? 'Peso · meta' : 'Peso', R.w ? f1(R.w) + ' kg' : '—', a.goal_weight ? 'meta ' + f1(a.goal_weight) + ' kg' : '', a.goal_weight ? 'ok' : ''));
    if (R.imc) t.push(tile('IMC', f1(R.imc.v), R.imc.txt, R.imc.c));
    if (R.tdee) t.push(tile('Gasto diário', R.tdee.toLocaleString('pt-BR') + ' kcal', 'basal ' + R.tmb.toLocaleString('pt-BR') + ' kcal'));
    else if (R.tmb) t.push(tile('Metabolismo basal', R.tmb.toLocaleString('pt-BR') + ' kcal', 'Mifflin-St Jeor'));
    if (R.bf != null) t.push(tile('% de gordura', f1(R.bf) + ' %', (R.bfScale != null ? 'balança' : 'fita') + (R.bfc ? ' · ' + R.bfc.txt : ''), R.bfc ? R.bfc.c : ''));
    if (R.waterGoal) t.push(tile('Água', f1(R.waterGoal) + ' L/dia', a.water != null ? 'você bebe ' + f1(a.water) + ' L' : '', a.water != null && a.water < R.waterGoal * 0.8 ? 'warn' : 'ok'));
    if (a.sleep_h != null) t.push(tile('Sono', f1(a.sleep_h) + ' h', a.sleep_h < 7 ? 'abaixo de 7 h' : 'dentro do recomendado', a.sleep_h < 7 ? 'warn' : 'ok'));
    h += `<div class="card"><div class="av-eyb">Ponto de partida</div><div class="avt">${t.join('')}</div>`;
    const more = [];
    if (R.fat != null) more.push(kv('Massa gorda / magra', `${f1(R.fat)} / ${f1(R.lean)} kg`));
    if (R.rcq) more.push(kv('Cintura/quadril', R.rcq.v.toString().replace('.', ','), R.rcq.txt, R.rcq.c));
    if (R.rce) more.push(kv('Cintura/altura', R.rce.v.toString().replace('.', ','), R.rce.txt, R.rce.c));
    if (R.bfScale != null && R.bfTape) more.push(kv('% gordura · fita', f1(R.bfTape.v) + ' %', R.bfTape.method));
    if (more.length) h += `<div style="margin-top:8px">${more.join('')}</div>`;
    h += `<p class="mu xs" style="margin:8px 0 0">Estimativas por fórmulas de campo. Não substituem avaliação profissional.${R.bfScale != null ? ' O % da balança oscila com hidratação, horário e refeições.' : ''}</p></div>`;
    return h;
  }

  const SUMMARY = { 'Você e medidas': ['weight', 'height'], 'Objetivo e rotina': ['goal', 'train_days', 'train_place'], 'Saúde': ['injuries'], 'Alimentação': ['diet_type', 'meals'], 'Hábitos e compromisso': ['sleep_h', 'stress', 'commit'] };
  function fmtAns(q, v) {
    if (q.t === 'parq') return PARQ.map((t, i) => `<div class="xs" style="margin-top:4px">${i + 1}. ${esc(t)} — <b style="color:${v[i] ? 'var(--warn)' : 'var(--ok)'}">${v[i] ? 'Sim' : 'Não'}</b></div>`).join('');
    if (q.t === 'sel' || q.t === 'radio' || q.t === 'radio2') return esc(optLabel(q, v));
    if (q.t === 'date') return esc(isoToBR(v));
    if (q.t === 'num') return esc(f1(v)) + ' ' + esc(q.u || '');
    return esc(v).replace(/\n/g, '<br>');
  }
  function shortAns(q, v) {
    if (q.k === 'train_days') return v + ' dia' + (+v === 1 ? '' : 's') + '/semana';
    if (q.k === 'meals') return v + ' refeiç' + (+v === 1 ? 'ão' : 'ões');
    if (q.k === 'stress') return 'estresse ' + String(optLabel(q, v)).replace(/^\d · /, '').toLowerCase();
    if (q.k === 'commit') return 'compromisso ' + v + '/10';
    if (q.k === 'injuries') return 'Lesões: ' + String(v).slice(0, 60);
    if (q.t === 'num') return f1(v) + ' ' + (q.u || '');
    return String(q.t === 'sel' ? optLabel(q, v) : v);
  }
  function answersHtml(row) {
    const a = row.answers || {};
    const rowsOf = qs => qs.filter(q => a[q.k] != null && a[q.k] !== '').map(q => `<div style="padding:8px 0;border-top:1px solid var(--s3)"><div class="mu xs">${esc(q.l)}</div><div class="sm">${fmtAns(q, a[q.k])}</div></div>`).join('');
    let h = '<h3>Respostas</h3><div class="card" style="padding:0 14px">';
    h += SECTIONS.map(s => {
      const r = rowsOf(s.qs); if (!r) return '';
      const sm = (SUMMARY[s.t] || []).map(k => { const q = s.qs.find(x => x.k === k); return q && a[k] != null && a[k] !== '' ? esc(shortAns(q, a[k])) : null; }).filter(Boolean).join(' · ');
      return `<details class="av-sum"><summary><span><b>${esc(s.t)}</b><small>${sm || 'Ver respostas'}</small></span><i aria-hidden="true">›</i></summary>${r}</details>`;
    }).join('');
    const old = rowsOf(OLD_QS);
    if (old) h += `<details class="av-sum"><summary><span><b>Outras respostas</b><small>Perguntas da versão anterior do questionário</small></span><i aria-hidden="true">›</i></summary>${old}</details>`;
    return h + '</div>';
  }

  /* ---------- fotos ---------- */
  const VIEWS_PH = [['front', 'Frente'], ['back', 'Costas'], ['left', 'Lado esquerdo'], ['right', 'Lado direito']];
  const HINT_PH = { front: 'Braços relaxados ao lado do corpo', back: 'Postura ereta, braços relaxados', left: 'De perfil, corpo alinhado', right: 'Repita o padrão da foto anterior' };
  function photosHtml(row, canEdit) {
    const sx = (row.answers && row.answers.sex) || '';
    const guide = canEdit ? `<button type="button" class="av-guide" data-act="avGuide" data-sex="${esc(sx)}"><span style="font-size:22px" aria-hidden="true">📷</span><span class="t"><b>Como tirar as fotos</b><span class="mu xs">Veja o passo a passo antes de enviar</span></span><span class="mu" aria-hidden="true">›</span></button>` : '';
    return `<h3>Fotos</h3><div class="card">${guide}<div class="av-ph">${VIEWS_PH.map(([k, l]) => `<div class="slot"><div class="ph" id="avph_${k}">${fig(k)}</div><div class="sm" style="margin-top:6px"><b>${l}</b></div><div class="hint">${HINT_PH[k]}</div>${canEdit ? `<button class="btn smb" data-act="avPick" data-v="${k}" data-id="${row.id}" data-sex="${esc(sx)}">Enviar foto</button><input type="file" accept="image/*" id="avf_${k}" data-avph="${k}" data-id="${row.id}" data-uid="${row.user_id}" hidden>` : ''}</div>`).join('')}</div>
      <p class="mu xs" style="margin-top:10px">Tire as 4 fotos no mesmo lugar, com boa luz, roupa justa e o corpo inteiro no quadro (celular em pé). As fotos são reduzidas e enviadas de forma privada; só você e o profissional responsável veem.</p></div>`;
  }

  /* ---------- guia: como tirar as fotos ---------- */
  const GUIDE_STEPS = [['frente', 'Frente', 'Braços relaxados ao lado do corpo.'], ['costas', 'Costas', 'Postura ereta e braços relaxados.'], ['esq', 'Lado esquerdo', 'De perfil, com o corpo alinhado.'], ['dir', 'Lado direito', 'Repita o mesmo padrão da foto anterior.']];
  const GUIDE_TIPS = ['Tire as fotos em um ambiente bem iluminado (luz natural, de preferência).', 'Use roupa ajustada, de preferência roupa de banho (biquíni ou sunga).', 'Evite roupas soltas, camisetas ou peças largas que escondam o seu corpo.', 'Mantenha o mesmo local, ângulo e distância em todas as fotos.', 'Tire as fotos com o celular na posição vertical (retrato).', 'Fique o mais relaxado(a) e natural possível.', 'Não use filtros, edições ou aplicativos de embelezamento.', 'Se possível, peça ajuda a outra pessoa para tirar as fotos.'];
  const GUIDE_DET = ['<b>Fundo:</b> parede lisa e sem objetos.', '<b>Distância:</b> cerca de 2 a 3 metros da câmera.', '<b>Altura da câmera:</b> na altura do peito, abaixo do rosto (nem de cima, nem de baixo).', '<b>Formato:</b> fotos nítidas e bem enquadradas.'];
  const GUIDE_WEAR = { M: ['Sunga ou cueca.', 'Short ajustado.', 'Sem camisa (apenas nas fotos do corpo).'], F: ['Biquíni ou roupa íntima (duas peças).', 'Pode usar top e shorts justos.', 'Evite roupas com alças largas ou com volume extra.'] };
  const GUIDE_KEY = 'telm_guia_fotos';
  function guideSeen() { try { return localStorage.getItem(GUIDE_KEY) === '1'; } catch (e) { return false; } }
  function guideMark() { try { localStorage.setItem(GUIDE_KEY, '1'); } catch (e) { /* sem armazenamento */ } }
  function guideInner(sx) {
    const pre = sx === 'F' ? 'f' : 'm', who = sx === 'F' ? 'mulher' : 'homem';
    return `<div class="gp-strip">${GUIDE_STEPS.map(([f, l, d], i) => `<figure><img src="guia-fotos/${pre}-${f}.jpg" alt="Foto de ${who}: ${l.toLowerCase()}" loading="lazy"><span class="n">${i + 1}</span><b>${l}</b><span class="d">${d}</span></figure>`).join('')}</div>
      <div class="gp-h">Dicas importantes</div><ul class="gp-ul">${GUIDE_TIPS.map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="gp-h">Detalhes importantes</div><ul class="gp-ul">${GUIDE_DET.map(t => `<li>${t}</li>`).join('')}</ul>
      <div class="gp-h">Roupa indicada</div><ul class="gp-ul">${GUIDE_WEAR[sx === 'F' ? 'F' : 'M'].map(t => `<li>${t}</li>`).join('')}</ul>
      <p class="mu xs" style="margin-top:14px">Essas fotos são fundamentais para acompanharmos a sua evolução e fazer os ajustes necessários no seu treino e na sua alimentação. Elas são enviadas de forma privada; só você e o profissional responsável veem. Qualquer dúvida, estou à disposição! 💪</p>`;
  }
  function guideHtml(sex) {
    const known = sex === 'F' || sex === 'M', sx = known ? sex : 'M';
    const tabs = known ? '' : `<div class="seg lg" id="gpTabs" role="tablist" style="margin:12px 0 0">${[['M', 'Homem'], ['F', 'Mulher']].map(([k, l]) => `<button role="tab" aria-selected="${sx === k}" class="${sx === k ? 'on' : ''}" data-act="avGuideSx" data-s="${k}">${l}</button>`).join('')}</div>`;
    return `<p class="sm" style="margin:0">Siga as orientações abaixo para que eu consiga fazer uma análise precisa da sua evolução e ajustar o seu plano da melhor forma!</p>${tabs}<div id="gpBody">${guideInner(sx)}</div>`;
  }
  function openGuide(sex, then) {
    const btns = then ? [{ label: 'Agora não' }, { label: 'Entendi, escolher foto', cls: 'pri', fn: () => { guideMark(); then(); } }] : [{ label: 'Fechar', cls: 'pri', fn: guideMark }];
    modal('📷 Como tirar as fotos', guideHtml(sex), btns);
  }

  /* situação das fotos da última avaliação de um aluno (para o treinador); cache em AV.cache.ph */
  function photoStatus(uid) {
    const L = loadList('user', uid);
    if (L.loading) return { loading: true };
    if (L.err) return { err: true };
    if (!L.list.length) return { none: true };
    const row = L.list[0], ph = AV.cache.ph || (AV.cache.ph = {});
    if (ph[row.id]) return ph[row.id];
    ph[row.id] = { loading: true };
    const done = r => { ph[row.id] = r; if (typeof ME !== 'undefined' && ME) render(); };
    Promise.resolve(SB.storage.from(CFG.BUCKET).list(`${row.user_id}/${row.id}`)).then(({ data, error }) => {
      if (error) return done({ err: true });
      const names = (data || []).map(f => f.name), have = VIEWS_PH.filter(([k]) => names.includes(k + '.jpg'));
      done({ n: have.length, missing: VIEWS_PH.filter(([k]) => !names.includes(k + '.jpg')).map(([, l]) => l), aid: row.id, at: row.created_at });
    }).catch(() => done({ err: true }));
    return ph[row.id];
  }

  async function loadPhotos(row) {
    try {
      const folder = `${row.user_id}/${row.id}`;
      const { data: files } = await SB.storage.from(CFG.BUCKET).list(folder);
      for (const [k] of VIEWS_PH) {
        const f = (files || []).find(x => x.name === k + '.jpg'); if (!f) continue;
        const { data } = await SB.storage.from(CFG.BUCKET).createSignedUrl(`${folder}/${k}.jpg`, 300);
        const box = document.getElementById('avph_' + k);
        if (data && box && data.signedUrl) { box.innerHTML = `<img alt="${esc(k)}" src="${esc(data.signedUrl)}">`; }
      }
    } catch (e) { /* sem fotos */ }
  }

  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Imagem inválida')); i.src = url; });
      const max = 1280, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); // recodificar remove EXIF (inclui localização)
      return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    } finally { URL.revokeObjectURL(url); }
  }

  async function uploadPhoto(input) {
    const f = input.files && input.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { toast('Escolha uma imagem'); return; }
    if (f.size > 25e6) { toast('Imagem muito grande'); return; }
    const k = input.dataset.avph;
    try {
      toast('Enviando foto…');
      const blob = await shrink(f);
      if (!blob || blob.size > 3e6) { toast('Foto muito grande'); return; }
      const path = `${input.dataset.uid}/${input.dataset.id}/${k}.jpg`;
      const { error } = await SB.storage.from(CFG.BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: true });
      if (error) throw error;
      toast('Foto enviada ✔'); if (AV.cache.ph) delete AV.cache.ph[input.dataset.id];
      const { data } = await SB.storage.from(CFG.BUCKET).createSignedUrl(path, 300);
      const box = document.getElementById('avph_' + k); if (data && box) box.innerHTML = `<img alt="${esc(k)}" src="${esc(data.signedUrl)}">`;
    } catch (e) { toast('Erro ao enviar: ' + friendlyErr(e)); }
    finally { input.value = ''; }
  }

  /* ---------- dados (logado) ---------- */
  const COLS = 'id,user_id,created_by,source,weight_kg,height_cm,bf_scale_pct,answers,consent_version,consent_at,created_at';
  function loadList(key, uid, then) {
    const c = key === 'mine' ? AV.cache.mine : AV.cache.byUser[uid];
    if (c) return c;
    const slot = { loading: true };
    if (key === 'mine') AV.cache.mine = slot; else AV.cache.byUser[uid] = slot;
    SB.from('assessments').select(COLS).eq('user_id', uid).order('created_at', { ascending: false }).limit(50).then(({ data, error }) => {
      const r = error ? { err: friendlyErr(error) } : { list: data || [] };
      (data || []).forEach(x => { AV.cache.det[x.id] = x; });
      if (key === 'mine') AV.cache.mine = r; else AV.cache.byUser[uid] = r;
      if (ME) render();
    });
    return slot;
  }

  /* ---------- telas LOGADAS ---------- */
  function listCard(row, uid) {
    const a = row.answers || {}, alert = (a.parq || []).some(x => x === true);
    return `<div class="li tap row" data-act="avOpenDet" data-id="${row.id}" data-uid="${row.user_id}" style="padding:10px 0;border-top:1px solid var(--s3)"><span class="sp"><b>${esc(new Date(row.created_at).toLocaleDateString('pt-BR'))}</b>${alert ? ' <span class="pill" style="background:var(--warn);color:#201800">PAR-Q</span>' : ''}<div class="mu xs">${[row.weight_kg && f1(row.weight_kg) + ' kg', row.bf_scale_pct != null && f1(row.bf_scale_pct) + '% (balança)', row.source === 'master' ? 'pelo administrador' : row.source === 'public' ? 'formulário público' : null].filter(Boolean).join(' · ') || '—'}</div></span><span class="mu">›</span></div>`;
  }

  function viewMine(p) {
    const c = loadList('mine', ME.id);
    let h = p.embed ? '' : hdr('Minha avaliação', 'Suas respostas e análise', !p.welcome ? true : false);
    if (p.welcome) h += `<div class="av-note">Senha criada! Esta é a sua análise. Abaixo você pode enviar as 4 fotos.</div>`;
    if (c.loading) return h + '<div class="empty">Carregando…</div>';
    if (c.err) return h + `<div class="card">Erro: ${esc(c.err)}</div>`;
    if (!c.list.length) return h + `<div class="card"><div class="mu sm">Você ainda não respondeu o questionário de saúde, dieta e treino. Leva uns 5 minutos.</div><div style="height:10px"></div><button class="btn pri block" data-act="avNew">Responder questionário</button></div>`;
    const L = c.list[0];
    h += `<h3>Última · ${esc(new Date(L.created_at).toLocaleDateString('pt-BR'))}</h3>` + resultHtml(L) + photosHtml(L, true);
    setTimeout(() => loadPhotos(L), 0);
    h += `<h3>Histórico</h3><div class="card" style="padding:0 14px">${c.list.map(r => listCard(r)).join('')}</div>`;
    h += `<div style="height:8px"></div><button class="btn pri block" data-act="avNew">+ Nova avaliação</button><div style="height:8px"></div><button class="btn block" data-act="avOpenDet" data-id="${L.id}" data-uid="${L.user_id}">Ver minhas respostas</button>`;
    h += `<div style="height:8px"></div><button class="btn block" data-act="avDelAll" style="color:var(--bad)">Excluir meus dados de avaliação</button>`;
    return h;
  }

  function viewDet({ id, uid }) {
    const row = AV.cache.det[id];
    if (!row) { SB.from('assessments').select(COLS).eq('id', id).maybeSingle().then(({ data }) => { if (data) { AV.cache.det[id] = data; render(); } else { toast('Avaliação não encontrada'); } }); return hdr('Avaliação', '', true) + '<div class="empty">Carregando…</div>'; }
    const mine = row.user_id === ME.id, isM = ME.role === 'master';
    let h = hdr('Avaliação', esc(new Date(row.created_at).toLocaleDateString('pt-BR')) + (isM && !mine ? ' · ' + esc((USERS && USERS.list && (USERS.list.find(u => u.id === row.user_id) || {}).name) || 'cliente') : ''), true);
    if (isM && !mine) h += `<button class="btn pri block" data-act="wzForClient" data-uid="${row.user_id}" data-aid="${row.id}" style="margin-bottom:10px">🏋️ Nova rotina para este aluno</button>`;
    h += resultHtml(row) + photosHtml(row, mine || isM) + answersHtml(row);
    h += `<p class="mu xs">Consentimento registrado em ${esc(new Date(row.consent_at).toLocaleString('pt-BR'))} (termo ${esc(row.consent_version)}).</p>`;
    h += `<div style="height:8px"></div><button class="btn block" data-act="avDelOne" data-id="${row.id}" style="color:var(--bad)">Excluir esta avaliação</button>`;
    setTimeout(() => loadPhotos(row), 0);
    return h;
  }

  function viewForm({ mode, uid, name }) {
    if (clearIfNew(mode + uid)) {
      const D = AV.draft;
      if (mode === 'master') D.name = name || '';
      else if (window.bodyFromAvPrefill) { const P = window.bodyFromAvPrefill(); D.name = P.name; ['sex', 'birth', 'height', 'weight'].forEach(k => { if (P[k]) D.a[k] = P[k]; }); }
    }
    return hdr(mode === 'master' ? 'Nova avaliação' : 'Nova avaliação', mode === 'master' ? 'para ' + esc(name || 'cliente') : '', true) +
      `<div id="avForm">${formHtml(mode, { uid })}</div>`;
  }
  let lastFormKey = null;
  function clearIfNew(k) { if (lastFormKey !== k) { clearDraft(); lastFormKey = k; return true; } return false; }

  function viewUser({ uid, name }) {
    const c = loadList('user', uid);
    let h = hdr('Avaliações', esc(name || ''), true);
    h += `<button class="btn pri block" data-act="avNewFor" data-uid="${uid}" data-name="${esc(name || '')}">+ Nova avaliação para este cliente</button>`;
    if (c.loading) return h + '<div class="empty">Carregando…</div>';
    if (c.err) return h + `<div class="card">Erro: ${esc(c.err)}</div>`;
    if (!c.list.length) return h + '<div class="empty">Nenhuma avaliação deste cliente.</div>';
    return h + `<h3>Mais recente</h3>${resultHtml(c.list[0])}<h3>Histórico</h3><div class="card" style="padding:0 14px">${c.list.map(r => listCard(r)).join('')}</div>`;
  }

  function viewAll(p) {
    let h = p && p.embed ? '' : hdr('Avaliações recebidas', 'Todos os clientes', true);
    const c = AV.cache.all;
    if (!c) {
      AV.cache.all = { loading: true };
      SB.from('assessments').select('id,user_id,created_at,source,weight_kg,bf_scale_pct,parq:answers->parq,goal:answers->>goal,profiles!assessments_user_id_fkey(name,email)').order('created_at', { ascending: false }).limit(100)
        .then(({ data, error }) => { AV.cache.all = error ? { err: friendlyErr(error) } : { list: data || [] }; render(); });
      return h + '<div class="empty">Carregando…</div>';
    }
    if (c.loading) return h + '<div class="empty">Carregando…</div>';
    if (c.err) return h + `<div class="card">Erro: ${esc(c.err)}</div>`;
    if (!c.list.length) return h + '<div class="empty">Nenhuma avaliação recebida ainda.</div>';
    return h + `<div class="card" style="padding:0 14px">${c.list.map(r => {
      const alert = Array.isArray(r.parq) && r.parq.some(x => x === true);
      return `<div class="li tap row" data-act="avOpenDet" data-id="${r.id}" data-uid="${r.user_id}" style="padding:10px 0;border-top:1px solid var(--s3)"><span class="sp"><b>${esc((r.profiles && r.profiles.name) || '—')}</b>${alert ? ' <span class="pill" style="background:var(--warn);color:#201800">PAR-Q</span>' : ''}<div class="mu xs">${esc(new Date(r.created_at).toLocaleDateString('pt-BR'))} · ${esc(optLabel(QMAP.goal, r.goal) || '—')}${r.weight_kg ? ' · ' + f1(r.weight_kg) + ' kg' : ''}${r.bf_scale_pct != null ? ' · ' + f1(r.bf_scale_pct) + '% (balança)' : ''}${r.source === 'public' ? ' · público' : ''}</div></span><span class="mu">›</span></div>`;
    }).join('')}</div>`;
  }

  /* ---------- exclusão (LGPD) ---------- */
  async function deleteAssessment(row) {
    const folder = `${row.user_id}/${row.id}`;
    const { data: files } = await SB.storage.from(CFG.BUCKET).list(folder);
    if (files && files.length) await SB.storage.from(CFG.BUCKET).remove(files.map(f => `${folder}/${f.name}`));
    const { error } = await SB.from('assessments').delete().eq('id', row.id);
    if (error) throw new Error(friendlyErr(error));
  }

  /* ---------- instalação (chamada pelo index.html) ---------- */
  function install({ VIEWS, ACT }) {
    injectCss();
    VIEWS.aval = p => viewMine(p || {});
    VIEWS.avdet = viewDet;
    VIEWS.avform = viewForm;
    VIEWS.avuser = viewUser;
    VIEWS.avall = viewAll;
    Object.assign(ACT, {
      avStep: async d => {
        readDraft(); const dir = +d.d, st = AV.step || 0;
        if (dir > 0) { const e = stepErrors(collect(AV.formMode || 'self').err); delete e.consent; if (Object.keys(e).length) { showErrors(e); toast('Revise os campos destacados'); return; } }
        if (dir > 0 && st === 0 && AV.formMode === 'public') { const ex = await emailExists(AV.draft.email); AV.exists = ex; if (ex) { render(); setTimeout(() => showErrors({ email: 'Este e-mail já está cadastrado.' }), 0); return; } }
        AV.step = Math.max(0, Math.min(SECTIONS.length - 1, st + dir)); render(); scrollTo(0, 0);
      },
      avOpen: () => { AV.state = { mode: 'form' }; render(); scrollTo(0, 0); },
      avOpenResend: () => { AV.state = { mode: 'resend' }; render(); },
      avClose: () => { AV.state = null; render(); scrollTo(0, 0); },
      avSubmit: () => submit(AV.state && AV.state.mode === 'form' ? 'public' : (topV().params.mode), topV() && topV().params),
      avResend: (d, b) => resend(b),
      avSetPw: () => setPassword(),
      avOpenCode: d => { AV.state = { mode: 'code', email: (d && d.email) || '' }; render(); scrollTo(0, 0); },
      avCode: () => codeLogin(),
      avNew: () => go('avform', { mode: 'self' }),
      avNewFor: d => go('avform', { mode: 'master', uid: d.uid, name: d.name }),
      avOpenDet: d => go('avdet', { id: d.id, uid: d.uid }),
      avPick: d => { const pick = () => { const el = document.getElementById('avf_' + d.v); if (el) el.click(); }; if (guideSeen()) pick(); else openGuide(d.sex, pick); },
      avGuide: d => openGuide(d.sex),
      avGuideSx: d => { const b = document.getElementById('gpBody'); if (b) b.innerHTML = guideInner(d.s); document.querySelectorAll('#gpTabs button').forEach(x => { const on = x.dataset.s === d.s; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); }); },
      avOpenUser: d => { const u = USERS && USERS.list && USERS.list.find(x => x.id === d.id); go('avuser', { uid: d.id, name: u ? u.name : '' }); },
      avOpenAll: () => go('avall'),
      avDelOne: d => confirmBox('Excluir avaliação', '<p>Esta avaliação e as fotos dela serão apagadas <b>permanentemente</b>.</p>', 'Excluir', async () => {
        try { const row = AV.cache.det[d.id]; await deleteAssessment(row); AV.cache = { mine: null, byUser: {}, all: null, det: {} }; toast('Excluída'); V.stack.pop(); render(); } catch (e) { toast(e.message); }
      }, true),
      avDelAll: () => confirmBox('Excluir meus dados', '<p>Todas as suas avaliações e fotos serão apagadas <b>permanentemente</b>. Sua conta e seus treinos continuam.</p>', 'Excluir tudo', async () => {
        try { const l = (AV.cache.mine && AV.cache.mine.list) || []; for (const r of l) await deleteAssessment(r); AV.cache = { mine: null, byUser: {}, all: null, det: {} }; toast('Dados excluídos'); render(); } catch (e) { toast(e.message); }
      }, true),
    });
    // eventos do formulário (delegados)
    document.addEventListener('input', ev => { if (ev.target.closest && ev.target.closest('#avForm')) readDraft(); });
    document.addEventListener('change', ev => {
      const t = ev.target;
      if (t.dataset && t.dataset.avph) { uploadPhoto(t); return; }
      if (!(t.closest && t.closest('#avForm'))) return;
      readDraft();
      if (t.type === 'radio' || t.type === 'checkbox') {
        const grp = t.type === 'radio' ? document.querySelectorAll(`#avForm input[name="${t.name}"]`) : [t];
        grp.forEach(r => r.closest('.av-opt') && r.closest('.av-opt').classList.toggle('on', r.checked));
      }
      if (t.name === 'av_sex') { const c = document.getElementById('avc_pregnancy'); if (c) { c.hidden = t.value !== 'F'; renumber(); } }
    });
    // link antigo do e-mail (#acesso=...) → ativação (mantido por compatibilidade; o e-mail atual usa código)
    if (typeof location !== 'undefined') {
      const m = /^#acesso=([\w.\-~%]+)$/.exec(location.hash || '');
      if (m) {
        const token = decodeURIComponent(m[1]);
        history.replaceState(null, '', location.pathname + location.search); // tira o token da barra de endereço
        AV.state = { mode: 'activate', phase: 'checking' };
        activate(token);
      }
    }
  }

  AV.mine = () => (ME && SB ? loadList('mine', ME.id) : null);
  AV.byUser = uid => (ME && SB && uid ? loadList('user', uid) : null);
  AV.CFG = CFG; AV.install = install; AV.takeover = takeover; AV.analyze = analyze; AV.SECTIONS = SECTIONS; AV.PARQ = PARQ; AV.collect = collect;
  AV.photoStatus = photoStatus; AV.loadLgpd = loadLgpd; AV.applyLgpd = applyLgpd;
  if (typeof window !== 'undefined') window.AV = AV;
  if (typeof module !== 'undefined' && module.exports) module.exports = AV;
})();
