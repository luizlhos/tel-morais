/* ===== Alimentação: metas, distribuição nas refeições e cardápio recomendado =====
   Recomendação geral com base em metas de calorias e macros (não é prescrição dietética individual).
   Referências de método: wger (plano = refeições → alimentos com quantidade, somatório por refeição e no total),
   meal_composer (quantidades a partir de metas de macros, com limites), Fitness-Tools (metas divididas entre refeições).
   Valores dos alimentos: js/taco.js (TACO 4ª ed., NEPA-UNICAMP). Funções puras: funcionam no app e no Node (testes). */

const DIETA_V = 2; // 2: alergias em campo próprio e leitura nova de restrições (2.44.0)

/* ---------- alimentos usados no cardápio (id TACO + medida caseira aproximada) ----------
   g  = grupo para substituições: C (carboidrato), P (proteína), G (gordura), F (fruta), L (leguminosa), V (vegetais)
   un = [nome da medida, gramas]  ·  passo = arredondamento em gramas (ou 'un' para unidades inteiras)
   tags = restrições: lactose, gluten, ovo, peixe, carne, frango
   al = outros nomes, usados para casar com o que o aluno escreve nas preferências e aversões
   exige = palavra que precisa estar no pedido do aluno ("batata" sozinha não é batata-doce); não vale para restrições, salvo com exigeSempre
   reserva = só entra quando as restrições eliminam os outros do grupo (ex.: alimentação vegana) */
const ALIM = {
  arroz:      { t: 3,   n: 'Arroz branco cozido',          g: 'C', un: ['colher de sopa cheia', 25], passo: 25, min: 50,  max: 300 },
  arroz_int:  { t: 1,   n: 'Arroz integral cozido',        g: 'C', un: ['colher de sopa cheia', 25], passo: 25, min: 50,  max: 300 },
  cuscuz:     { t: 533, n: 'Cuscuz de milho',              g: 'C', un: ['fatia média', 100],          passo: 20, min: 60,  max: 300, al: 'cuscuz flocao milho', exige: 'cuscuz flocao' },
  macaxeira:  { t: 129, n: 'Macaxeira cozida',             g: 'C', un: ['pedaço médio', 100],         passo: 20, min: 60,  max: 300, al: 'mandioca aipim macacheira' },
  batata_doce:{ t: 88,  n: 'Batata-doce cozida',           g: 'C', un: ['unidade média', 150],        passo: 25, min: 75,  max: 350, exige: 'doce' },
  inhame:     { t: 102, n: 'Cará/inhame cozido',           g: 'C', un: ['pedaço médio', 100],         passo: 20, min: 60,  max: 300, al: 'inhame cara' },
  pao:        { t: 53,  n: 'Pão francês',                  g: 'C', un: ['unidade', 50],               passo: 'un', min: 1, max: 3, tags: ['gluten'], al: 'pao carioquinha cacetinho' },
  pao_int:    { t: 52,  n: 'Pão de forma integral',        g: 'C', un: ['fatia', 25],                 passo: 'un', min: 1, max: 4, tags: ['gluten'], al: 'pao integral' },
  goma:       { t: 124, n: 'Goma de tapioca',              g: 'C', un: ['colher de sopa', 20],        passo: 10, min: 30,  max: 120, al: 'tapioca beiju' },
  aveia:      { t: 7,   n: 'Aveia em flocos',              g: 'C', un: ['colher de sopa', 15],        passo: 5,  min: 15,  max: 60, tags: ['gluten'] },
  frango:     { t: 410, n: 'Peito de frango grelhado',     g: 'P', un: ['filé médio', 100],           passo: 10, min: 60,  max: 250, tags: ['frango'] },
  frango_desf:{ t: 408, n: 'Frango desfiado (peito cozido)', g: 'P', un: ['colher de sopa cheia', 25], passo: 10, min: 30, max: 200, tags: ['frango'] },
  patinho:    { t: 377, n: 'Patinho grelhado',             g: 'P', un: ['bife médio', 100],           passo: 10, min: 60,  max: 220, tags: ['carne'], al: 'carne bife carne vermelha' },
  carne_moida:{ t: 326, n: 'Carne moída (acém) cozida',    g: 'P', un: ['colher de sopa cheia', 25],  passo: 10, min: 60,  max: 200, tags: ['carne'], al: 'carne carne vermelha' },
  peixe:      { t: 301, n: 'Peixe branco assado (merluza)', g: 'P', un: ['filé médio', 120],          passo: 10, min: 80,  max: 260, tags: ['peixe'], al: 'peixe tilapia pescada' },
  atum:       { t: 277, n: 'Atum em conserva (escorrido)', g: 'P', un: ['lata pequena', 120],         passo: 10, min: 40,  max: 140, tags: ['peixe'] },
  ovo:        { t: 488, n: 'Ovo cozido ou mexido',         g: 'P', un: ['unidade', 50],               passo: 'un', min: 1, max: 4, tags: ['ovo'] },
  clara:      { t: 486, n: 'Clara de ovo',                 g: 'P', un: ['unidade', 33],               passo: 'un', min: 1, max: 6, tags: ['ovo'], al: 'ovo cozido' },
  leite_po:   { t: 456, n: 'Leite em pó desnatado',        g: 'P', un: ['colher de sopa', 10],        passo: 5,  min: 10,  max: 50, tags: ['lactose'], al: 'leite' },
  iogurte:    { t: 449, n: 'Iogurte natural desnatado',    g: 'P', un: ['pote', 170],                 passo: 'un', min: 1, max: 2, tags: ['lactose'] },
  tofu:       { t: 584, n: 'Tofu',                         g: 'P', un: ['fatia média', 50],           passo: 25, min: 75,  max: 300, al: 'queijo de soja', exige: 'tofu soja', exigeSempre: true, reserva: true },
  soja_beb:   { t: 582, n: 'Bebida de soja sem açúcar',    g: 'P', un: ['copo', 200],                 passo: 'un', min: 1, max: 2, al: 'leite de soja', exige: 'soja', exigeSempre: true, reserva: true },
  queijo:     { t: 461, n: 'Queijo minas frescal',         g: 'G', un: ['fatia', 30],                 passo: 'un', min: 1, max: 3, tags: ['lactose'], al: 'queijo' },
  requeijao:  { t: 468, n: 'Requeijão cremoso',            g: 'G', un: ['colher de sopa', 15],        passo: 5,  min: 10,  max: 45, tags: ['lactose'] },
  azeite:     { t: 260, n: 'Azeite de oliva',              g: 'G', un: ['colher de sopa', 8],         passo: 2,  min: 0,   max: 16 },
  manteiga:   { t: 261, n: 'Manteiga',                     g: 'G', un: ['colher de chá', 5],          passo: 'un', min: 0, max: 3, tags: ['lactose'] },
  castanha:   { t: 589, n: 'Castanha-do-pará',             g: 'G', un: ['unidade', 4],                passo: 'un', min: 1, max: 8 },
  caju:       { t: 588, n: 'Castanha-de-caju',             g: 'G', un: ['unidade', 2.5],              passo: 'un', min: 2, max: 16 },
  amendoim:   { t: 558, n: 'Amendoim torrado',             g: 'G', un: ['colher de sopa', 15],        passo: 5,  min: 5,   max: 40 },
  abacate:    { t: 163, n: 'Abacate',                      g: 'G', un: ['colher de sopa', 30],        passo: 15, min: 30,  max: 150 },
  feijao:     { t: 561, n: 'Feijão carioca',               g: 'L', un: ['concha média', 100],         passo: 20, min: 60,  max: 160 },
  feijao_preto:{ t: 567, n: 'Feijão preto',                g: 'L', un: ['concha média', 100],         passo: 20, min: 60,  max: 160 },
  lentilha:   { t: 577, n: 'Lentilha cozida',              g: 'L', un: ['concha média', 100],         passo: 20, min: 60,  max: 160 },
  banana:     { t: 182, n: 'Banana-prata',                 g: 'F', un: ['unidade', 70],               passo: 'un', min: 1, max: 2, al: 'banana fruta' },
  mamao:      { t: 225, n: 'Mamão',                        g: 'F', un: ['fatia média', 150],          passo: 'un', min: 1, max: 2, al: 'mamao papaia fruta' },
  maca:       { t: 222, n: 'Maçã',                         g: 'F', un: ['unidade', 130],              passo: 'un', min: 1, max: 2, al: 'maca fruta' },
  laranja:    { t: 208, n: 'Laranja',                      g: 'F', un: ['unidade', 150],              passo: 'un', min: 1, max: 2, al: 'laranja fruta' },
  melancia:   { t: 235, n: 'Melancia',                     g: 'F', un: ['fatia média', 200],          passo: 'un', min: 1, max: 2, al: 'melancia fruta' },
  salada:     { t: 78,  n: 'Salada de folhas e tomate',    g: 'V', un: ['prato de sobremesa', 100],   fixo: true, livre: true, al: 'salada verdura alface' },
  legumes:    { t: 72,  n: 'Legumes refogados (abobrinha)', g: 'V', un: ['colher de servir', 100],    fixo: true, livre: true, al: 'legume' },
  brocolis:   { t: 100, n: 'Brócolis cozido',              g: 'V', un: ['ramos', 100],                fixo: true, livre: true, al: 'legume verdura' },
  cenoura:    { t: 109, n: 'Cenoura e chuchu cozidos',     g: 'V', un: ['colher de servir', 100],     fixo: true, livre: true, al: 'legume' },
  cafe:       { t: 471, n: 'Café sem açúcar',              g: 'V', un: ['xícara', 100],               fixo: true }
};

