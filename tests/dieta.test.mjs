// Testes do módulo de alimentação (node tests/dieta.test.mjs)
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/taco.js', import.meta.url), 'utf8') + '\n' + fs.readFileSync(new URL('../js/dieta.js', import.meta.url), 'utf8') + ';this.D={gerarDieta,ALIM,tacoById,medidaTxt,dietaTMB,dietaMetas,ajustarOpcao,recalcOpcao,lerPreferencias,alimPreferido,lerRestricoes,alimPermitido,dietaAvisos,dietaConflitos,nomeFaltas,nomeDeItens,nomeAutomatico,renomear,substituicoes,itemVal,lerHorarios,refeicoesPara,regerarRefeicao,fecharPlano,faixaDoDia,avaliaOpcao,famsOpcao,familia,modelosDe,DIETA_MODELOS,TACO}', ctx);
const D = ctx.D; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(D.TACO.length > 550, 'TACO carregada');
for (const [k, a] of Object.entries(D.ALIM)) ok(a.v ? a.v.length === 4 && Math.abs(a.v[1] * 4 + a.v[2] * 4 + a.v[3] * 9 - a.v[0]) < a.v[0] * .1 : D.tacoById(a.t), 'alimento sem dado na TACO: ' + k);
const t = D.dietaTMB({ sexo: 'M', peso: 80, altura: 178, idade: 30 }); ok(t.v === 1768 && t.metodo === 'Mifflin-St Jeor', 'Mifflin');
ok(D.dietaTMB({ peso: 80, bf: 20 }).v === 1752, 'Katch-McArdle');
const m = D.dietaMetas({ tmb: 1768, fator: 1.55, objetivo: 'emagrecer' });
ok(m.gasto === 2740 && m.kcal === 2190 && m.c === 219 && m.p === 164 && m.g === 73, '40/30/30 e −20%');
ok(D.dietaMetas({ tmb: 1768, fator: 1.55, objetivo: 'ganhar' }).kcal === 3010, '+10%');
const p = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer' });
ok(p.refeicoes.length === 6, '6 refeições');
ok(p.refeicoes.reduce((s, r) => s + r.pct, 0) === 100, 'percentuais somam 100');
for (const r of p.refeicoes) {
  ok(r.opcoes.length === (['cafe', 'almoco', 'jantar'].includes(r.k) ? 3 : 1), 'opções em ' + r.k);
  for (const o of r.opcoes) ok(o.desvio <= 12, `${r.k}/${o.nome}: desvio ${o.desvio}%`);
}
const dia = p.refeicoes.reduce((s, r) => s + r.opcoes[0].total.kcal, 0);
ok(Math.abs(dia - p.metas.kcal) / p.metas.kcal < 0.05, 'dia dentro de 5% da meta: ' + dia);
const v = D.gerarDieta({ sexo: 'F', peso: 62, altura: 163, idade: 27, fator: 1.375, objetivo: 'ganhar', restricoes: { tags: ['lactose', 'ovo'], aversoes: 'fígado, macaxeira' } });
const usados = v.refeicoes.flatMap(r => r.opcoes.flatMap(o => o.itens.map(i => i.k)));
ok(!usados.some(k => /ovo|clara|queijo|leite|iogurte|requeijao|manteiga|macaxeira/.test(k)), 'respeita restrições e aversões');
ok(v.refeicoes.every(r => r.opcoes.length >= 1), 'toda refeição tem ao menos 1 opção com restrições');
const o = JSON.parse(JSON.stringify(p.refeicoes[2].opcoes[0])); o.itens[0].gramas += 150; D.recalcOpcao(o, p.refeicoes[2].meta); ok(o.desvio > 15, 'recalcula ao mudar gramas');
D.ajustarOpcao(o, p.refeicoes[2].meta); ok(o.desvio <= 5, 'ajustar para a meta volta para perto: ' + o.desvio);
// preferências: alimentos que o aluno prefere entram primeiro
const pr = D.lerPreferencias('Gosto de macaxeira, ovos e frutas; batata-doce');
ok(D.alimPreferido('macaxeira', pr) && D.alimPreferido('ovo', pr) && D.alimPreferido('banana', pr) && D.alimPreferido('batata_doce', pr), 'reconhece preferidos (plural, hífen, "frutas")');
ok(!D.alimPreferido('arroz', pr) && !D.alimPreferido('frango', pr), 'não marca o que não foi citado');
ok(D.alimPreferido('goma', D.lerPreferencias('tapioca')) && D.alimPreferido('patinho', D.lerPreferencias('carne')), 'outros nomes (tapioca, carne)');
ok(!D.alimPreferido('peixe', D.lerPreferencias('arroz branco')), '"branco" sozinho não puxa peixe branco');
const pf = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', preferencias: 'macaxeira, ovos' });
const prf = D.lerPreferencias('macaxeira, ovos');
ok(pf.refeicoes.find(x => x.k === 'cafe').opcoes[0].itens.some(i => i.k === 'ovo'), 'ovo preferido na opção 1 do café');
ok(['almoco', 'jantar'].some(k => pf.refeicoes.find(x => x.k === k).opcoes[0].itens.some(i => i.k === 'macaxeira')), 'macaxeira preferida na opção 1 do almoço ou do jantar');
ok(pf.preferencias === 'macaxeira, ovos', 'guarda as preferências no plano');
const pv = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', preferencias: 'ovos', restricoes: { tags: ['ovo'], aversoes: '' } });
ok(!pv.refeicoes.flatMap(r => r.opcoes.flatMap(o => o.itens.map(i => i.k))).some(k => /ovo|clara/.test(k)), 'restrição vale mais que preferência');
ok(D.medidaTxt({ k: 'ovo', gramas: 100, un: 2 }) === '2 unidades · 100 g', 'medida caseira');
ok(D.medidaTxt({ k: 'salada', gramas: 100 }) === 'à vontade', 'vegetais à vontade');
// ---- etapa 1 da revisão da dieta (2.44.0): alergias, "não gosto", pedidos, nomes e trocas
const bloq = (av, al, tags) => { const R = D.lerRestricoes(tags || [], av, al); return Object.keys(D.ALIM).filter(k => !D.alimPermitido(k, R)).sort().join(' ') };
const LEITE = 'iogurte leite_po manteiga mussarela queijo requeijao ricota whey';
for (const [t, e] of [['ovos', 'clara ovo'], ['Fígado, beterraba, peixe.', 'atum figado peixe sardinha'], ['Não gosto muito de peixe', 'atum peixe sardinha'], ['bananas', 'banana banana_terra'], ['queijos', 'mussarela queijo ricota'], ['frutas', 'abacaxi banana goiaba laranja maca mamao manga melancia melao tangerina'], ['Nenhum tipo de crustáceos, peixe,pimentão,.', 'atum camarao peixe sardinha'], ['batata inglesa', 'batata'], ['pães', 'pao pao_int'], ['macaxeira ou inhame', 'inhame macaxeira'],
  ['leite e seus derivados', LEITE], ['leite', 'leite_po'], ['maçã', 'maca'], ['mel', ''], ['sal', ''], ['açúcar', ''], ['Nenhum.', ''], ['Como de tudo, menos fígado e ovo', 'clara figado ovo'], ['carne de porco', 'porco'], ['pão integral', 'pao_int']]) ok(bloq(t, '') === e, `não gosta "${t}": ${bloq(t, '')}`);
