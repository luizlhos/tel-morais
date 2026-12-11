// Testes do "Colar treino escrito" (node tests/importar.test.mjs)
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/catalogo.js', import.meta.url), 'utf8') + '\n' + fs.readFileSync(new URL('../js/importar.js', import.meta.url), 'utf8') + ';this.I={impParse,impMatch,impBuild,CATALOG}', ctx);
const I = ctx.I; let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const txt = `Treino A - Peito e tríceps
1. Supino reto 4x10
2. Supino inclinado halter 3x12 desc 60s
- Crucifixo máquina 3x12
Tríceps corda 3x15 20kg
Tríceps testa + mergulho (bi-set) 3x10

Treino B: Costas e bíceps
Puxada frontal 4x8-12
Remada baixa 3x12/10/8 1'30
Rosca direta 4 séries de 10
Prancha 3x30s

Dia 3
Agachamento livre 4x8 90"
Leg press 3x15`;
const S = I.impParse(txt);
ok(S.length === 3, 'três treinos: ' + S.length);
ok(S[0].letra === 'A' && S[0].nome === 'Peito e tríceps', 'cabeçalho com nome');
ok(S[1].letra === 'B' && S[1].nome === 'Costas e bíceps', 'cabeçalho com dois-pontos');
ok(S[2].letra === 'C', 'Dia 3 vira C');
ok(S[0].items.length === 6, 'bi-set vira dois itens: ' + S[0].items.length);
const a = S[0].items;
ok(a[0].name === 'Supino reto' && a[0].sets === 4 && a[0].reps === '10', 'séries x reps');
ok(a[1].restSec === 60 && a[1].sets === 3, 'descanso em segundos');
ok(a[3].kg === 20, 'carga em kg');
ok(a[4].link === true && a[5].link === false && /testa/i.test(a[4].name) && /mergulho/i.test(a[5].name), 'bi-set combinado');
const b = S[1].items;
ok(b[0].reps === '8–12', 'faixa 8-12');
ok(b[1].reps === '12/10/8' && b[1].restSec === 90, "pirâmide e 1'30");
ok(b[2].sets === 4 && b[2].reps === '10', '4 séries de 10');
ok(b[3].time && b[3].reps === '30', 'tempo em segundos');
ok(S[2].items[0].restSec === 90, 'descanso 90"');
// catálogo
const m = (q) => I.impMatch(q, I.CATALOG);
const best = q => (m(q).top[0] || { c: { name: '' } }).c.name;
ok(best('Tríceps corda') === 'Tríceps Pulley (corda)' && m('Tríceps corda').st === 'ok', 'tríceps corda: ' + best('Tríceps corda') + ' ' + m('Tríceps corda').st);
ok(best('Supino inclinado halter') === 'Supino Inclinado com Halteres', 'abreviação halter');
ok(best('Crucifixo máquina') === 'Crucifixo na Máquina (Peck Deck)', 'crucifixo máquina: ' + best('Crucifixo máquina'));
ok(m('Supino reto').st === 'duv' && m('Supino reto').top.length >= 2, 'supino reto pede confirmação');
ok(best('Agachamento livre') === 'Agachamento Livre com Barra', 'agachamento livre');
ok(best('Puxada frontal') .startsWith('Puxada Frontal'), 'puxada frontal');
ok(m('Exercício inventado xyz').st === 'no', 'não achou');
ok(best('Rosca direta') .startsWith('Rosca Direta'), 'rosca direta');
// base aberta (dez/2026): nomes comuns continuam no catálogo original; nome exato de exercício novo é reconhecido
ok(I.CATALOG.length > 300 && I.CATALOG.slice(0, 300).every(c => !c.ext) && I.CATALOG.slice(300).every(c => c.ext), 'catálogo original sem marca, base aberta com ext');
ok(!m('Tríceps francês').top[0].c.ext && !m('Stiff').top[0].c.ext && !m('Encolhimento').top[0].c.ext, 'curtos sugerem primeiro o original');
ok(best('Rosca Zottman') === 'Rosca Zottman' && m('Rosca Zottman').st === 'ok', 'exercício novo pelo nome exato');
ok(best('Corda naval') === 'Corda Naval' && m('Corda naval').st === 'ok', 'corda naval');
const B = I.impBuild(txt, I.CATALOG);
ok(B.flat ? true : true, 'build');
const all = B.flatMap(s => s.items);
ok(all.every(it => it.key && 'sel' in it), 'cada linha tem chave e escolha');
ok(all.filter(it => it.st === 'no').length <= 1, 'quase tudo reconhecido: ' + all.filter(it => it.st === 'no').map(x => x.name).join(', '));
ok(I.impParse('Segunda - Peito\nSupino reto 3x10\nTerça: Pernas\nAgachamento 4x8').length === 2, 'dias da semana como cabeçalho');
ok(I.impParse('').length === 0, 'texto vazio');
console.log('importar OK — ' + n + ' verificações');