/* ---------- refeições (o coach pode mudar horários e percentuais) ---------- */
const DIETA_REFEICOES = [
  { k: 'cafe',    n: 'Café da manhã',   h: '07:00', pct: 20, opc: 3 },
  { k: 'lanche1', n: 'Lanche da manhã', h: '10:00', pct: 10, opc: 1 },
  { k: 'almoco',  n: 'Almoço',          h: '12:30', pct: 30, opc: 3 },
  { k: 'lanche2', n: 'Lanche da tarde', h: '16:00', pct: 10, opc: 1 },
  { k: 'jantar',  n: 'Jantar',          h: '19:30', pct: 20, opc: 3 },
  { k: 'ceia',    n: 'Ceia',            h: '22:00', pct: 10, opc: 1 }
];

/* ---------- modelos de cardápio por refeição ----------
   Cada item: [alimento, papel]. Papel 'C'/'P'/'G' = quantidade calculada para bater a meta;
   'fixo' = porção fixa (fruta, leguminosa, vegetais). Ordem = preferência (os primeiros entram primeiro). */
const DIETA_MODELOS = {
  cafe: [
    { n: 'Cuscuz com ovos',              i: [['cuscuz', 'C'], ['ovo', 'P'], ['queijo', 'G'], ['mamao', 'fixo'], ['cafe', 'fixo']] },
    { n: 'Pão com ovos e banana',        i: [['pao', 'C'], ['ovo', 'P'], ['manteiga', 'G'], ['banana', 'fixo'], ['cafe', 'fixo']] },
    { n: 'Tapioca com frango',           i: [['goma', 'C'], ['frango_desf', 'P'], ['requeijao', 'G'], ['mamao', 'fixo'], ['cafe', 'fixo']] },
    { n: 'Mingau de aveia com banana',   i: [['aveia', 'C'], ['leite_po', 'P'], ['castanha', 'G'], ['banana', 'fixo']] },
    { n: 'Macaxeira com ovos',           i: [['macaxeira', 'C'], ['ovo', 'P'], ['manteiga', 'G'], ['cafe', 'fixo']] }
  ],
  lanche1: [
    { n: 'Vitamina de banana com aveia', i: [['aveia', 'C'], ['leite_po', 'P'], ['castanha', 'G'], ['banana', 'fixo']] },
    { n: 'Fruta com iogurte e castanhas', i: [['aveia', 'C'], ['iogurte', 'P'], ['caju', 'G'], ['maca', 'fixo']] },
    { n: 'Pão integral com ovo',         i: [['pao_int', 'C'], ['ovo', 'P'], ['abacate', 'G']] }
  ],
  almoco: [
    { n: 'Arroz, feijão e frango',       i: [['arroz', 'C'], ['frango', 'P'], ['azeite', 'G'], ['feijao', 'fixo'], ['salada', 'fixo']] },
    { n: 'Macaxeira com patinho',        i: [['macaxeira', 'C'], ['patinho', 'P'], ['azeite', 'G'], ['legumes', 'fixo']] },
    { n: 'Peixe com batata-doce',        i: [['batata_doce', 'C'], ['peixe', 'P'], ['azeite', 'G'], ['feijao', 'fixo'], ['salada', 'fixo']] },
    { n: 'Arroz integral, feijão preto e carne', i: [['arroz_int', 'C'], ['patinho', 'P'], ['azeite', 'G'], ['feijao_preto', 'fixo'], ['brocolis', 'fixo']] },
    { n: 'Arroz, lentilha e ovos',       i: [['arroz', 'C'], ['ovo', 'P'], ['azeite', 'G'], ['lentilha', 'fixo'], ['salada', 'fixo']] }
  ],
  lanche2: [
    { n: 'Sanduíche de frango',          i: [['pao_int', 'C'], ['frango_desf', 'P'], ['requeijao', 'G']] },
    { n: 'Tapioca com ovo',              i: [['goma', 'C'], ['ovo', 'P'], ['abacate', 'G']] },
    { n: 'Iogurte com aveia e fruta',    i: [['aveia', 'C'], ['iogurte', 'P'], ['castanha', 'G'], ['banana', 'fixo']] }
  ],
  jantar: [
    { n: 'Cuscuz com frango',            i: [['cuscuz', 'C'], ['frango', 'P'], ['azeite', 'G'], ['salada', 'fixo']] },
    { n: 'Batata-doce com ovos e legumes', i: [['batata_doce', 'C'], ['ovo', 'P'], ['azeite', 'G'], ['cenoura', 'fixo']] },
    { n: 'Macaxeira com carne moída',    i: [['macaxeira', 'C'], ['carne_moida', 'P'], ['azeite', 'G'], ['salada', 'fixo']] },
    { n: 'Arroz com peixe e legumes',    i: [['arroz', 'C'], ['peixe', 'P'], ['azeite', 'G'], ['legumes', 'fixo']] },
    { n: 'Inhame com atum',              i: [['inhame', 'C'], ['atum', 'P'], ['azeite', 'G'], ['salada', 'fixo']] }
  ],
  ceia: [
    { n: 'Iogurte com aveia',            i: [['aveia', 'C'], ['iogurte', 'P'], ['castanha', 'G']] },
    { n: 'Ovos com abacate',             i: [['pao_int', 'C'], ['ovo', 'P'], ['abacate', 'G']] },
    { n: 'Mingau de aveia',              i: [['aveia', 'C'], ['leite_po', 'P'], ['amendoim', 'G']] }
  ]
};