for (const [t, e] of [['Alergia a amendoim', 'amendoim'], ['amendoin', 'amendoim'], ['castanhas', 'caju castanha'], ['banana', 'banana banana_terra'], ['camarão', 'camarao'], ['laticínios', LEITE], ['alergia ao leite', LEITE], ['proteína do leite', LEITE], ['Doença celíaca', 'aveia macarrao pao pao_int'], ['Não como ovo', 'clara ovo'], ['Nenhuma', ''], ['Não tenho intolerância a lactose', ''],
  ['Não tenho alergia, só intolerância a lactose', LEITE], ['Nenhuma alergia a lactose ou glúten', ''], ['soja', 'soja_beb tofu'], ['frutos do mar', 'atum camarao peixe sardinha'], ['vegano', 'atum camarao carne_moida charque clara figado frango frango_desf iogurte leite_po manteiga mussarela ovo patinho peixe porco queijo requeijao ricota sardinha sobrecoxa whey']]) ok(bloq('', t) === e, `alergia "${t}": ${bloq('', t)}`);
ok(D.dietaAvisos({ alergias: 'kiwi e amendoim' }, '').alergias.map(x => x.t + x.ks.length).join() === 'kiwi0,amendoim1', 'alergia sem alimento no app vira aviso');
// pedidos: não troca por outro alimento sem avisar
const pede = t => { const P = D.lerPreferencias(t); return Object.keys(D.ALIM).filter(k => D.alimPreferido(k, P)).sort().join(' ') };
for (const [t, e] of [['batata inglesa', 'batata'], ['batata', 'batata'], ['macarrão', 'macarrao'], ['feijão de corda', 'feijao_corda'], ['whey', 'whey'], ['queijo prato', 'mussarela'], ['carne de porco', 'porco'], ['banana comprida', 'banana_terra'], ['batata doce', 'batata_doce'], ['doce de leite', ''], ['peito de peru', ''], ['ovo frito', 'clara ovo'], ['café com leite', 'cafe leite_po'], ['queijo coalho', 'queijo'], ['arroz branco', 'arroz']]) ok(pede(t) === e, `pedido "${t}": ${pede(t)}`);
const av = D.dietaAvisos({}, 'chocolate, queijo coalho, ovo'); ok(av.semAlim.join() === 'chocolate' && av.parecidos.length === 1 && av.parecidos[0].k === 'queijo', 'avisa o que não tem e o que trocou por parecido');
// em vários perfis e restrições: nada proibido, nome de acordo, nenhuma refeição vazia, trocas parecidas
for (const R of [{}, { alergias: 'amendoim, castanhas' }, { alergias: 'lactose' }, { alergias: 'glúten' }, { alergias: 'lactose e glúten' }, { tags: ['carne', 'frango', 'peixe', 'ovo', 'lactose'] }, { aversoes: 'ovos, bananas' }])
  for (const [sexo, peso, fator, objetivo] of [['F', 48, 1.2, 'emagrecer'], ['F', 70, 1.375, 'manter'], ['M', 80, 1.55, 'emagrecer'], ['M', 100, 1.725, 'ganhar']]) for (const seed of [0, 1, 2]) {
    const q = D.gerarDieta({ sexo, peso, altura: 168, idade: 35, fator, objetivo, seed, restricoes: Object.assign({ tags: [], aversoes: '', alergias: '' }, R) }), L = D.lerRestricoes(R.tags || [], R.aversoes, R.alergias), id = JSON.stringify([R, sexo, peso, seed]);
    ok(!D.dietaConflitos(q, L).length, 'sem alimento proibido (opções e trocas) ' + id);
    ok(q.refeicoes.every(r => r.opcoes.length > 0), 'nenhuma refeição vazia ' + id);
    ok(q.refeicoes.every(r => r.opcoes.every(x => !D.nomeFaltas(x.nome, x.itens).length)), 'nome de acordo com os itens ' + id);
    ok(q.refeicoes.every(r => r.subs.every(s => { const k0 = D.itemVal(s.k, s.gramas).kcal; return s.por.every(x => { const d = Math.abs(D.itemVal(x.k, x.gramas).kcal - k0); return d <= Math.max(k0 * .3, 40) + 1e-6 }) })), 'trocas com calorias parecidas ' + id);
  }
