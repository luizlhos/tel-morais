// Testes do módulo de alimentação (node tests/dieta.test.mjs)
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/taco.js', import.meta.url), 'utf8') + '\n' + fs.readFileSync(new URL('../js/dieta.js', import.meta.url), 'utf8') + ';this.D={gerarDieta,ALIM,tacoById,medidaTxt,dietaTMB,dietaMetas,ajustarOpcao,recalcOpcao,lerPreferencias,alimPreferido,lerRestricoes,alimPermitido,dietaAvisos,dietaConflitos,nomeFaltas,nomeDeItens,nomeAutomatico,renomear,substituicoes,itemVal,TACO}', ctx);
const D = ctx.D; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
ok(D.TACO.length > 550, 'TACO carregada');
for (const [k, a] of Object.entries(D.ALIM)) ok(D.tacoById(a.t), 'alimento sem dado na TACO: ' + k);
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
  for (const o of r.opcoes) ok(o.desvio <= 15, `${r.k}/${o.nome}: desvio ${o.desvio}%`);
}
const dia = p.refeicoes.reduce((s, r) => s + r.opcoes[0].total.kcal, 0);
ok(Math.abs(dia - p.metas.kcal) / p.metas.kcal < 0.06, 'dia dentro de 6% da meta: ' + dia);
const v = D.gerarDieta({ sexo: 'F', peso: 62, altura: 163, idade: 27, fator: 1.375, objetivo: 'ganhar', restricoes: { tags: ['lactose', 'ovo'], aversoes: 'fígado, macaxeira' } });
const usados = v.refeicoes.flatMap(r => r.opcoes.flatMap(o => o.itens.map(i => i.k)));
ok(!usados.some(k => /ovo|clara|queijo|leite|iogurte|requeijao|manteiga|macaxeira/.test(k)), 'respeita restrições e aversões');
ok(v.refeicoes.every(r => r.opcoes.length >= 1), 'toda refeição tem ao menos 1 opção com restrições');
const o = JSON.parse(JSON.stringify(p.refeicoes[2].opcoes[0])); o.itens[0].gramas += 100; D.recalcOpcao(o, p.refeicoes[2].meta); ok(o.desvio > 15, 'recalcula ao mudar gramas');
D.ajustarOpcao(o, p.refeicoes[2].meta); ok(o.desvio <= 5, 'ajustar para a meta volta para perto: ' + o.desvio);
// preferências: alimentos que o aluno prefere entram primeiro
const pr = D.lerPreferencias('Gosto de macaxeira, ovos e frutas; batata-doce');
ok(D.alimPreferido('macaxeira', pr) && D.alimPreferido('ovo', pr) && D.alimPreferido('banana', pr) && D.alimPreferido('batata_doce', pr), 'reconhece preferidos (plural, hífen, "frutas")');
ok(!D.alimPreferido('arroz', pr) && !D.alimPreferido('frango', pr), 'não marca o que não foi citado');
ok(D.alimPreferido('goma', D.lerPreferencias('tapioca')) && D.alimPreferido('patinho', D.lerPreferencias('carne')), 'outros nomes (tapioca, carne)');
ok(!D.alimPreferido('peixe', D.lerPreferencias('arroz branco')), '"branco" sozinho não puxa peixe branco');
const pf = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', preferencias: 'macaxeira, ovos' });
const prf = D.lerPreferencias('macaxeira, ovos');
for (const k of ['cafe', 'almoco', 'jantar']) { const r = pf.refeicoes.find(x => x.k === k); ok(r.opcoes[0].itens.some(i => D.alimPreferido(i.k, prf)), 'opção 1 com preferido em ' + k); }
for (const r of pf.refeicoes) for (const o of r.opcoes) ok(o.desvio <= 15, `com preferências ${r.k}/${o.nome}: desvio ${o.desvio}%`);
ok(pf.preferencias === 'macaxeira, ovos', 'guarda as preferências no plano');
const pv = D.gerarDieta({ sexo: 'M', peso: 80, altura: 178, idade: 30, fator: 1.55, objetivo: 'emagrecer', preferencias: 'ovos', restricoes: { tags: ['ovo'], aversoes: '' } });
ok(!pv.refeicoes.flatMap(r => r.opcoes.flatMap(o => o.itens.map(i => i.k))).some(k => /ovo|clara/.test(k)), 'restrição vale mais que preferência');
ok(D.medidaTxt({ k: 'ovo', gramas: 100, un: 2 }) === '2 unidades · 100 g', 'medida caseira');
ok(D.medidaTxt({ k: 'salada', gramas: 100 }) === 'à vontade', 'vegetais à vontade');
// ---- etapa 1 da revisão da dieta (2.44.0): alergias, "não gosto", pedidos, nomes e trocas
const bloq = (av, al, tags) => { const R = D.lerRestricoes(tags || [], av, al); return Object.keys(D.ALIM).filter(k => !D.alimPermitido(k, R)).sort().join(' ') };
const LEITE = 'iogurte leite_po manteiga queijo requeijao';
for (const [t, e] of [['ovos', 'clara ovo'], ['Fígado, beterraba, peixe.', 'atum peixe'], ['Não gosto muito de peixe', 'atum peixe'], ['bananas', 'banana'], ['queijos', 'queijo'], ['frutas', 'banana laranja maca mamao melancia'], ['pães', 'pao pao_int'], ['macaxeira ou inhame', 'inhame macaxeira'],
  ['leite e seus derivados', LEITE], ['leite', 'leite_po'], ['maçã', 'maca'], ['mel', ''], ['sal', ''], ['açúcar', ''], ['Nenhum.', ''], ['Como de tudo, menos fígado e ovo', 'clara ovo'], ['carne de porco', ''], ['pão integral', 'pao_int']]) ok(bloq(t, '') === e, `não gosta "${t}": ${bloq(t, '')}`);