/* ---------- valores ---------- */
const _TACO_IDX = {};
function tacoById(id) {
  if (!_TACO_IDX._ok) { (typeof TACO !== 'undefined' ? TACO : []).forEach(r => { _TACO_IDX[r[0]] = r; }); _TACO_IDX._ok = 1; }
  return _TACO_IDX[id] || null;
}
// valores por 100 g: {kcal, p, c, g}
function alimVal(key) {
  const a = ALIM[key], r = a && tacoById(a.t);
  return r ? { kcal: r[3], p: r[4], c: r[5], g: r[6] } : { kcal: 0, p: 0, c: 0, g: 0 };
}
function itemVal(key, gramas) {
  const v = alimVal(key), f = (gramas || 0) / 100;
  return { kcal: v.kcal * f, p: v.p * f, c: v.c * f, g: v.g * f };
}
function somaVals(list) {
  return list.reduce((s, v) => ({ kcal: s.kcal + v.kcal, p: s.p + v.p, c: s.c + v.c, g: s.g + v.g }), { kcal: 0, p: 0, c: 0, g: 0 });
}

/* ---------- gasto e metas ---------- */
const DIETA_OBJ = { emagrecer: { n: 'Emagrecer', aj: -20 }, manter: { n: 'Manter / recompor', aj: 0 }, ganhar: { n: 'Ganhar massa', aj: 10 } };
const DIETA_MACROS_PADRAO = { c: 40, p: 30, g: 30 }; // padrão do coach

// TMB: Mifflin-St Jeor; com % de gordura, Katch-McArdle (370 + 21,6 × massa magra)
function dietaTMB({ sexo, peso, altura, idade, bf }) {
  if (!peso) return null;
  if (bf != null && bf > 3 && bf < 60) return { v: Math.round(370 + 21.6 * peso * (1 - bf / 100)), metodo: 'Katch-McArdle' };
  if (!altura || !idade || !sexo) return null;
  return { v: Math.round(10 * peso + 6.25 * altura - 5 * idade + (sexo === 'F' ? -161 : 5)), metodo: 'Mifflin-St Jeor' };
}

// metas diárias: kcal e gramas de cada macro
function dietaMetas({ tmb, fator, objetivo, ajuste, macros }) {
  const gasto = Math.round(tmb * (fator || 1.2));
  const aj = ajuste != null ? ajuste : (DIETA_OBJ[objetivo] || DIETA_OBJ.manter).aj;
  const kcal = Math.round(gasto * (1 + aj / 100) / 10) * 10;
  const m = macros || DIETA_MACROS_PADRAO;
  return { gasto, ajuste: aj, kcal, macros: { c: m.c, p: m.p, g: m.g },
    c: Math.round(kcal * m.c / 100 / 4), p: Math.round(kcal * m.p / 100 / 4), g: Math.round(kcal * m.g / 100 / 9) };
}

// meta de uma refeição pela porcentagem do dia
function metaRefeicao(metas, pct) {
  return { kcal: Math.round(metas.kcal * pct / 100), c: metas.c * pct / 100, p: metas.p * pct / 100, g: metas.g * pct / 100 };
}

/* ---------- leitura do que o aluno escreveu (restrições, alergias e preferências) ----------
   Casa por palavra inteira, no singular e sem acento. Todas as palavras do pedido precisam estar no alimento:
   "batata inglesa" não vira batata-doce e "doce de leite" não vira leite. O que não casar vira aviso para o coach. */