// o nome acompanha a troca do coach, mas o nome que ele escreveu fica
const on = { nome: 'Arroz, feijão e frango', itens: [{ k: 'arroz', papel: 'C', gramas: 100 }, { k: 'frango', papel: 'P', gramas: 100 }, { k: 'feijao', papel: 'fixo', gramas: 100 }] };
let au = D.nomeAutomatico(on); on.itens[0].k = 'macaxeira'; D.renomear(on, au); ok(on.nome === 'Macaxeira com frango', 'nome segue a troca: ' + on.nome);
on.nome = 'Prato do domingo'; au = D.nomeAutomatico(on); on.itens[1].k = 'peixe'; D.renomear(on, au); ok(on.nome === 'Prato do domingo', 'nome do coach não muda');
ok(D.nomeFaltas('Macarrão , patinho e batata ', [{ k: 'batata_doce' }, { k: 'peixe' }]).join() === 'macarrao,patinho', 'acha nome que não bate');
// ---- etapa 2 (2.45.0): refeições do questionário, dia fechado e sem repetição
const hh = t => Object.entries(D.lerHorarios(t)).map(([k, h]) => k + ' ' + h).join(' ');
for (const [t, e] of [['8:30 café, 12hs almoço, 16:30 lanche, 20:00 jantar', 'cafe 08:30 almoco 12:00 lanche2 16:30 jantar 20:00'], ['7h30 café \n12h almoço \n15h lanche \n19h janta', 'cafe 07:30 almoco 12:00 lanche2 15:00 jantar 19:00'], ['6, café ; 9; lanche; 1230 almoço, 1840, jantar', 'cafe 06:00 lanche1 09:00 almoco 12:30 jantar 18:40'],
  ['Café 07:00,almoço 12:00,lanche da tarde 15:00 jantar 18:00,ceia 21:00', 'cafe 07:00 almoco 12:00 lanche2 15:00 jantar 18:00 ceia 21:00'], ['8\n11\n14\n18\n21', 'cafe 08:00 lanche1 11:00 almoco 14:00 jantar 18:00 ceia 21:00'], ['não tenho horário fixo', '']]) ok(hh(t) === e, `horários "${t}": ${hh(t)}`);