for (const [t, e] of [['Alergia a amendoim', 'amendoim'], ['amendoin', 'amendoim'], ['castanhas', 'caju castanha'], ['banana', 'banana'], ['laticínios', LEITE], ['alergia ao leite', LEITE], ['proteína do leite', LEITE], ['Doença celíaca', 'aveia pao pao_int'], ['Não como ovo', 'clara ovo'], ['Nenhuma', ''], ['Não tenho intolerância a lactose', ''],
  ['Não tenho alergia, só intolerância a lactose', LEITE], ['Nenhuma alergia a lactose ou glúten', ''], ['soja', 'soja_beb tofu'], ['frutos do mar', 'atum peixe'], ['vegano', 'atum carne_moida clara frango frango_desf iogurte leite_po manteiga ovo patinho peixe queijo requeijao']]) ok(bloq('', t) === e, `alergia "${t}": ${bloq('', t)}`);
ok(D.dietaAvisos({ alergias: 'camarão e amendoim' }, '').alergias.map(x => x.t + x.ks.length).join() === 'camarão0,amendoim1', 'alergia sem alimento no app vira aviso');
// pedidos: não troca por outro alimento sem avisar
const pede = t => { const P = D.lerPreferencias(t); return Object.keys(D.ALIM).filter(k => D.alimPreferido(k, P)).sort().join(' ') };
for (const [t, e] of [['batata inglesa', ''], ['batata doce', 'batata_doce'], ['doce de leite', ''], ['peito de peru', ''], ['macarrão', ''], ['ovo frito', 'clara ovo'], ['café com leite', 'cafe leite_po'], ['queijo coalho', 'queijo'], ['arroz branco', 'arroz']]) ok(pede(t) === e, `pedido "${t}": ${pede(t)}`);
const av = D.dietaAvisos({}, 'macarrão, queijo coalho, ovo'); ok(av.semAlim.join() === 'macarrão' && av.parecidos.length === 1 && av.parecidos[0].k === 'queijo', 'avisa o que não tem e o que trocou por parecido');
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
console.log(`dieta OK — ${n} verificações`);