function _norm(s) { return String(s || '').normalize('NFC').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/-/g, ' '); }
function _singular(w) { return w.length >= 4 ? w.replace(/(o|a)es$/, 'ao').replace(/s$/, '') : w; }
const _LIGA = new Set(`a o as os ao aos um uma de do da dos das com sem em no na para pra por muito bem meu minha meus minhas todo toda qualquer tipo e ou`.split(' '));
// modo de preparo e versão: só são ignorados quando o pedido completo não existe na lista ("ovo frito" → ovo)
const _PREPARO = new Set(`cozido cozida grelhado grelhada assado assada frito frita refogado refogada mexido mexida desfiado desfiada torrado torrada integral branco branca preto preta natural desnatado desnatada semidesnatado light zero caseiro caseira fresco fresca acucar`.split(' '));
function _palavras(txt) { return _norm(txt).split(/[^a-z0-9]+/).filter(Boolean).map(_singular).filter(w => !_LIGA.has(w)); }
const _AW = {}; function _alimPal(k) { return _AW[k] || (_AW[k] = new Set(_palavras(ALIM[k].n + ' ' + (ALIM[k].al || '')).filter(w => w !== 'acucar'))); }
let _DIC = null, _TW = null;
function _tacoPal() { return _TW || (_TW = (typeof TACO !== 'undefined' ? TACO : []).map(r => new Set(_palavras(r[1])))); }
// todas as palavras existem na tabela TACO (alimento conhecido, mesmo que o cardápio não use)
function _tacoSabe(ws) { return ws.length > 0 && ws.every(w => _tacoTem([w])); }
function _tacoTem(ws) { return _tacoPal().some(set => ws.every(w => set.has(w))); }
function _dist1(a, b) { // no máximo uma letra trocada, a mais ou a menos
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, e = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return e + (a.length - i) + (b.length - j) <= 1;
}
// corrige erro de digitação de uma letra (só nas restrições, onde deixar passar é pior): "amendoin" → amendoim
function _corrige(w) {
  if (!_DIC) _DIC = new Set(Object.keys(ALIM).flatMap(k => [..._alimPal(k)]).concat(`lactose gluten laticinio trigo castanha amendoim camarao crustaceo oleaginosa soja`.split(' ')).filter(x => x.length >= 5));
  if (w.length < 5 || _DIC.has(w) || _tacoTem([w])) return w;
  for (const d of _DIC) if (_dist1(w, d)) return d;
  return w;
}
// alimentos do app que correspondem ao texto. restr = leitura para restrição (mais ampla e com correção de digitação)
const _CASA = {};
function casarAlim(txt, restr) {
  const id = (restr ? 'r|' : 'p|') + txt; if (_CASA[id]) return _CASA[id];
  let ws = _palavras(txt); if (restr) ws = ws.map(_corrige);
  const busca = l => !l.length ? [] : Object.keys(ALIM).filter(k => { const P = _alimPal(k), ex = ALIM[k].exige; return l.every(w => P.has(w)) && (!ex || restr && !ALIM[k].exigeSempre || ex.split(' ').some(x => l.includes(x))); });
  let r = busca(ws); if (!r.length) r = busca(ws.filter(w => !_PREPARO.has(w)));
  return _CASA[id] = r;
}
// separa o texto em pedidos, mantendo como o aluno escreveu (para mostrar nos avisos)
const _INICIO = /^(?:eu |nao (?:como|gosto|curto|suporto|consumo|posso comer|posso|tolero|bebo|abro mao)\b ?|gosto\b ?|prefiro\b ?|amo\b ?|adoro\b ?|quero\b ?|como\b ?|odeio\b ?|detesto\b ?|evito\b ?|alergic[ao]s?\b ?|alergias?\b ?|intolerantes?\b ?|intolerancias?\b ?|sensibilidade\b ?|restricao\b ?|tenho\b ?|sou\b ?|doenca\b ?|muito\b ?|comer\b ?|menos\b ?|sem\b ?|com\b ?|qualquer\b ?|tipos?\b ?|aos?\b ?|as?\b ?|os?\b ?|de\b ?|d[ao]s?\b ?|e\b ?|tambem\b ?)/;
const _NEGA_ALERGIA = /^(?:nao(?! (?:posso|como|consumo|tolero|bebo|pode)\b)|nenhum[ao]?\b|nada\b|negativo\b|nunca\b|sem (?:alergia|intolerancia|restric|nenhum)|n\/?a$)/;
const _NEGA_AVERSAO = /^(?:nao$|nao (?:tenho|ha|sei|possuo)\b|nenhum[ao]?\b|nada\b|sem restric|(?:de )?tudo\b|(?:eu )?(?:como|gosto) (?:de )?(?:tudo|quase tudo)\b|n\/?a$)/;
function separarPedidos(texto, nega) {
  const orig = String(texto || '').normalize('NFC'), N = _norm(orig), O = N.length === orig.length ? orig : N, out = [];
  const pedaco = (ini, fim) => { let t = N.slice(ini, fim), m; const tira = () => { const e = /^\s*/.exec(t)[0].length; ini += e; t = t.slice(e); }; tira();
    while ((m = _INICIO.exec(t)) && m[0].length) { ini += m[0].length; t = t.slice(m[0].length); tira(); } t = t.trimEnd(); if (t.length >= 3 && !/^(nada|tudo|nenhum[ao]?|nao)$/.test(t)) out.push({ t: O.slice(ini, ini + t.length), n: t }); };
  const corta = (ini, fim, re, f) => { let a = ini; const t = N.slice(ini, fim); for (const m of t.matchAll(re)) { f(a, ini + m.index); a = ini + m.index + m[0].length; } f(a, fim); };
  corta(0, N.length, /[,;\n.()]|\/(?!a\b)|\b(?:mas|porem|so|somente|apenas|exceto|menos)\b/g, (a, b) => {
    if (nega && nega.test(N.slice(a, b).trim())) return;
    corta(a, b, /\s(?:e(?! (?:seus |os |todos os )?derivad)|ou|nem|com)\s|[+&]/g, pedaco);
  });
  return out;
}