for (const n of [1, 2, 3, 4, 5, 6, 8, null]) { const r = D.refeicoesPara(n, {}); ok(r.length === (n == null ? 6 : Math.min(6, Math.max(3, n))) && r.reduce((a, x) => a + x.pct, 0) === 100, 'refeicoesPara ' + n); }
ok(D.refeicoesPara(4, D.lerHorarios('6h café, 9h lanche, 12h30 almoço, 18h40 jantar')).map(r => r.k + r.h).join() === 'cafe06:00,lanche109:00,almoco12:30,jantar18:40', '4 refeições seguem os horários do aluno');
const fam = r => new Set(r.opcoes.flatMap(o => D.famsOpcao(o)));
for (const pref of ['', 'ovo, cuscuz', 'cuscuz, macaxeira, ovo, frango, banana', 'ovo, frango e leite e seus derivados']) for (const nr of [3, 4, 5, 6]) for (const [sexo, peso, fator, objetivo] of [['F', 58, 1.2, 'emagrecer'], ['F', 75, 1.375, 'manter'], ['M', 80, 1.55, 'emagrecer'], ['M', 95, 1.6, 'ganhar']]) {
  const q = D.gerarDieta({ sexo, peso, altura: sexo === 'M' ? 176 : 162, idade: 34, fator, objetivo, preferencias: pref, refeicoes: D.refeicoesPara(nr, {}), restricoes: { tags: [], aversoes: '' } }), id = JSON.stringify([pref, nr, sexo, peso]), f = D.faixaDoDia(q), M = q.metas;
  ok(q.refeicoes.length === nr && q.refeicoes.every(r => r.opcoes.length === (['cafe', 'almoco', 'jantar'].includes(r.k) ? 3 : 1)), 'quantidade de refeições e opções ' + id);
  ok(f.kcal[0] >= M.kcal * .94 && f.kcal[1] <= M.kcal * 1.06, `calorias do dia em qualquer combinação ${id}: ${f.kcal} / ${M.kcal}`);
  ok(f.p[0] >= M.p * .88 && f.p[1] <= M.p * 1.12, `proteína do dia em qualquer combinação ${id}: ${f.p} / ${M.p}`);
  const cafe = fam(q.refeicoes.find(r => r.k === 'cafe')), cont = {}; q.refeicoes.forEach(r => fam(r).forEach(x => cont[x] = (cont[x] || 0) + 1));
  ok(q.refeicoes.filter(r => r.k === 'almoco' || r.k === 'jantar').every(r => ![...fam(r)].some(x => cafe.has(x))), 'alimento do café não volta no almoço nem no jantar ' + id);
  ok(Object.values(cont).every(n => n <= 2), 'alimento em no máximo 2 refeições ' + id + JSON.stringify(cont));
  ok(q.refeicoes.filter(r => r.k === 'almoco' || r.k === 'jantar').every(r => r.subs.every(x => x.por.every(y => !cafe.has(D.familia(y.k))))), 'trocas não trazem o alimento do café ' + id);
  const P = k => { const r = q.refeicoes.find(x => x.k === k); return r && r.meta.p / r.meta.kcal }; ok(['lanche1', 'lanche2', 'ceia'].every(k => P(k) == null || P(k) < P('almoco')), 'lanche com menos proteína que o almoço ' + id);
}
// gerar uma refeição de novo respeita as outras; fechar o dia corrige uma mudança do coach
const g = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', refeicoes: D.refeicoesPara(4, {}) }), LR = D.lerRestricoes([], '', '');
const nomesJ = new Set(); for (let sd = 1; sd <= 5; sd++) { D.regerarRefeicao(g, 'jantar', LR, [], sd, 3); const j = g.refeicoes.find(r => r.k === 'jantar'), c = fam(g.refeicoes.find(r => r.k === 'cafe')); nomesJ.add(j.opcoes.map(o => o.nome).join()); ok(j.opcoes.length === 3 && ![...fam(j)].some(x => c.has(x)), 'jantar gerado de novo sem repetir o café'); }
ok(nomesJ.size > 1, '"gerar de novo" varia');
const ln = g.refeicoes.find(r => r.k === 'lanche2').opcoes[0]; ln.itens[0].gramas += 60; D.recalcOpcao(ln, g.refeicoes.find(r => r.k === 'lanche2').meta); const f0 = D.faixaDoDia(g).kcal[1]; D.fecharPlano(g, LR, []); const f1 = D.faixaDoDia(g);
ok(f1.kcal[1] < f0 && f1.kcal[0] >= g.metas.kcal * .94 && f1.kcal[1] <= g.metas.kcal * 1.06, 'fechar o dia compensa no almoço e no jantar: ' + f1.kcal);
ok(!D.avaliaOpcao({ total: { kcal: 500, p: 20, c: 60, g: 15 } }, { kcal: 500, p: 40, c: 60, g: 15 }).ok, '"dentro da meta" olha a proteína');
// ---- etapa 3 (2.46.0): mais alimentos
for (const [k, l] of Object.entries(D.DIETA_MODELOS)) for (const m of l) { ok(m.i.every(([x]) => D.ALIM[x]), 'alimento do modelo existe: ' + m.n); ok(!D.nomeFaltas(m.n, m.i.map(([x]) => ({ k: x }))).length, 'nome do modelo bate com os itens: ' + m.n); }
const base3 = { sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', refeicoes: D.refeicoesPara(4, {}) }, tem = (p, k) => p.refeicoes.some(r => r.opcoes.some(o => o.itens.some(i => i.k === k)));
const SO = ['porco', 'figado', 'camarao', 'charque', 'sardinha', 'whey', 'mussarela', 'ricota'];
for (const pref of ['', 'frango, arroz', 'frutas']) { const q = D.gerarDieta({ ...base3, preferencias: pref }); ok(SO.every(k => !tem(q, k)) && q.refeicoes.every(r => r.subs.every(x => x.por.every(y => !SO.includes(y.k)))), 'alimento "só se pedir" não aparece sozinho: ' + pref); }
for (const [t, k] of [['whey', 'whey'], ['feijão de corda', 'feijao_corda'], ['macarrão', 'macarrao'], ['batata inglesa', 'batata'], ['sardinha', 'sardinha'], ['charque', 'charque'], ['carne de porco', 'porco'], ['camarão', 'camarao'], ['fígado', 'figado'], ['banana comprida', 'banana_terra'], ['mussarela', 'mussarela'], ['manga', 'manga'], ['sobrecoxa', 'sobrecoxa']]) ok(tem(D.gerarDieta({ ...base3, preferencias: t }), k), `pedido "${t}" entra no cardápio`);
ok(!tem(D.gerarDieta({ ...base3, preferencias: 'camarão, whey', restricoes: { tags: [], aversoes: '', alergias: 'crustáceos, lactose' } }), 'camarao'), 'alergia vale mais que o pedido');
const fr = D.gerarDieta(base3).refeicoes.flatMap(r => r.subs).find(x => D.ALIM[x.k].g === 'F'); ok(fr && fr.por.length >= 3 && fr.por.every(x => D.ALIM[x.k].g === 'F'), 'fruta tem troca por outras frutas');
ok(D.medidaTxt({ k: 'leite_po', gramas: 25 }) === '2,5 colheres de sopa · 25 g (ou 250 ml de leite desnatado)', 'leite em pó mostra o equivalente em leite');
console.log(`dieta OK — ${n} verificações`);