/* ---------- restrições ---------- */
// um pedido de restrição → marcações (lactose, glúten…) e alimentos bloqueados
function _lerBloqueio(n, alergia) {
  const ws = _palavras(n).map(_corrige), tem = re => ws.some(w => re.test(w)), tags = [], keys = [];
  if (tem(/^(lactose|laticinio|lacteo|caseina|aplv)$/) || ws.includes('leite') && !ws.includes('soja') && !ws.includes('coco') && (alergia || tem(/^(derivado|proteina)$/))) tags.push('lactose');
  if (tem(/^(gluten|celiac[ao]|trigo)$/)) tags.push('gluten');
  if (alergia && tem(/^(ovo|albumina)$/)) tags.push('ovo');
  if (tem(/^(peixe|pescado)$/) || /frutos? do mar/.test(n)) tags.push('peixe');
  if (/carne vermelha/.test(n)) tags.push('carne');
  if (tem(/^(oleaginosa|noz|noze)$/)) keys.push('castanha', 'caju', 'amendoim');
  if (tem(/^vegan[ao]$/)) tags.push('carne', 'frango', 'peixe', 'ovo', 'lactose'); else if (tem(/^vegetarian[ao]$/)) tags.push('carne', 'frango', 'peixe');
  return { tags, keys: keys.concat(casarAlim(n, true)) };
}
// tags: lactose, gluten, ovo, peixe, carne, frango; aversoes e alergias: texto livre do aluno
function lerRestricoes(tags, aversoes, alergias) {
  const T = new Set(tags || []), bloq = new Set(), itens = [];
  const ler = (texto, tipo) => separarPedidos(texto, tipo === 'alergia' ? _NEGA_ALERGIA : _NEGA_AVERSAO).forEach(p => {
    const r = _lerBloqueio(p.n, tipo === 'alergia'); r.tags.forEach(t => T.add(t)); r.keys.forEach(k => bloq.add(k));
    const ks = Object.keys(ALIM).filter(k => r.keys.includes(k) || (ALIM[k].tags || []).some(t => r.tags.includes(t)));
    itens.push({ tipo, t: p.t, ks, conhecido: ks.length > 0 || _tacoSabe(_palavras(p.n)) });
  });
  ler(alergias, 'alergia'); ler(aversoes, 'aversao');
  return { tags: [...T], bloq: [...bloq], itens };
}
function alimPermitido(key, restr) {
  const a = ALIM[key]; if (!a) return false;
  return !(a.tags || []).some(t => ((restr && restr.tags) || []).includes(t)) && !((restr && restr.bloq) || []).includes(key);
}

/* ---------- preferências: alimentos que o aluno prefere ou não abre mão ----------
   texto livre do questionário ("cuscuz, macaxeira, ovos, frutas"). Entram primeiro no cardápio. */
// pedido comum que não está na lista, mas tem um parecido: o app usa e avisa o coach
const _PARECIDOS = [[`queijo coalho|queijo prato|queijo mussarela|queijo mucarela|mussarela|mucarela|ricota`, 'queijo'], [`carne sol|alcatra|maminha|coxao mole`, 'patinho'], [`feijao verde|feijao corda|feijao macassar|feijao fradinho`, 'feijao'],
  [`iogurte grego`, 'iogurte'], [`galinha|galinha caipira|coxa frango|sobrecoxa|sobrecoxa frango`, 'frango'], [`banana terra|banana comprida|banana nanica|banana maca`, 'banana'], [`pasta amendoim|creme amendoim`, 'amendoim']];
function _parecido(txt) { const w = _palavras(txt).filter(x => !_PREPARO.has(x)).join(' '); const f = _PARECIDOS.find(([l]) => l.split('|').includes(w)); return f ? f[1] : null; }
function lerPreferencias(texto) {
  return separarPedidos(texto, _NEGA_AVERSAO).map(p => { const par = _parecido(p.n), ws = _palavras(p.n), lat = ws.includes('laticinio') || ws.includes('leite') && ws.includes('derivado');
    const ks = par ? [par] : lat ? ['leite_po', 'iogurte', 'queijo', 'requeijao'] : casarAlim(p.n, false); return { t: p.t, ks, parecido: par }; });
}
function alimPreferido(key, prefs) { return !!(ALIM[key] && prefs && prefs.some(p => p.ks.includes(key))); }

/* ---------- avisos para o coach ----------
   alergias: tudo o que o aluno informou e o que foi bloqueado; semAlim: pedidos que o app não tem; parecidos: trocados por um próximo */
function dietaAvisos(restricoes, preferencias) {
  const R = restricoes || {}, L = lerRestricoes(R.tags, R.aversoes, R.alergias).itens, P = lerPreferencias(preferencias);
  return { alergias: L.filter(x => x.tipo === 'alergia'), naoEntendi: L.filter(x => x.tipo === 'aversao' && !x.conhecido).map(x => x.t),
    semAlim: P.filter(x => !x.ks.length).map(x => x.t), parecidos: P.filter(x => x.parecido).map(x => ({ t: x.t, k: x.parecido })) };
}
// alimentos que estão no plano e batem com uma restrição (plano antigo ou alimento posto à mão)
function dietaConflitos(plano, restr) {
  const out = []; ((plano && plano.refeicoes) || []).forEach(r => {
    const ks = new Set(r.opcoes.flatMap(o => o.itens.map(i => i.k)).concat((r.subs || []).flatMap(s => s.por.map(x => x.k))));
    [...ks].filter(k => ALIM[k] && !alimPermitido(k, restr)).forEach(k => { const f = out.find(x => x.k === k); f ? f.refs.push(r.n) : out.push({ k, refs: [r.n] }); }); });
  return out;
}

// quantos alimentos preferidos (e permitidos) um modelo de refeição tem
function pontosPref(modelo, restr, prefs) { return modelo.i.filter(([k]) => alimPreferido(k, prefs) && alimPermitido(k, restr)).length; }
// ordena os modelos: mais preferidos primeiro; dentro do mesmo nível, gira pela semente (para "gerar de novo" variar)
function ordenarModelos(mods, seed, restr, prefs) {
  const niveis = {};
  mods.forEach(m => { const p = pontosPref(m, restr, prefs); (niveis[p] = niveis[p] || []).push(m); });
  return Object.keys(niveis).map(Number).sort((a, b) => b - a).flatMap(p => { const l = niveis[p]; return l.map((m, i) => l[(i + seed) % l.length]); });
}

// troca um alimento proibido por outro do mesmo grupo
// (só entre os alimentos usados nos modelos daquela refeição, para não sair "aveia com frango")
function substitutoPermitido(key, restr, usados, refK, prefs) {
  if (alimPermitido(key, restr)) return key;
  const g = ALIM[key].g, pool0 = DIETA_MODELOS[refK] ? DIETA_MODELOS[refK].flatMap(md => md.i.map(x => x[0])) : Object.keys(ALIM);
  const pool = pool0.filter(k => alimPreferido(k, prefs)).concat(pool0); // preferidos primeiro
  const serve = k => ALIM[k].g === g && !ALIM[k].livre && k !== 'cafe' && !usados.has(k) && alimPermitido(k, restr);
  // café, lanches e ceia: troca que combina com o prato (ovo → frango desfiado; leite do mingau → iogurte)
  if (refK && !/almoco|jantar/.test(refK)) {
    if (key === 'aveia' && refK !== 'cafe') return null;
    const l = _COMBINA[key]; if (l) { const k = l.filter(x => alimPreferido(x, prefs)).concat(l).find(serve); if (k || _MINGAU.has(key)) return k || null; }
  }
  return pool.find(serve) || Object.keys(ALIM).filter(k => ALIM[k].reserva).find(serve) || null;
}
const _COMBINA = { ovo: ['frango_desf', 'atum', 'tofu'], frango_desf: ['ovo', 'atum', 'tofu'], leite_po: ['iogurte', 'ovo', 'soja_beb'], iogurte: ['leite_po', 'ovo', 'soja_beb'] };
const _MINGAU = new Set(['aveia', 'leite_po', 'iogurte', 'soja_beb']); // só trocam entre si

/* ---------- nome da opção: sempre de acordo com os alimentos que estão nela ---------- */
const _CURTO = { arroz: 'arroz', arroz_int: 'arroz integral', pao_int: 'pão integral', goma: 'tapioca', aveia: 'aveia', frango: 'frango', frango_desf: 'frango desfiado', patinho: 'patinho', carne_moida: 'carne moída', peixe: 'peixe', atum: 'atum', ovo: 'ovo', leite_po: 'leite em pó', iogurte: 'iogurte', soja_beb: 'bebida de soja', inhame: 'inhame', cuscuz: 'cuscuz', macaxeira: 'macaxeira', batata_doce: 'batata-doce', banana: 'banana' };
function nomeCurto(k) { return _CURTO[k] || ALIM[k].n.toLowerCase(); }
function nomeDeItens(itens) {
  const de = g => { const i = itens.find(x => x.papel !== 'fixo' && ALIM[x.k] && ALIM[x.k].g === g); return i && i.k; }, c = de('C'), p = de('P'), f = (itens.find(x => ALIM[x.k] && ALIM[x.k].g === 'F') || {}).k;
  let n = c === 'aveia' && (p === 'ovo' || p === 'clara') ? 'panqueca de aveia' : c === 'aveia' && (p === 'leite_po' || p === 'soja_beb') ? 'mingau de aveia' : [c, p].filter(Boolean).map(nomeCurto).join(' com ') || (itens[0] ? nomeCurto(itens[0].k) : 'opção');
  if (f) n += (/ com /.test(n) ? ' e ' : ' com ') + nomeCurto(f);
  return n.charAt(0).toUpperCase() + n.slice(1);
}
// alimentos citados no nome que não estão na opção ("Macarrão com patinho" sem macarrão)
const _FORA_LISTA = new Set(`macarrao batata sardinha camarao charque sopa lasanha tapioca`.split(' '));
let _NOMEAVEL = null;
function nomeFaltas(nome, itens) {
  if (!_NOMEAVEL) _NOMEAVEL = new Set(Object.keys(ALIM).map(k => _palavras(ALIM[k].n)[0]).concat(`ovo frango carne patinho aveia tapioca castanha feijao macaxeira inhame`.split(' '), [..._FORA_LISTA]).filter(w => !_PREPARO.has(w) && !['peito', 'goma', 'bebida', 'legume'].includes(w)));
  const tem = new Set(itens.filter(i => ALIM[i.k]).flatMap(i => [..._alimPal(i.k)])), o = _norm(nome).split(/[^a-z0-9]+/).filter(Boolean).map(_singular);
  return [...new Set(o.filter(w => _NOMEAVEL.has(w) && !tem.has(w)))];
}
// o nome foi dado pelo app (modelo ou gerado)? se o coach escreveu o dele, não mexe
function nomeAutomatico(o) { return !o.nome || o.nome === nomeDeItens(o.itens) || Object.values(DIETA_MODELOS).some(l => l.some(m => m.n === o.nome)); }
function renomear(o, era) { if (era) { const m = Object.values(DIETA_MODELOS).flat().find(x => x.n === o.nome); if (!(m && !nomeFaltas(m.n, o.itens).length && m.i.filter(x => x[1] === 'C' || x[1] === 'P').every(x => o.itens.some(i => i.k === x[0])))) o.nome = nomeDeItens(o.itens); } return o; }

/* ---------- cálculo das quantidades ----------
   Minimiza o erro relativo de carboidrato, proteína e gordura (e calorias) com limites por alimento,
   por descida coordenada com mínimo exato em cada alimento; depois arredonda para medidas caseiras. */
function _gramasDe(a, x) { return a.passo === 'un' ? x * a.un[1] : x; }
function _limites(a) { return a.passo === 'un' ? [a.min, a.max] : [a.min, a.max]; }
function resolverRefeicao(itens, meta) {
  const fixos = itens.filter(it => it.papel === 'fixo');
  const vars = itens.filter(it => it.papel !== 'fixo');
  const base = somaVals(fixos.map(it => itemVal(it.k, it.gramas)));
  const T = { c: Math.max(meta.c - base.c, 0), p: Math.max(meta.p - base.p, 0), g: Math.max(meta.g - base.g, 0), kcal: Math.max(meta.kcal - base.kcal, 0) };
  const W = { c: 1 / Math.max(meta.c, 5) ** 2, p: 3 / Math.max(meta.p, 5) ** 2, g: 1 / Math.max(meta.g, 3) ** 2, kcal: 1 / Math.max(meta.kcal, 50) ** 2 };
  // coeficientes por "unidade de variável" (1 unidade ou 1 g)
  const A = vars.map(it => { const a = ALIM[it.k], v = alimVal(it.k), f = (a.passo === 'un' ? a.un[1] : 1) / 100; return { c: v.c * f, p: v.p * f, g: v.g * f, kcal: v.kcal * f }; });
  const L = vars.map(it => _limites(ALIM[it.k]));
  let x = vars.map((it, i) => (L[i][0] + L[i][1]) / 2 * 0.5 || L[i][0]);
  const ks = ['c', 'p', 'g', 'kcal'];
  for (let iter = 0; iter < 60; iter++) {
    for (let i = 0; i < x.length; i++) {
      let num = 0, den = 0;
      for (const m of ks) {
        let r = T[m]; for (let j = 0; j < x.length; j++) if (j !== i) r -= A[j][m] * x[j];
        num += W[m] * A[i][m] * r; den += W[m] * A[i][m] * A[i][m];
      }
      x[i] = den ? Math.min(L[i][1], Math.max(L[i][0], num / den)) : L[i][0];
    }
  }
  // arredondar: testa piso/teto de cada variável e fica com a melhor combinação
  const err = xs => ks.reduce((s, m) => { let v = 0; xs.forEach((q, j) => v += A[j][m] * q); return s + W[m] * (v - T[m]) ** 2; }, 0);
  const opts = x.map((q, i) => { const a = ALIM[vars[i].k], st = a.passo === 'un' ? 1 : a.passo; const lo = Math.max(L[i][0], Math.floor(q / st) * st), hi = Math.min(L[i][1], Math.ceil(q / st) * st); return lo === hi ? [lo] : [lo, hi]; });
  let best = null, bestE = Infinity;
  (function rec(i, cur) { if (i === opts.length) { const e = err(cur); if (e < bestE) { bestE = e; best = cur.slice(); } return; } for (const o of opts[i]) { cur.push(o); rec(i + 1, cur); cur.pop(); } })(0, []);
  const out = itens.map(it => {
    if (it.papel === 'fixo') return { k: it.k, papel: 'fixo', gramas: it.gramas };
    const i = vars.indexOf(it), a = ALIM[it.k], q = best[i];
    return { k: it.k, papel: it.papel, gramas: Math.round(_gramasDe(a, q)), un: a.passo === 'un' ? q : null };
  }).filter(it => it.papel === 'fixo' || it.gramas > 0);
  return out;
}

function totalRefeicao(itens) { return somaVals(itens.map(it => itemVal(it.k, it.gramas))); }

/* ---------- montar uma opção a partir de um modelo ---------- */
function montarOpcao(modelo, meta, restr, refK, prefs) {
  const usados = new Set(), itens = []; let trocou = false;
  for (const [k0, papel] of modelo.i) {
    const k = substitutoPermitido(k0, restr, usados, refK, prefs);
    if (!k) { if (papel === 'fixo') continue; return null; }
    usados.add(k); if (k !== k0 && (papel === 'C' || papel === 'P')) trocou = true;
    const a = ALIM[k];
    itens.push({ k, papel, gramas: papel === 'fixo' ? (a.un ? a.un[1] : 100) : 0 });
  }
  const r = resolverRefeicao(itens, meta), tot = totalRefeicao(r);
  const nome = trocou || nomeFaltas(modelo.n, r).length ? nomeDeItens(r) : modelo.n;
  const desvio = Math.max(Math.abs(tot.kcal - meta.kcal) / Math.max(meta.kcal, 1), 0);
  return { nome, itens: r, total: arred(tot), desvio: Math.round(desvio * 100) };
}
function arred(v) { return { kcal: Math.round(v.kcal), p: Math.round(v.p), c: Math.round(v.c), g: Math.round(v.g) }; }

/* ---------- substituições (equivalência pelo macro principal do grupo) ----------
   Na lista do aluno (refK) só entram trocas com calorias parecidas (até 30% ou 40 kcal de diferença) e em porção possível. */
const TROCA_PCT = 0.3, TROCA_KCAL = 40;
const _MACRO_DO_GRUPO = { C: 'c', P: 'p', G: 'g', L: 'c', F: 'c' };
function substituicoes(itemK, gramas, restr, limite, refK, prefs) {
  const a = ALIM[itemK], m = _MACRO_DO_GRUPO[a.g]; if (!m) return [];
  const daRef = refK && DIETA_MODELOS[refK] ? new Set(DIETA_MODELOS[refK].flatMap(md => md.i.map(x => x[0]))) : null;
  const alvo = alimVal(itemK)[m] * gramas / 100; if (!alvo) return [];
  const kc = itemVal(itemK, gramas).kcal, boa = s => { if (!refK) return true; const b = ALIM[s.k], d = Math.abs(itemVal(s.k, s.gramas).kcal - kc); return (s.un != null ? s.un : s.gramas) <= b.max && (d <= kc * TROCA_PCT || d <= TROCA_KCAL); };
  return Object.keys(ALIM).filter(k => k !== itemK && ALIM[k].g === a.g && (!daRef || daRef.has(k) && _MINGAU.has(k) === _MINGAU.has(itemK)) && alimPermitido(k, restr)).map(k => {
    const v = alimVal(k)[m]; if (!v) return null;
    const b = ALIM[k]; let g = alvo / v * 100;
    if (b.passo === 'un') { const u = Math.max(1, Math.round(g / b.un[1])); return { k, gramas: Math.round(u * b.un[1]), un: u }; }
    const st = b.passo || 10; g = Math.max(st, Math.round(g / st) * st); return { k, gramas: g, un: null };
  }).filter(s => s && boa(s)).sort((x, y) => alimPreferido(y.k, prefs) - alimPreferido(x.k, prefs)).slice(0, limite || 4);
}

/* ---------- texto da medida caseira ---------- */
function medidaTxt(it) {
  const a = ALIM[it.k]; if (!a) return it.gramas + ' g';
  if (a.livre) return 'à vontade';
  if (a.k === 'cafe' || it.k === 'cafe') return '1 xícara';
  if (it.un != null) { const n = it.un; const nome = a.un[0]; return `${n} ${n === 1 ? nome : plural(nome)} · ${it.gramas} g`; }
  const q = it.gramas / a.un[1], qr = Math.max(0.5, Math.round(q * 2) / 2), qs = q >= 0.9 && q <= 1.1 ? '1' : qr === 0.5 ? '½' : qr.toString().replace('.', ',');
  return `${qs} ${qr > 1.1 && qs !== '1' ? plural(a.un[0]) : a.un[0]} · ${it.gramas} g`;
}
function plural(s) {
  return s.split(' ').map((w, i) => i === 0 || /^(média|médio|cheia|pequena)$/.test(w) ? w.replace(/ão$/, 'ões').replace(/(a|e|o|á|é|ó)$/, '$1s').replace(/r$/, 'res').replace(/l$/, 'is').replace(/^médias?$/, 'médias').replace(/^médios?$/, 'médios').replace(/^cheias?$/, 'cheias').replace(/^pequenas?$/, 'pequenas') : w).join(' ').replace(/sses/, 'ss');
}

/* ---------- gerar o plano completo ----------
   dados: {sexo, peso, altura, idade, bf, fator, objetivo, ajuste, macros, refeicoes, restricoes:{tags, aversoes(texto), alergias(texto)}, preferencias(texto), seed}
   retorna o plano no formato guardado no programa do aluno (lib.diet) */
function gerarDieta(dados) {
  const tmb = dietaTMB(dados); if (!tmb) return { erro: 'Faltam dados para calcular o gasto: sexo, idade, peso e altura.' };
  const metas = dietaMetas({ tmb: tmb.v, fator: dados.fator, objetivo: dados.objetivo, ajuste: dados.ajuste, macros: dados.macros });
  const R = dados.restricoes || {}, restr = lerRestricoes(R.tags, R.aversoes, R.alergias);
  const prefs = lerPreferencias(dados.preferencias);
  const refs = (dados.refeicoes || DIETA_REFEICOES).map(r => Object.assign({}, r));
  const seed = dados.seed || 0;
  const refeicoes = refs.filter(r => r.pct > 0).map(r => {
    const meta = metaRefeicao(metas, r.pct);
    const mods = (DIETA_MODELOS[r.k] || DIETA_MODELOS.lanche2);
    const ordem = ordenarModelos(mods, seed, restr, prefs);
    const ops = [];
    const nomes = new Set();
    const tenta = (lista, ref, tol) => { for (const m of lista) { if (ops.length >= (r.opc || 1)) break; const o = montarOpcao(m, meta, restr, ref, prefs); if (o && o.desvio <= tol && !nomes.has(o.nome)) { nomes.add(o.nome); ops.push(o); } } };
    // lanches e ceia têm porções pequenas: na 1ª geração, primeiro as opções dentro da meta (10%); "gerar de novo" (seed > 0) continua variando
    if (!seed && /lanche|ceia/.test(r.k)) tenta(ordem, r.k, 10);
    tenta(ordem, r.k, 15);
    // lanches e ceia podem usar os modelos uns dos outros quando as restrições eliminam os próprios
    if (ops.length < (r.opc || 1) && /lanche|ceia/.test(r.k)) ['lanche1', 'lanche2', 'ceia'].filter(x => x !== r.k).forEach(x => tenta(ordenarModelos(DIETA_MODELOS[x], 0, restr, prefs), x, 15));
    if (!ops.length) tenta(ordem, r.k, 40);
    // metas muito pequenas ou muitas restrições: fica com a opção mais próxima, para a refeição não sair vazia
    if (!ops.length) { const refsOk = [r.k].concat(/lanche|ceia/.test(r.k) ? ['lanche1', 'lanche2', 'ceia'].filter(x => x !== r.k) : []);
      const c = refsOk.flatMap(x => (DIETA_MODELOS[x] || DIETA_MODELOS.lanche2).map(m => montarOpcao(m, meta, restr, x, prefs))).filter(Boolean).sort((a, b) => a.desvio - b.desvio)[0]; if (c) ops.push(c); }
    const s = ops[0] ? ops[0].itens.filter(it => it.papel !== 'fixo' && ALIM[it.k].g !== 'V').map(it => ({ k: it.k, gramas: it.gramas, por: substituicoes(it.k, it.gramas, restr, 3, r.k, prefs) })) : [];
    return { k: r.k, n: r.n, h: r.h, pct: r.pct, meta: arred(meta), opcoes: ops, subs: s };
  });
  return {
    v: DIETA_V, criado: Date.now(), status: 'rascunho',
    base: { sexo: dados.sexo, peso: dados.peso, altura: dados.altura, idade: dados.idade, bf: dados.bf ?? null, fator: dados.fator, tmb: tmb.v, metodo: tmb.metodo },
    objetivo: dados.objetivo || 'manter', metas, agua: Math.round(dados.peso * 35 / 100) / 10,
    restricoes: { tags: (R.tags || []).slice(), aversoes: R.aversoes || '', alergias: R.alergias || '' },
    preferencias: dados.preferencias || '',
    refeicoes
  };
}

// recalcula totais de uma opção depois que o coach muda gramas ou troca alimento
function recalcOpcao(o, meta) { o.total = arred(totalRefeicao(o.itens)); o.desvio = Math.round(Math.abs(o.total.kcal - meta.kcal) / Math.max(meta.kcal, 1) * 100); return o; }
// "Ajustar quantidades para a meta" mantendo os alimentos escolhidos pelo coach
function ajustarOpcao(o, meta) { const r = resolverRefeicao(o.itens.map(it => ({ k: it.k, papel: it.papel, gramas: it.gramas })), meta); o.itens = r; return recalcOpcao(o, meta); }

if (typeof module !== 'undefined') module.exports = { ALIM, DIETA_REFEICOES, DIETA_MODELOS, DIETA_OBJ, DIETA_MACROS_PADRAO, dietaTMB, dietaMetas, metaRefeicao, gerarDieta, resolverRefeicao, totalRefeicao, substituicoes, medidaTxt, lerRestricoes, alimPermitido, lerPreferencias, alimPreferido, dietaAvisos, dietaConflitos, nomeDeItens, nomeFaltas, nomeAutomatico, renomear, recalcOpcao, ajustarOpcao, alimVal, tacoById };
